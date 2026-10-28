/**
 * Owns the public workspace service factory that callers use instead of
 * composing internal project paths. This module delegates validation,
 * persistence, and recovery to deeper modules as those behaviors are added.
 */
import { access, copyFile, mkdir, readFile, readdir, rename, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { join } from "node:path";

import { workspaceManifestFileName } from "../filesystem/workspace-files.js";
import { hashManifest, hashText, serializeManifest } from "../schemas/manifest-serialization.js";
import { validateProjectManifest } from "../schemas/manifest.js";
import type {
  ApprovalReference,
  ArtifactReference,
  ManifestInvalidReason,
  ManifestRecoveryOption,
  ProjectManifest,
  ProjectSource,
  StageIssue,
  StageStatus
} from "../schemas/manifest.js";
import { loadProjectManifest } from "./project-loader.js";
import { writeProjectDocument } from "../filesystem/project-document-write.js";
import { createProjectVisualMutationCoordinator, type ProjectVisualMutationCoordinator } from "../visual-materialization/project-visual-mutation-coordinator.js";
import type { LoadedManifestVersion } from "./project-loader.js";

/** Dependencies used by the workspace service for deterministic tests. */
export interface WorkspaceServiceOptions {
  /** Root folder where project folders are created and discovered. */
  readonly workspaceRoot: string;
  /** Supplies stable project IDs; defaults to crypto random UUIDs. */
  readonly idGenerator?: () => string;
  /** Supplies ISO timestamps; defaults to the current wall-clock time. */
  readonly now?: () => string;
  /** Downstream stage dependencies keyed by upstream stage ID. */
  readonly downstreamDependencies?: Record<string, readonly string[]>;
  /** Shared process/filesystem coordination; nested owned registrations reuse their lease. */
  readonly mutations?: ProjectVisualMutationCoordinator;
}

/** Input accepted when creating a new project folder. */
export interface CreateProjectInput {
  /** Original topic or recent-news query used to create the project. */
  readonly source: ProjectSource;
}

/** Result returned after a project folder and manifest are created. */
export interface CreatedProject {
  /** Stable project identity stored in the manifest. */
  readonly projectId: string;
  /** Folder name selected under the workspace root. */
  readonly folderName: string;
  /** Absolute or process-relative path to the created project folder. */
  readonly projectPath: string;
  /** Initial manifest persisted to disk. */
  readonly manifest: ProjectManifest;
}

/** Summary of a valid project returned by workspace discovery. */
export interface ProjectSummary {
  /** Stable project identity from the manifest. */
  readonly projectId: string;
  /** Folder name under the workspace root. */
  readonly folderName: string;
  /** Absolute or process-relative path to the project folder. */
  readonly projectPath: string;
  /** Human-readable project title. */
  readonly title: string;
  /** Original source topic or recent-news query. */
  readonly source: ProjectSource;
  /** Last manifest update timestamp. */
  readonly updatedAt: string;
  /** Current status keyed by stage identifier. */
  readonly stageState: Record<string, StageStatus>;
}

/** Recovery status for a folder with invalid project metadata. */
export interface InvalidProjectSummary {
  /** Folder name under the workspace root. */
  readonly folderName: string;
  /** Absolute or process-relative path to the invalid project folder. */
  readonly projectPath: string;
  /** Machine-readable reason the project could not load. */
  readonly reason: ManifestInvalidReason;
  /** Recovery options callers can present to the operator. */
  readonly recoveryOptions: readonly ManifestRecoveryOption[];
}

/** Workspace discovery result split into valid and invalid project folders. */
export interface WorkspaceDiscovery {
  /** Valid loadable project summaries. */
  readonly projects: readonly ProjectSummary[];
  /** Invalid project folders with guided recovery status. */
  readonly invalidProjects: readonly InvalidProjectSummary[];
}

/** Input used to load a project without requiring callers to know folder paths. */
export interface LoadProjectInput {
  /** Stable project identifier to locate under the workspace root. */
  readonly projectId: string;
}

/** Validated loaded project snapshot preserved for conflict detection. */
export interface ProjectSnapshot {
  /** Absolute or process-relative project folder path. */
  readonly projectPath: string;
  /** Validated manifest at load time. */
  readonly manifest: ProjectManifest;
  /** Manifest version and hash metadata captured at load time. */
  readonly loadedVersion: LoadedManifestVersion;
  /** Last known valid manifest retained if later external edits fail. */
  readonly lastValidManifest: ProjectManifest;
}

/** Result returned by service-level project loading. */
export type LoadProjectResult =
  | {
      /** Discriminant indicating the project loaded successfully. */
      readonly status: "loaded";
      /** Validated project snapshot. */
      readonly snapshot: ProjectSnapshot;
    }
  | {
      /** Discriminant indicating no valid project with that ID was found. */
      readonly status: "not-found";
      /** Requested project ID. */
      readonly projectId: string;
    };

/** Input used to persist a stage status update. */
export interface UpdateStageStatusInput {
  /** Stable project identifier to update. */
  readonly projectId: string;
  /** Stable stage identifier to update or create. */
  readonly stageId: string;
  /** New stage status to persist. */
  readonly status: StageStatus;
  /** Optional issue metadata for blocked or failed states. */
  readonly issue?: StageIssue;
}

/** Result returned after a stage status update. */
export type UpdateStageStatusResult =
  | {
      /** Discriminant indicating the update was persisted. */
      readonly status: "updated";
      /** Updated manifest after persistence. */
      readonly manifest: ProjectManifest;
    }
  | {
      /** Discriminant indicating no matching project was found. */
      readonly status: "not-found";
      /** Requested project ID. */
      readonly projectId: string;
    };

/** Input used to register or update an artifact reference. */
export interface RegisterArtifactInput {
  /** Stable project identifier to update. */
  readonly projectId: string;
  /** Stage that owns or produced the artifact. */
  readonly stageId: string;
  /** Stable artifact identifier. */
  readonly artifactId: string;
  /** Project-relative artifact path. */
  readonly path: string;
  /** Domain artifact type such as research or script. */
  readonly type: string;
}

/** Result returned after artifact registration. */
export type RegisterArtifactResult =
  | {
      /** Discriminant indicating the artifact was persisted. */
      readonly status: "registered";
      /** Persisted artifact reference. */
      readonly artifact: ArtifactReference;
      /** Updated manifest after persistence. */
      readonly manifest: ProjectManifest;
    }
  | {
      /** Discriminant indicating the project was not found. */
      readonly status: "not-found";
      /** Requested project ID. */
      readonly projectId: string;
    }
  | {
      /** Discriminant indicating the artifact request was invalid. */
      readonly status: "invalid";
      /** Machine-readable validation reason. */
      readonly reason: "artifact-not-readable";
    };

/** Input used to remove active artifact registrations without deleting files. */
export interface UnregisterArtifactsInput {
  /** Stable project identifier to update. */
  readonly projectId: string;
  /** Stable artifact identities that must no longer be advertised as active. */
  readonly artifactIds: readonly string[];
}

/** Result returned after active artifact registrations are removed. */
export type UnregisterArtifactsResult =
  | { readonly status: "unregistered"; readonly artifactIds: readonly string[]; readonly manifest: ProjectManifest }
  | { readonly status: "not-found"; readonly projectId: string };

/** Input used to register an approval reference for an artifact. */
export interface RegisterApprovalInput {
  /** Stable project identifier to update. */
  readonly projectId: string;
  /** Stable approval identifier. */
  readonly approvalId: string;
  /** Workflow stage recording the approval. */
  readonly stageId: string;
  /** Artifact being approved. */
  readonly artifactId: string;
  /** Approved artifact version when the artifact is tracked outside manifest artifacts. */
  readonly artifactVersion?: number;
  /** Hash the caller believes is being approved. */
  readonly artifactHash: string;
  /** Human or agent approving the artifact reference. */
  readonly approver: string;
  /** Optional approval notes. */
  readonly notes?: string;
}

/** Result returned after approval registration. */
export type RegisterApprovalResult =
  | {
      /** Discriminant indicating approval was persisted. */
      readonly status: "registered";
      /** Persisted approval reference. */
      readonly approval: ApprovalReference;
      /** Updated manifest after persistence. */
      readonly manifest: ProjectManifest;
    }
  | {
      /** Discriminant indicating no matching project was found. */
      readonly status: "not-found";
      /** Requested project ID. */
      readonly projectId: string;
    }
  | {
      /** Discriminant indicating the approval request was invalid. */
      readonly status: "invalid";
      /** Machine-readable validation reason. */
      readonly reason: "artifact-not-found" | "artifact-hash-mismatch";
    };

/** Input used to detect external changes against a loaded snapshot. */
export interface DetectConflictsInput {
  /** Snapshot previously returned by loadProject. */
  readonly snapshot: ProjectSnapshot;
}

/** Structured conflict detected after a project was loaded. */
export type ProjectConflict =
  | {
      /** The active manifest changed on disk since the snapshot loaded. */
      readonly type: "external-manifest-change";
    }
  | {
      /** A registered artifact file changed from its manifest hash. */
      readonly type: "external-artifact-change";
      /** Affected artifact identifier. */
      readonly artifactId: string;
      /** Stage that owns the affected artifact. */
      readonly stageId: string;
    }
  | {
      /** Active metadata became invalid after the snapshot loaded. */
      readonly type: "invalid-external-metadata";
      /** Validation or parse reason from the active metadata. */
      readonly reason: ManifestInvalidReason;
    };

/** Result returned by conflict detection. */
export interface DetectConflictsResult {
  /** Conflicts discovered while comparing disk state to the snapshot. */
  readonly conflicts: readonly ProjectConflict[];
  /** Last valid manifest retained from the original loaded snapshot. */
  readonly lastValidManifest: ProjectManifest;
}

/** Input used to import a backup manifest into a project folder. */
export interface ImportBackupInput {
  /** Project folder receiving the backup as active metadata. */
  readonly projectPath: string;
  /** Path to the candidate backup manifest JSON file. */
  readonly backupManifestPath: string;
}

/** Result returned by backup import. */
export type ImportBackupResult =
  | {
      /** Discriminant indicating the backup became active metadata. */
      readonly status: "imported";
      /** Path where previous broken metadata was preserved, when present. */
      readonly preservedBrokenManifestPath: string;
    }
  | {
      /** Discriminant indicating the candidate backup was invalid. */
      readonly status: "invalid-backup";
      /** Reason the backup could not be imported. */
      readonly reason: "malformed-metadata" | "invalid-schema";
    };

/** Input used to create a repaired sibling project copy. */
export interface CreateRepairedCopyInput {
  /** Broken or incomplete project folder to copy recoverable files from. */
  readonly projectPath: string;
  /** Source metadata for the repaired manifest. */
  readonly source: ProjectSource;
  /** Recoverable project-relative artifact paths to copy into the repaired folder. */
  readonly artifactPaths?: readonly string[];
}

/** Result returned by repaired-copy creation. */
export interface CreateRepairedCopyResult {
  /** Discriminant indicating a repaired copy was created. */
  readonly status: "created";
  /** Stable project identity for the repaired copy. */
  readonly projectId: string;
  /** Folder name selected for the repaired copy. */
  readonly folderName: string;
  /** Path to the repaired project folder. */
  readonly projectPath: string;
  /** Valid manifest written into the repaired copy. */
  readonly manifest: ProjectManifest;
}

/** Minimal service surface established before behavior-specific tasks expand it. */
export interface WorkspaceService {
  /** Capability name exposed for diagnostics and integration smoke tests. */
  readonly capability: "project-workspace-manifest";
  /**
   * Creates an isolated project folder with an initial valid manifest.
   *
   * @param input - Source topic or recent-news query for the new project.
   * @returns Project identity, folder path, and persisted initial manifest.
   */
  createProject(input: CreateProjectInput): Promise<CreatedProject>;
  /**
   * Discovers valid project folders and invalid metadata under the workspace.
   *
   * @returns Valid summaries plus recoverable invalid project folders.
   */
  discoverProjects(): Promise<WorkspaceDiscovery>;
  /**
   * Loads a project by stable ID as a validated snapshot.
   *
   * @param input - Project identity to load.
   * @returns Loaded snapshot or not-found status.
   */
  loadProject(input: LoadProjectInput): Promise<LoadProjectResult>;
  /**
   * Persists a stage status update in the project manifest.
   *
   * @param input - Project, stage, status, and optional issue metadata.
   * @returns Updated manifest or not-found status.
   */
  updateStageStatus(input: UpdateStageStatusInput): Promise<UpdateStageStatusResult>;
  /**
   * Registers an artifact reference in the project manifest.
   *
   * @param input - Artifact identity, path, type, and owning stage.
   * @returns Persisted artifact reference or structured failure.
   */
  registerArtifact(input: RegisterArtifactInput): Promise<RegisterArtifactResult>;
  /**
   * Removes active manifest registrations while preserving historical files.
   *
   * @param input - Project and artifact identities to stop advertising.
   * @returns Updated manifest or project-not-found state.
   */
  unregisterArtifacts(input: UnregisterArtifactsInput): Promise<UnregisterArtifactsResult>;
  /**
   * Registers an approval reference for the current artifact version/hash.
   *
   * @param input - Approval identity and artifact hash being approved.
   * @returns Persisted approval or structured validation failure.
   */
  registerApproval(input: RegisterApprovalInput): Promise<RegisterApprovalResult>;
  /**
   * Detects external manifest or artifact changes after a project was loaded.
   *
   * @param input - Previously loaded project snapshot.
   * @returns Structured conflicts plus the preserved last valid manifest.
   */
  detectConflicts(input: DetectConflictsInput): Promise<DetectConflictsResult>;
  /**
   * Imports a validated backup manifest as active project metadata.
   *
   * @param input - Project folder and backup manifest path.
   * @returns Import success with preserved broken metadata path or rejection.
   */
  importBackup(input: ImportBackupInput): Promise<ImportBackupResult>;
  /**
   * Creates a repaired sibling project with valid metadata.
   *
   * @param input - Broken project folder and recoverable artifact paths.
   * @returns Created repaired project copy.
   */
  createRepairedCopy(input: CreateRepairedCopyInput): Promise<CreateRepairedCopyResult>;
}

/**
 * Creates a workspace service facade for project operations.
 *
 * @param options - Filesystem root and optional deterministic dependencies.
 * @returns A service object with the stable workspace capability identifier.
 */
export function createWorkspaceService(options: WorkspaceServiceOptions = { workspaceRoot: "." }): WorkspaceService {
  const idGenerator = options.idGenerator ?? randomUUID;
  const now = options.now ?? (() => new Date().toISOString());

  const service: WorkspaceService = {
    capability: "project-workspace-manifest",
    async createProject(input: CreateProjectInput): Promise<CreatedProject> {
      const projectId = idGenerator();
      const folderName = await nextAvailableFolderName(options.workspaceRoot, slugify(input.source.value));
      const projectPath = join(options.workspaceRoot, folderName);
      const timestamp = now();
      const manifest: ProjectManifest = {
        schemaVersion: 1,
        projectId,
        title: input.source.value,
        source: input.source,
        manifestVersion: 1,
        createdAt: timestamp,
        updatedAt: timestamp,
        stages: {
          source: {
            status: "ready",
            updatedAt: timestamp
          }
        },
        artifacts: {},
        approvals: {}
      };

      await mkdir(projectPath, { recursive: false });
      await writeFile(join(projectPath, workspaceManifestFileName), serializeManifest(manifest), "utf8");

      return {
        projectId,
        folderName,
        projectPath,
        manifest
      };
    },
    async discoverProjects(): Promise<WorkspaceDiscovery> {
      const entries = await readdir(options.workspaceRoot, { withFileTypes: true });
      const projects: ProjectSummary[] = [];
      const invalidProjects: InvalidProjectSummary[] = [];

      for (const entry of entries.filter((candidate) => candidate.isDirectory())) {
        const folderName = entry.name;
        const projectPath = join(options.workspaceRoot, folderName);
        if (!(await pathExists(join(projectPath, workspaceManifestFileName)))) {
          continue;
        }

        const loaded = await loadProjectManifest(projectPath);
        if (loaded.status === "loaded") {
          projects.push({
            projectId: loaded.manifest.projectId,
            folderName,
            projectPath,
            title: loaded.manifest.title,
            source: loaded.manifest.source,
            updatedAt: loaded.manifest.updatedAt,
            stageState: Object.fromEntries(
              Object.entries(loaded.manifest.stages).map(([stageId, stage]) => [stageId, stage.status])
            )
          });
        } else {
          invalidProjects.push({
            folderName,
            projectPath,
            reason: loaded.reason,
            recoveryOptions: loaded.recoveryOptions
          });
        }
      }

      projects.sort((left, right) => left.folderName.localeCompare(right.folderName));
      invalidProjects.sort((left, right) => left.folderName.localeCompare(right.folderName));

      return {
        projects,
        invalidProjects
      };
    },
    async loadProject(input: LoadProjectInput): Promise<LoadProjectResult> {
      const entries = await readdir(options.workspaceRoot, { withFileTypes: true });

      for (const entry of entries.filter((candidate) => candidate.isDirectory())) {
        const projectPath = join(options.workspaceRoot, entry.name);
        if (!(await pathExists(join(projectPath, workspaceManifestFileName)))) {
          continue;
        }

        const loaded = await loadProjectManifest(projectPath);
        if (loaded.status === "loaded" && loaded.manifest.projectId === input.projectId) {
          return {
            status: "loaded",
            snapshot: {
              projectPath,
              manifest: loaded.manifest,
              loadedVersion: loaded.loadedVersion,
              lastValidManifest: loaded.manifest
            }
          };
        }
      }

      return {
        status: "not-found",
        projectId: input.projectId
      };
    },
    async updateStageStatus(input: UpdateStageStatusInput): Promise<UpdateStageStatusResult> {
      const found = await findLoadedProjectById(options.workspaceRoot, input.projectId);
      if (found === undefined) {
        return {
          status: "not-found",
          projectId: input.projectId
        };
      }

      const timestamp = now();
      const manifest: ProjectManifest = {
        ...found.manifest,
        manifestVersion: found.manifest.manifestVersion + 1,
        updatedAt: timestamp,
        stages: {
          ...found.manifest.stages,
          [input.stageId]: {
            status: input.status,
            updatedAt: timestamp,
            ...(input.issue === undefined ? {} : { issue: input.issue })
          }
        }
      };

      await writeProjectDocument(join(found.projectPath, workspaceManifestFileName), serializeManifest(manifest));

      return {
        status: "updated",
        manifest
      };
    },
    async registerArtifact(input: RegisterArtifactInput): Promise<RegisterArtifactResult> {
      const found = await findLoadedProjectById(options.workspaceRoot, input.projectId);
      if (found === undefined) {
        return {
          status: "not-found",
          projectId: input.projectId
        };
      }

      let artifactContent: string;
      try {
        artifactContent = await readFile(join(found.projectPath, input.path), "utf8");
      } catch (error) {
        if (isNodeError(error) && error.code === "ENOENT") {
          return {
            status: "invalid",
            reason: "artifact-not-readable"
          };
        }
        throw error;
      }

      const timestamp = now();
      const previous = found.manifest.artifacts[input.artifactId];
      const artifactHash = hashText(artifactContent);
      if (
        previous !== undefined &&
        previous.stageId === input.stageId &&
        previous.path === input.path &&
        previous.type === input.type &&
        previous.hash === artifactHash
      ) {
        return {
          status: "registered",
          artifact: previous,
          manifest: found.manifest
        };
      }
      const artifact: ArtifactReference = {
        artifactId: input.artifactId,
        stageId: input.stageId,
        path: input.path,
        type: input.type,
        version: previous === undefined ? 1 : previous.version + 1,
        hash: artifactHash,
        createdAt: previous?.createdAt ?? timestamp,
        updatedAt: timestamp
      };
      const stages = markDownstreamStagesStale({
        stages: found.manifest.stages,
        approvals: found.manifest.approvals,
        changedArtifact: artifact,
        previousArtifact: previous,
        downstreamStages: options.downstreamDependencies?.[input.stageId] ?? [],
        timestamp
      });
      const manifest: ProjectManifest = {
        ...found.manifest,
        manifestVersion: found.manifest.manifestVersion + 1,
        updatedAt: timestamp,
        stages,
        artifacts: {
          ...found.manifest.artifacts,
          [input.artifactId]: artifact
        }
      };

      await writeProjectDocument(join(found.projectPath, workspaceManifestFileName), serializeManifest(manifest));

      return {
        status: "registered",
        artifact,
        manifest
      };
    },
    async unregisterArtifacts(input: UnregisterArtifactsInput): Promise<UnregisterArtifactsResult> {
      const found = await findLoadedProjectById(options.workspaceRoot, input.projectId);
      if (found === undefined) return { status: "not-found", projectId: input.projectId };
      const removed = new Set(input.artifactIds);
      const artifacts = Object.fromEntries(Object.entries(found.manifest.artifacts).filter(([artifactId]) => !removed.has(artifactId)));
      const timestamp = now();
      const manifest: ProjectManifest = {
        ...found.manifest,
        manifestVersion: found.manifest.manifestVersion + 1,
        updatedAt: timestamp,
        artifacts
      };
      await writeProjectDocument(join(found.projectPath, workspaceManifestFileName), serializeManifest(manifest));
      return { status: "unregistered", artifactIds: input.artifactIds, manifest };
    },
    async registerApproval(input: RegisterApprovalInput): Promise<RegisterApprovalResult> {
      const found = await findLoadedProjectById(options.workspaceRoot, input.projectId);
      if (found === undefined) {
        return {
          status: "not-found",
          projectId: input.projectId
        };
      }

      const artifact = found.manifest.artifacts[input.artifactId];
      if (artifact === undefined && input.artifactVersion === undefined) {
        return {
          status: "invalid",
          reason: "artifact-not-found"
        };
      }
      if (artifact !== undefined && input.artifactVersion === undefined && artifact.hash !== input.artifactHash) {
        return {
          status: "invalid",
          reason: "artifact-hash-mismatch"
        };
      }

      const timestamp = now();
      const approval: ApprovalReference = {
        approvalId: input.approvalId,
        stageId: input.stageId,
        artifactId: input.artifactId,
        artifactVersion: input.artifactVersion ?? artifact!.version,
        artifactHash: input.artifactVersion === undefined ? artifact!.hash : input.artifactHash,
        approver: input.approver,
        approvedAt: timestamp,
        ...(input.notes === undefined ? {} : { notes: input.notes })
      };
      const manifest: ProjectManifest = {
        ...found.manifest,
        manifestVersion: found.manifest.manifestVersion + 1,
        updatedAt: timestamp,
        approvals: {
          ...found.manifest.approvals,
          [input.approvalId]: approval
        }
      };

      await writeFile(join(found.projectPath, workspaceManifestFileName), serializeManifest(manifest), "utf8");

      return {
        status: "registered",
        approval,
        manifest
      };
    },
    async detectConflicts(input: DetectConflictsInput): Promise<DetectConflictsResult> {
      const conflicts: ProjectConflict[] = [];
      const activeManifest = await loadProjectManifest(input.snapshot.projectPath);

      if (activeManifest.status === "invalid") {
        conflicts.push({
          type: "invalid-external-metadata",
          reason: activeManifest.reason
        });
      } else if (hashManifest(activeManifest.manifest) !== input.snapshot.loadedVersion.manifestHash) {
        conflicts.push({ type: "external-manifest-change" });
      }

      for (const artifact of Object.values(input.snapshot.manifest.artifacts)) {
        try {
          const content = await readFile(join(input.snapshot.projectPath, artifact.path), "utf8");
          if (hashText(content) !== artifact.hash) {
            conflicts.push({
              type: "external-artifact-change",
              artifactId: artifact.artifactId,
              stageId: artifact.stageId
            });
          }
        } catch (error) {
          if (isNodeError(error) && error.code === "ENOENT") {
            conflicts.push({
              type: "external-artifact-change",
              artifactId: artifact.artifactId,
              stageId: artifact.stageId
            });
            continue;
          }
          throw error;
        }
      }

      return {
        conflicts,
        lastValidManifest: input.snapshot.lastValidManifest
      };
    },
    async importBackup(input: ImportBackupInput): Promise<ImportBackupResult> {
      const backupRaw = await readFile(input.backupManifestPath, "utf8");
      let parsed: unknown;
      try {
        parsed = JSON.parse(backupRaw);
      } catch {
        return {
          status: "invalid-backup",
          reason: "malformed-metadata"
        };
      }

      const validation = validateProjectManifest(parsed);
      if (!validation.valid) {
        return {
          status: "invalid-backup",
          reason: "invalid-schema"
        };
      }

      const manifestPath = join(input.projectPath, workspaceManifestFileName);
      const preservedBrokenManifestPath = join(input.projectPath, `project.json.broken-${safeTimestamp(now())}`);
      if (await pathExists(manifestPath)) {
        await rename(manifestPath, preservedBrokenManifestPath);
      }
      await writeFile(manifestPath, serializeManifest(validation.manifest), "utf8");

      return {
        status: "imported",
        preservedBrokenManifestPath
      };
    },
    async createRepairedCopy(input: CreateRepairedCopyInput): Promise<CreateRepairedCopyResult> {
      const originalFolderName = input.projectPath.split(/[\\/]/).filter(Boolean).at(-1) ?? "project";
      const folderName = await nextAvailableFolderName(options.workspaceRoot, `${originalFolderName}-repaired`);
      const projectPath = join(options.workspaceRoot, folderName);
      const timestamp = now();
      const manifest: ProjectManifest = {
        schemaVersion: 1,
        projectId: idGenerator(),
        title: input.source.value,
        source: input.source,
        manifestVersion: 1,
        createdAt: timestamp,
        updatedAt: timestamp,
        stages: {
          source: {
            status: "ready",
            updatedAt: timestamp
          }
        },
        artifacts: {},
        approvals: {}
      };

      await mkdir(projectPath, { recursive: false });
      for (const artifactPath of input.artifactPaths ?? []) {
        await copyFile(join(input.projectPath, artifactPath), join(projectPath, artifactPath));
      }
      await writeFile(join(projectPath, workspaceManifestFileName), serializeManifest(manifest), "utf8");

      return {
        status: "created",
        projectId: manifest.projectId,
        folderName,
        projectPath,
        manifest
      };
    }
  };
  const mutations = options.mutations ?? createProjectVisualMutationCoordinator();
  async function mutate<T>(projectId: string, operation: () => Promise<T>): Promise<T> {
    const found = await findLoadedProjectById(options.workspaceRoot, projectId);
    if (found === undefined) return operation();
    const result = await mutations.run({ projectPath: found.projectPath }, operation);
    if (result.status === "blocked") throw new Error(result.message);
    return result.value;
  }
  return { ...service,
    updateStageStatus: input => mutate(input.projectId, () => service.updateStageStatus(input)),
    async registerArtifact(input) {
      // Existing source/metadata reads re-register their current evidence. A
      // verified no-op performs no write and must remain usable beside a lease.
      const found = await findLoadedProjectById(options.workspaceRoot, input.projectId);
      const previous = found?.manifest.artifacts[input.artifactId];
      if (found !== undefined && previous?.stageId === input.stageId && previous.path === input.path && previous.type === input.type) {
        try {
          if (previous.hash === hashText(await readFile(join(found.projectPath, input.path), "utf8"))) return { status: "registered", artifact: previous, manifest: found.manifest };
        } catch { /* The guarded operation supplies the established read/storage result. */ }
      }
      return mutate(input.projectId, () => service.registerArtifact(input));
    },
    unregisterArtifacts: input => mutate(input.projectId, () => service.unregisterArtifacts(input)),
    registerApproval: input => mutate(input.projectId, () => service.registerApproval(input))
  };
}

async function findLoadedProjectById(
  workspaceRoot: string,
  projectId: string
): Promise<{ readonly projectPath: string; readonly manifest: ProjectManifest } | undefined> {
  const entries = await readdir(workspaceRoot, { withFileTypes: true });

  for (const entry of entries.filter((candidate) => candidate.isDirectory())) {
    const projectPath = join(workspaceRoot, entry.name);
    if (!(await pathExists(join(projectPath, workspaceManifestFileName)))) {
      continue;
    }

    const loaded = await loadProjectManifest(projectPath);
    if (loaded.status === "loaded" && loaded.manifest.projectId === projectId) {
      return {
        projectPath,
        manifest: loaded.manifest
      };
    }
  }

  return undefined;
}

async function nextAvailableFolderName(workspaceRoot: string, baseName: string): Promise<string> {
  let candidate = baseName || "project";
  let suffix = 2;

  while (await pathExists(join(workspaceRoot, candidate))) {
    candidate = `${baseName}-${suffix}`;
    suffix += 1;
  }

  return candidate;
}

async function pathExists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch (error) {
    if (isNodeError(error) && error.code === "ENOENT") {
      return false;
    }
    throw error;
  }
}

function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "project"
  );
}

function safeTimestamp(value: string): string {
  return value.replace(/[^0-9A-Za-z]+/g, "-").replace(/^-+|-+$/g, "");
}

function markDownstreamStagesStale(input: {
  readonly stages: ProjectManifest["stages"];
  readonly approvals: ProjectManifest["approvals"];
  readonly changedArtifact: ArtifactReference;
  readonly previousArtifact: ArtifactReference | undefined;
  readonly downstreamStages: readonly string[];
  readonly timestamp: string;
}): ProjectManifest["stages"] {
  if (
    input.previousArtifact === undefined ||
    input.previousArtifact.hash === input.changedArtifact.hash ||
    input.downstreamStages.length === 0
  ) {
    return input.stages;
  }

  const stages = { ...input.stages };
  for (const downstreamStageId of input.downstreamStages) {
    const stage = stages[downstreamStageId];
    const hasApproval = Object.values(input.approvals).some((approval) => approval.stageId === downstreamStageId);
    if (stage?.status !== "completed" && !hasApproval) {
      continue;
    }

    stages[downstreamStageId] = {
      status: "stale",
      updatedAt: input.timestamp,
      staleCauses: [
        {
          artifactId: input.changedArtifact.artifactId,
          stageId: input.changedArtifact.stageId,
          artifactVersion: input.changedArtifact.version,
          artifactHash: input.changedArtifact.hash
        }
      ]
    };
  }

  return stages;
}

function isNodeError(error: unknown): error is NodeJS.ErrnoException {
  return error instanceof Error && "code" in error;
}
