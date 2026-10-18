/**
 * Owns the public agent skill handoff service boundary. It does not construct
 * workspace services, invoke AI tools, validate full task-family schemas, or
 * expose callers to the internal task file layout; callers inject boundaries.
 */
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import type { Dirent } from "node:fs";
import { join } from "node:path";

import type { ArtifactReference } from "../schemas/manifest.js";
import { hashText } from "../schemas/manifest-serialization.js";
import type { WorkspaceService } from "../workspace/workspace-service.js";
import { validateCurrentSceneImageUses } from "../render-package/scene-image-uses.js";
import { validateRenderPackageManifest } from "../render-package/render-package-manifest.js";
import { parseRenderPackageVisualAuthorization } from "../production-workflow/render-package-visual-authorization.js";
import type {
  RenderPackageIssue,
  RenderPackageManifest,
  RenderPackageService
} from "../render-package/index.js";
import {
  serializeAgentHandoffArtifact,
  validateAgentHandoffRecoveryChoice,
  validateAgentHandoffRequest,
  validateAgentHandoffResult,
  validateAgentHandoffStatus,
  validateAgentHandoffValidationState
} from "./agent-handoff-artifact.js";
import type {
  AgentHandoffExpectedOutput,
  AgentHandoffImportedOutput,
  AgentHandoffRecoveryChoice,
  AgentHandoffRequest,
  AgentHandoffResult,
  AgentHandoffRerunInstruction,
  AgentHandoffStatus,
  AgentHandoffTargetSkill,
  AgentHandoffTaskKind,
  AgentHandoffTaskStatusValue,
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
  /** Maximum unique task identity candidates creation may try before failing. */
  readonly taskIdentityReservationAttempts?: number;
  /** Supplies ISO timestamps for deterministic handoff records. */
  readonly now: () => string;
  /** Workspace service that owns project loading and manifest updates. */
  readonly workspace: Pick<WorkspaceService, "capability"> & Partial<WorkspaceService>;
  /** File-reference boundary used for project-local input and output checks. */
  readonly fileReferences: AgentHandoffFileReferenceChecker;
  /** Optional task-family schema validator for structured JSON outputs. */
  readonly schemaValidator?: AgentHandoffSchemaValidator;
  /** Package lifecycle boundary required only by render-package imports. */
  readonly renderPackageService?: Pick<RenderPackageService, "importCandidate" | "rollbackImport">;
  /** Optional fault checkpoint around active handoff result publication. */
  readonly resultPublicationCheckpoint?: () => void | Promise<void>;
}

/** Typed failure returned after every bounded task identity candidate collides. */
export interface AgentHandoffTaskIdentityCollisionResult {
  /** Discriminant indicating no candidate task directory could be reserved. */
  readonly status: "collision-exhausted";
  /** Number of candidate identities that collided during this creation call. */
  readonly attempts: number;
}

/** Typed failure returned when the task identity storage boundary cannot reserve. */
export interface AgentHandoffTaskIdentityReservationFailure {
  /** Discriminant shared by injected and persistence dependency failures. */
  readonly status: "dependency-failed";
  /** Reservation boundary that failed before task artifact publication. */
  readonly dependency: "taskIdentity.reserve";
  /** Safe filesystem diagnostic for operator recovery. */
  readonly message: string;
}

/** Input used by handoff operations that target one project. */
export interface AgentHandoffProjectInput {
  /** Stable project identifier to operate on. */
  readonly projectId: string;
}

/** Input accepted when discovering project-local handoff tasks. */
export interface ListAgentHandoffTasksInput extends AgentHandoffProjectInput {
  /** Optional task-family filter applied by the handoff domain. */
  readonly taskKind?: AgentHandoffTaskKind;
}

/** Public validated summary for one durable handoff task. */
export interface AgentHandoffTaskSummary {
  /** Stable project-local task identity. */
  readonly taskId: string;
  /** Validated downstream task family. */
  readonly taskKind: AgentHandoffTaskKind;
  /** Validated AI skill target. */
  readonly targetSkill: AgentHandoffTargetSkill;
  /** Request creation timestamp. */
  readonly createdAt: string;
  /** Latest validated request or status update timestamp. */
  readonly updatedAt: string;
  /** Current independently validated lifecycle status, when readable. */
  readonly taskStatus?: AgentHandoffTaskStatusValue;
  /** Combined validation state for the independently read task artifacts. */
  readonly validation: AgentHandoffValidationState;
  /** Whether a valid imported result is currently available. */
  readonly resultAvailable: boolean;
}

/** Handoff artifact categories that can produce a discovery diagnostic. */
export type AgentHandoffTaskDiscoveryArtifact = "request" | "status" | "result";

/** Stable issue codes returned for one damaged task entry. */
export type AgentHandoffTaskDiscoveryIssueCode = "missing" | "invalid" | "unreadable";

/** Safe per-task diagnostic produced without exposing private storage paths. */
export interface AgentHandoffTaskDiscoveryIssue {
  /** Directory identity of the affected task entry. */
  readonly taskId: string;
  /** Independently inspected artifact that produced the issue. */
  readonly artifact: AgentHandoffTaskDiscoveryArtifact;
  /** Machine-readable discovery failure category. */
  readonly code: AgentHandoffTaskDiscoveryIssueCode;
  /** Safe operator-facing diagnostic without a filesystem path. */
  readonly message: string;
}

/** Result returned when discovering durable project-local handoff tasks. */
export type ListAgentHandoffTasksResult =
  | {
      /** Discriminant indicating discovery completed, possibly with partial issues. */
      readonly status: "listed";
      /** Deterministically ordered validated task summaries. */
      readonly tasks: readonly AgentHandoffTaskSummary[];
      /** Independently collected diagnostics for damaged task artifacts. */
      readonly issues: readonly AgentHandoffTaskDiscoveryIssue[];
    }
  | {
      /** Discriminant indicating the private discovery storage could not be read. */
      readonly status: "dependency-failed";
      /** Domain-owned persistence boundary that failed during discovery. */
      readonly dependency: "taskDiscovery.read";
      /** Safe diagnostic without a private filesystem path. */
      readonly message: string;
    }
  | Extract<EnsureAgentHandoffTaskWorkspaceResult, { readonly status: "not-found" | "dependency-missing" | "dependency-failed" }>;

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
  | AgentHandoffTaskIdentityCollisionResult
  | AgentHandoffTaskIdentityReservationFailure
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
export type ImportAgentHandoffOutputResult =
  | {
      /** Discriminant indicating outputs were validated and persisted as active. */
      readonly status: "imported";
      /** Active result record written to the task result file. */
      readonly result: AgentHandoffResult;
    }
  | {
      /** Discriminant indicating supplied outputs failed request-contract validation. */
      readonly status: "invalid";
      /** Machine-readable validation issues explaining why import was rejected. */
      readonly issues: readonly AgentHandoffValidationIssue[];
    }
  | {
      /** Discriminant indicating no request, status, or result file exists for the task ID. */
      readonly status: "not-found";
      /** Requested task ID. */
      readonly taskId: string;
    }
  | {
      /** Discriminant indicating package import wiring was not supplied. */
      readonly status: "dependency-missing";
      /** Missing package lifecycle boundary. */
      readonly dependency: "renderPackageService";
    }
  | Extract<EnsureAgentHandoffTaskWorkspaceResult, { readonly status: "not-found" | "dependency-missing" | "dependency-failed" }>;

/** Result returned when generating rerun instructions. */
export type GenerateAgentHandoffRerunInstructionResult =
  | {
      /** Discriminant indicating rerun instructions were generated. */
      readonly status: "generated";
      /** Structured rerun instructions for the target skill. */
      readonly instruction: AgentHandoffRerunInstruction;
    }
  | {
      /** Discriminant indicating no request or status file exists for the task ID. */
      readonly status: "not-found";
      /** Requested task ID. */
      readonly taskId: string;
    }
  | {
      /** Discriminant indicating request or status artifacts were malformed. */
      readonly status: "invalid";
      /** Machine-readable validation issues or parse diagnostics. */
      readonly issues: readonly AgentHandoffValidationIssue[];
    }
  | Extract<EnsureAgentHandoffTaskWorkspaceResult, { readonly status: "not-found" | "dependency-missing" | "dependency-failed" }>;

/** Result returned when recording a recovery choice. */
export type RecordAgentHandoffRecoveryChoiceResult =
  | {
      /** Discriminant indicating the recovery choice was persisted to status. */
      readonly status: "recorded";
      /** Updated task status containing the recovery choice and validation state. */
      readonly taskStatus: AgentHandoffStatus;
    }
  | {
      /** Discriminant indicating no status file exists for the task ID. */
      readonly status: "not-found";
      /** Requested task ID. */
      readonly taskId: string;
    }
  | {
      /** Discriminant indicating the recovery choice or status artifact was invalid. */
      readonly status: "invalid";
      /** Machine-readable validation issues or parse diagnostics. */
      readonly issues: readonly AgentHandoffValidationIssue[];
    }
  | Extract<EnsureAgentHandoffTaskWorkspaceResult, { readonly status: "not-found" | "dependency-missing" | "dependency-failed" }>;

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
   * Discovers validated project-local handoff task summaries.
   *
   * @param input - Project identity and optional task-family filter.
   * @returns Partial task summaries and safe per-task diagnostics once implemented.
   */
  listTasks(input: ListAgentHandoffTasksInput): Promise<ListAgentHandoffTasksResult>;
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
    async listTasks(input) {
      return listTasks(dependencies, input);
    },
    async readTaskStatus(input) {
      return readTaskStatus(dependencies, input);
    },
    async readTaskResult(input) {
      return readTaskResult(dependencies, input);
    },
    async importTaskOutput(input) {
      return importTaskOutput(dependencies, input);
    },
    async generateRerunInstruction(input) {
      return generateRerunInstruction(dependencies, input);
    },
    async recordRecoveryChoice(input) {
      return recordRecoveryChoice(dependencies, input);
    }
  };
}

/** Project-relative root for all agent handoff task data. */
const agentHandoffRootDirectory = "agent-handoff";

/** Project-relative task collection directory used by all handoff operations. */
const agentHandoffTasksDirectory = `${agentHandoffRootDirectory}/tasks`;

/** Default bound prevents a permanently colliding ID source from hanging creation. */
const defaultTaskIdentityReservationAttempts = 100;

async function listTasks(
  dependencies: AgentSkillHandoffDependencies,
  input: ListAgentHandoffTasksInput
): Promise<ListAgentHandoffTasksResult> {
  const loaded = await loadHandoffProject(dependencies, input.projectId);
  if (loaded.status !== "loaded") {
    return loaded;
  }

  const tasksPath = join(loaded.projectPath, agentHandoffTasksDirectory);
  let entries: Dirent[];
  try {
    entries = await readdir(tasksPath, { withFileTypes: true });
  } catch (error) {
    if (isNodeError(error) && error.code === "ENOENT") {
      return { status: "listed", tasks: [], issues: [] };
    }
    return {
      status: "dependency-failed",
      dependency: "taskDiscovery.read",
      message: `Unable to enumerate handoff tasks: ${errorMessage(error)}`
    };
  }

  const summaries: AgentHandoffTaskSummary[] = [];
  const issues: AgentHandoffTaskDiscoveryIssue[] = [];
  const taskEntries = entries.filter((entry) => entry.isDirectory()).sort((left, right) => left.name.localeCompare(right.name));

  for (const entry of taskEntries) {
    const discovered = await discoverTask(loaded.projectPath, entry.name);
    issues.push(...discovered.issues);
    if (discovered.summary !== undefined && (input.taskKind === undefined || discovered.summary.taskKind === input.taskKind)) {
      summaries.push(discovered.summary);
    }
  }

  summaries.sort((left, right) =>
    right.updatedAt.localeCompare(left.updatedAt)
      || right.createdAt.localeCompare(left.createdAt)
      || left.taskId.localeCompare(right.taskId)
  );

  return {
    status: "listed",
    tasks: summaries,
    issues
  };
}

async function discoverTask(
  projectPath: string,
  taskId: string
): Promise<{
  readonly summary?: AgentHandoffTaskSummary;
  readonly issues: readonly AgentHandoffTaskDiscoveryIssue[];
}> {
  const workspace = createTaskWorkspace(projectPath, taskId);
  const requestRead = await readDiscoveryArtifact(join(projectPath, workspace.requestPath));
  if (requestRead.status !== "read") {
    return {
      issues: [discoveryIssue(taskId, "request", requestRead.status, requestRead.message)]
    };
  }

  const requestValidation = validateAgentHandoffRequest(requestRead.value);
  if (!requestValidation.valid || requestValidation.artifact.taskId !== taskId) {
    return {
      issues: [{
        taskId,
        artifact: "request",
        code: "invalid",
        message: requestValidation.valid
          ? "Request task identity does not match its durable task entry."
          : "Request metadata is invalid."
      }]
    };
  }

  const request = requestValidation.artifact;
  const taskIssues: AgentHandoffTaskDiscoveryIssue[] = [];
  const validationIssues: AgentHandoffValidationIssue[] = [];
  const statusRead = await readDiscoveryArtifact(join(projectPath, workspace.statusPath));
  let taskStatus: AgentHandoffStatus | undefined;
  if (statusRead.status === "read") {
    const statusValidation = validateAgentHandoffStatus(statusRead.value);
    if (statusValidation.valid && statusValidation.artifact.taskId === taskId) {
      taskStatus = statusValidation.artifact;
    } else {
      taskIssues.push(discoveryIssue(taskId, "status", "invalid", "Status metadata is invalid."));
      validationIssues.push(...(statusValidation.valid ? [identityIssue("status")] : statusValidation.issues));
    }
  } else {
    taskIssues.push(discoveryIssue(taskId, "status", statusRead.status, statusRead.message));
    validationIssues.push(discoveryValidationIssue("status", statusRead.status));
  }

  const resultRead = await readDiscoveryArtifact(join(projectPath, workspace.resultPath));
  let taskResult: AgentHandoffResult | undefined;
  if (resultRead.status === "read") {
    const resultValidation = validateAgentHandoffResult(resultRead.value);
    if (resultValidation.valid && resultValidation.artifact.taskId === taskId) {
      taskResult = resultValidation.artifact;
    } else {
      taskIssues.push(discoveryIssue(taskId, "result", "invalid", "Result metadata is invalid."));
      validationIssues.push(...(resultValidation.valid ? [identityIssue("result")] : resultValidation.issues));
    }
  } else {
    taskIssues.push(discoveryIssue(taskId, "result", resultRead.status, resultRead.message));
    validationIssues.push(discoveryValidationIssue("result", resultRead.status));
  }

  const artifactValidationStates = [taskStatus?.validation, taskResult?.validation].filter(
    (state): state is AgentHandoffValidationState => state !== undefined
  );
  const validation = combineDiscoveryValidation(validationIssues, artifactValidationStates);
  const updatedAt = taskStatus !== undefined && taskStatus.updatedAt > request.updatedAt
    ? taskStatus.updatedAt
    : request.updatedAt;

  return {
    summary: {
      taskId,
      taskKind: request.taskKind,
      targetSkill: request.targetSkill,
      createdAt: request.createdAt,
      updatedAt,
      ...(taskStatus === undefined ? {} : { taskStatus: taskStatus.status }),
      validation,
      resultAvailable: taskResult?.status === "imported"
    },
    issues: taskIssues
  };
}

function combineDiscoveryValidation(
  artifactIssues: readonly AgentHandoffValidationIssue[],
  states: readonly AgentHandoffValidationState[]
): AgentHandoffValidationState {
  const issues = [...artifactIssues, ...states.flatMap((state) => state.issues)];
  if (artifactIssues.length > 0 || states.some((state) => state.status === "invalid")) {
    return { status: "invalid", issues };
  }
  if (states.some((state) => state.status === "warning")) {
    return { status: "warning", issues };
  }
  return { status: "valid", issues: [] };
}

async function readDiscoveryArtifact(path: string): Promise<
  | { readonly status: "read"; readonly value: unknown }
  | { readonly status: "missing" | "invalid" | "unreadable"; readonly message: string }
> {
  try {
    return { status: "read", value: JSON.parse(await readFile(path, "utf8")) };
  } catch (error) {
    if (isNodeError(error) && error.code === "ENOENT") {
      return { status: "missing", message: "Task artifact is missing." };
    }
    if (error instanceof SyntaxError) {
      return { status: "invalid", message: "Task artifact contains invalid JSON." };
    }
    return { status: "unreadable", message: `Task artifact could not be read: ${errorMessage(error)}` };
  }
}

function discoveryIssue(
  taskId: string,
  artifact: AgentHandoffTaskDiscoveryArtifact,
  code: AgentHandoffTaskDiscoveryIssueCode,
  message: string
): AgentHandoffTaskDiscoveryIssue {
  return { taskId, artifact, code, message };
}

function discoveryValidationIssue(
  artifact: AgentHandoffTaskDiscoveryArtifact,
  code: AgentHandoffTaskDiscoveryIssueCode
): AgentHandoffValidationIssue {
  return {
    code: "schema-validation-error",
    field: artifact,
    message: `${artifact} metadata is ${code}.`
  };
}

function identityIssue(artifact: AgentHandoffTaskDiscoveryArtifact): AgentHandoffValidationIssue {
  return {
    code: "schema-validation-error",
    field: "taskId",
    message: `${artifact} task identity does not match its durable task entry.`
  };
}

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
  const reservationAttempts = dependencies.taskIdentityReservationAttempts ?? defaultTaskIdentityReservationAttempts;
  for (let attempt = 1; attempt <= reservationAttempts; attempt += 1) {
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

    const reserved = await reserveTaskIdentity(workspace);
    if (reserved.status === "collision") {
      continue;
    }
    if (reserved.status === "dependency-failed") {
      return reserved;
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

  return {
    status: "collision-exhausted",
    attempts: reservationAttempts
  };
}

async function reserveTaskIdentity(
  workspace: AgentHandoffTaskWorkspace
): Promise<
  | { readonly status: "reserved" }
  | { readonly status: "collision" }
  | AgentHandoffTaskIdentityReservationFailure
> {
  try {
    await mkdir(join(workspace.projectPath, agentHandoffTasksDirectory), { recursive: true });
    await mkdir(join(workspace.projectPath, workspace.taskDirectory));
    return { status: "reserved" };
  } catch (error) {
    if (isNodeError(error) && error.code === "EEXIST") {
      return { status: "collision" };
    }
    return {
      status: "dependency-failed",
      dependency: "taskIdentity.reserve",
      message: errorMessage(error)
    };
  }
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

async function importTaskOutput(
  dependencies: AgentSkillHandoffDependencies,
  input: ImportAgentHandoffOutputInput
): Promise<ImportAgentHandoffOutputResult> {
  const loaded = await loadHandoffProject(dependencies, input.projectId);
  if (loaded.status !== "loaded") {
    return loaded;
  }

  const workspace = createTaskWorkspace(loaded.projectPath, input.taskId);
  const request = await readValidatedRequest(workspace);
  if (request.status !== "read") {
    return request;
  }
  const status = await readValidatedStatus(workspace);
  if (status.status !== "read") {
    return status;
  }
  const currentResult = await readValidatedResult(workspace);
  if (currentResult.status !== "read") {
    return currentResult;
  }

  const imported = await collectImportedOutputs(dependencies, workspace, request.request, input.outputRefs);
  if (imported.status === "dependency-failed") {
    return imported;
  }
  if (imported.status === "invalid") {
    await recordFailedImportAttempt(dependencies, workspace, status.taskStatus, currentResult.result, imported.issues);
    return {
      status: "invalid",
      issues: imported.issues
    };
  }

  const renderPackage = request.request.taskKind === "render-package"
    ? await importRenderPackage(
        dependencies,
        workspace,
        input.projectId,
        request.request,
        status.taskStatus,
        currentResult.result
      )
    : undefined;
  if (renderPackage?.status === "dependency-missing") return renderPackage;
  if (renderPackage?.status === "invalid") {
    return { status: "invalid", issues: renderPackage.issues };
  }

  const importedAt = dependencies.now();
  const nextVersionNumber = nextResultVersion(currentResult.result);
  const version = {
    version: nextVersionNumber,
    importedAt,
    resultRef: `${workspace.versionsDirectory}/${nextVersionNumber}/result.json`,
    active: true
  } as const;
  const versionHistory = [
    ...currentResult.result.versionHistory.map((entry) => ({ ...entry, active: false })),
    version
  ];
  const previousValidResultRef = currentResult.result.version?.resultRef;
  const result: AgentHandoffResult = {
    schemaVersion: agentHandoffSchemaVersion,
    taskId: request.request.taskId,
    taskKind: request.request.taskKind,
    targetSkill: request.request.targetSkill,
    status: "imported",
    structuredOutputs: imported.structuredOutputs,
    markdownCompanions: imported.markdownCompanions,
    version,
    versionHistory,
    validation: {
      status: "valid",
      issues: []
    },
    importedAt,
    ...(previousValidResultRef === undefined ? {} : { previousValidResultRef }),
    ...(renderPackage === undefined ? {} : { renderPackage: renderPackage.value })
  };
  const taskStatus: AgentHandoffStatus = {
    ...status.taskStatus,
    status: "imported",
    updatedAt: importedAt,
    validation: result.validation,
    latestResultRef: workspace.resultPath
  };

  try {
    await dependencies.resultPublicationCheckpoint?.();
    await mkdir(join(workspace.projectPath, workspace.versionsDirectory, String(nextVersionNumber)), { recursive: true });
    await writeFile(join(workspace.projectPath, workspace.resultPath), serializeAgentHandoffArtifact(result), "utf8");
    await writeFile(join(workspace.projectPath, version.resultRef), serializeAgentHandoffArtifact(result), "utf8");
    await writeFile(join(workspace.projectPath, workspace.statusPath), serializeAgentHandoffArtifact(taskStatus), "utf8");

    const registered = await registerImportedArtifacts(dependencies, input.projectId, workspace, result);
    if (registered.status === "dependency-failed") throw new Error(registered.message);
  } catch (error) {
    await writeFile(
      join(workspace.projectPath, workspace.resultPath),
      serializeAgentHandoffArtifact(currentResult.result),
      "utf8"
    );
    await writeFile(
      join(workspace.projectPath, workspace.statusPath),
      serializeAgentHandoffArtifact(status.taskStatus),
      "utf8"
    );
    await rm(join(workspace.projectPath, workspace.versionsDirectory, String(nextVersionNumber)), {
      recursive: true,
      force: true
    });
    if (renderPackage?.activation !== undefined) {
      const rolledBack = await dependencies.renderPackageService!.rollbackImport({
        projectId: input.projectId,
        identity: renderPackage.activation.identity,
        ...(renderPackage.activation.previousActive === undefined
          ? {}
          : { previousActive: renderPackage.activation.previousActive }),
        reason: `Handoff result publication failed: ${errorMessage(error)}`
      });
      if (rolledBack.status !== "rolled-back") {
        throw new Error(`Render-package rollback failed with ${rolledBack.status}`);
      }
    }
    const issues: readonly AgentHandoffValidationIssue[] = [{
      code: "package-publication-failed",
      ...(request.request.taskKind === "render-package" ? { outputId: "render-package-manifest" } : {}),
      message: `Handoff result publication failed: ${errorMessage(error)}`
    }];
    await recordFailedImportAttempt(dependencies, workspace, status.taskStatus, currentResult.result, issues);
    return { status: "invalid", issues };
  }

  return {
    status: "imported",
    result
  };
}

async function importRenderPackage(
  dependencies: AgentSkillHandoffDependencies,
  workspace: AgentHandoffTaskWorkspace,
  projectId: string,
  request: AgentHandoffRequest,
  taskStatus: AgentHandoffStatus,
  currentResult: AgentHandoffResult
): Promise<
  | {
      readonly status: "imported";
      readonly value: NonNullable<AgentHandoffResult["renderPackage"]>;
      readonly activation?: Extract<Awaited<ReturnType<RenderPackageService["importCandidate"]>>, { readonly status: "activated" }>;
    }
  | { readonly status: "invalid"; readonly issues: readonly AgentHandoffValidationIssue[] }
  | { readonly status: "dependency-missing"; readonly dependency: "renderPackageService" }
> {
  if (dependencies.renderPackageService === undefined) {
    return { status: "dependency-missing", dependency: "renderPackageService" };
  }
  const manifestOutput = request.expectedOutputs.find(
    (output) => output.type === "structured-json" && output.schemaId === "video-render-package.v1"
  );
  if (manifestOutput === undefined) {
    const issues: readonly AgentHandoffValidationIssue[] = [{
      code: "render-package-manifest-required",
      field: "expectedOutputs",
      message: "render-package requests require render-package/manifest.json as the primary structured output"
    }];
    await recordFailedImportAttempt(dependencies, workspace, taskStatus, currentResult, issues);
    return { status: "invalid", issues };
  }

  const manifest = JSON.parse(
    await readFile(join(workspace.projectPath, manifestOutput.path), "utf8")
  ) as RenderPackageManifest;
  // Graphics recording may evolve the ledger, but a selected task must retain
  // its supplied image assignments. Current package validity alone cannot prove
  // that this particular task authorized the candidate's images and framing.
  const structural = validateRenderPackageManifest(manifest);
  if (structural.valid) {
    const scope = parseRenderPackageVisualAuthorization(request.instructions);
    const imageIssues = validateCurrentSceneImageUses(manifest, scope?.sceneImages);
    if (imageIssues.length > 0) {
      const issues = imageIssues.map((issue) => handoffPackageIssue(manifestOutput.outputId, {
        ...issue, code: "stale-upstream-input", message: `${issue.message} The selected task's image assignments differ; create a fresh package request.`
      }));
      await recordFailedImportAttempt(dependencies, workspace, taskStatus, currentResult, issues);
      return { status: "invalid", issues };
    }
  }
  let activated: Awaited<ReturnType<RenderPackageService["importCandidate"]>>;
  try {
    activated = await dependencies.renderPackageService.importCandidate({
      projectId,
      projectPath: workspace.projectPath,
      manifest,
      candidateRef: manifestOutput.path
    });
  } catch (error) {
    const issues: readonly AgentHandoffValidationIssue[] = [{
      code: "package-persistence-failed",
      outputId: manifestOutput.outputId,
      message: `Render-package activation failed: ${errorMessage(error)}`
    }];
    await recordFailedImportAttempt(dependencies, workspace, taskStatus, currentResult, issues);
    return { status: "invalid", issues };
  }
  if (activated.status === "activated" || activated.status === "idempotent") {
    return {
      status: "imported",
      value: { manifestOutputId: manifestOutput.outputId, identity: activated.identity },
      ...(activated.status === "activated" ? { activation: activated } : {})
    };
  }

  const packageIssues = "issues" in activated
    ? activated.issues
    : [{
        code: "package-not-ready",
        message: `Render-package project ${activated.projectId} was not found`,
        recovery: "import-render-package"
      } satisfies RenderPackageIssue];
  const issues = packageIssues.map((issue) => handoffPackageIssue(manifestOutput.outputId, issue));
  await recordFailedImportAttempt(dependencies, workspace, taskStatus, currentResult, issues);
  return { status: "invalid", issues };
}

function handoffPackageIssue(outputId: string, issue: RenderPackageIssue): AgentHandoffValidationIssue {
  return {
    code: issue.code,
    outputId,
    ...(issue.field === undefined ? {} : { field: issue.field }),
    ...(issue.memberPath === undefined ? {} : { memberPath: issue.memberPath }),
    ...(issue.upstream === undefined ? {} : { upstream: issue.upstream }),
    ...(issue.expectedIdentity === undefined ? {} : { expectedIdentity: issue.expectedIdentity }),
    ...(issue.actualIdentity === undefined ? {} : { actualIdentity: issue.actualIdentity }),
    message: issue.message
  };
}

async function generateRerunInstruction(
  dependencies: AgentSkillHandoffDependencies,
  input: AgentHandoffTaskInput
): Promise<GenerateAgentHandoffRerunInstructionResult> {
  const loaded = await loadHandoffProject(dependencies, input.projectId);
  if (loaded.status !== "loaded") {
    return loaded;
  }

  const workspace = createTaskWorkspace(loaded.projectPath, input.taskId);
  const request = await readValidatedRequest(workspace);
  if (request.status !== "read") {
    return request;
  }
  const status = await readValidatedStatus(workspace);
  if (status.status !== "read") {
    return status;
  }

  const expectedStructuredJsonOutputs = request.request.expectedOutputs.filter((output) => output.type === "structured-json");
  const expectedMarkdownCompanions = request.request.expectedOutputs.filter((output) => output.type === "markdown-companion");
  const structuredOutputIds = expectedStructuredJsonOutputs.map((output) => output.outputId).join(", ");
  const markdownOutputIds = expectedMarkdownCompanions.map((output) => output.outputId).join(", ");
  const packageRecovery = formatRenderPackageRecovery(request.request, status.taskStatus.validation);
  const producerGuide = request.request.taskKind !== "render-package" ? "" : parseRenderPackageVisualAuthorization(request.request.instructions) === undefined
    ? " Legacy request: explicitly prepare inputs in the Render tab and create a new render-package request with current declarations and bounded authorization; existing task history remains unchanged. Do not record graphics using this legacy request."
    : ` From the Video Creator repository, inspect current authoring inputs with npm run render-package:visuals -- --project ${shellQuote(workspace.projectPath)} --request ${shellQuote(workspace.requestPath)} --operation inspect. Record only scoped unresolved graphics through record-composition, then reread all six current identities before finalization. The application owns import, approval and rendering.`;
  const instruction: AgentHandoffRerunInstruction = {
    taskId: request.request.taskId,
    taskKind: request.request.taskKind,
    targetSkill: request.request.targetSkill,
    requestRef: workspace.requestPath,
    expectedStructuredJsonOutputs,
    expectedMarkdownCompanions,
    projectArtifacts: request.request.projectArtifacts,
    instructionText: `Run ${request.request.targetSkill} for ${request.request.taskKind} task ${request.request.taskId} using ${workspace.requestPath}; produce structured JSON outputs ${structuredOutputIds} and Markdown companions ${markdownOutputIds}.${packageRecovery}${producerGuide}`,
    ...(status.taskStatus.validation === undefined ? {} : { validation: status.taskStatus.validation })
  };

  return {
    status: "generated",
    instruction
  };
}

function shellQuote(value: string): string { return `'${value.replaceAll("'", "'\"'\"'")}'`; }

function formatRenderPackageRecovery(
  request: AgentHandoffRequest,
  validation: AgentHandoffValidationState | undefined
): string {
  if (request.taskKind !== "render-package" || validation === undefined || validation.issues.length === 0) return "";
  const details = validation.issues.map((issue) => {
    const subject = issue.memberPath ?? issue.upstream ?? issue.field ?? issue.outputId ?? "render-package";
    const identities = issue.expectedIdentity === undefined && issue.actualIdentity === undefined
      ? ""
      : ` expected ${issue.expectedIdentity ?? "missing"} actual ${issue.actualIdentity ?? "missing"}`;
    return `${issue.code} ${subject}${identities}`;
  });
  return ` Recovery details: ${details.join("; ")}.`;
}

async function recordRecoveryChoice(
  dependencies: AgentSkillHandoffDependencies,
  input: RecordAgentHandoffRecoveryChoiceInput
): Promise<RecordAgentHandoffRecoveryChoiceResult> {
  const loaded = await loadHandoffProject(dependencies, input.projectId);
  if (loaded.status !== "loaded") {
    return loaded;
  }

  const workspace = createTaskWorkspace(loaded.projectPath, input.taskId);
  const status = await readValidatedStatus(workspace);
  if (status.status !== "read") {
    return status;
  }

  const recovery: AgentHandoffRecoveryChoice = {
    choice: input.recovery.choice,
    recordedAt: dependencies.now(),
    ...(input.recovery.operatorNote === undefined ? {} : { operatorNote: input.recovery.operatorNote }),
    affectedOutputIds: input.recovery.affectedOutputIds,
    ...(input.recovery.warningState === undefined ? {} : { warningState: input.recovery.warningState })
  };
  const recoveryValidation = validateAgentHandoffRecoveryChoice(recovery);
  if (!recoveryValidation.valid) {
    return {
      status: "invalid",
      issues: recoveryValidation.issues
    };
  }

  const taskStatus: AgentHandoffStatus = {
    ...status.taskStatus,
    status: "recovery-required",
    updatedAt: recovery.recordedAt,
    recovery,
    validation:
      recovery.choice === "continue-with-warning" && recovery.warningState !== undefined
        ? recovery.warningState
        : status.taskStatus.validation
  };

  await writeFile(join(workspace.projectPath, workspace.statusPath), serializeAgentHandoffArtifact(taskStatus), "utf8");

  return {
    status: "recorded",
    taskStatus
  };
}

async function recordFailedImportAttempt(
  dependencies: AgentSkillHandoffDependencies,
  workspace: AgentHandoffTaskWorkspace,
  taskStatus: AgentHandoffStatus,
  currentResult: AgentHandoffResult,
  issues: readonly AgentHandoffValidationIssue[]
): Promise<void> {
  const failedAt = dependencies.now();
  const attemptVersion = nextResultVersion(currentResult);
  const validation: AgentHandoffValidationState = {
    status: "invalid",
    issues
  };
  const previousValidResultRef = currentResult.version?.resultRef;
  const failedAttempt: AgentHandoffResult = {
    ...currentResult,
    status: "failed",
    validation,
    ...(previousValidResultRef === undefined ? {} : { previousValidResultRef })
  };
  const recoveryStatus: AgentHandoffStatus = {
    ...taskStatus,
    status: "recovery-required",
    updatedAt: failedAt,
    validation,
    ...(previousValidResultRef === undefined ? {} : { latestResultRef: workspace.resultPath })
  };

  await mkdir(join(workspace.projectPath, workspace.attemptsDirectory, String(attemptVersion)), { recursive: true });
  await writeFile(
    join(workspace.projectPath, workspace.attemptsDirectory, String(attemptVersion), "result.json"),
    serializeAgentHandoffArtifact(failedAttempt),
    "utf8"
  );
  await writeFile(join(workspace.projectPath, workspace.statusPath), serializeAgentHandoffArtifact(recoveryStatus), "utf8");
}

async function readValidatedRequest(
  workspace: AgentHandoffTaskWorkspace
): Promise<
  | {
      readonly status: "read";
      readonly request: AgentHandoffRequest;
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
  const parsed = await readJsonArtifact(join(workspace.projectPath, workspace.requestPath), workspace.taskId);
  if (parsed.status !== "read") {
    return parsed;
  }

  const validation = validateAgentHandoffRequest(parsed.value);
  if (!validation.valid) {
    return {
      status: "invalid",
      issues: validation.issues
    };
  }

  return {
    status: "read",
    request: validation.artifact
  };
}

async function readValidatedStatus(
  workspace: AgentHandoffTaskWorkspace
): Promise<
  | {
      readonly status: "read";
      readonly taskStatus: AgentHandoffStatus;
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
  const parsed = await readJsonArtifact(join(workspace.projectPath, workspace.statusPath), workspace.taskId);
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

async function readValidatedResult(
  workspace: AgentHandoffTaskWorkspace
): Promise<
  | {
      readonly status: "read";
      readonly result: AgentHandoffResult;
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
  const parsed = await readJsonArtifact(join(workspace.projectPath, workspace.resultPath), workspace.taskId);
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

async function collectImportedOutputs(
  dependencies: AgentSkillHandoffDependencies,
  workspace: AgentHandoffTaskWorkspace,
  request: AgentHandoffRequest,
  outputRefs: readonly string[]
): Promise<
  | {
      readonly status: "collected";
      readonly structuredOutputs: readonly AgentHandoffImportedOutput[];
      readonly markdownCompanions: readonly AgentHandoffImportedOutput[];
    }
  | {
      readonly status: "invalid";
      readonly issues: readonly AgentHandoffValidationIssue[];
    }
  | {
      readonly status: "dependency-failed";
      readonly dependency: "workspace.registerArtifact" | "fileReferences.exists";
      readonly message: string;
    }
> {
  const refs = new Set(outputRefs);
  const expectedPaths = new Set(request.expectedOutputs.map((expectedOutput) => expectedOutput.path));
  const structuredOutputs: AgentHandoffImportedOutput[] = [];
  const markdownCompanions: AgentHandoffImportedOutput[] = [];

  for (const outputRef of refs) {
    if (!expectedPaths.has(outputRef)) {
      return {
        status: "invalid",
        issues: [
          {
            code: "unsupported-output",
            field: "outputRefs",
            message: `output reference ${outputRef} is not declared by the task request`
          }
        ]
      };
    }
  }

  for (const expectedOutput of request.expectedOutputs) {
    if (!refs.has(expectedOutput.path)) {
      return {
        status: "invalid",
        issues: [
          {
            code: "missing-output",
            outputId: expectedOutput.outputId,
            message: `expected output ${expectedOutput.outputId} was not supplied`
          }
        ]
      };
    }

    const exists = await runBoundaryDependency("fileReferences.exists", () =>
      dependencies.fileReferences.exists({ projectPath: workspace.projectPath, path: expectedOutput.path })
    );
    if (typeof exists !== "boolean") {
      return exists;
    }
    if (!exists) {
      return {
        status: "invalid",
        issues: [
          {
            code: expectedOutput.type === "markdown-companion" ? "companion-missing" : "missing-output",
            outputId: expectedOutput.outputId,
            message:
              expectedOutput.type === "markdown-companion"
                ? `Markdown companion output ${expectedOutput.outputId} does not exist at ${expectedOutput.path}`
                : `expected output ${expectedOutput.outputId} does not exist at ${expectedOutput.path}`
          }
        ]
      };
    }

    const imported = await readExpectedOutput(dependencies, workspace, expectedOutput);
    if (imported.status === "invalid") {
      return imported;
    }
    if (expectedOutput.type === "structured-json") {
      structuredOutputs.push(imported.output);
    } else {
      markdownCompanions.push(imported.output);
    }
  }

  return {
    status: "collected",
    structuredOutputs,
    markdownCompanions
  };
}

async function readExpectedOutput(
  dependencies: AgentSkillHandoffDependencies,
  workspace: AgentHandoffTaskWorkspace,
  expectedOutput: AgentHandoffExpectedOutput
): Promise<
  | {
      readonly status: "read";
      readonly output: AgentHandoffImportedOutput;
    }
  | {
      readonly status: "invalid";
      readonly issues: readonly AgentHandoffValidationIssue[];
    }
> {
  const raw = await readFile(join(workspace.projectPath, expectedOutput.path), "utf8");
  if (expectedOutput.type === "structured-json") {
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return {
        status: "invalid",
        issues: [
          {
            code: "invalid-json",
            outputId: expectedOutput.outputId,
            message: `structured JSON output ${expectedOutput.outputId} could not be parsed`
          }
        ]
      };
    }

    if (declaresMismatchedOutputId(parsed, expectedOutput.outputId)) {
      return {
        status: "invalid",
        issues: [
          {
            code: "output-mismatch",
            outputId: expectedOutput.outputId,
            message: `structured JSON output declared outputId ${parsed.outputId} but expected ${expectedOutput.outputId}`
          }
        ]
      };
    }

    if (dependencies.schemaValidator !== undefined) {
      const schemaValidation = await dependencies.schemaValidator.validate({
        schemaId: expectedOutput.schemaId,
        outputId: expectedOutput.outputId,
        data: parsed
      });
      const validation = validateAgentHandoffValidationState(schemaValidation);
      if (!validation.valid || schemaValidation.status === "invalid") {
        return {
          status: "invalid",
          issues: validation.valid ? schemaValidation.issues : validation.issues
        };
      }
    }

    return {
      status: "read",
      output: {
        outputId: expectedOutput.outputId,
        type: expectedOutput.type,
        path: expectedOutput.path,
        hash: hashText(raw),
        schemaId: expectedOutput.schemaId
      }
    };
  }

  return {
    status: "read",
    output: {
      outputId: expectedOutput.outputId,
      type: expectedOutput.type,
      path: expectedOutput.path,
      hash: hashText(raw)
    }
  };
}

function declaresMismatchedOutputId(value: unknown, expectedOutputId: string): value is { readonly outputId: string } {
  return typeof value === "object" && value !== null && !Array.isArray(value) && "outputId" in value && value.outputId !== expectedOutputId;
}

function nextResultVersion(result: AgentHandoffResult): number {
  const currentVersion = result.versionHistory.reduce((latest, entry) => Math.max(latest, entry.version), 0);
  return currentVersion + 1;
}

async function registerImportedArtifacts(
  dependencies: AgentSkillHandoffDependencies,
  projectId: string,
  workspace: AgentHandoffTaskWorkspace,
  result: AgentHandoffResult
): Promise<{ readonly status: "registered" } | Extract<EnsureAgentHandoffTaskWorkspaceResult, { readonly status: "dependency-failed" }>> {
  if (dependencies.workspace.registerArtifact === undefined || result.version === undefined) {
    return {
      status: "registered"
    };
  }

  const artifacts = [
    {
      artifactId: `agent-handoff-${workspace.taskId}-result-v${result.version.version}`,
      path: result.version.resultRef,
      type: "agent-handoff-result-version"
    },
    ...result.structuredOutputs.map((output) => ({
      artifactId: `agent-handoff-${workspace.taskId}-${output.outputId}`,
      path: output.path,
      type: "agent-handoff-structured-json"
    })),
    ...result.markdownCompanions.map((output) => ({
      artifactId: `agent-handoff-${workspace.taskId}-${output.outputId}`,
      path: output.path,
      type: "agent-handoff-markdown-companion"
    }))
  ];

  for (const artifact of artifacts) {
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
        message: "workspace.registerArtifact did not register the imported handoff artifact"
      };
    }
  }

  return {
    status: "registered"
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
