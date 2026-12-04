/**
 * Owns the public research/script/storyboard artifact service boundary. It
 * does not construct workspace, source, or handoff services, invoke AI tools,
 * or expose callers to project-local artifact file layout; callers inject
 * those boundaries.
 */
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

import type { ProjectManifest } from "../schemas/manifest.js";
import { hashText } from "../schemas/manifest-serialization.js";
import type { SourceRecord, SourceReadinessResult } from "../sources/index.js";
import type { WorkspaceService } from "../workspace/workspace-service.js";
import { writeProjectFileAtomically } from "../filesystem/atomic-project-file.js";
import { createProjectVisualMutationCoordinator } from "../visual-materialization/project-visual-mutation-coordinator.js";
import { hashArtifactSet, serializeArtifactSet, validateArtifactSet } from "./artifact-set.js";
import type {
  ArtifactApprovalChange,
  ArtifactApprovalMetadata,
  ArtifactApprovalMetadataReadResult,
  ArtifactApprovalStage,
  ArtifactEditOperation,
  ArtifactReadinessResult,
  ArtifactSetVersion,
  ArtifactValidationIssue,
  ClaimSourceLookupResult,
  ResearchScriptStoryboardArtifactSet
} from "./index.js";

/** Dependency that reads source collection state needed for artifact validation and readiness. */
export interface ArtifactSourceCollectionReader {
  /**
   * Reads project source records and source-readiness metadata.
   *
   * @param input - Project identity to inspect.
   * @returns Source records, source IDs, and approval/hash metadata or structured failure.
   */
  read(input: ArtifactProjectInput): Promise<ReadArtifactSourceCollectionResult>;
}

/** Dependency that reads imported handoff output without exposing handoff file layout. */
export interface ArtifactHandoffResultReader {
  /**
   * Reads a complete artifact-set-shaped handoff output for import.
   *
   * @param input - Project and handoff task identity to read.
   * @returns Parsed artifact-set-shaped data or structured failure.
   */
  readArtifactSet(input: ImportArtifactSetFromHandoffInput): Promise<ReadArtifactHandoffResult>;
}

/** Dependencies injected into the research/script/storyboard artifact service. */
export interface ResearchScriptStoryboardArtifactDependencies {
  /** Supplies stable artifact attempt or version identifiers. */
  readonly createId: () => string;
  /** Supplies ISO timestamps for deterministic persisted artifact records. */
  readonly now: () => string;
  /** Workspace service that owns project loading, manifest registration, and stale-stage updates. */
  readonly workspace: Pick<WorkspaceService, "capability"> & Partial<WorkspaceService>;
  /** Source collection boundary used for source ID validation and source-readiness checks. */
  readonly sourceCollectionReader: ArtifactSourceCollectionReader;
  /** Handoff boundary used to import structured research/script/storyboard task outputs. */
  readonly handoffResultReader: ArtifactHandoffResultReader;
}

/** Input used by artifact operations that target one project. */
export interface ArtifactProjectInput {
  /** Stable project identifier to operate on. */
  readonly projectId: string;
}

/** Input accepted when importing a supplied artifact set. */
export interface ImportArtifactSetInput extends ArtifactProjectInput {
  /** Candidate complete artifact set to validate and persist as active. */
  readonly artifactSet: ResearchScriptStoryboardArtifactSet;
  /** Internal coordinated producer publication. Both hooks run under the editorial publication queue. */
  readonly publication?: {
    readonly projectPath: string;
    readonly expectedVersion: Pick<ArtifactSetVersion, "version" | "hash"> | null;
    readonly prepare: (input: { readonly version: ArtifactSetVersion; readonly serialized: string }) => Promise<void>;
    readonly commit: () => Promise<void>;
  };
}

/** Input accepted when importing artifact data from a handoff task. */
export interface ImportArtifactSetFromHandoffInput extends ArtifactProjectInput {
  /** Stable handoff task identifier that produced the artifact set. */
  readonly taskId: string;
}

/** Input accepted when editing the active artifact set. */
export interface EditArtifactInput extends ArtifactProjectInput {
  /** Supported inline edit operation to apply to the active artifact set. */
  readonly edit: ArtifactEditOperation;
  /** Loaded bundle identity required for linked narration and supplied-image edits. */
  readonly expectedVersion?: Pick<ArtifactSetVersion, "version" | "hash">;
}

/** Input accepted when resolving one claim to source records. */
export interface LookupClaimSourcesInput extends ArtifactProjectInput {
  /** Stable claim identifier in the active source claims map. */
  readonly claimId: string;
}

/** Input accepted when reading current approval metadata for one artifact stage. */
export interface ReadArtifactApprovalMetadataInput extends ArtifactProjectInput {
  /** Approval-stage artifact whose current version/hash metadata should be returned. */
  readonly stage: ArtifactApprovalStage;
}

/** Source collection state returned by the injected source reader. */
export type ReadArtifactSourceCollectionResult =
  | {
      /** Discriminant indicating source state was read successfully. */
      readonly status: "read";
      /** Source IDs that artifact claim maps may reference. */
      readonly sourceIds: readonly string[];
      /** Source records available for claim-source lookup results. */
      readonly sourceRecords: readonly SourceRecord[];
      /** Current source collection hash used for stale-source readiness checks. */
      readonly sourceCollectionHash?: string;
      /** Approved source collection hash, when source readiness has been approved. */
      readonly approvedSourceCollectionHash?: string;
      /** Detailed source readiness buckets, when available. */
      readonly readiness?: SourceReadinessResult;
    }
  | {
      /** Discriminant indicating no source collection was available for the project. */
      readonly status: "not-found";
      /** Requested project ID. */
      readonly projectId: string;
    }
  | {
      /** Discriminant indicating source collection state was invalid. */
      readonly status: "invalid";
      /** Diagnostic messages from the source boundary. */
      readonly issues: readonly string[];
    };

/** Handoff artifact-set-shaped payload returned by the injected handoff reader. */
export type ReadArtifactHandoffResult =
  | {
      /** Discriminant indicating handoff output was read successfully. */
      readonly status: "read";
      /** Parsed artifact-set-shaped payload supplied by the handoff layer. */
      readonly artifactSet: unknown;
    }
  | {
      /** Discriminant indicating the handoff task or output was not found. */
      readonly status: "not-found";
      /** Requested task ID. */
      readonly taskId: string;
    }
  | {
      /** Discriminant indicating handoff output was malformed. */
      readonly status: "invalid";
      /** Diagnostic messages from the handoff boundary. */
      readonly issues: readonly string[];
    };

/** Placeholder result returned before behavior-specific tasks implement operations. */
export interface ArtifactOperationNotImplementedResult {
  /** Discriminant indicating the operation surface exists but behavior is pending. */
  readonly status: "not-implemented";
  /** Operation name that still needs its behavior-specific task. */
  readonly operation: string;
}

/** Result returned when ensuring the project-local artifact workspace exists. */
export type EnsureArtifactWorkspaceResult =
  | ArtifactWorkspace
  | {
      /** Discriminant indicating no matching project was found. */
      readonly status: "not-found";
      /** Requested project ID. */
      readonly projectId: string;
    }
  | {
      /** Discriminant indicating required workspace methods were not injected. */
      readonly status: "dependency-missing";
      /** Missing dependency method name. */
      readonly dependency: "workspace.loadProject";
    }
  | {
      /** Discriminant indicating an injected dependency failed during execution. */
      readonly status: "dependency-failed";
      /** Dependency method that failed during artifact workspace preparation. */
      readonly dependency: "workspace.loadProject";
      /** Safe diagnostic message from the failed dependency. */
      readonly message: string;
    };

/** Ready project-local artifact workspace references. */
export interface ArtifactWorkspace {
  /** Discriminant indicating the artifact workspace is available. */
  readonly status: "ready";
  /** Absolute or process-relative project folder path. */
  readonly projectPath: string;
  /** Project-relative active artifact bundle path. */
  readonly activePath: typeof artifactActivePath;
  /** Project-relative directory for previous valid active bundles. */
  readonly versionsDirectory: typeof artifactVersionsDirectory;
  /** Project-relative directory for failed import or edit attempts. */
  readonly failedAttemptsDirectory: typeof artifactFailedAttemptsDirectory;
  /** Stable artifact ID used when registering the active bundle. */
  readonly activeArtifactId: typeof artifactSetArtifactId;
  /** Workspace stage that owns the artifact bundle. */
  readonly stageId: typeof artifactStageId;
  /** Domain artifact type used in workspace manifest references. */
  readonly artifactType: typeof artifactSetArtifactType;
  /** Loaded project manifest before artifact import or edit mutation. */
  readonly manifest: ProjectManifest;
}

/** Persisted diagnostics for one rejected import or save attempt. */
interface FailedArtifactAttemptRecord {
  /** Stable attempt identifier generated by the service dependency. */
  readonly attemptId: string;
  /** ISO timestamp when validation rejected the candidate. */
  readonly attemptedAt: string;
  /** Candidate artifact set supplied by the caller for inspection. */
  readonly artifactSet: ResearchScriptStoryboardArtifactSet;
  /** Structured validation issues that prevented activation. */
  readonly issues: readonly ArtifactValidationIssue[];
  /** Latest previous valid active version retained for recovery, when present. */
  readonly previousValidVersion?: ArtifactSetVersion;
}

/** Result returned when importing or saving a complete artifact set. */
export type ImportArtifactSetResult =
  | {
      /** Discriminant indicating the artifact set was persisted as active. */
      readonly status: "imported";
      /** Active validated artifact set with version metadata. */
      readonly artifactSet: ResearchScriptStoryboardArtifactSet;
      /** Approval-stage metadata changes created by this accepted import. */
      readonly approvalChanges: readonly ArtifactApprovalChange[];
      /** Updated manifest after active bundle registration. */
      readonly manifest: ProjectManifest;
    }
  | {
      /** Discriminant indicating validation rejected the candidate artifact set. */
      readonly status: "invalid";
      /** Machine-readable artifact validation issues. */
      readonly issues: readonly ArtifactValidationIssue[];
      /** Latest previous valid version metadata, when available for preservation. */
      readonly previousValidVersion?: ArtifactSetVersion;
    }
  | Extract<EnsureArtifactWorkspaceResult, { readonly status: "not-found" | "dependency-missing" | "dependency-failed" }>
  | {
      /** Discriminant indicating required workspace methods were not injected. */
      readonly status: "dependency-missing";
      /** Missing dependency method name. */
      readonly dependency: "workspace.registerArtifact";
    }
  | {
      /** Discriminant indicating workspace artifact registration failed. */
      readonly status: "dependency-failed";
      /** Dependency method that failed during active artifact registration. */
      readonly dependency: "workspace.registerArtifact";
      /** Safe diagnostic message from the failed dependency. */
      readonly message: string;
    };

/** Result returned when loading the active artifact set. */
export type LoadActiveArtifactSetResult =
  | {
      /** Discriminant indicating the active artifact set was read and validated. */
      readonly status: "loaded";
      /** Validated active artifact set. */
      readonly artifactSet: ResearchScriptStoryboardArtifactSet;
    }
  | {
      /** Discriminant indicating no active artifact file exists yet. */
      readonly status: "not-found";
      /** Requested project ID. */
      readonly projectId: string;
    }
  | {
      /** Discriminant indicating active artifact state exists but is invalid. */
      readonly status: "invalid";
      /** Machine-readable validation or parse issues. */
      readonly issues: readonly ArtifactValidationIssue[];
      /** Latest previous valid version metadata, when available for recovery. */
      readonly previousValidVersion?: ArtifactSetVersion;
    }
  | Extract<EnsureArtifactWorkspaceResult, { readonly status: "dependency-missing" | "dependency-failed" }>;

/** Result returned after an inline artifact edit. */
export type EditArtifactResult =
  | {
      /** Discriminant indicating a supported edit was persisted. */
      readonly status: "edited";
      /** Updated active artifact set after the edit. */
      readonly artifactSet: ResearchScriptStoryboardArtifactSet;
      /** Approval-stage metadata changes created by this accepted edit. */
      readonly approvalChanges: readonly ArtifactApprovalChange[];
      /** Updated manifest after active artifact registration. */
      readonly manifest: ProjectManifest;
    }
  | {
      /** Discriminant indicating the edit was rejected. */
      readonly status: "invalid";
      /** Machine-readable validation or unsupported-path issues. */
      readonly issues: readonly ArtifactValidationIssue[];
      /** Latest previous valid version metadata, when available for preservation. */
      readonly previousValidVersion?: ArtifactSetVersion;
    }
  | Extract<LoadActiveArtifactSetResult, { readonly status: "not-found" | "dependency-missing" | "dependency-failed" }>
  | Extract<ImportArtifactSetResult, { readonly status: "dependency-missing" | "dependency-failed" }>;

/** Result returned when resolving a claim to project sources. */
export type LookupClaimSourcesResult =
  | {
      /** Discriminant indicating claim-source lookup completed. */
      readonly status: "resolved";
      /** Claim mapping, source records, evidence refs, and non-throwing lookup issues. */
      readonly result: ClaimSourceLookupResult;
    }
  | {
      /** Discriminant indicating the requested claim does not exist. */
      readonly status: "invalid";
      /** Machine-readable validation issues. */
      readonly issues: readonly ArtifactValidationIssue[];
    }
  | Extract<LoadActiveArtifactSetResult, { readonly status: "not-found" | "dependency-missing" | "dependency-failed" }>;

/** Result returned when computing artifact readiness. */
export type ReadArtifactReadinessResult = ArtifactReadinessResult;

/** Result returned when reading current approval metadata for one artifact stage. */
export type ReadArtifactApprovalMetadataResult =
  | ArtifactApprovalMetadataReadResult
  | Extract<LoadActiveArtifactSetResult, { readonly status: "dependency-missing" | "dependency-failed" }>;

/** Public research/script/storyboard artifact service surface. */
export interface ResearchScriptStoryboardArtifactService {
  /** Capability name exposed for diagnostics and integration smoke tests. */
  readonly capability: "research-script-storyboard-artifacts";
  /** Injected dependency bundle retained for deterministic tests and adapters. */
  readonly dependencies: ResearchScriptStoryboardArtifactDependencies;
  /**
   * Ensures project-local artifact directories and references are available.
   *
   * @param input - Project identity to prepare for artifact operations.
   * @returns Workspace paths or structured failure once implemented.
   */
  ensureArtifactWorkspace(input: ArtifactProjectInput): Promise<EnsureArtifactWorkspaceResult>;
  /**
   * Validates and imports a complete artifact set as active.
   *
   * @param input - Project identity and candidate artifact set.
   * @returns Imported active set, validation issues, or structured failure once implemented.
   */
  importArtifactSet(input: ImportArtifactSetInput): Promise<ImportArtifactSetResult>;
  /**
   * Imports a complete artifact set from an injected handoff result reader.
   *
   * @param input - Project identity and handoff task identifier.
   * @returns Imported active set, handoff failure, or validation issues once implemented.
   */
  importFromHandoff(input: ImportArtifactSetFromHandoffInput): Promise<ImportArtifactSetResult>;
  /**
   * Loads the current active artifact set without exposing file layout.
   *
   * @param input - Project identity to load.
   * @returns Active artifact set or structured invalid/not-found state once implemented.
   */
  loadActiveArtifactSet(input: ArtifactProjectInput): Promise<LoadActiveArtifactSetResult>;
  /**
   * Applies a supported inline edit to the active artifact set.
   *
   * @param input - Project identity and edit operation.
   * @returns Updated set or structured rejection once implemented.
   */
  editArtifact(input: EditArtifactInput): Promise<EditArtifactResult>;
  /**
   * Resolves an important claim to project source records and evidence references.
   *
   * @param input - Project identity and claim identifier.
   * @returns Claim-source lookup or structured failure once implemented.
   */
  lookupClaimSources(input: LookupClaimSourcesInput): Promise<LookupClaimSourcesResult>;
  /**
   * Computes artifact readiness for downstream approval and render stages.
   *
   * @param input - Project identity to inspect.
   * @returns Artifact readiness or structured failure once implemented.
   */
  readReadiness(input: ArtifactProjectInput): Promise<ReadArtifactReadinessResult>;
  /**
   * Reads current version/hash metadata for one approval-stage artifact.
   *
   * @param input - Project identity and approval-stage artifact to inspect.
   * @returns Current approval metadata, unavailable state, or structured dependency failure.
   */
  readApprovalMetadata(input: ReadArtifactApprovalMetadataInput): Promise<ReadArtifactApprovalMetadataResult>;
}

/**
 * Creates a research/script/storyboard artifact service with injected dependencies.
 *
 * @param dependencies - Boundary dependencies for deterministic artifact operations.
 * @returns Public artifact service with stable capability and operation surface.
 */
export function createResearchScriptStoryboardArtifactService(
  dependencies: ResearchScriptStoryboardArtifactDependencies
): ResearchScriptStoryboardArtifactService {
  return {
    capability: "research-script-storyboard-artifacts",
    dependencies,
    async ensureArtifactWorkspace(input) {
      return ensureArtifactWorkspace(dependencies, input);
    },
    async importArtifactSet(input) {
      return importArtifactSet(dependencies, input);
    },
    async importFromHandoff(input) {
      return importFromHandoff(dependencies, input);
    },
    async loadActiveArtifactSet(input) {
      return loadActiveArtifactSet(dependencies, input);
    },
    async editArtifact(input) {
      return editArtifact(dependencies, input);
    },
    async lookupClaimSources(input) {
      return lookupClaimSources(dependencies, input);
    },
    async readReadiness(input) {
      return readReadiness(dependencies, input);
    },
    async readApprovalMetadata(input) {
      return readApprovalMetadata(dependencies, input);
    }
  };
}

/** Project-relative root for all research/script/storyboard artifact data. */
const artifactRootDirectory = "artifacts/research-script-storyboard";

/** Project-relative active artifact bundle path used by import, load, edit, and readiness operations. */
export const artifactActivePath = `${artifactRootDirectory}/active.json`;

/** Project-relative directory that stores previous valid artifact bundle versions. */
export const artifactVersionsDirectory = `${artifactRootDirectory}/versions`;

/** Project-relative directory that stores rejected import and edit attempt diagnostics. */
const artifactFailedAttemptsDirectory = `${artifactRootDirectory}/failed-attempts`;

/** Stable manifest artifact ID for the active research/script/storyboard artifact bundle. */
const artifactSetArtifactId = "research-script-storyboard-artifacts";

/** Workspace stage ID that owns the artifact bundle and invalidates downstream stages. */
const artifactStageId = "artifacts";

/** Domain artifact type stored for the active artifact bundle in the workspace manifest. */
const artifactSetArtifactType = "research-script-storyboard-artifact-set";

/** Read-only production editorial access without source providers or handoff import dependencies. */
export function createEditorialArtifactReader(dependencies: Pick<ResearchScriptStoryboardArtifactDependencies, "workspace" | "sourceCollectionReader">): Pick<ResearchScriptStoryboardArtifactService, "loadActiveArtifactSet" | "readApprovalMetadata"> {
  return {
    loadActiveArtifactSet: (input) => loadActiveArtifactSet(dependencies, input, false),
    readApprovalMetadata: (input) => readApprovalMetadata(dependencies, input, false)
  };
}

async function ensureArtifactWorkspace(
  dependencies: Pick<ResearchScriptStoryboardArtifactDependencies, "workspace">,
  input: ArtifactProjectInput,
  initialize = true
): Promise<EnsureArtifactWorkspaceResult> {
  if (dependencies.workspace.loadProject === undefined) {
    return {
      status: "dependency-missing",
      dependency: "workspace.loadProject"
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

  if (initialize) {
    await mkdir(join(loaded.snapshot.projectPath, artifactVersionsDirectory), { recursive: true });
    await mkdir(join(loaded.snapshot.projectPath, artifactFailedAttemptsDirectory), { recursive: true });
  }

  return {
    status: "ready",
    projectPath: loaded.snapshot.projectPath,
    activePath: artifactActivePath,
    versionsDirectory: artifactVersionsDirectory,
    failedAttemptsDirectory: artifactFailedAttemptsDirectory,
    activeArtifactId: artifactSetArtifactId,
    stageId: artifactStageId,
    artifactType: artifactSetArtifactType,
    manifest: loaded.snapshot.manifest
  };
}

async function importArtifactSet(
  dependencies: ResearchScriptStoryboardArtifactDependencies,
  input: ImportArtifactSetInput,
  expectedVersion?: Pick<ArtifactSetVersion, "version" | "hash">
): Promise<ImportArtifactSetResult> {
  if (dependencies.workspace.registerArtifact === undefined) {
    return {
      status: "dependency-missing",
      dependency: "workspace.registerArtifact"
    };
  }

  const workspace = await ensureArtifactWorkspace(dependencies, input, input.publication === undefined);
  if (workspace.status !== "ready") {
    return workspace;
  }

  const sourceState = await dependencies.sourceCollectionReader.read(input);
  if (sourceState.status !== "read") {
    return {
      status: "invalid",
      issues: [
        {
          code: "unknown-source",
          field: "sourceCollection",
          message: "source collection must be readable before artifact import"
        }
      ]
    };
  }

  const publication = (pendingPublications.get(workspace.projectPath) ?? Promise.resolve()).then(async () => {
    const lease = await editorialPublicationMutations.run({ projectPath: workspace.projectPath },
      () => publishArtifactSet(dependencies, workspace, input, sourceState, expectedVersion));
    if (lease.status === "completed") return lease.value;
    return artifactEditConflict(lease.message);
  });
  const settled = publication.then(() => {}, () => {});
  pendingPublications.set(workspace.projectPath, settled);
  try {
    return await publication;
  } finally {
    if (pendingPublications.get(workspace.projectPath) === settled) pendingPublications.delete(workspace.projectPath);
  }
}

// Serialize the final identity check and version write after dependency reads finish.
const pendingPublications = new Map<string, Promise<void>>();
const editorialPublicationMutations = createProjectVisualMutationCoordinator();

async function publishArtifactSet(
  dependencies: ResearchScriptStoryboardArtifactDependencies,
  workspace: ArtifactWorkspace,
  input: ImportArtifactSetInput,
  sourceState: Extract<ReadArtifactSourceCollectionResult, { status: "read" }>,
  expectedVersion: Pick<ArtifactSetVersion, "version" | "hash"> | undefined
): Promise<ImportArtifactSetResult> {
  const coordinated = input.publication;
  const previousActiveArtifactSet = await readActiveArtifactSetForApprovalChanges(workspace);
  const previousActiveVersion = previousActiveArtifactSet?.version;
  if (coordinated !== undefined && (workspace.projectPath !== coordinated.projectPath ||
      (coordinated.expectedVersion === null ? previousActiveArtifactSet !== undefined
        : !matchesExpectedVersion(previousActiveArtifactSet, coordinated.expectedVersion)))) return artifactEditConflict();
  const previousValidVersion = previousActiveVersion ?? (coordinated === undefined ? readActiveVersionFromCandidate(input.artifactSet) : undefined);
  if (expectedVersion !== undefined && !matchesExpectedVersion(previousActiveArtifactSet, expectedVersion)) {
    return artifactEditConflict();
  }
  const validation = validateArtifactSet(input.artifactSet, {
    knownSourceIds: sourceState.sourceIds,
    ...(previousValidVersion === undefined ? {} : { previousValidVersion })
  });
  if (!validation.valid) {
    if (coordinated === undefined) await recordFailedAttempt(dependencies, workspace, input.artifactSet, validation.issues, validation.previousValidVersion);
    return {
      status: "invalid",
      issues: validation.issues,
      ...(validation.previousValidVersion === undefined ? {} : { previousValidVersion: validation.previousValidVersion })
    };
  }

  const timestamp = dependencies.now();
  const versionNumber = (previousValidVersion?.version ?? 0) + 1;
  const sourceBoundArtifactSet = {
    ...validation.artifactSet,
    ...(sourceState.sourceCollectionHash === undefined ? {} : { sourceCollectionHash: sourceState.sourceCollectionHash })
  };
  const version: ArtifactSetVersion = {
    version: versionNumber,
    hash: hashArtifactSet(sourceBoundArtifactSet),
    createdAt: timestamp,
    updatedAt: timestamp,
    artifactRef: artifactActivePath,
    active: true
  };
  const history = coordinated === undefined ? validation.artifactSet.versionHistory : previousActiveArtifactSet?.versionHistory ?? [];
  const versionHistory = [
    ...history.map((entry) => ({
      ...entry,
      active: false
    })),
    version
  ];
  const nextArtifactSet: ResearchScriptStoryboardArtifactSet = {
    ...sourceBoundArtifactSet,
    version,
    versionHistory,
    updatedAt: timestamp
  };

  const reuse = coordinated !== undefined && previousActiveVersion?.hash === version.hash &&
    matchesExpectedVersion(previousActiveArtifactSet, previousActiveVersion);
  const activeArtifactSet = reuse ? previousActiveArtifactSet! : nextArtifactSet;
  const activeVersion = reuse ? previousActiveVersion : version;
  const versionPath = `${workspace.versionsDirectory}/v${activeVersion.version}.json`;
  if (coordinated === undefined) {
    const serialized = serializeArtifactSet(activeArtifactSet);
    await writeFile(join(workspace.projectPath, workspace.activePath), serialized, "utf8");
    await writeFile(join(workspace.projectPath, versionPath), serialized, "utf8");
  } else {
    const serialized = reuse ? await readFile(join(workspace.projectPath, workspace.activePath), "utf8") : serializeArtifactSet(activeArtifactSet);
    await coordinated.prepare({ version: activeVersion, serialized });
    if (!reuse) await writeProjectFileAtomically(workspace.projectPath, workspace.activePath, serialized);
    // Rewrite the same version on retry to repair interruption between the two writes.
    await writeProjectFileAtomically(workspace.projectPath, versionPath, serialized);
  }

  const registered = await runWorkspaceDependency("workspace.registerArtifact", () =>
    dependencies.workspace.registerArtifact!({
      projectId: input.projectId,
      stageId: workspace.stageId,
      artifactId: workspace.activeArtifactId,
      path: workspace.activePath,
      type: workspace.artifactType
    })
  );
  if (registered.status === "dependency-failed") {
    return registered;
  }
  if (registered.status !== "registered") {
    return {
      status: "not-found",
      projectId: input.projectId
    };
  }
  await coordinated?.commit();

  return {
    status: "imported",
    artifactSet: activeArtifactSet,
    approvalChanges: createApprovalChanges(previousActiveArtifactSet, activeArtifactSet),
    manifest: registered.manifest
  };
}

async function importFromHandoff(
  dependencies: ResearchScriptStoryboardArtifactDependencies,
  input: ImportArtifactSetFromHandoffInput
): Promise<ImportArtifactSetResult> {
  const handoff = await dependencies.handoffResultReader.readArtifactSet(input);
  if (handoff.status === "not-found") {
    return {
      status: "not-found",
      projectId: input.projectId
    };
  }
  if (handoff.status === "invalid") {
    return {
      status: "invalid",
      issues: handoff.issues.map((issue) => ({
        code: "malformed-field",
        field: "handoffResult",
        message: issue
      }))
    };
  }

  const validation = validateArtifactSet(handoff.artifactSet);
  if (!validation.valid) {
    return {
      status: "invalid",
      issues: validation.issues,
      ...(validation.previousValidVersion === undefined ? {} : { previousValidVersion: validation.previousValidVersion })
    };
  }

  return importArtifactSet(dependencies, {
    projectId: input.projectId,
    artifactSet: validation.artifactSet
  });
}

async function loadActiveArtifactSet(
  dependencies: Pick<ResearchScriptStoryboardArtifactDependencies, "workspace" | "sourceCollectionReader">,
  input: ArtifactProjectInput,
  initialize = true
): Promise<LoadActiveArtifactSetResult> {
  const workspace = await ensureArtifactWorkspace(dependencies, input, initialize);
  if (workspace.status !== "ready") {
    return workspace.status === "not-found" ? { status: "not-found", projectId: input.projectId } : workspace;
  }

  const previousValidVersion = await readLatestVersionMetadata(workspace);
  let parsed: unknown;
  try {
    parsed = JSON.parse(await readFile(join(workspace.projectPath, workspace.activePath), "utf8"));
  } catch (error) {
    if (isNodeError(error) && error.code === "ENOENT") {
      return {
        status: "not-found",
        projectId: input.projectId
      };
    }
    if (error instanceof SyntaxError) {
      return {
        status: "invalid",
        issues: [
          {
            code: "malformed-field",
            field: "activePath",
            message: "active artifact set must contain valid JSON"
          }
        ],
        ...(previousValidVersion === undefined ? {} : { previousValidVersion })
      };
    }
    throw error;
  }

  const sourceState = await dependencies.sourceCollectionReader.read(input);
  const knownSourceIds = sourceState.status === "read" ? sourceState.sourceIds : [];
  const validation = validateArtifactSet(parsed, {
    knownSourceIds,
    ...(previousValidVersion === undefined ? {} : { previousValidVersion })
  });
  if (!validation.valid) {
    return {
      status: "invalid",
      issues: validation.issues,
      ...(validation.previousValidVersion === undefined ? {} : { previousValidVersion: validation.previousValidVersion })
    };
  }

  return {
    status: "loaded",
    artifactSet: validation.artifactSet
  };
}

async function editArtifact(
  dependencies: ResearchScriptStoryboardArtifactDependencies,
  input: EditArtifactInput
): Promise<EditArtifactResult> {
  const loaded = await loadActiveArtifactSet(dependencies, input);
  if (loaded.status !== "loaded") {
    return loaded;
  }

  const imageEdit = input.edit.field === "storyboard_scene_visual_requirement" && input.edit.value.kind === "supplied-image";
  if (((imageEdit || input.edit.field === "linked_scene_narration") && input.expectedVersion === undefined) ||
      (input.expectedVersion !== undefined && !matchesExpectedVersion(loaded.artifactSet, input.expectedVersion))) {
    return artifactEditConflict();
  }
  if (imageEdit && input.edit.field === "storyboard_scene_visual_requirement") {
    const scene = loaded.artifactSet.storyboard.scenes.find(candidate => candidate.sceneId === input.edit.path);
    if (scene !== undefined && scene.visualRequirement.requirementId !== input.edit.value.requirementId) {
      return { status: "invalid", issues: [{ code: "malformed-visual-requirement", sceneId: scene.sceneId, field: "visualRequirement.requirementId", message: "An image intent edit must preserve the scene's stable requirement identity." }] };
    }
  }

  const editResult = applyArtifactEdit(loaded.artifactSet, input.edit, dependencies.now());
  if (!editResult.valid) {
    return {
      status: "invalid",
      issues: editResult.issues,
      ...(loaded.artifactSet.version === undefined ? {} : { previousValidVersion: loaded.artifactSet.version })
    };
  }

  if (input.expectedVersion !== undefined && hashArtifactSet(editResult.artifactSet) === hashArtifactSet(loaded.artifactSet)) {
    if (dependencies.workspace.loadProject === undefined) return { status: "dependency-missing", dependency: "workspace.loadProject" };
    const project = await dependencies.workspace.loadProject(input);
    if (project.status !== "loaded") return { status: "not-found", projectId: input.projectId };
    return { status: "edited", artifactSet: loaded.artifactSet, approvalChanges: [], manifest: project.snapshot.manifest };
  }

  const imported = await importArtifactSet(dependencies, {
    projectId: input.projectId,
    artifactSet: editResult.artifactSet
  }, input.expectedVersion ?? loaded.artifactSet.version);
  if (imported.status === "imported") {
    return {
      status: "edited",
      artifactSet: imported.artifactSet,
      approvalChanges: imported.approvalChanges,
      manifest: imported.manifest
    };
  }
  return imported;
}

function matchesExpectedVersion(artifactSet: ResearchScriptStoryboardArtifactSet | undefined, expected: Pick<ArtifactSetVersion, "version" | "hash">): boolean {
  if (artifactSet?.version?.version !== expected.version || artifactSet.version.hash !== expected.hash) return false;
  if (hashArtifactSet(artifactSet) === expected.hash) return true;
  // Earlier imports calculated the version hash before adding the approved source binding.
  const { sourceCollectionHash, ...unbound } = artifactSet;
  return sourceCollectionHash !== undefined && hashArtifactSet(unbound) === expected.hash;
}

function artifactEditConflict(message = "The bundle changed since this edit was loaded. Refresh the storyboard and review the edit again."): Extract<EditArtifactResult, { status: "invalid" }> {
  return { status: "invalid", issues: [{ code: "artifact-edit-conflict", field: "expectedVersion", message }] };
}

async function lookupClaimSources(
  dependencies: ResearchScriptStoryboardArtifactDependencies,
  input: LookupClaimSourcesInput
): Promise<LookupClaimSourcesResult> {
  const loaded = await loadActiveArtifactSet(dependencies, input);
  if (loaded.status !== "loaded") {
    return loaded;
  }

  const claim = loaded.artifactSet.sourceClaimsMap.claims.find((candidate) => candidate.claimId === input.claimId);
  if (claim === undefined) {
    return {
      status: "invalid",
      issues: [
        {
          code: "ungrounded-claim",
          artifactKind: "source_claims_map",
          claimId: input.claimId,
          field: "sourceClaimsMap.claims",
          message: "claimId must identify an existing claim mapping"
        }
      ]
    };
  }

  const sourceState = await dependencies.sourceCollectionReader.read(input);
  const sourceRecords = sourceState.status === "read" ? sourceState.sourceRecords : [];
  const sourceRecordsById = new Map(sourceRecords.map((source) => [source.sourceId, source]));
  const issues = claim.sourceRefs.flatMap((sourceRef): ArtifactValidationIssue[] =>
    sourceRecordsById.has(sourceRef.sourceId)
      ? []
      : [
          {
            code: "unknown-source",
            artifactKind: "source_claims_map",
            claimId: claim.claimId,
            sourceId: sourceRef.sourceId,
            field: "sourceClaimsMap.claims.sourceRefs",
            message: `source ${sourceRef.sourceId} is not present in the project source collection`
          }
        ]
  );

  return {
    status: "resolved",
    result: {
      claimId: claim.claimId,
      claimText: claim.text,
      sourceRefs: claim.sourceRefs,
      sourceRecords: claim.sourceRefs.flatMap((sourceRef) => {
        const source = sourceRecordsById.get(sourceRef.sourceId);
        return source === undefined ? [] : [source];
      }),
      issues
    }
  };
}

async function readReadiness(
  dependencies: ResearchScriptStoryboardArtifactDependencies,
  input: ArtifactProjectInput
): Promise<ReadArtifactReadinessResult> {
  const loaded = await loadActiveArtifactSet(dependencies, input);
  if (loaded.status !== "loaded") {
    return {
      status: "blocked",
      issues:
        loaded.status === "invalid"
          ? loaded.issues
          : [
              {
                code: "missing-artifact",
                field: "activePath",
                message: "active artifact set must exist before readiness can be ready"
              }
            ],
      unresolvedBlockingFlags: []
    };
  }

  const sourceState = await dependencies.sourceCollectionReader.read(input);
  const sourceIssues: ArtifactValidationIssue[] = [];
  if (
    sourceState.status === "read" &&
    loaded.artifactSet.sourceCollectionHash !== undefined &&
    sourceState.approvedSourceCollectionHash !== undefined &&
    loaded.artifactSet.sourceCollectionHash !== sourceState.approvedSourceCollectionHash
  ) {
    sourceIssues.push({
      code: "stale-source-readiness",
      field: "sourceCollectionHash",
      message: "artifact set source collection hash does not match the approved source collection hash"
    });
  }
  if (sourceState.status !== "read") {
    sourceIssues.push({
      code: "stale-source-readiness",
      field: "sourceCollection",
      message: "source collection readiness must be readable before artifact readiness can be ready"
    });
  }

  const unresolvedBlockingFlags = loaded.artifactSet.reviewFlags.filter(
    (flag) => flag.blocking && flag.resolution.status === "unresolved"
  );
  const reviewIssues = unresolvedBlockingFlags.map((flag): ArtifactValidationIssue => ({
    code: "invalid-review-flag",
    artifactKind: flag.artifactKind,
    field: flag.path,
    claimId: flag.claimId,
    message: flag.message
  }));
  const issues = [...sourceIssues, ...reviewIssues];

  return {
    status: sourceIssues.length > 0 ? "stale" : issues.length > 0 ? "blocked" : "ready",
    version: loaded.artifactSet.version,
    issues,
    unresolvedBlockingFlags
  };
}

async function readApprovalMetadata(
  dependencies: Pick<ResearchScriptStoryboardArtifactDependencies, "workspace" | "sourceCollectionReader">,
  input: ReadArtifactApprovalMetadataInput,
  initialize = true
): Promise<ReadArtifactApprovalMetadataResult> {
  const loaded = await loadActiveArtifactSet(dependencies, input, initialize);
  if (loaded.status === "dependency-missing" || loaded.status === "dependency-failed") {
    return loaded;
  }
  if (loaded.status === "not-found") {
    return {
      status: "unavailable",
      stage: input.stage,
      reason: "not-found"
    };
  }
  if (loaded.status === "invalid") {
    return {
      status: "unavailable",
      stage: input.stage,
      reason: "invalid",
      issues: loaded.issues
    };
  }

  const metadata = createApprovalMetadata(loaded.artifactSet, input.stage);
  if (metadata === undefined) {
    return {
      status: "unavailable",
      stage: input.stage,
      reason: "missing-version"
    };
  }

  return {
    status: "available",
    metadata
  };
}

function applyArtifactEdit(
  artifactSet: ResearchScriptStoryboardArtifactSet,
  edit: ArtifactEditOperation,
  timestamp: string
):
  | { readonly valid: true; readonly artifactSet: ResearchScriptStoryboardArtifactSet }
  | { readonly valid: false; readonly issues: readonly ArtifactValidationIssue[] } {
  const next = cloneArtifactSet(artifactSet);
  const unsupported = (): { readonly valid: false; readonly issues: readonly ArtifactValidationIssue[] } => ({
    valid: false,
    issues: [
      {
        code: "unsupported-edit-path",
        artifactKind: edit.artifactKind,
        field: edit.path,
        message: "edit path is not supported for the requested artifact field"
      }
    ]
  });

  if (edit.field === "research_summary" && edit.artifactKind === "research_brief") {
    const summary = next.researchBrief.summaries.find((candidate) => candidate.summaryId === edit.path);
    if (summary === undefined) {
      return unsupported();
    }
    (summary as { text: string }).text = edit.value;
  } else if (edit.field === "script_section_text" && edit.artifactKind === "script") {
    const section = next.script.sections.find((candidate) => candidate.kind === edit.path);
    if (section === undefined) {
      return unsupported();
    }
    (section as { text: string }).text = edit.value;
  } else if (edit.field === "storyboard_scene_field" && edit.artifactKind === "storyboard") {
    const [sceneId, sceneField] = edit.path.split(".");
    const scene = next.storyboard.scenes.find((candidate) => candidate.sceneId === sceneId);
    if (
      scene === undefined ||
      (sceneField !== "visualDescription" && sceneField !== "narration" && sceneField !== "onScreenText" && sceneField !== "notes")
    ) {
      return unsupported();
    }
    (scene as Record<typeof sceneField, string>)[sceneField] = edit.value;
  } else if (edit.field === "linked_scene_narration") {
    const scene = next.storyboard.scenes.find((candidate) => candidate.sceneId === edit.path);
    const { narration, sections } = edit.value;
    if (scene === undefined || sections.length !== scene.scriptSectionIds.length ||
        sections.some((section, index) => section.kind !== scene.scriptSectionIds[index])) {
      return unsupported();
    }
    for (const replacement of sections) {
      const section = next.script.sections.find((candidate) => candidate.kind === replacement.kind);
      if (section === undefined) return unsupported();
      (section as { text: string }).text = replacement.text;
    }
    (scene as { narration: string }).narration = narration;
  } else if (edit.field === "storyboard_scene_script_sections") {
    const scene = next.storyboard.scenes.find((candidate) => candidate.sceneId === edit.path);
    if (scene === undefined) return unsupported();
    (scene as { scriptSectionIds: typeof edit.value }).scriptSectionIds = [...edit.value];
  } else if (edit.field === "storyboard_scene_visual_requirement") {
    const scene = next.storyboard.scenes.find((candidate) => candidate.sceneId === edit.path);
    if (scene === undefined) return unsupported();
    (scene as { visualRequirement: typeof edit.value }).visualRequirement = structuredClone(edit.value);
    if (edit.value.kind === "supplied-image") (scene as { visualDescription: string }).visualDescription = edit.value.brief;
  } else if (edit.field === "claim_text" && edit.artifactKind === "source_claims_map") {
    const claim = next.sourceClaimsMap.claims.find((candidate) => candidate.claimId === edit.path);
    if (claim === undefined) {
      return unsupported();
    }
    (claim as { text: string }).text = edit.value;
  } else if (edit.field === "claim_notes" && edit.artifactKind === "source_claims_map") {
    const claim = next.sourceClaimsMap.claims.find((candidate) => candidate.claimId === edit.path);
    if (claim === undefined) {
      return unsupported();
    }
    (claim as { notes: string }).notes = edit.value;
  } else if (edit.field === "review_flag_resolution_notes") {
    const flag = next.reviewFlags.find((candidate) => candidate.flagId === edit.path);
    if (flag === undefined) {
      return unsupported();
    }
    (flag as { resolution: typeof flag.resolution }).resolution = {
      ...flag.resolution,
      status: "resolved",
      notes: edit.value,
      resolvedAt: timestamp
    };
  } else {
    return unsupported();
  }

  return {
    valid: true,
    artifactSet: next
  };
}

function cloneArtifactSet(artifactSet: ResearchScriptStoryboardArtifactSet): ResearchScriptStoryboardArtifactSet {
  return JSON.parse(JSON.stringify(artifactSet)) as ResearchScriptStoryboardArtifactSet;
}

function readActiveVersionFromCandidate(value: unknown): ArtifactSetVersion | undefined {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return undefined;
  }

  const versionHistory = (value as { readonly versionHistory?: unknown }).versionHistory;
  if (!Array.isArray(versionHistory)) {
    return undefined;
  }

  return versionHistory.find((version): version is ArtifactSetVersion => isArtifactSetVersion(version) && version.active);
}

function isArtifactSetVersion(value: unknown): value is ArtifactSetVersion {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }

  const candidate = value as Partial<ArtifactSetVersion>;
  return (
    typeof candidate.version === "number" &&
    typeof candidate.hash === "string" &&
    typeof candidate.createdAt === "string" &&
    typeof candidate.updatedAt === "string" &&
    typeof candidate.artifactRef === "string" &&
    typeof candidate.active === "boolean"
  );
}

async function readActiveArtifactSetForApprovalChanges(
  workspace: ArtifactWorkspace
): Promise<ResearchScriptStoryboardArtifactSet | undefined> {
  try {
    return JSON.parse(await readFile(join(workspace.projectPath, workspace.activePath), "utf8")) as ResearchScriptStoryboardArtifactSet;
  } catch (error) {
    if (error instanceof SyntaxError || (isNodeError(error) && error.code === "ENOENT")) {
      return undefined;
    }
    throw error;
  }
}

function createApprovalChanges(
  previous: ResearchScriptStoryboardArtifactSet | undefined,
  current: ResearchScriptStoryboardArtifactSet
): readonly ArtifactApprovalChange[] {
  return (["research_brief", "script", "storyboard"] as const).flatMap((stage): ArtifactApprovalChange[] => {
    const currentMetadata = createApprovalMetadata(current, stage);
    if (currentMetadata === undefined) {
      return [];
    }

    const previousMetadata = previous === undefined ? undefined : createApprovalMetadata(previous, stage);
    if (
      previousMetadata !== undefined &&
      previousMetadata.artifactHash === currentMetadata.artifactHash
    ) {
      return [];
    }

    return [
      {
        stage,
        ...(previousMetadata === undefined ? {} : { previous: previousMetadata }),
        current: currentMetadata
      }
    ];
  });
}

function createApprovalMetadata(
  artifactSet: ResearchScriptStoryboardArtifactSet,
  stage: ArtifactApprovalStage
): ArtifactApprovalMetadata | undefined {
  if (artifactSet.version === undefined) {
    return undefined;
  }

  return {
    stage,
    artifactId: artifactForApprovalStage(artifactSet, stage).metadata.artifactId,
    artifactVersion: artifactSet.version.version,
    artifactHash: hashApprovalStageArtifact(artifactSet, stage)
  };
}

function artifactForApprovalStage(
  artifactSet: ResearchScriptStoryboardArtifactSet,
  stage: ArtifactApprovalStage
): ResearchScriptStoryboardArtifactSet["researchBrief" | "script" | "storyboard"] {
  if (stage === "research_brief") {
    return artifactSet.researchBrief;
  }
  if (stage === "script") {
    return artifactSet.script;
  }
  return artifactSet.storyboard;
}

export function hashApprovalStageArtifact(artifactSet: ResearchScriptStoryboardArtifactSet, stage: ArtifactApprovalStage): string {
  return hashText(JSON.stringify(stripApprovalHashTransientFields(artifactForApprovalStage(artifactSet, stage))));
}

function stripApprovalHashTransientFields(value: unknown): unknown {
  if (value === null || typeof value !== "object") {
    return value;
  }

  if (Array.isArray(value)) {
    return value.map((item) => stripApprovalHashTransientFields(item));
  }

  const entries = Object.entries(value as Record<string, unknown>)
    .filter(([key]) => !key.endsWith("At"))
    .sort(([left], [right]) => left.localeCompare(right));
  return Object.fromEntries(entries.map(([key, nested]) => [key, stripApprovalHashTransientFields(nested)]));
}

async function readLatestVersionMetadata(workspace: ArtifactWorkspace): Promise<ArtifactSetVersion | undefined> {
  let entries: string[];
  try {
    entries = await readdir(join(workspace.projectPath, workspace.versionsDirectory));
  } catch (error) {
    if (isNodeError(error) && error.code === "ENOENT") {
      return undefined;
    }
    throw error;
  }

  const versionFiles = entries
    .map((entry) => ({ entry, version: /^v(\d+)\.json$/.exec(entry)?.[1] }))
    .filter((entry): entry is { readonly entry: string; readonly version: string } => entry.version !== undefined)
    .sort((left, right) => Number(right.version) - Number(left.version));

  for (const versionFile of versionFiles) {
    try {
      const parsed = JSON.parse(
        await readFile(join(workspace.projectPath, workspace.versionsDirectory, versionFile.entry), "utf8")
      ) as Partial<ResearchScriptStoryboardArtifactSet>;
      if (parsed.version !== undefined) {
        return parsed.version;
      }
    } catch (error) {
      if (!(error instanceof SyntaxError)) {
        throw error;
      }
    }
  }

  return undefined;
}

async function recordFailedAttempt(
  dependencies: ResearchScriptStoryboardArtifactDependencies,
  workspace: ArtifactWorkspace,
  artifactSet: ResearchScriptStoryboardArtifactSet,
  issues: readonly ArtifactValidationIssue[],
  previousValidVersion: ArtifactSetVersion | undefined
): Promise<void> {
  const attemptId = dependencies.createId();
  const attempt: FailedArtifactAttemptRecord = {
    attemptId,
    attemptedAt: dependencies.now(),
    artifactSet,
    issues,
    ...(previousValidVersion === undefined ? {} : { previousValidVersion })
  };
  await writeFile(
    join(workspace.projectPath, workspace.failedAttemptsDirectory, `${attemptId}.json`),
    `${JSON.stringify(attempt, null, 2)}\n`,
    "utf8"
  );
}

async function runWorkspaceDependency<Dependency extends "workspace.loadProject" | "workspace.registerArtifact", Result>(
  dependency: Dependency,
  run: () => Promise<Result>
): Promise<Result | { readonly status: "dependency-failed"; readonly dependency: Dependency; readonly message: string }> {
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

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Unknown dependency failure";
}

function isNodeError(error: unknown): error is NodeJS.ErrnoException {
  return error instanceof Error && "code" in error;
}

function notImplemented(operation: string): ArtifactOperationNotImplementedResult {
  return {
    status: "not-implemented",
    operation
  };
}
