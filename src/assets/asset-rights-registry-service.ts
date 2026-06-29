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
  RightsStatus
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
   * @param input - Attribution read input defined by the read phase.
   * @returns Attribution data once implemented.
   */
  readAttribution(input: unknown): Promise<AssetOperationNotImplementedResult>;
  /**
   * Checks required asset IDs for blocking issues and non-blocking warnings.
   *
   * @param input - Usage check input defined by the read phase.
   * @returns Usage check result once implemented.
   */
  checkUsage(input: unknown): Promise<AssetOperationNotImplementedResult>;
  /**
   * Reads render-readiness warnings for the project registry.
   *
   * @param input - Warning read input defined by the warning phase.
   * @returns Warning list once implemented.
   */
  readWarnings(input: unknown): Promise<AssetOperationNotImplementedResult>;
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
    async readAttribution() {
      return {
        status: "not-implemented",
        operation: "readAttribution"
      };
    },
    async checkUsage() {
      return {
        status: "not-implemented",
        operation: "checkUsage"
      };
    },
    async readWarnings() {
      return {
        status: "not-implemented",
        operation: "readWarnings"
      };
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
