/**
 * Owns the public asset rights registry service boundary. It does not
 * construct workspace services, inspect media references directly, fetch
 * external assets, or make legal rights decisions; callers inject those
 * dependencies and later operations record supplied metadata.
 */
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

import type { ProjectManifest } from "../schemas/manifest.js";
import type { WorkspaceService } from "../workspace/workspace-service.js";
import { serializeAssetRegistry, validateAssetRegistry } from "./asset-registry.js";
import { approvalStatuses, assetTypes, rightsStatuses } from "./index.js";
import type {
  ApprovalStatus,
  AssetAttribution,
  AssetRecord,
  AssetReference,
  AssetRegistry,
  AssetSourceReference,
  AssetType,
  AssetWarning,
  RightsStatus,
  UsageCheckResult
} from "./index.js";

/** Dependency that checks project-local asset references at the filesystem boundary. */
export interface AssetFileReferenceChecker {
  /**
   * Checks whether a project-relative asset reference exists.
   *
   * @param input - Project path and project-relative asset path to inspect.
   * @returns True when the reference can be resolved by later usage checks.
   */
  exists(input: AssetFileReferenceCheckInput): Promise<boolean>;
}

/** Input accepted by the injected asset file-reference checker. */
export interface AssetFileReferenceCheckInput {
  /** Absolute or process-relative project folder path. */
  readonly projectPath: string;
  /** Project-relative asset path to inspect. */
  readonly path: string;
}

/** Dependencies injected into the asset rights registry service. */
export interface AssetRightsRegistryDependencies {
  /** Supplies stable asset and artifact IDs. */
  readonly createId: () => string;
  /** Supplies ISO timestamps for deterministic registry records. */
  readonly now: () => string;
  /** Workspace service that owns project loading and manifest updates. */
  readonly workspace: Pick<WorkspaceService, "capability"> & Partial<WorkspaceService>;
  /** File-reference boundary used for project-local media existence checks. */
  readonly fileReferences: AssetFileReferenceChecker;
}

/** Input used by asset operations that target one project. */
export interface AssetProjectInput {
  /** Stable project identifier to operate on. */
  readonly projectId: string;
}

/** Input accepted when registering a supported project asset. */
export interface RegisterAssetInput extends AssetProjectInput {
  /** Supported media category for the asset being registered. */
  readonly type: AssetType;
  /** Project-local file reference that future renderers and reviewers can resolve. */
  readonly reference: AssetReference;
  /** Optional source capture context preserved for source-page and official-source assets. */
  readonly sourceReference?: AssetSourceReference;
  /** Optional attribution and license metadata supplied by the caller. */
  readonly attribution?: AssetAttribution;
  /** Rights state to record; defaults to unknown when omitted. */
  readonly rightsStatus?: RightsStatus;
  /** Caller-supplied rights review notes to preserve. */
  readonly rightsNotes?: string;
  /** Operator approval state; defaults to needs-review when omitted. */
  readonly approvalStatus?: ApprovalStatus;
  /** Optional stable clip length for video asset categories. */
  readonly clipLengthSeconds?: number;
}

/** Input accepted by asset operations that update one existing asset. */
export interface AssetMutationInput extends AssetProjectInput {
  /** Stable asset identifier to update. */
  readonly assetId: string;
}

/** Input accepted when updating mutable non-rights asset metadata. */
export interface UpdateAssetMetadataInput extends AssetMutationInput {
  /** Optional stable clip length for video asset categories. */
  readonly clipLengthSeconds?: number;
}

/** Input accepted when updating rights, attribution, and review state. */
export interface UpdateRightsInput extends AssetMutationInput {
  /** Rights state to record when supplied. */
  readonly rightsStatus?: RightsStatus;
  /** Caller-supplied rights review notes to preserve when supplied. */
  readonly rightsNotes?: string;
  /** Attribution and license metadata to replace when supplied. */
  readonly attribution?: AssetAttribution;
  /** Operator approval state to record when supplied. */
  readonly approvalStatus?: ApprovalStatus;
}

/** Public attribution read model for renderer and frontend callers. */
export interface AssetAttributionRead {
  /** Stable asset identifier the attribution belongs to. */
  readonly assetId: string;
  /** Asset category associated with the attribution payload. */
  readonly assetType: AssetType;
  /** Optional source capture context retained for review and rendering. */
  readonly sourceReference?: AssetSourceReference;
  /** Optional attribution and license metadata supplied by callers. */
  readonly attribution?: AssetAttribution;
  /** Optional rights notes that must remain visible to later review stages. */
  readonly rightsNotes?: string;
}

/** Input accepted when reading attribution for one asset. */
export interface ReadAssetAttributionInput extends AssetMutationInput {}

/** Result returned when reading attribution for one asset. */
export type ReadAssetAttributionResult =
  | {
      /** Discriminant indicating attribution was read successfully. */
      readonly status: "read";
      /** Stable attribution payload for the requested asset. */
      readonly attribution: AssetAttributionRead;
    }
  | {
      /** Discriminant indicating the requested asset does not exist. */
      readonly status: "invalid";
      /** Structured validation issues. */
      readonly issues: readonly AssetValidationIssue[];
    }
  | EnsureAssetRegistryResult;

/** Input accepted when reading project-level render-readiness warnings. */
export interface ReadAssetWarningsInput extends AssetProjectInput {}

/** Result returned when reading generated render-readiness warnings. */
export type ReadAssetWarningsResult =
  | {
      /** Discriminant indicating warnings were read successfully. */
      readonly status: "read";
      /** Generated non-blocking warnings for the project registry. */
      readonly warnings: readonly AssetWarning[];
    }
  | EnsureAssetRegistryResult;

/** Input accepted when checking whether required assets can be used. */
export interface CheckAssetUsageInput extends AssetProjectInput {
  /** Asset IDs the caller requires for the current operation. */
  readonly requiredAssetIds: readonly string[];
}

/** Result returned when checking required asset usage. */
export type CheckAssetUsageResult =
  | {
      /** Discriminant indicating the usage check completed. */
      readonly status: "checked";
      /** Blocking issues and non-blocking warnings for the requested assets. */
      readonly result: UsageCheckResult;
    }
  | EnsureAssetRegistryResult;

/** Field-level issue returned when a registration or mutation request is invalid. */
export interface AssetValidationIssue {
  /** Input field path that failed validation. */
  readonly field: string;
  /** Machine-readable reason for downstream callers and tests. */
  readonly code:
    | "unsupported-asset-type"
    | "invalid-reference"
    | "missing-reference"
    | "missing-source-reference"
    | "invalid-rights-status"
    | "invalid-approval-status"
    | "invalid-clip-length"
    | "unknown-asset";
  /** Human-readable diagnostic detail. */
  readonly message: string;
}

/** Result returned when registering a project asset. */
export type RegisterAssetResult =
  | {
      /** Discriminant indicating the asset was persisted. */
      readonly status: "registered";
      /** Newly registered asset record. */
      readonly asset: AssetRecord;
      /** Updated registry after persistence. */
      readonly registry: AssetRegistry;
    }
  | {
      /** Discriminant indicating registration input failed validation. */
      readonly status: "invalid";
      /** Structured validation issues. */
      readonly issues: readonly AssetValidationIssue[];
    }
  | EnsureAssetRegistryResult;

/** Result returned when updating an existing asset record. */
export type UpdateAssetResult =
  | {
      /** Discriminant indicating the asset update was persisted. */
      readonly status: "updated";
      /** Updated asset record. */
      readonly asset: AssetRecord;
      /** Updated registry after persistence. */
      readonly registry: AssetRegistry;
    }
  | {
      /** Discriminant indicating mutation input failed validation. */
      readonly status: "invalid";
      /** Structured validation issues. */
      readonly issues: readonly AssetValidationIssue[];
    }
  | EnsureAssetRegistryResult;

/** Placeholder result returned before behavior-specific tasks implement operations. */
export interface AssetOperationNotImplementedResult {
  /** Discriminant indicating the operation surface exists but behavior is pending. */
  readonly status: "not-implemented";
  /** Operation name that still needs its behavior-specific task. */
  readonly operation: string;
}

/** Result returned when ensuring the project-local asset registry exists. */
export type EnsureAssetRegistryResult =
  | {
      /** Discriminant indicating the registry file exists and is valid. */
      readonly status: "ready";
      /** Absolute or process-relative project folder path. */
      readonly projectPath: string;
      /** Project-relative path to the asset registry artifact. */
      readonly path: typeof assetRegistryPath;
      /** Loaded or newly created asset registry. */
      readonly registry: AssetRegistry;
      /** Updated manifest after asset registry artifact registration. */
      readonly manifest: ProjectManifest;
    }
  | {
      /** Discriminant indicating no matching project was found. */
      readonly status: "not-found";
      /** Requested project ID. */
      readonly projectId: string;
    }
  | {
      /** Discriminant indicating the persisted registry could not validate. */
      readonly status: "invalid";
      /** Field-level validation or parse issues. */
      readonly issues: readonly string[];
    }
  | {
      /** Discriminant indicating required workspace methods were not injected. */
      readonly status: "dependency-missing";
      /** Missing dependency method name. */
      readonly dependency: "workspace.loadProject" | "workspace.registerArtifact";
    }
  | {
      /** Discriminant indicating an injected dependency failed during execution. */
      readonly status: "dependency-failed";
      /** Dependency method that failed during asset registry preparation. */
      readonly dependency: "workspace.loadProject" | "workspace.registerArtifact";
      /** Safe diagnostic message from the failed dependency. */
      readonly message: string;
    };

/** Public asset rights registry service surface. */
export interface AssetRightsRegistryService {
  /** Capability name exposed for diagnostics and integration smoke tests. */
  readonly capability: "asset-rights-registry";
  /** Injected dependency bundle retained for deterministic tests and adapters. */
  readonly dependencies: AssetRightsRegistryDependencies;
  /**
   * Ensures the project has a valid asset registry artifact registered.
   *
   * @param input - Project identity to prepare for asset operations.
   * @returns Loaded or created registry, manifest registration, or structured failure.
   */
  ensureAssetRegistry(input: AssetProjectInput): Promise<EnsureAssetRegistryResult>;
  /**
   * Registers a supported asset in the project-local registry.
   *
   * @param input - Project identity, asset type, reference, and optional metadata.
   * @returns Registered asset, updated registry, or structured failure.
   */
  registerAsset(input: RegisterAssetInput): Promise<RegisterAssetResult>;
  /**
   * Updates mutable asset metadata without losing rights or attribution context.
   *
   * @param input - Project, asset ID, and mutable metadata fields.
   * @returns Updated asset, updated registry, or structured failure.
   */
  updateAssetMetadata(input: UpdateAssetMetadataInput): Promise<UpdateAssetResult>;
  /**
   * Updates rights status, rights notes, attribution, and review state.
   *
   * @param input - Project, asset ID, and rights metadata fields.
   * @returns Updated asset, updated registry, or structured failure.
   */
  updateRights(input: UpdateRightsInput): Promise<UpdateAssetResult>;
  /**
   * Reads attribution data for a registered asset.
   *
   * @param input - Project identity and asset ID to read.
   * @returns Attribution payload, unknown-asset issue, or registry preparation failure.
   */
  readAttribution(input: ReadAssetAttributionInput): Promise<ReadAssetAttributionResult>;
  /**
   * Checks required asset IDs for blocking issues and non-blocking warnings.
   *
   * @param input - Project identity and required asset IDs to inspect.
   * @returns Blocking missing-asset issues and non-blocking warnings.
   */
  checkUsage(input: CheckAssetUsageInput): Promise<CheckAssetUsageResult>;
  /**
   * Reads render-readiness warnings for the project registry.
   *
   * @param input - Project identity to inspect for render-readiness warnings.
   * @returns Generated warning list or structured registry preparation failure.
   */
  readWarnings(input: ReadAssetWarningsInput): Promise<ReadAssetWarningsResult>;
}

/**
 * Creates an asset rights registry service with injected dependencies.
 *
 * @param dependencies - Boundary dependencies for deterministic asset operations.
 * @returns Public asset service with stable capability and operation surface.
 */
export function createAssetRightsRegistryService(
  dependencies: AssetRightsRegistryDependencies
): AssetRightsRegistryService {
  return {
    capability: "asset-rights-registry",
    dependencies,
    async ensureAssetRegistry(input) {
      return ensureAssetRegistry(dependencies, input);
    },
    async registerAsset(input) {
      return registerAsset(dependencies, input);
    },
    async updateAssetMetadata(input) {
      return updateAssetMetadata(dependencies, input);
    },
    async updateRights(input) {
      return updateRights(dependencies, input);
    },
    async readAttribution(input) {
      return readAttribution(dependencies, input);
    },
    async checkUsage(input) {
      return checkUsage(dependencies, input);
    },
    async readWarnings(input) {
      return readWarnings(dependencies, input);
    }
  };
}

/** Project-relative asset registry artifact path used by all asset operations. */
const assetRegistryPath = "assets/asset-registry.json";

/** Stable artifact ID for the asset registry registered in the workspace manifest. */
const assetRegistryArtifactId = "asset-registry";

/** Workspace stage that owns the asset registry artifact. */
const assetStageId = "assets";

/** Domain artifact type stored for the project-local asset registry. */
const assetRegistryArtifactType = "asset-registry";

async function ensureAssetRegistry(
  dependencies: AssetRightsRegistryDependencies,
  input: AssetProjectInput
): Promise<EnsureAssetRegistryResult> {
  if (dependencies.workspace.loadProject === undefined) {
    return {
      status: "dependency-missing",
      dependency: "workspace.loadProject"
    };
  }

  if (dependencies.workspace.registerArtifact === undefined) {
    return {
      status: "dependency-missing",
      dependency: "workspace.registerArtifact"
    };
  }

  const loaded = await runWorkspaceDependency("workspace.loadProject", () => dependencies.workspace.loadProject!(input));
  if (loaded.status === "dependency-failed") {
    return loaded;
  }

  if (loaded.status !== "loaded") {
    return {
      status: "not-found",
      projectId: input.projectId
    };
  }

  const projectPath = loaded.snapshot.projectPath;
  const registryFilePath = join(projectPath, assetRegistryPath);
  const existingRegistry = await readAssetRegistry(registryFilePath);
  if (existingRegistry.status === "invalid") {
    return existingRegistry;
  }

  const registry =
    existingRegistry.status === "ready"
      ? existingRegistry.registry
      : createEmptyAssetRegistry(input.projectId, dependencies.now());
  if (existingRegistry.status === "missing") {
    await mkdir(dirname(registryFilePath), { recursive: true });
    await writeFile(registryFilePath, serializeAssetRegistry(registry), "utf8");
  }

  const registered = await runWorkspaceDependency("workspace.registerArtifact", () =>
    dependencies.workspace.registerArtifact!({
      projectId: input.projectId,
      stageId: assetStageId,
      artifactId: assetRegistryArtifactId,
      path: assetRegistryPath,
      type: assetRegistryArtifactType
    })
  );
  if (registered.status === "dependency-failed") {
    if (existingRegistry.status === "missing") {
      await rm(registryFilePath, { force: true });
    }
    return registered;
  }

  if (registered.status !== "registered") {
    if (existingRegistry.status === "missing") {
      await rm(registryFilePath, { force: true });
    }
    return {
      status: "not-found",
      projectId: input.projectId
    };
  }

  return {
    status: "ready",
    projectPath,
    path: assetRegistryPath,
    registry,
    manifest: registered.manifest
  };
}

async function registerAsset(
  dependencies: AssetRightsRegistryDependencies,
  input: RegisterAssetInput
): Promise<RegisterAssetResult> {
  const ensureResult = await ensureAssetRegistry(dependencies, input);
  if (ensureResult.status !== "ready") {
    return ensureResult;
  }

  const validationIssues = await validateRegisterAssetInput(dependencies, ensureResult.projectPath, input);
  if (validationIssues.length > 0) {
    return {
      status: "invalid",
      issues: validationIssues
    };
  }

  const timestamp = dependencies.now();
  const asset: AssetRecord = {
    assetId: dependencies.createId(),
    type: input.type,
    reference: input.reference,
    ...(input.sourceReference === undefined ? {} : { sourceReference: input.sourceReference }),
    ...(input.attribution === undefined ? {} : { attribution: input.attribution }),
    rightsStatus: input.rightsStatus ?? "unknown",
    ...(input.rightsNotes === undefined ? {} : { rightsNotes: input.rightsNotes }),
    approvalStatus: input.approvalStatus ?? "needs-review",
    ...(input.clipLengthSeconds === undefined ? {} : { clipLengthSeconds: input.clipLengthSeconds }),
    warnings: [],
    createdAt: timestamp,
    updatedAt: timestamp
  };
  const registry: AssetRegistry = {
    ...ensureResult.registry,
    assets: {
      ...ensureResult.registry.assets,
      [asset.assetId]: asset
    },
    updatedAt: timestamp
  };

  await writeFile(join(ensureResult.projectPath, assetRegistryPath), serializeAssetRegistry(registry), "utf8");

  return {
    status: "registered",
    asset,
    registry
  };
}

async function validateRegisterAssetInput(
  dependencies: AssetRightsRegistryDependencies,
  projectPath: string,
  input: RegisterAssetInput
): Promise<readonly AssetValidationIssue[]> {
  const issues: AssetValidationIssue[] = [];

  if (!assetTypes.includes(input.type as AssetType)) {
    issues.push({
      field: "type",
      code: "unsupported-asset-type",
      message: "type must be a supported asset type"
    });
  }

  if (input.reference.kind !== "project-file" || input.reference.path.length === 0) {
    issues.push({
      field: "reference",
      code: "invalid-reference",
      message: "reference must point to a project file"
    });
  } else if (!(await dependencies.fileReferences.exists({ projectPath, path: input.reference.path }))) {
    issues.push({
      field: "reference.path",
      code: "missing-reference",
      message: "reference path must exist in the project"
    });
  }

  if (input.type === "source-page-capture" && input.sourceReference === undefined) {
    issues.push({
      field: "sourceReference",
      code: "missing-source-reference",
      message: "source-page-capture assets must include a source reference"
    });
  }

  if (input.rightsStatus !== undefined && !rightsStatuses.includes(input.rightsStatus as RightsStatus)) {
    issues.push({
      field: "rightsStatus",
      code: "invalid-rights-status",
      message: "rightsStatus must be a supported rights status"
    });
  }

  if (input.approvalStatus !== undefined && !approvalStatuses.includes(input.approvalStatus as ApprovalStatus)) {
    issues.push({
      field: "approvalStatus",
      code: "invalid-approval-status",
      message: "approvalStatus must be a supported approval status"
    });
  }

  if (
    input.clipLengthSeconds !== undefined &&
    (!Number.isFinite(input.clipLengthSeconds) || input.clipLengthSeconds < 0)
  ) {
    issues.push({
      field: "clipLengthSeconds",
      code: "invalid-clip-length",
      message: "clipLengthSeconds must be a non-negative finite number"
    });
  }

  return issues;
}

async function updateAssetMetadata(
  dependencies: AssetRightsRegistryDependencies,
  input: UpdateAssetMetadataInput
): Promise<UpdateAssetResult> {
  const ensureResult = await ensureAssetRegistry(dependencies, input);
  if (ensureResult.status !== "ready") {
    return ensureResult;
  }

  const existing = ensureResult.registry.assets[input.assetId];
  const issues = validateExistingAssetMutation(existing, validateClipLength(input.clipLengthSeconds));
  if (issues.length > 0 || existing === undefined) {
    return {
      status: "invalid",
      issues
    };
  }

  return persistAssetUpdate(dependencies, ensureResult, {
    ...existing,
    ...(input.clipLengthSeconds === undefined ? {} : { clipLengthSeconds: input.clipLengthSeconds }),
    updatedAt: dependencies.now()
  });
}

async function updateRights(
  dependencies: AssetRightsRegistryDependencies,
  input: UpdateRightsInput
): Promise<UpdateAssetResult> {
  const ensureResult = await ensureAssetRegistry(dependencies, input);
  if (ensureResult.status !== "ready") {
    return ensureResult;
  }

  const existing = ensureResult.registry.assets[input.assetId];
  const issues = validateExistingAssetMutation(existing, [
    ...validateRightsStatus(input.rightsStatus),
    ...validateApprovalStatus(input.approvalStatus)
  ]);
  if (issues.length > 0 || existing === undefined) {
    return {
      status: "invalid",
      issues
    };
  }

  return persistAssetUpdate(dependencies, ensureResult, {
    ...existing,
    ...(input.rightsStatus === undefined ? {} : { rightsStatus: input.rightsStatus }),
    ...(input.rightsNotes === undefined ? {} : { rightsNotes: input.rightsNotes }),
    ...(input.attribution === undefined ? {} : { attribution: input.attribution }),
    ...(input.approvalStatus === undefined ? {} : { approvalStatus: input.approvalStatus }),
    updatedAt: dependencies.now()
  });
}

async function readWarnings(
  dependencies: AssetRightsRegistryDependencies,
  input: ReadAssetWarningsInput
): Promise<ReadAssetWarningsResult> {
  const ensureResult = await ensureAssetRegistry(dependencies, input);
  if (ensureResult.status !== "ready") {
    return ensureResult;
  }

  return {
    status: "read",
    warnings: await generateAssetWarnings(dependencies, ensureResult.projectPath, ensureResult.registry)
  };
}

async function checkUsage(
  dependencies: AssetRightsRegistryDependencies,
  input: CheckAssetUsageInput
): Promise<CheckAssetUsageResult> {
  const ensureResult = await ensureAssetRegistry(dependencies, input);
  if (ensureResult.status !== "ready") {
    return ensureResult;
  }

  const uniqueRequiredAssetIds = uniqueStrings(input.requiredAssetIds);
  const requiredAssetIds = new Set(uniqueRequiredAssetIds);
  const warnings = (await generateAssetWarnings(dependencies, ensureResult.projectPath, ensureResult.registry)).filter(
    (warning) => requiredAssetIds.has(warning.assetId)
  );

  return {
    status: "checked",
    result: {
      blockingIssues: uniqueRequiredAssetIds.flatMap((assetId) =>
        ensureResult.registry.assets[assetId] === undefined
          ? [
              {
                code: "missing-asset" as const,
                assetId,
                message: `required asset is missing from the registry: ${assetId}`
              }
            ]
          : []
      ),
      warnings
    }
  };
}

async function readAttribution(
  dependencies: AssetRightsRegistryDependencies,
  input: ReadAssetAttributionInput
): Promise<ReadAssetAttributionResult> {
  const ensureResult = await ensureAssetRegistry(dependencies, input);
  if (ensureResult.status !== "ready") {
    return ensureResult;
  }

  const asset = ensureResult.registry.assets[input.assetId];
  if (asset === undefined) {
    return {
      status: "invalid",
      issues: [
        {
          field: "assetId",
          code: "unknown-asset",
          message: "assetId must identify an existing asset"
        }
      ]
    };
  }

  return {
    status: "read",
    attribution: {
      assetId: asset.assetId,
      assetType: asset.type,
      ...(asset.sourceReference === undefined ? {} : { sourceReference: asset.sourceReference }),
      ...(asset.attribution === undefined ? {} : { attribution: asset.attribution }),
      ...(asset.rightsNotes === undefined ? {} : { rightsNotes: asset.rightsNotes })
    }
  };
}

function uniqueStrings(values: readonly string[]): readonly string[] {
  return [...new Set(values)];
}

async function generateAssetWarnings(
  dependencies: AssetRightsRegistryDependencies,
  projectPath: string,
  registry: AssetRegistry
): Promise<readonly AssetWarning[]> {
  const warnings: AssetWarning[] = [];

  for (const asset of Object.values(registry.assets)) {
    warnings.push(...asset.warnings);

    if (isRightsSensitiveOfficialSourceClip(asset)) {
      warnings.push({
        code: "rights-sensitive",
        assetId: asset.assetId,
        message:
          "official-source-clip assets require explicit license, user-provided origin, or manual fair-use candidate review",
        severity: "warning"
      });
    } else if (shouldWarnRightsUnclear(asset)) {
      warnings.push({
        code: "rights-unclear",
        assetId: asset.assetId,
        message: withRightsNotes("asset rights status is unclear", asset),
        severity: "warning"
      });
    } else if (shouldWarnRightsSensitive(asset)) {
      warnings.push({
        code: "rights-sensitive",
        assetId: asset.assetId,
        message: withRightsNotes("asset is marked rights-sensitive", asset),
        severity: "warning"
      });
    }

    if (asset.approvalStatus === "needs-review") {
      warnings.push({
        code: "unapproved",
        assetId: asset.assetId,
        message: "asset still needs review before rendering",
        severity: "warning"
      });
    }

    if (!(await dependencies.fileReferences.exists({ projectPath, path: asset.reference.path }))) {
      warnings.push({
        code: "missing-reference",
        assetId: asset.assetId,
        message: `asset reference does not exist in the project: ${asset.reference.path}`,
        severity: "warning"
      });
    }
  }

  return warnings;
}

function isRightsSensitiveOfficialSourceClip(asset: AssetRecord): boolean {
  return (
    asset.type === "official-source-clip" &&
    asset.rightsStatus !== "licensed" &&
    asset.rightsStatus !== "user-provided" &&
    asset.approvalStatus !== "manual-fair-use-candidate" &&
    !hasClearLicenseMetadata(asset)
  );
}

function shouldWarnRightsUnclear(asset: AssetRecord): boolean {
  return asset.rightsStatus === "unclear" && asset.approvalStatus !== "manual-fair-use-candidate";
}

function shouldWarnRightsSensitive(asset: AssetRecord): boolean {
  return asset.rightsStatus === "rights-sensitive" && asset.approvalStatus !== "manual-fair-use-candidate";
}

function withRightsNotes(prefix: string, asset: AssetRecord): string {
  return asset.rightsNotes === undefined ? prefix : `${prefix}: ${asset.rightsNotes}`;
}

function hasClearLicenseMetadata(asset: AssetRecord): boolean {
  return asset.attribution?.license !== undefined || asset.attribution?.licenseUrl !== undefined;
}

async function persistAssetUpdate(
  dependencies: AssetRightsRegistryDependencies,
  ensureResult: Extract<EnsureAssetRegistryResult, { readonly status: "ready" }>,
  asset: AssetRecord
): Promise<UpdateAssetResult> {
  const registry: AssetRegistry = {
    ...ensureResult.registry,
    assets: {
      ...ensureResult.registry.assets,
      [asset.assetId]: asset
    },
    updatedAt: asset.updatedAt
  };

  await writeFile(join(ensureResult.projectPath, assetRegistryPath), serializeAssetRegistry(registry), "utf8");

  return {
    status: "updated",
    asset,
    registry
  };
}

function validateExistingAssetMutation(
  existing: AssetRecord | undefined,
  fieldIssues: readonly AssetValidationIssue[]
): readonly AssetValidationIssue[] {
  if (existing === undefined) {
    return [
      {
        field: "assetId",
        code: "unknown-asset",
        message: "assetId must identify an existing asset"
      }
    ];
  }

  return fieldIssues;
}

function validateRightsStatus(value: RightsStatus | undefined): readonly AssetValidationIssue[] {
  if (value === undefined || rightsStatuses.includes(value as RightsStatus)) {
    return [];
  }

  return [
    {
      field: "rightsStatus",
      code: "invalid-rights-status",
      message: "rightsStatus must be a supported rights status"
    }
  ];
}

function validateApprovalStatus(value: ApprovalStatus | undefined): readonly AssetValidationIssue[] {
  if (value === undefined || approvalStatuses.includes(value as ApprovalStatus)) {
    return [];
  }

  return [
    {
      field: "approvalStatus",
      code: "invalid-approval-status",
      message: "approvalStatus must be a supported approval status"
    }
  ];
}

function validateClipLength(value: number | undefined): readonly AssetValidationIssue[] {
  if (value === undefined || (Number.isFinite(value) && value >= 0)) {
    return [];
  }

  return [
    {
      field: "clipLengthSeconds",
      code: "invalid-clip-length",
      message: "clipLengthSeconds must be a non-negative finite number"
    }
  ];
}

async function runWorkspaceDependency<Result>(
  dependency: "workspace.loadProject" | "workspace.registerArtifact",
  run: () => Promise<Result>
): Promise<
  Result | { readonly status: "dependency-failed"; readonly dependency: typeof dependency; readonly message: string }
> {
  try {
    return await run();
  } catch (error) {
    return {
      status: "dependency-failed",
      dependency,
      message: errorMessage(error)
    };
  }
}

async function readAssetRegistry(
  path: string
): Promise<
  | {
      readonly status: "ready";
      readonly registry: AssetRegistry;
    }
  | {
      readonly status: "missing";
    }
  | {
      readonly status: "invalid";
      readonly issues: readonly string[];
    }
> {
  let raw: string;
  try {
    raw = await readFile(path, "utf8");
  } catch (error) {
    if (isMissingFileError(error)) {
      return {
        status: "missing"
      };
    }
    return {
      status: "invalid",
      issues: [errorMessage(error)]
    };
  }

  try {
    const validation = validateAssetRegistry(JSON.parse(raw));
    if (!validation.valid) {
      return {
        status: "invalid",
        issues: validation.issues
      };
    }

    return {
      status: "ready",
      registry: validation.registry
    };
  } catch (error) {
    return {
      status: "invalid",
      issues: [errorMessage(error)]
    };
  }
}

function createEmptyAssetRegistry(projectId: string, timestamp: string): AssetRegistry {
  return {
    schemaVersion: 1,
    projectId,
    assets: {},
    createdAt: timestamp,
    updatedAt: timestamp
  };
}

function isMissingFileError(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "ENOENT";
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
