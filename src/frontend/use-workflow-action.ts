import { useRef, useState } from "react";
import type { ShellStageId } from "../shared/shell-contracts.js";
import {
  runWorkflowMutation, type WorkflowMutationOutcome, type WorkflowMutationTarget
} from "./workflow-mutation.js";
import type { WorkflowReadKind, WorkflowReadOutcomes, WorkflowReconciliation } from "./workflow-reconciliation.js";

export interface WorkflowActionContext {
  readonly projectId?: string;
  readonly stageId: ShellStageId;
  readonly navigation: number;
  readonly projectNavigation?: number;
  readonly recommendedStage?: ShellStageId | null;
}

interface WorkflowActionIdentity {
  readonly target: WorkflowMutationTarget;
  readonly context: WorkflowActionContext;
  readonly label: string;
  readonly sequence: number;
}

export type WorkflowActionState = WorkflowActionIdentity & (
  | { readonly status: "pending" }
  | (WorkflowMutationOutcome & { readonly refresh?: WorkflowActionRefresh })
);
export type SettledWorkflowAction = WorkflowActionIdentity & WorkflowMutationOutcome;
interface WorkflowActionRefresh extends WorkflowReconciliation {
  readonly pending: boolean;
  readonly navigation: number;
  readonly delayed?: readonly WorkflowReadKind[];
}
export type WorkflowActionReconciler =
  (action: SettledWorkflowAction, reads: readonly WorkflowReadKind[], isCurrent: () => boolean,
    previous: WorkflowReadOutcomes, reportDelay: (kind: WorkflowReadKind, delayed: boolean) => void) => Promise<WorkflowReconciliation>;

/** Retains pending and unknown writes in the shell across navigation. */
export function useWorkflowAction(context: WorkflowActionContext, reconcile?: WorkflowActionReconciler) {
  const current = useRef(context);
  current.current = context;
  const sequence = useRef(0);
  const actions = useRef<ReadonlyMap<string, WorkflowActionState>>(new Map());
  const [snapshot, setSnapshot] = useState(actions.current);

  function publish(key: string, action: WorkflowActionState) {
    actions.current = new Map(actions.current).set(key, action);
    setSnapshot(actions.current);
  }

  async function run(target: WorkflowMutationTarget, write: () => Promise<unknown>): Promise<SettledWorkflowAction | undefined> {
    const owner = current.current;
    const stage = target.kind === "edit" ? "script" : target.kind === "approval" ? target.stage : "sources";
    if (owner.projectId !== target.projectId || owner.stageId !== stage || owner.navigation !== context.navigation) return;
    const key = actionKey(owner);
    if (isBlocked(actions.current.get(key))) return;
    const identity = { target, context: owner, label: progressLabel(target), sequence: ++sequence.current };
    publish(key, { ...identity, status: "pending" });
    const outcome = await runWorkflowMutation(target, write);
    const settled = { ...identity, ...outcome };
    publish(key, settled);
    if (settled.status === "confirmed") void refresh(key, settled, ["dashboard", "stage"]);
    return settled;
  }

  async function refresh(key: string, action: SettledWorkflowAction, reads: readonly WorkflowReadKind[], previous: WorkflowReadOutcomes = {}) {
    if (reconcile === undefined || reads.length === 0) return;
    const navigation = current.current.navigation;
    let pending = { ...action, refresh: { pending: true, outcomes: previous, navigation, delayed: [] as WorkflowReadKind[] } };
    publish(key, pending);
    const isCurrent = () => actions.current.get(key) === pending;
    const result = await reconcile(action, reads, isCurrent, previous, (kind, delayed) => {
      if (!isCurrent() || current.current.navigation !== navigation || pending.refresh.delayed.includes(kind) === delayed) return;
      const next = new Set(pending.refresh.delayed);
      if (delayed) next.add(kind);
      else next.delete(kind);
      pending = { ...pending, refresh: { ...pending.refresh, delayed: [...next] } };
      publish(key, pending);
    });
    if (isCurrent()) {
      if (action.status === "unknown" && current.current.navigation !== navigation) {
        publish(key, { ...action, refresh: undefined });
        return;
      }
      publish(key, { ...action, refresh: { ...result, pending: false, navigation, outcomes: { ...previous, ...result.outcomes } } });
    }
  }

  async function retry() {
    const owner = current.current;
    const action = visibleAction(actions.current, owner);
    if (action === undefined || action.status === "pending" || action.status === "rejected") return;
    const previous = action.refresh?.navigation === owner.navigation ? action.refresh : undefined;
    if (previous?.pending) return;
    const outcomes = previous?.outcomes ?? {};
    const requested: WorkflowReadKind[] = (["dashboard", "stage"] as const).filter(kind =>
      outcomes[kind]?.status !== "current" || (kind === "stage" && previous?.readback?.status === "unavailable"));
    if (outcomes.destination !== undefined && outcomes.destination.status !== "current") requested.push("destination");
    await refresh(actionKey(action.context), action, requested, outcomes);
  }

  return { action: visibleAction(snapshot, context), blocked: isBlocked(snapshot.get(actionKey(context))), run, retry };
}

function isBlocked(action: WorkflowActionState | undefined): boolean {
  return action?.status === "pending" || (action?.status === "unknown" && !hasReadback(action));
}

export function hasReadback(action: WorkflowActionState): boolean {
  if (action.status !== "unknown") return false;
  const refresh = action.refresh;
  return refresh?.readback !== undefined && refresh.readback.status !== "unavailable" &&
    refresh.outcomes.dashboard?.status === "current" && refresh.outcomes.stage?.status === "current";
}

function visibleAction(actions: ReadonlyMap<string, WorkflowActionState>, context: WorkflowActionContext) {
  let visible = actions.get(actionKey(context));
  if (visible?.status === "pending") return visible;
  if (visible?.status === "unknown" && !hasReadback(visible)) {
    return visible.refresh?.navigation === context.navigation ? visible : { ...visible, refresh: undefined };
  }
  if (visible?.context.navigation !== context.navigation &&
      !(visible?.status === "unknown" && visible.refresh?.navigation === context.navigation)) visible = undefined;
  for (const action of actions.values()) {
    if (action.status !== "pending" && action.context.projectId === context.projectId &&
        action.refresh?.navigation === context.navigation && action.refresh.advancedTo === context.stageId &&
        (visible === undefined || action.sequence > visible.sequence)) visible = action;
  }
  return visible;
}

function actionKey({ projectId, stageId }: WorkflowActionContext): string {
  return JSON.stringify([projectId, stageId]);
}

function progressLabel(target: WorkflowMutationTarget): string {
  switch (target.kind) {
    case "edit": return "Saving Script edit";
    case "capture": return "Capturing pending sources";
    case "approval": return `Approving ${editorialStageName(target.stage)}`;
  }
}

export function editorialStageName(stage: Extract<WorkflowMutationTarget, { kind: "approval" }>["stage"]): string {
  return { research_brief: "Research Brief", script: "Script", storyboard: "Storyboard" }[stage];
}
