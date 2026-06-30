/**
 * Owns the minimal scriptable command entry point for approval workflow
 * operations. It does not parse process argv, inspect approval file layout, or
 * construct workspace/artifact dependencies; callers inject those through the
 * approval workflow service boundary.
 */
import {
  createApprovalWorkflowService,
  type ApprovalProjectInput,
  type ApprovalWorkflowServiceDependencies,
  type ApproveArtifactInput,
  type ReadApprovalInput,
  type ReadStaleApprovalWarningsInput,
  type ReadUnlockDecisionInput
} from "../approvals/approval-workflow-service.js";
import type { InvalidateApprovalInput, RegenerateApprovalRequest } from "../approvals/index.js";

/** Command result returned by the scriptable approval entry point. */
export interface ApprovalCommandResult {
  /** Whether the command was recognized and completed. */
  readonly ok: boolean;
  /** Machine-readable result or error identifier. */
  readonly code: string;
  /** Structured operation-specific response data. */
  readonly data?: unknown;
}

/** Shared dependency bundle accepted by commands that call the approval service. */
export interface ApprovalCommandDependenciesInput {
  /** Injected approval workflow service dependencies. */
  readonly dependencies: ApprovalWorkflowServiceDependencies;
}

/** Input accepted by the scriptable approval command entry point. */
export type ApprovalCommandInput =
  | (ApprovalCommandDependenciesInput & {
      /** Records an explicit approval for one approval-stage artifact. */
      readonly command: "approve";
    } & ApproveArtifactInput)
  | (ApprovalCommandDependenciesInput & {
      /** Reads current approval state for one approval stage. */
      readonly command: "read";
    } & ReadApprovalInput)
  | (ApprovalCommandDependenciesInput & {
      /** Explicitly invalidates one active approval after an accepted artifact change. */
      readonly command: "invalidate";
    } & ApprovalProjectInput &
      InvalidateApprovalInput)
  | (ApprovalCommandDependenciesInput & {
      /** Records a regenerate request and supersedes affected approvals. */
      readonly command: "request-regenerate";
    } & ApprovalProjectInput &
      RegenerateApprovalRequest)
  | (ApprovalCommandDependenciesInput & {
      /** Reads stale approval warnings for a project. */
      readonly command: "stale-warnings";
    } & ReadStaleApprovalWarningsInput)
  | (ApprovalCommandDependenciesInput & {
      /** Computes whether a downstream workflow target is unlocked. */
      readonly command: "unlock-decision";
    } & ReadUnlockDecisionInput);

/**
 * Runs an approval workflow command through the scriptable entry point.
 *
 * @param input - Command and command-specific data.
 * @returns Structured operation result.
 */
export async function runApprovalCommand(input?: ApprovalCommandInput): Promise<ApprovalCommandResult> {
  if (input === undefined) {
    return {
      ok: false,
      code: "command-not-provided"
    };
  }

  switch (input.command) {
    case "approve":
      return ok("approval-approved", await serviceFor(input).approve(input));
    case "read":
      return ok("approval-read", await serviceFor(input).readApproval(input));
    case "invalidate":
      return ok("approval-invalidated", await serviceFor(input).invalidateApproval(input));
    case "request-regenerate":
      return ok("approval-regenerate-requested", await serviceFor(input).requestRegenerate(input));
    case "stale-warnings":
      return ok("approval-stale-warnings-read", await serviceFor(input).readStaleApprovalWarnings(input));
    case "unlock-decision":
      return ok("approval-unlock-decision-read", await serviceFor(input).readUnlockDecision(input));
    default:
      return {
        ok: false,
        code: "command-not-recognized",
        data: {
          command: (input as { readonly command?: string }).command
        }
      };
  }
}

function serviceFor(input: ApprovalCommandDependenciesInput) {
  return createApprovalWorkflowService(input.dependencies);
}

function ok(code: string, data: unknown): ApprovalCommandResult {
  return {
    ok: true,
    code,
    data
  };
}
