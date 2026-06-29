/**
 * Owns the public agent skill handoff service boundary. It does not construct
 * workspace services, invoke AI tools, validate full task-family schemas, or
 * expose callers to the internal task file layout; callers inject boundaries.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

import type { ArtifactReference } from "../schemas/manifest.js";
import type { WorkspaceService } from "../workspace/workspace-service.js";
import {
  serializeAgentHandoffArtifact,
  validateAgentHandoffRequest,
  validateAgentHandoffResult,
  validateAgentHandoffStatus
} from "./agent-handoff-artifact.js";
import type {
  AgentHandoffRecoveryChoice,
  AgentHandoffRequest,
  AgentHandoffResult,
  AgentHandoffRerunInstruction,
  AgentHandoffStatus,
  AgentHandoffValidationIssue,
  AgentHandoffValidationState
} from "./index.js";
import { agentHandoffSchemaVersion } from "./index.js";

/** Dependency that checks project-local handoff and artifact references. */
export interface AgentHandoffFileReferenceChecker {
  /**
   * Checks whether a project-relative reference exists.
   *
   * @param input - Project path and project-relative path to inspect.
   * @returns True when the reference can be resolved.
   */
  exists(input: AgentHandoffFileReferenceCheckInput): Promise<boolean>;
}

/** Input accepted by the injected handoff file-reference checker. */
export interface AgentHandoffFileReferenceCheckInput {
  /** Absolute or process-relative project folder path. */
  readonly projectPath: string;
  /** Project-relative path to inspect. */
  readonly path: string;
}

/** Optional schema validation boundary for structured JSON skill outputs. */
export interface AgentHandoffSchemaValidator {
  /**
   * Validates parsed structured JSON output against a schema ID.
   *
   * @param input - Schema ID, output ID, and parsed JSON data to validate.
   * @returns Valid, invalid, or warning validation state.
   */
  validate(input: AgentHandoffSchemaValidationInput): AgentHandoffValidationState | Promise<AgentHandoffValidationState>;
}

/** Input accepted by the optional schema validation boundary. */
export interface AgentHandoffSchemaValidationInput {
  /** Schema identifier declared by the expected structured JSON output. */
  readonly schemaId: string;
  /** Output declaration identifier being validated. */
  readonly outputId: string;
  /** Parsed JSON value supplied by a skill output. */
  readonly data: unknown;
}

/** Dependencies injected into the agent skill handoff service. */
export interface AgentSkillHandoffDependencies {
  /** Supplies stable task and artifact IDs. */
  readonly createId: () => string;
  /** Supplies ISO timestamps for deterministic handoff records. */
  readonly now: () => string;
  /** Workspace service that owns project loading and manifest updates. */
  readonly workspace: Pick<WorkspaceService, "capability"> & Partial<WorkspaceService>;
  /** File-reference boundary used for project-local input and output checks. */
  readonly fileReferences: AgentHandoffFileReferenceChecker;
  /** Optional task-family schema validator for structured JSON outputs. */
  readonly schemaValidator?: AgentHandoffSchemaValidator;
}

/** Input used by handoff operations that target one project. */
export interface AgentHandoffProjectInput {
  /** Stable project identifier to operate on. */
  readonly projectId: string;
}

/** Input accepted when creating a handoff task request. */
export interface CreateAgentHandoffTaskInput extends AgentHandoffProjectInput {
  /** Request data to persist once creation behavior is implemented. */
  readonly request: Omit<AgentHandoffRequest, "schemaVersion" | "taskId" | "createdAt" | "updatedAt" | "statusRef">;
}

/** Input accepted when reading or mutating one handoff task. */
export interface AgentHandoffTaskInput extends AgentHandoffProjectInput {
  /** Stable task identifier under the project-local handoff tree. */
  readonly taskId: string;
}

/** Input accepted when importing explicit skill outputs. */
export interface ImportAgentHandoffOutputInput extends AgentHandoffTaskInput {
  /** Project-relative output references supplied by a skill or operator. */
  readonly outputRefs: readonly string[];
}

/** Input accepted when recording a recovery choice. */
export interface RecordAgentHandoffRecoveryChoiceInput extends AgentHandoffTaskInput {
  /** Recovery choice to persist once recovery behavior is implemented. */
  readonly recovery: AgentHandoffRecoveryChoice;
}

/** Placeholder result returned before behavior-specific tasks implement operations. */
export interface AgentHandoffOperationNotImplementedResult {
  /** Discriminant indicating the operation surface exists but behavior is pending. */
  readonly status: "not-implemented";
  /** Operation name that still needs its behavior-specific task. */
  readonly operation: string;
}

/** Ready task workspace references under the project-local handoff tree. */
export interface AgentHandoffTaskWorkspace {
  /** Discriminant indicating the task workspace is available. */
  readonly status: "ready";
  /** Absolute or process-relative project folder path. */
  readonly projectPath: string;
  /** Stable task identifier. */
  readonly taskId: string;
  /** Project-relative directory containing task handoff files. */
  readonly taskDirectory: string;
  /** Project-relative request JSON file path. */
  readonly requestPath: string;
  /** Project-relative status JSON file path. */
  readonly statusPath: string;
  /** Project-relative active result JSON file path. */
  readonly resultPath: string;
  /** Project-relative directory for declared Markdown companions. */
  readonly companionsDirectory: string;
  /** Project-relative directory for declared structured outputs. */
  readonly outputsDirectory: string;
  /** Project-relative directory for failed import attempts. */
  readonly attemptsDirectory: string;
  /** Project-relative directory for versioned valid result sets. */
  readonly versionsDirectory: string;
}

/** Result returned by task workspace preparation. */
export type EnsureAgentHandoffTaskWorkspaceResult =
  | AgentHandoffTaskWorkspace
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
      /** Dependency method that failed during handoff workspace preparation. */
      readonly dependency: "workspace.loadProject" | "workspace.registerArtifact" | "fileReferences.exists";
      /** Safe diagnostic message from the failed dependency. */
      readonly message: string;
    };

/** Result returned when creating a handoff task request. */
export type CreateAgentHandoffTaskResult =
  | {
      /** Discriminant indicating the request, status, and initial result were persisted. */
      readonly status: "created";
      /** Persisted request file content. */
      readonly request: AgentHandoffRequest;
      /** Persisted independent pending task status. */
      readonly taskStatus: AgentHandoffStatus;
      /** Persisted initial missing result record. */
      readonly result: AgentHandoffResult;
    }
  | {
      /** Discriminant indicating request validation failed before persistence. */
      readonly status: "invalid";
      /** Machine-readable validation issues explaining why creation was rejected. */
      readonly issues: readonly AgentHandoffValidationIssue[];
    }
  | Extract<EnsureAgentHandoffTaskWorkspaceResult, { readonly status: "not-found" | "dependency-missing" | "dependency-failed" }>;

/** Result returned when reading an independent handoff status. */
export type ReadAgentHandoffStatusResult =
  | {
      /** Discriminant indicating status was read successfully. */
      readonly status: "read";
      /** Persisted task status. */
      readonly taskStatus: AgentHandoffStatus;
    }
  | {
      /** Discriminant indicating no task status file exists for the task ID. */
      readonly status: "not-found";
      /** Requested task ID. */
      readonly taskId: string;
    }
  | {
      /** Discriminant indicating the status file exists but is malformed or invalid. */
      readonly status: "invalid";
      /** Machine-readable validation issues or parse diagnostics. */
      readonly issues: readonly AgentHandoffValidationIssue[];
    }
  | Extract<EnsureAgentHandoffTaskWorkspaceResult, { readonly status: "not-found" | "dependency-missing" | "dependency-failed" }>;

/** Result returned when reading an imported handoff result. */
export type ReadAgentHandoffResult =
  | {
      /** Discriminant indicating result was read successfully. */
      readonly status: "read";
      /** Persisted task result. */
      readonly result: AgentHandoffResult;
    }
  | {
      /** Discriminant indicating no task result file exists for the task ID. */
      readonly status: "not-found";
      /** Requested task ID. */
      readonly taskId: string;
    }
  | {
      /** Discriminant indicating the result file exists but is malformed or invalid. */
      readonly status: "invalid";
      /** Machine-readable validation issues or parse diagnostics. */
      readonly issues: readonly AgentHandoffValidationIssue[];
    }
  | Extract<EnsureAgentHandoffTaskWorkspaceResult, { readonly status: "not-found" | "dependency-missing" | "dependency-failed" }>;

/** Result returned when importing explicit skill outputs. */
export type ImportAgentHandoffOutputResult = AgentHandoffOperationNotImplementedResult;

/** Result returned when generating rerun instructions. */
export type GenerateAgentHandoffRerunInstructionResult =
  | {
      /** Discriminant indicating rerun instructions were generated. */
      readonly status: "generated";
      /** Structured rerun instructions for the target skill. */
      readonly instruction: AgentHandoffRerunInstruction;
    }
  | AgentHandoffOperationNotImplementedResult;

/** Result returned when recording a recovery choice. */
export type RecordAgentHandoffRecoveryChoiceResult = AgentHandoffOperationNotImplementedResult;

/** Public agent skill handoff service surface. */
export interface AgentSkillHandoffService {
  /** Capability name exposed for diagnostics and integration smoke tests. */
  readonly capability: "agent-skill-handoff";
  /** Injected dependency bundle retained for deterministic tests and adapters. */
  readonly dependencies: AgentSkillHandoffDependencies;
  /**
   * Ensures a project-local task workspace is available.
   *
   * @param input - Project identity and task identity to prepare.
   * @returns Task workspace details or structured failure once implemented.
   */
  ensureTaskWorkspace(input: AgentHandoffTaskInput): Promise<EnsureAgentHandoffTaskWorkspaceResult>;
  /**
   * Creates a project-local handoff task request.
   *
   * @param input - Project identity and task request details.
   * @returns Persisted request or structured validation issues once implemented.
   */
  createTaskRequest(input: CreateAgentHandoffTaskInput): Promise<CreateAgentHandoffTaskResult>;
  /**
   * Reads the independent status file for one handoff task.
   *
   * @param input - Project identity and task identifier.
   * @returns Task status or not-found state once implemented.
   */
  readTaskStatus(input: AgentHandoffTaskInput): Promise<ReadAgentHandoffStatusResult>;
  /**
   * Reads the active result file for one handoff task.
   *
   * @param input - Project identity and task identifier.
   * @returns Task result or not-found state once implemented.
   */
  readTaskResult(input: AgentHandoffTaskInput): Promise<ReadAgentHandoffResult>;
  /**
   * Imports explicit structured JSON and Markdown companion outputs.
   *
   * @param input - Project, task, and output references to import.
   * @returns Imported result or validation state once implemented.
   */
  importTaskOutput(input: ImportAgentHandoffOutputInput): Promise<ImportAgentHandoffOutputResult>;
  /**
   * Generates rerun instructions for a task.
   *
   * @param input - Project identity and task identifier.
   * @returns Structured rerun instructions once implemented.
   */
  generateRerunInstruction(input: AgentHandoffTaskInput): Promise<GenerateAgentHandoffRerunInstructionResult>;
  /**
   * Records a recovery choice for a failed or warning task state.
   *
   * @param input - Project, task, and recovery choice details.
   * @returns Persisted recovery state once implemented.
   */
  recordRecoveryChoice(input: RecordAgentHandoffRecoveryChoiceInput): Promise<RecordAgentHandoffRecoveryChoiceResult>;
}

/**
 * Creates an agent skill handoff service with injected dependencies.
 *
 * @param dependencies - Boundary dependencies for deterministic handoff operations.
 * @returns Public handoff service with stable capability and operation surface.
 */
export function createAgentSkillHandoffService(
  dependencies: AgentSkillHandoffDependencies
): AgentSkillHandoffService {
  return {
    capability: "agent-skill-handoff",
    dependencies,
    async ensureTaskWorkspace(input) {
      return ensureTaskWorkspace(dependencies, input);
    },
    async createTaskRequest(input) {
      return createTaskRequest(dependencies, input);
    },
    async readTaskStatus(input) {
      return readTaskStatus(dependencies, input);
    },
    async readTaskResult(input) {
      return readTaskResult(dependencies, input);
    },
    async importTaskOutput() {
      return notImplemented("importTaskOutput");
    },
    async generateRerunInstruction() {
      return notImplemented("generateRerunInstruction");
    },
    async recordRecoveryChoice() {
      return notImplemented("recordRecoveryChoice");
    }
  };
}

/** Project-relative root for all agent handoff task data. */
const agentHandoffRootDirectory = "agent-handoff";

/** Project-relative task collection directory used by all handoff operations. */
const agentHandoffTasksDirectory = `${agentHandoffRootDirectory}/tasks`;

async function ensureTaskWorkspace(
  dependencies: AgentSkillHandoffDependencies,
  input: AgentHandoffTaskInput
): Promise<EnsureAgentHandoffTaskWorkspaceResult> {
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

  const workspace = createTaskWorkspace(loaded.snapshot.projectPath, input.taskId);
  await mkdir(join(workspace.projectPath, workspace.taskDirectory), { recursive: true });
  const registered = await registerExistingTaskArtifacts(dependencies, input.projectId, workspace);
  if (registered.status === "dependency-failed") {
    return registered;
  }

  return workspace;
}

async function createTaskRequest(
  dependencies: AgentSkillHandoffDependencies,
  input: CreateAgentHandoffTaskInput
): Promise<CreateAgentHandoffTaskResult> {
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

  const timestamp = dependencies.now();
  const taskId = dependencies.createId();
  const workspace = createTaskWorkspace(loaded.snapshot.projectPath, taskId);
  const request: AgentHandoffRequest = {
    schemaVersion: agentHandoffSchemaVersion,
    taskId,
    taskKind: input.request.taskKind,
    targetSkill: input.request.targetSkill,
    expectedInputs: input.request.expectedInputs,
    expectedOutputs: input.request.expectedOutputs,
    projectArtifacts: input.request.projectArtifacts,
    ...(input.request.instructions === undefined ? {} : { instructions: input.request.instructions }),
    createdAt: timestamp,
    updatedAt: timestamp,
    statusRef: workspace.statusPath
  };
  const requestValidation = validateAgentHandoffRequest(request);
  const projectArtifactIssues = validateProjectArtifactReferences(loaded.snapshot.manifest.artifacts, request);
  if (!requestValidation.valid || projectArtifactIssues.length > 0) {
    return {
      status: "invalid",
      issues: [...(requestValidation.valid ? [] : requestValidation.issues), ...projectArtifactIssues]
    };
  }

  const taskStatus: AgentHandoffStatus = {
    schemaVersion: agentHandoffSchemaVersion,
    taskId,
    taskKind: request.taskKind,
    targetSkill: request.targetSkill,
    status: "pending",
    createdAt: timestamp,
    updatedAt: timestamp
  };
  const result: AgentHandoffResult = {
    schemaVersion: agentHandoffSchemaVersion,
    taskId,
    taskKind: request.taskKind,
    targetSkill: request.targetSkill,
    status: "missing",
    structuredOutputs: [],
    markdownCompanions: [],
    versionHistory: [],
    validation: {
      status: "valid",
      issues: []
    }
  };

  await mkdir(join(workspace.projectPath, workspace.taskDirectory), { recursive: true });
  await writeFile(join(workspace.projectPath, workspace.requestPath), serializeAgentHandoffArtifact(request), "utf8");
  await writeFile(join(workspace.projectPath, workspace.statusPath), serializeAgentHandoffArtifact(taskStatus), "utf8");
  await writeFile(join(workspace.projectPath, workspace.resultPath), serializeAgentHandoffArtifact(result), "utf8");

  const registered = await registerExistingTaskArtifacts(dependencies, input.projectId, workspace);
  if (registered.status === "dependency-failed") {
    return registered;
  }

  return {
    status: "created",
    request,
    taskStatus,
    result
  };
}

async function readTaskStatus(
  dependencies: AgentSkillHandoffDependencies,
  input: AgentHandoffTaskInput
): Promise<ReadAgentHandoffStatusResult> {
  const loaded = await loadHandoffProject(dependencies, input.projectId);
  if (loaded.status !== "loaded") {
    return loaded;
  }

  const workspace = createTaskWorkspace(loaded.projectPath, input.taskId);
  const parsed = await readJsonArtifact(join(workspace.projectPath, workspace.statusPath), input.taskId);
  if (parsed.status !== "read") {
    return parsed;
  }

  const validation = validateAgentHandoffStatus(parsed.value);
  if (!validation.valid) {
    return {
      status: "invalid",
      issues: validation.issues
    };
  }

  return {
    status: "read",
    taskStatus: validation.artifact
  };
}

async function readTaskResult(
  dependencies: AgentSkillHandoffDependencies,
  input: AgentHandoffTaskInput
): Promise<ReadAgentHandoffResult> {
  const loaded = await loadHandoffProject(dependencies, input.projectId);
  if (loaded.status !== "loaded") {
    return loaded;
  }

  const workspace = createTaskWorkspace(loaded.projectPath, input.taskId);
  const parsed = await readJsonArtifact(join(workspace.projectPath, workspace.resultPath), input.taskId);
  if (parsed.status !== "read") {
    return parsed;
  }

  const validation = validateAgentHandoffResult(parsed.value);
  if (!validation.valid) {
    return {
      status: "invalid",
      issues: validation.issues
    };
  }

  return {
    status: "read",
    result: validation.artifact
  };
}

function createTaskWorkspace(projectPath: string, taskId: string): AgentHandoffTaskWorkspace {
  const taskDirectory = `${agentHandoffTasksDirectory}/${taskId}`;

  return {
    status: "ready",
    projectPath,
    taskId,
    taskDirectory,
    requestPath: `${taskDirectory}/request.json`,
    statusPath: `${taskDirectory}/status.json`,
    resultPath: `${taskDirectory}/result.json`,
    companionsDirectory: `${taskDirectory}/companions`,
    outputsDirectory: `${taskDirectory}/outputs`,
    attemptsDirectory: `${taskDirectory}/attempts`,
    versionsDirectory: `${taskDirectory}/results`
  };
}

function validateProjectArtifactReferences(
  artifacts: Readonly<Record<string, ArtifactReference>>,
  request: AgentHandoffRequest
): readonly AgentHandoffValidationIssue[] {
  const issues: AgentHandoffValidationIssue[] = [];
  const referencedArtifactIds = new Set([
    ...request.projectArtifacts,
    ...request.expectedInputs.map((expectedInput) => expectedInput.artifactId)
  ]);

  for (const artifactId of referencedArtifactIds) {
    if (artifacts[artifactId] === undefined) {
      issues.push({
        code: "invalid-project-artifact-reference",
        field: "projectArtifacts",
        message: `project artifact reference ${artifactId} was not found in the workspace manifest`
      });
    }
  }

  return issues;
}

async function loadHandoffProject(
  dependencies: AgentSkillHandoffDependencies,
  projectId: string
): Promise<
  | {
      readonly status: "loaded";
      readonly projectPath: string;
    }
  | Extract<EnsureAgentHandoffTaskWorkspaceResult, { readonly status: "not-found" | "dependency-missing" | "dependency-failed" }>
> {
  if (dependencies.workspace.loadProject === undefined) {
    return {
      status: "dependency-missing",
      dependency: "workspace.loadProject"
    };
  }

  const loaded = await runWorkspaceDependency("workspace.loadProject", () => dependencies.workspace.loadProject!({ projectId }));
  if (loaded.status === "dependency-failed") {
    return loaded;
  }

  if (loaded.status !== "loaded") {
    return {
      status: "not-found",
      projectId
    };
  }

  return {
    status: "loaded",
    projectPath: loaded.snapshot.projectPath
  };
}

async function readJsonArtifact(
  path: string,
  taskId: string
): Promise<
  | {
      readonly status: "read";
      readonly value: unknown;
    }
  | {
      readonly status: "not-found";
      readonly taskId: string;
    }
  | {
      readonly status: "invalid";
      readonly issues: readonly AgentHandoffValidationIssue[];
    }
> {
  let raw: string;
  try {
    raw = await readFile(path, "utf8");
  } catch (error) {
    if (isNodeError(error) && error.code === "ENOENT") {
      return {
        status: "not-found",
        taskId
      };
    }
    throw error;
  }

  try {
    return {
      status: "read",
      value: JSON.parse(raw)
    };
  } catch {
    return {
      status: "invalid",
      issues: [
        {
          code: "schema-validation-error",
          message: "handoff artifact must contain valid JSON"
        }
      ]
    };
  }
}

async function registerExistingTaskArtifacts(
  dependencies: AgentSkillHandoffDependencies,
  projectId: string,
  workspace: AgentHandoffTaskWorkspace
): Promise<{ readonly status: "registered" } | Extract<EnsureAgentHandoffTaskWorkspaceResult, { readonly status: "dependency-failed" }>> {
  if (dependencies.workspace.registerArtifact === undefined) {
    return {
      status: "registered"
    };
  }

  const artifacts = [
    {
      artifactId: `agent-handoff-${workspace.taskId}-request`,
      path: workspace.requestPath,
      type: "agent-handoff-request"
    },
    {
      artifactId: `agent-handoff-${workspace.taskId}-status`,
      path: workspace.statusPath,
      type: "agent-handoff-status"
    },
    {
      artifactId: `agent-handoff-${workspace.taskId}-result`,
      path: workspace.resultPath,
      type: "agent-handoff-result"
    }
  ] as const;

  for (const artifact of artifacts) {
    const exists = await runBoundaryDependency("fileReferences.exists", () =>
      dependencies.fileReferences.exists({ projectPath: workspace.projectPath, path: artifact.path })
    );
    if (typeof exists !== "boolean") {
      return exists;
    }

    if (exists) {
      const registered = await runBoundaryDependency("workspace.registerArtifact", () =>
        dependencies.workspace.registerArtifact!({
          projectId,
          stageId: agentHandoffRootDirectory,
          artifactId: artifact.artifactId,
          path: artifact.path,
          type: artifact.type
        })
      );
      if (typeof registered === "object" && registered !== null && "status" in registered && registered.status === "dependency-failed") {
        return registered;
      }
      const registrationStatus = (registered as { readonly status?: string }).status;
      if (registrationStatus !== "registered") {
        return {
          status: "dependency-failed",
          dependency: "workspace.registerArtifact",
          message: "workspace.registerArtifact did not register the handoff artifact"
        };
      }
    }
  }

  return {
    status: "registered"
  };
}

async function runBoundaryDependency<Result>(
  dependency: "workspace.registerArtifact" | "fileReferences.exists",
  run: () => Promise<Result>
): Promise<Result | { readonly status: "dependency-failed"; readonly dependency: typeof dependency; readonly message: string }> {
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

async function runWorkspaceDependency<Result>(
  dependency: "workspace.loadProject",
  run: () => Promise<Result>
): Promise<Result | { readonly status: "dependency-failed"; readonly dependency: typeof dependency; readonly message: string }> {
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

function notImplemented(operation: string): AgentHandoffOperationNotImplementedResult {
  return {
    status: "not-implemented",
    operation
  };
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function isNodeError(error: unknown): error is NodeJS.ErrnoException {
  return error instanceof Error && "code" in error;
}
