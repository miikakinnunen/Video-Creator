import type { ShellDashboardDto, ShellStageId } from "../shared/shell-contracts.js";
import type { SettledWorkflowAction } from "./use-workflow-action.js";
import { readWorkflowTarget, type WorkflowTargetReadback } from "./workflow-readback.js";

export type WorkflowReadKind = "dashboard" | "stage" | "destination";
export type WorkflowReadOutcome<T = unknown> =
  | { readonly status: "current"; readonly value: T; readonly isFresh?: () => boolean }
  | { readonly status: "failed"; readonly message: string }
  | { readonly status: "superseded" };
export interface WorkflowReadOutcomes {
  readonly dashboard?: WorkflowReadOutcome<ShellDashboardDto>;
  readonly stage?: WorkflowReadOutcome;
  readonly destination?: WorkflowReadOutcome;
}
export interface WorkflowReconciliation {
  readonly outcomes: WorkflowReadOutcomes;
  readonly readback?: WorkflowTargetReadback;
  readonly advancedTo?: ShellStageId;
}

/** Reconciles the displayed stage and dashboard, then resolves any canonical approval advance. */
export async function reconcileWorkflowAction(input: {
  readonly action: SettledWorkflowAction;
  readonly requested: readonly WorkflowReadKind[];
  readonly previous: WorkflowReadOutcomes;
  readonly dashboard: () => Promise<WorkflowReadOutcome<ShellDashboardDto>>;
  readonly stage: () => Promise<WorkflowReadOutcome>;
  readonly canAdvance: () => boolean;
  readonly advance: (stage: ShellStageId, originData: unknown) => Promise<WorkflowReadOutcome>;
}): Promise<WorkflowReconciliation> {
  const { action, previous, requested } = input;
  const [dashboardResult, stageResult] = await Promise.all([
    requested.includes("dashboard") || expired(previous.dashboard) ? input.dashboard() : previous.dashboard,
    requested.includes("stage") || expired(previous.stage) ? input.stage() : previous.stage
  ]);
  const dashboard = currentObservation(dashboardResult);
  const stage = currentObservation(stageResult);
  const readback = action.status === "unknown" && stage?.status === "current"
    ? readWorkflowTarget(action.target, stage.value)
    : undefined;
  const outcomes = { dashboard, stage, destination: undefined };
  if (action.target.kind !== "approval" || action.context.recommendedStage !== action.target.stage ||
      (action.status !== "confirmed" && readback?.status !== "matched") ||
      dashboard?.status !== "current" || stage?.status !== "current" || !input.canAdvance()) {
    return { outcomes, readback };
  }

  const projection = dashboard.value;
  const destination = projection.project.lastValidStage ?? projection.selectedStage;
  if (destination === action.target.stage) return { outcomes, readback };
  const result = await input.advance(destination, stage.value);
  return {
    outcomes: { ...outcomes, destination: result },
    readback,
    advancedTo: result.status === "current" ? destination : undefined
  };
}

export async function observeWorkflowRead<T>(
  read: () => Promise<T>,
  isCurrent: () => boolean,
  publish: (value: T) => void,
  errorMessage: (error: unknown) => string,
  isFresh?: () => boolean
): Promise<WorkflowReadOutcome<T>> {
  if (!isCurrent()) return { status: "superseded" };
  let value: T;
  try {
    value = await read();
  } catch (error) {
    return isCurrent() ? { status: "failed", message: errorMessage(error) } : { status: "superseded" };
  }
  if (!isCurrent()) return { status: "superseded" };
  publish(value);
  return isFresh === undefined ? { status: "current", value } : { status: "current", value, isFresh };
}

function expired(outcome: WorkflowReadOutcome | undefined): boolean {
  return outcome?.status === "current" && outcome.isFresh?.() === false;
}

function currentObservation<T>(outcome: WorkflowReadOutcome<T> | undefined): WorkflowReadOutcome<T> | undefined {
  return expired(outcome) ? { status: "superseded" } : outcome;
}
