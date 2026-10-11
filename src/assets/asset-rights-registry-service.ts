/**
 * Owns the public asset rights registry service boundary. It does not
 * construct workspace services, inspect media references directly, fetch
 * external assets, or make legal rights decisions; callers inject those
 * dependencies and later operations record supplied metadata.
 */
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

import type { ProjectManifest } from "../schemas/manifest.js";
import { hashText } from "../schemas/manifest-serialization.js";
import type { WorkspaceService } from "../workspace/workspace-service.js";
import { inspectAssetRegistry, serializeAssetRegistry, validateAssetRegistry } from "./asset-registry.js";
import type { LegacyAssetRegistry } from "./asset-registry.js";
import { approvalStatuses, assetRegistrySchemaVersion, assetTypes, rightsStatuses } from "./index.js";
import type {
  ApprovalStatus,
  AssetAttribution,
  AssetIntendedUsage,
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
  /** Inspects exact frozen-file identity for guided legacy upgrade when available. */
  inspectIdentity?(input: AssetFileReferenceCheckInput): Promise<AssetFileIdentityInspectionResult>;
}

/** Result supplied by the injected frozen-file identity inspection boundary. */
export type AssetFileIdentityInspectionResult =
  | {
      readonly status: "verified";
      readonly contentHash: string;
      readonly byteSize: number;
      readonly mediaType?: string;
    }
  | { readonly status: "missing" | "unsafe" | "unsupported"; readonly message: string };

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
  /** Verified SHA-256 identity of the frozen project-local file. */
  readonly contentHash: string;
  /** Verified frozen file size in bytes. */
  readonly byteSize: number;
  /** Supported image or video MIME type when known. */
  readonly mediaType?: string;
  /** Approved scene requirements this asset is intended to fulfill. */
  readonly intendedUsages: readonly AssetIntendedUsage[];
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

/** Input for upgrading a readable schema-1 registry after file inspection. */
export interface UpgradeLegacyAssetRegistryInput extends AssetProjectInput {
  /** Complete intended usages supplied for each legacy asset ID. */
  readonly intendedUsagesByAssetId: Readonly<Record<string, readonly AssetIntendedUsage[]>>;
}

/** Guided legacy-upgrade issue that identifies the exact asset and recovery cause. */
export interface LegacyAssetUpgradeIssue {
  readonly assetId: string;
  readonly code: "missing" | "unsafe" | "unsupported" | "inspection-failed";
  readonly message: string;
}

/** Result of inspecting and conditionally activating a schema-2 registry. */
export type UpgradeLegacyAssetRegistryResult =
  | { readonly status: "upgraded"; readonly registry: AssetRegistry; readonly manifest: ProjectManifest }
  | { readonly status: "not-required"; readonly registry: AssetRegistry }
  | { readonly status: "inspection-required"; readonly issues: readonly LegacyAssetUpgradeIssue[] }
  | { readonly status: "invalid"; readonly issues: readonly string[] }
  | Exclude<EnsureAssetRegistryResult, { readonly status: "ready" }>;

/** Input accepted when updating mutable non-rights asset metadata. */
export interface UpdateAssetMetadataInput extends AssetMutationInput {
  /** Optional stable clip length for video asset categories. */
  readonly clipLengthSeconds?: number;
  /** Replacement verified content identity when the frozen file changes. */
  readonly contentHash?: string;
  /** Replacement verified byte size when the frozen file changes. */
  readonly byteSize?: number;
  /** Replacement supported media type when known. */
  readonly mediaType?: string;
  /** Complete replacement intended-usage set when supplied. */
  readonly intendedUsages?: readonly AssetIntendedUsage[];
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
    | "invalid-content-hash"
    | "invalid-byte-size"
    | "unsupported-media-type"
    | "invalid-intended-usage"
    | "duplicate-intended-usage"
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
      readonly dependency: "workspace.loadProject" | "workspace.registerArtifact" | "fileReferences.inspectIdentity";
    }
  | {
      /** Discriminant indicating an injected dependency failed during execution. */
      readonly status: "dependency-failed";
      /** Dependency method that failed during asset registry preparation. */
      readonly dependency: "workspace.loadProject" | "workspace.registerArtifact" | "fileReferences.inspectIdentity";
      /** Safe diagnostic message from the failed dependency. */
      readonly message: string;
    };

/** Existing registry evidence and its registration snapshot; inspection never registers it. */
export type InspectAssetRegistryResult =
  | (Extract<EnsureAssetRegistryResult, { readonly status: "ready" }> & { readonly contentHash: string })
  | { readonly status: "missing" }
  | Exclude<EnsureAssetRegistryResult, { readonly status: "ready" }>;

/** Public asset rights registry service surface. */
export interface AssetRightsRegistryService {
  /** Capability name exposed for diagnostics and integration smoke tests. */
  readonly capability: "asset-rights-registry";
  /** Injected dependency bundle retained for deterministic tests and adapters. */
  readonly dependencies: AssetRightsRegistryDependencies;
  /** Reads existing registry evidence without initializing files or registering artifacts. */
  inspectAssetRegistry(input: AssetProjectInput): Promise<InspectAssetRegistryResult>;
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
  /** Inspects and atomically upgrades a readable schema-1 registry. */
  upgradeLegacyAssetRegistry(input: UpgradeLegacyAssetRegistryInput): Promise<UpgradeLegacyAssetRegistryResult>;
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
    async inspectAssetRegistry(input) {
      if (dependencies.workspace.loadProject === undefined) return { status: "dependency-missing", dependency: "workspace.loadProject" };
      const loaded = await runWorkspaceDependency("workspace.loadProject", () => dependencies.workspace.loadProject!(input));
      if (loaded.status === "dependency-failed") return loaded;
      if (loaded.status !== "loaded") return { status: "not-found", projectId: input.projectId };
      const existing = await readAssetRegistry(join(loaded.snapshot.projectPath, assetRegistryPath));
      if (existing.status !== "ready") return existing;
      if (existing.registry.projectId !== input.projectId) return { status: "invalid", issues: ["Asset registry belongs to a different project; restore the current project's registry."] };
      return { status: "ready", registry: existing.registry, contentHash: existing.contentHash, path: assetRegistryPath, projectPath: loaded.snapshot.projectPath, manifest: loaded.snapshot.manifest };
    },
    async ensureAssetRegistry(input) {
      return ensureAssetRegistry(dependencies, input);
    },
    async registerAsset(input) {
      return registerAsset(dependencies, input);
    },
    async upgradeLegacyAssetRegistry(input) {
      return upgradeLegacyAssetRegistry(dependencies, input);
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
    contentHash: input.contentHash,
    byteSize: input.byteSize,
    ...(input.mediaType === undefined ? {} : { mediaType: input.mediaType }),
    intendedUsages: [...input.intendedUsages],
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

async function upgradeLegacyAssetRegistry(
  dependencies: AssetRightsRegistryDependencies,
  input: UpgradeLegacyAssetRegistryInput
): Promise<UpgradeLegacyAssetRegistryResult> {
  if (dependencies.workspace.loadProject === undefined) {
    return { status: "dependency-missing", dependency: "workspace.loadProject" };
  }
  if (dependencies.workspace.registerArtifact === undefined) {
    return { status: "dependency-missing", dependency: "workspace.registerArtifact" };
  }
  if (dependencies.fileReferences.inspectIdentity === undefined) {
    return { status: "dependency-missing", dependency: "fileReferences.inspectIdentity" };
  }

  const loaded = await runWorkspaceDependency("workspace.loadProject", () => dependencies.workspace.loadProject!(input));
  if (loaded.status === "dependency-failed") return loaded;
  if (loaded.status !== "loaded") return { status: "not-found", projectId: input.projectId };

  const registryFilePath = join(loaded.snapshot.projectPath, assetRegistryPath);
  let previousRaw: string;
  let parsed: unknown;
  try {
    previousRaw = await readFile(registryFilePath, "utf8");
    parsed = JSON.parse(previousRaw);
  } catch (error) {
    return { status: "invalid", issues: [errorMessage(error)] };
  }

  const inspected = inspectAssetRegistry(parsed);
  if (inspected.status === "invalid") return inspected;
  if (inspected.status === "current") return { status: "not-required", registry: inspected.registry };

  const identityByAssetId = new Map<string, Extract<AssetFileIdentityInspectionResult, { readonly status: "verified" }>>();
  const inspectionIssues: LegacyAssetUpgradeIssue[] = [];
  for (const asset of Object.values(inspected.registry.assets)) {
    try {
      const identity = await dependencies.fileReferences.inspectIdentity({
        projectPath: loaded.snapshot.projectPath,
        path: asset.reference.path
      });
      if (identity.status === "verified") identityByAssetId.set(asset.assetId, identity);
      else inspectionIssues.push({ assetId: asset.assetId, code: identity.status, message: identity.message });
    } catch (error) {
      inspectionIssues.push({ assetId: asset.assetId, code: "inspection-failed", message: errorMessage(error) });
    }
  }
  if (inspectionIssues.length > 0) return { status: "inspection-required", issues: inspectionIssues };

  const timestamp = dependencies.now();
  const candidate = upgradeLegacyRegistryCandidate(
    inspected.registry,
    identityByAssetId,
    input.intendedUsagesByAssetId,
    timestamp
  );
  const validation = validateAssetRegistry(candidate);
  if (!validation.valid) return { status: "invalid", issues: validation.issues };

  try {
    await atomicReplaceRegistry(registryFilePath, serializeAssetRegistry(validation.registry));
  } catch (error) {
    return { status: "invalid", issues: [errorMessage(error)] };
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
  if (registered.status === "dependency-failed" || registered.status !== "registered") {
    try {
      await atomicReplaceRegistry(registryFilePath, previousRaw);
    } catch (restoreError) {
      return {
        status: "dependency-failed",
        dependency: "workspace.registerArtifact",
        message: `${registered.status === "dependency-failed" ? registered.message : "artifact registration failed"}; registry restore failed: ${errorMessage(restoreError)}`
      };
    }
    return registered.status === "dependency-failed"
      ? registered
      : { status: "not-found", projectId: input.projectId };
  }

  return { status: "upgraded", registry: validation.registry, manifest: registered.manifest };
}

function upgradeLegacyRegistryCandidate(
  legacy: LegacyAssetRegistry,
  identities: ReadonlyMap<string, Extract<AssetFileIdentityInspectionResult, { readonly status: "verified" }>>,
  intendedUsagesByAssetId: Readonly<Record<string, readonly AssetIntendedUsage[]>>,
  timestamp: string
): unknown {
  return {
    ...legacy,
    schemaVersion: assetRegistrySchemaVersion,
    assets: Object.fromEntries(
      Object.values(legacy.assets).map((asset) => {
        const identity = identities.get(asset.assetId);
        return [
          asset.assetId,
          {
            ...asset,
            ...(identity === undefined
              ? {}
              : {
                  contentHash: identity.contentHash,
                  byteSize: identity.byteSize,
                  ...(identity.mediaType === undefined ? {} : { mediaType: identity.mediaType })
                }),
            intendedUsages: intendedUsagesByAssetId[asset.assetId] ?? [],
            updatedAt: timestamp
          }
        ];
      })
    ),
    updatedAt: timestamp
  };
}

async function atomicReplaceRegistry(path: string, contents: string): Promise<void> {
  const temporaryPath = `${path}.upgrade.tmp`;
  await mkdir(dirname(path), { recursive: true });
  try {
    await writeFile(temporaryPath, contents, "utf8");
    await rename(temporaryPath, path);
  } catch (error) {
    await rm(temporaryPath, { force: true });
    throw error;
  }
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

  issues.push(...validateFrozenIdentityInput(input));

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
  const issues = validateExistingAssetMutation(existing, [
    ...validateClipLength(input.clipLengthSeconds),
    ...validateFrozenIdentityUpdate(input)
  ]);
  if (issues.length > 0 || existing === undefined) {
    return {
      status: "invalid",
      issues
    };
  }

  return persistAssetUpdate(dependencies, ensureResult, {
    ...existing,
    ...(input.clipLengthSeconds === undefined ? {} : { clipLengthSeconds: input.clipLengthSeconds }),
    ...(input.contentHash === undefined ? {} : { contentHash: input.contentHash }),
    ...(input.byteSize === undefined ? {} : { byteSize: input.byteSize }),
    ...(input.mediaType === undefined ? {} : { mediaType: input.mediaType }),
    ...(input.intendedUsages === undefined ? {} : { intendedUsages: [...input.intendedUsages] }),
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

function validateFrozenIdentityInput(input: {
  readonly contentHash: unknown;
  readonly byteSize: unknown;
  readonly mediaType?: unknown;
  readonly intendedUsages: unknown;
}): readonly AssetValidationIssue[] {
  return validateFrozenIdentityValues(input, false);
}

function validateFrozenIdentityUpdate(input: UpdateAssetMetadataInput): readonly AssetValidationIssue[] {
  return validateFrozenIdentityValues(input, true);
}

function validateFrozenIdentityValues(
  input: {
    readonly contentHash?: unknown;
    readonly byteSize?: unknown;
    readonly mediaType?: unknown;
    readonly intendedUsages?: unknown;
  },
  optional: boolean
): readonly AssetValidationIssue[] {
  const issues: AssetValidationIssue[] = [];
  if ((!optional || input.contentHash !== undefined) &&
      (typeof input.contentHash !== "string" || !/^sha256:[a-f0-9]{64}$/u.test(input.contentHash))) {
    issues.push({ field: "contentHash", code: "invalid-content-hash", message: "contentHash must be a SHA-256 content hash" });
  }
  if ((!optional || input.byteSize !== undefined) &&
      (typeof input.byteSize !== "number" || !Number.isSafeInteger(input.byteSize) || input.byteSize < 0)) {
    issues.push({ field: "byteSize", code: "invalid-byte-size", message: "byteSize must be a non-negative integer" });
  }
  if (input.mediaType !== undefined &&
      (typeof input.mediaType !== "string" || !/^(?:image|video)\/[a-z0-9][a-z0-9.+-]*$/u.test(input.mediaType))) {
    issues.push({ field: "mediaType", code: "unsupported-media-type", message: "mediaType must be a supported image or video MIME type" });
  }
  if (!optional || input.intendedUsages !== undefined) {
    if (!Array.isArray(input.intendedUsages) || input.intendedUsages.length === 0) {
      issues.push({ field: "intendedUsages", code: "invalid-intended-usage", message: "intendedUsages must contain at least one usage" });
    } else {
      const identities = new Set<string>();
      for (const usage of input.intendedUsages) {
        if (typeof usage !== "object" || usage === null ||
            !("sceneId" in usage) || typeof usage.sceneId !== "string" || usage.sceneId.length === 0 ||
            !("requirementId" in usage) || typeof usage.requirementId !== "string" || usage.requirementId.length === 0) {
          issues.push({ field: "intendedUsages", code: "invalid-intended-usage", message: "each intended usage requires sceneId and requirementId" });
          continue;
        }
        const identity = `${usage.sceneId}\u0000${usage.requirementId}`;
        if (identities.has(identity)) {
          issues.push({ field: "intendedUsages", code: "duplicate-intended-usage", message: "intendedUsages must not contain duplicate scene/requirement usage" });
        }
        identities.add(identity);
      }
    }
  }
  return issues;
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
      readonly contentHash: string;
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
      registry: validation.registry,
      contentHash: hashText(raw)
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
    schemaVersion: assetRegistrySchemaVersion,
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
