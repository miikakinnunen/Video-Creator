/**
 * Owns the minimal scriptable command entry point for agent skill handoff
 * operations. It does not parse process argv, inspect handoff file layouts,
 * invoke AI tools, or construct workspace dependencies; callers inject those
 * boundaries through the handoff service.
 */
import {
  createAgentSkillHandoffService,
  type AgentHandoffTaskInput,
  type AgentSkillHandoffDependencies,
  type CreateAgentHandoffTaskInput,
  type ImportAgentHandoffOutputInput,
  type ListAgentHandoffTasksInput,
  type RecordAgentHandoffRecoveryChoiceInput
} from "../agent-handoff/agent-skill-handoff-service.js";

/** Command result returned by the scriptable agent handoff entry point. */
export interface AgentHandoffCommandResult {
  /** Whether the command was recognized and completed. */
  readonly ok: boolean;
  /** Machine-readable result or error identifier. */
  readonly code: string;
  /** Structured operation-specific response data. */
  readonly data?: unknown;
}

/** Shared dependency bundle accepted by all agent handoff commands. */
export interface AgentHandoffCommandDependenciesInput {
  /** Injected agent skill handoff service dependencies. */
  readonly dependencies: AgentSkillHandoffDependencies;
}

/** Input accepted by the scriptable agent handoff command entry point. */
export type AgentHandoffCommandInput =
  | (AgentHandoffCommandDependenciesInput & {
      /** Lists validated project-local handoff task summaries. */
      readonly command: "list-tasks";
    } & ListAgentHandoffTasksInput)
  | (AgentHandoffCommandDependenciesInput & {
      /** Creates a project-local handoff task request. */
      readonly command: "create-request";
    } & CreateAgentHandoffTaskInput)
  | (AgentHandoffCommandDependenciesInput & {
      /** Reads the independent status file for one handoff task. */
      readonly command: "read-status";
    } & AgentHandoffTaskInput)
  | (AgentHandoffCommandDependenciesInput & {
      /** Reads the active result file for one handoff task. */
      readonly command: "read-result";
    } & AgentHandoffTaskInput)
  | (AgentHandoffCommandDependenciesInput & {
      /** Imports explicit structured JSON and Markdown companion outputs. */
      readonly command: "import-output";
    } & ImportAgentHandoffOutputInput)
  | (AgentHandoffCommandDependenciesInput & {
      /** Generates rerun instructions for an existing handoff task. */
      readonly command: "generate-rerun-instruction";
    } & AgentHandoffTaskInput)
  | (AgentHandoffCommandDependenciesInput & {
      /** Records a recovery choice for a failed or warning handoff task. */
      readonly command: "record-recovery-choice";
    } & RecordAgentHandoffRecoveryChoiceInput);

/**
 * Runs an agent handoff command through the scriptable handoff entry point.
 *
 * @param input - Command and command-specific data.
 * @returns Structured operation result.
 */
export async function runAgentHandoffCommand(input?: AgentHandoffCommandInput): Promise<AgentHandoffCommandResult> {
  if (input === undefined) {
    return {
      ok: false,
      code: "command-not-provided"
    };
  }

  const service = createAgentSkillHandoffService(input.dependencies);

  switch (input.command) {
    case "list-tasks":
      return ok("agent-handoff-tasks-listed", await service.listTasks(input));
    case "create-request":
      return ok("agent-handoff-request-created", await service.createTaskRequest(input));
    case "read-status":
      return ok("agent-handoff-status-read", await service.readTaskStatus(input));
    case "read-result":
      return ok("agent-handoff-result-read", await service.readTaskResult(input));
    case "import-output":
      return ok("agent-handoff-output-imported", await service.importTaskOutput(input));
    case "generate-rerun-instruction":
      return ok("agent-handoff-rerun-instruction-generated", await service.generateRerunInstruction(input));
    case "record-recovery-choice":
      return ok("agent-handoff-recovery-choice-recorded", await service.recordRecoveryChoice(input));
  }
}

function ok(code: string, data: unknown): AgentHandoffCommandResult {
  return {
    ok: true,
    code,
    data
  };
}
