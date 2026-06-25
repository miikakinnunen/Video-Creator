/**
 * Owns the minimal scriptable command entry point for workspace operations.
 * It does not parse process argv directly so tests and future backend callers
 * can exercise the same API without a browser UI.
 */
import { loadProjectManifest } from "../workspace/project-loader.js";
import { createWorkspaceService, type WorkspaceServiceOptions, type ProjectSnapshot } from "../workspace/workspace-service.js";
import type { ProjectSource, StageIssue, StageStatus } from "../schemas/manifest.js";

/** Command result returned by the scriptable workspace entry point. */
export interface WorkspaceCommandResult {
  /** Whether the command was recognized and completed. */
  readonly ok: boolean;
  /** Machine-readable result or error identifier. */
  readonly code: string;
  /** Structured operation-specific response data. */
  readonly data?: unknown;
}

/** Shared command options used to construct a workspace service. */
export type WorkspaceCommandOptions = Partial<WorkspaceServiceOptions>;

/** Input accepted by the scriptable workspace command entry point. */
export type WorkspaceCommandInput =
  | (WorkspaceCommandOptions & {
      /** Creates a new project. */
      readonly command: "create";
      /** Topic or recent-news query used to create the project. */
      readonly source: ProjectSource;
    })
  | (WorkspaceCommandOptions & {
      /** Discovers projects under a workspace root. */
      readonly command: "discover";
    })
  | (WorkspaceCommandOptions & {
      /** Loads a project by stable ID. */
      readonly command: "load";
      /** Project ID to load. */
      readonly projectId: string;
    })
  | {
      /** Validates a project folder manifest directly. */
      readonly command: "validate";
      /** Project folder path to validate. */
      readonly projectPath: string;
    }
  | (WorkspaceCommandOptions & {
      /** Updates a workflow stage status. */
      readonly command: "update-stage";
      /** Project ID to update. */
      readonly projectId: string;
      /** Stage ID to update. */
      readonly stageId: string;
      /** New stage status. */
      readonly status: StageStatus;
      /** Optional issue metadata. */
      readonly issue?: StageIssue;
    })
  | (WorkspaceCommandOptions & {
      /** Registers an artifact reference. */
      readonly command: "register-artifact";
      /** Project ID to update. */
      readonly projectId: string;
      /** Stage that owns the artifact. */
      readonly stageId: string;
      /** Stable artifact ID. */
      readonly artifactId: string;
      /** Project-relative artifact path. */
      readonly path: string;
      /** Artifact type. */
      readonly type: string;
    })
  | (WorkspaceCommandOptions & {
      /** Registers an approval reference. */
      readonly command: "register-approval";
      /** Project ID to update. */
      readonly projectId: string;
      /** Stable approval ID. */
      readonly approvalId: string;
      /** Stage recording approval. */
      readonly stageId: string;
      /** Artifact ID being approved. */
      readonly artifactId: string;
      /** Artifact hash being approved. */
      readonly artifactHash: string;
      /** Approver name. */
      readonly approver: string;
      /** Optional approval notes. */
      readonly notes?: string;
    })
  | (WorkspaceCommandOptions & {
      /** Detects conflicts for a previously loaded snapshot. */
      readonly command: "detect-conflicts";
      /** Previously loaded project snapshot. */
      readonly snapshot: ProjectSnapshot;
    })
  | (WorkspaceCommandOptions & {
      /** Imports a validated backup manifest. */
      readonly command: "import-backup";
      /** Project folder receiving the backup. */
      readonly projectPath: string;
      /** Backup manifest path. */
      readonly backupManifestPath: string;
    })
  | (WorkspaceCommandOptions & {
      /** Creates a repaired project copy. */
      readonly command: "create-repaired-copy";
      /** Broken project folder path. */
      readonly projectPath: string;
      /** Source metadata for repaired copy. */
      readonly source: ProjectSource;
      /** Recoverable artifact paths to copy. */
      readonly artifactPaths?: readonly string[];
    });

/**
 * Runs a workspace command through the scriptable entry point.
 *
 * @param input - Command and command-specific data.
 * @returns A structured placeholder result until behavior-specific commands
 * are implemented by later tasks.
 */
export async function runWorkspaceCommand(input?: WorkspaceCommandInput): Promise<WorkspaceCommandResult> {
  if (input === undefined) {
    return {
      ok: false,
      code: "command-not-provided"
    };
  }

  if (input.command === "validate") {
    return ok("validated", await loadProjectManifest(input.projectPath));
  }

  const service = createWorkspaceService({
    workspaceRoot: input.workspaceRoot ?? ".",
    idGenerator: input.idGenerator,
    now: input.now,
    downstreamDependencies: input.downstreamDependencies
  });

  switch (input.command) {
    case "create":
      return ok("created", await service.createProject({ source: input.source }));
    case "discover":
      return ok("discovered", await service.discoverProjects());
    case "load":
      return ok("loaded", await service.loadProject({ projectId: input.projectId }));
    case "update-stage":
      return ok(
        "stage-updated",
        await service.updateStageStatus({
          projectId: input.projectId,
          stageId: input.stageId,
          status: input.status,
          issue: input.issue
        })
      );
    case "register-artifact":
      return ok(
        "artifact-registered",
        await service.registerArtifact({
          projectId: input.projectId,
          stageId: input.stageId,
          artifactId: input.artifactId,
          path: input.path,
          type: input.type
        })
      );
    case "register-approval":
      return ok(
        "approval-registered",
        await service.registerApproval({
          projectId: input.projectId,
          approvalId: input.approvalId,
          stageId: input.stageId,
          artifactId: input.artifactId,
          artifactHash: input.artifactHash,
          approver: input.approver,
          notes: input.notes
        })
      );
    case "detect-conflicts":
      return ok("conflicts-detected", await service.detectConflicts({ snapshot: input.snapshot }));
    case "import-backup":
      return ok(
        "backup-imported",
        await service.importBackup({
          projectPath: input.projectPath,
          backupManifestPath: input.backupManifestPath
        })
      );
    case "create-repaired-copy":
      return ok(
        "repaired-copy-created",
        await service.createRepairedCopy({
          projectPath: input.projectPath,
          source: input.source,
          artifactPaths: input.artifactPaths
        })
      );
  }
}

function ok(code: string, data: unknown): WorkspaceCommandResult {
  return {
    ok: true,
    code,
    data
  };
}
