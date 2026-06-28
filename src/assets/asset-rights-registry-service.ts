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
import type { AssetRegistry } from "./index.js";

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
   * @param input - Registration input defined by the registration phase.
   * @returns Registered asset or structured validation result once implemented.
   */
  registerAsset(input: unknown): Promise<AssetOperationNotImplementedResult>;
  /**
   * Updates mutable asset metadata without losing rights or attribution context.
   *
   * @param input - Metadata mutation input defined by the update phase.
   * @returns Updated asset or structured validation result once implemented.
   */
  updateAssetMetadata(input: unknown): Promise<AssetOperationNotImplementedResult>;
  /**
   * Updates rights status, rights notes, attribution, and review state.
   *
   * @param input - Rights mutation input defined by the update phase.
   * @returns Updated rights state or structured validation result once implemented.
   */
  updateRights(input: unknown): Promise<AssetOperationNotImplementedResult>;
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
    async registerAsset() {
      return {
        status: "not-implemented",
        operation: "registerAsset"
      };
    },
    async updateAssetMetadata() {
      return {
        status: "not-implemented",
        operation: "updateAssetMetadata"
      };
    },
    async updateRights() {
      return {
        status: "not-implemented",
        operation: "updateRights"
      };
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
