/**
 * Public package entry point for project workspace and manifest operations.
 * It re-exports stable APIs for callers and does not own persistence,
 * schema validation, or recovery behavior directly.
 */

/** Identifies the OpenSpec capability implemented by this package. */
export const workspaceModuleName = "project-workspace-manifest";

export { workspaceManifestFileName } from "./filesystem/workspace-files.js";
export { runWorkspaceCommand } from "./entrypoint/workspace-command.js";
export { loadProjectManifest } from "./workspace/project-loader.js";
export { hashManifest, serializeManifest } from "./schemas/manifest-serialization.js";
export { manifestSchemaVersion, validateProjectManifest } from "./schemas/manifest.js";
export { createWorkspaceService } from "./workspace/workspace-service.js";
export type { WorkspaceCommandResult } from "./entrypoint/workspace-command.js";
export type { LoadProjectManifestResult, LoadedManifestVersion } from "./workspace/project-loader.js";
export type { ProjectManifest, ProjectStage, ArtifactReference, ApprovalReference } from "./schemas/manifest.js";
export type {
  CreatedProject,
  CreateProjectInput,
  CreateRepairedCopyInput,
  CreateRepairedCopyResult,
  DetectConflictsInput,
  DetectConflictsResult,
  ImportBackupInput,
  ImportBackupResult,
  InvalidProjectSummary,
  LoadProjectInput,
  LoadProjectResult,
  ProjectSnapshot,
  ProjectConflict,
  ProjectSummary,
  RegisterApprovalInput,
  RegisterApprovalResult,
  RegisterArtifactInput,
  RegisterArtifactResult,
  UpdateStageStatusInput,
  UpdateStageStatusResult,
  WorkspaceDiscovery,
  WorkspaceService,
  WorkspaceServiceOptions
} from "./workspace/workspace-service.js";
