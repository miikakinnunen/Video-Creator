/**
 * Pure presentation boundary for the guided seven-stage workflow.
 * It translates existing shell evidence into operator-facing labels and
 * guidance; it neither performs mutations nor decides route validity.
 */
import type {
  ShellDashboardDto,
  ShellRecoveryDestinationDto,
  ShellStageBadgeDto,
  ShellStageId,
  ShellStageReadinessDto
} from "../shared/index.js";

export type WorkflowDisplayStatus =
  | "complete"
  | "current"
  | "needs-attention"
  | "blocked"
  | "stale"
  | "pending"
  | "upcoming";

export interface WorkflowPresentationAction {
  readonly id: string;
  readonly label: string;
  readonly enabled: boolean;
  readonly primary?: boolean;
}

export interface WorkflowPresentationInput {
  readonly dashboard: ShellDashboardDto;
  readonly actions?: readonly WorkflowPresentationAction[];
  readonly recommendedActionId?: string;
}

export interface WorkflowStepPresentation {
  readonly number: number;
  readonly stageId: ShellStageId;
  readonly label: string;
  readonly status: WorkflowDisplayStatus;
  readonly selected: boolean;
  readonly summary: string;
  readonly blockers: readonly string[];
  readonly recoveryLabels?: readonly string[];
  readonly completion: string;
}

export interface WorkflowRecoveryAction extends ShellRecoveryDestinationDto {
  readonly label: string;
}

export interface WorkflowGuidancePresentation {
  readonly stageId: ShellStageId;
  readonly status: WorkflowDisplayStatus;
  readonly summary: string;
  readonly blockers: readonly string[];
  readonly completion: string;
  readonly recoveryActions?: readonly WorkflowRecoveryAction[];
  readonly recommendedAction?: WorkflowPresentationAction;
}

export interface WorkflowPresentation {
  readonly steps: readonly WorkflowStepPresentation[];
  readonly guidance: WorkflowGuidancePresentation;
  readonly attentionCue?: string;
}

const stageDefinitions: readonly { readonly stageId: ShellStageId; readonly label: string }[] = [
  { stageId: "sources", label: "Sources" },
  { stageId: "research_brief", label: "Research Brief" },
  { stageId: "script", label: "Script" },
  { stageId: "storyboard", label: "Storyboard" },
  { stageId: "narration_subtitles", label: "Narration & Subtitles" },
  { stageId: "render", label: "Render" },
  { stageId: "outputs", label: "Review & Publish" }
];

const ownerList = new Intl.ListFormat("en");

/** Presents stage navigation while the shell has only manifest metadata. */
export function presentPendingWorkflow(selectedStage: ShellStageId | undefined): WorkflowPresentation {
  const steps = stageDefinitions.map(({ stageId, label }, index): WorkflowStepPresentation => ({
    number: index + 1, stageId, label, status: "pending", selected: stageId === selectedStage,
    summary: "", blockers: [], completion: ""
  }));
  return {
    steps,
    guidance: { stageId: selectedStage ?? steps[0].stageId, status: "pending", summary: "", blockers: [], completion: "" }
  };
}

/** Derives display-only workflow steps and selected-stage guidance. */
export function presentWorkflow(input: WorkflowPresentationInput): WorkflowPresentation {
  const owners = new Set(input.dashboard.readiness.flatMap((card) =>
    card.recoveryDestinations?.map((destination) => destination.ownerStageId) ?? []));
  const steps = stageDefinitions.map(({ stageId, label }, index) => {
    const badge = input.dashboard.project.stages.find((candidate) => candidate.stageId === stageId);
    const readiness = input.dashboard.readiness.find((candidate) => candidate.stageId === stageId);
    const selected = input.dashboard.selectedStage === stageId;
    const current = input.dashboard.project.lastValidStage === stageId
      || (input.dashboard.project.lastValidStage === null && stageId === "sources");
    const status = displayStatus(badge, readiness, current);
    const blockers = blockerMessages(badge, readiness);
    const waitingFor = new Set(readiness?.recoveryDestinations?.map((destination) => destination.ownerStageId));
    const waitingLabels = stageDefinitions.filter((stage) => stage.stageId !== stageId && waitingFor.has(stage.stageId))
      .map((stage) => stage.label);
    return {
      number: index + 1,
      stageId,
      label,
      status,
      selected,
      summary: readiness?.summary ?? badge?.issueMessage ?? defaultSummary(label, status),
      blockers,
      recoveryLabels: [
        ...(owners.has(stageId) ? ["Review required"] : []),
        ...(waitingLabels.length > 0 ? [`Waiting for ${ownerList.format(waitingLabels)}`] : [])
      ],
      completion: ""
    };
  });

  const completedSteps = steps.map((step, index) => ({
    ...step,
    completion: completionGuidance(step, steps.slice(index + 1))
  }));
  const selectedStep = completedSteps.find((step) => step.selected) ?? completedSteps[0];
  const action = recommendedAction(input);
  const selectedReadiness = input.dashboard.readiness.find((card) => card.stageId === selectedStep.stageId);
  const ownerStages = stageDefinitions.filter((stage) => owners.has(stage.stageId));
  const attentionCue = ownerStages.length === 1 ? `Review required in ${ownerStages[0].label}`
    : ownerStages.length > 1 ? `Review required in ${ownerStages.length} tabs` : undefined;

  return {
    steps: completedSteps,
    attentionCue,
    guidance: {
      stageId: selectedStep.stageId,
      status: selectedStep.status,
      summary: selectedStep.summary,
      blockers: selectedStep.blockers,
      completion: selectedStep.completion,
      recoveryActions: recoveryActions(selectedReadiness?.recoveryDestinations ?? []),
      ...(action === undefined ? {} : { recommendedAction: action })
    }
  };
}

function recoveryActions(destinations: readonly ShellRecoveryDestinationDto[]): readonly WorkflowRecoveryAction[] {
  const actions = new Map<string, WorkflowRecoveryAction>();
  for (const destination of destinations) {
    const owner = stageDefinitions.find((stage) => stage.stageId === destination.ownerStageId);
    if (owner === undefined) continue;
    const label = destination.section === "review-flags" ? `Review ${owner.label} flags`
      : destination.section === "editorial-approval" ? `Review ${owner.label} approval`
        : destination.section === "source-approval" ? "Review source approval" : `Open ${owner.label}`;
    actions.set(`${destination.ownerStageId}:${destination.section ?? ""}`, { ...destination, label });
  }
  return [...actions.values()];
}

function displayStatus(
  badge: ShellStageBadgeDto | undefined,
  readiness: ShellStageReadinessDto | undefined,
  current: boolean
): WorkflowDisplayStatus {
  const statuses = [readiness?.status, badge?.status];
  if (statuses.includes("stale")) return "stale";
  if (statuses.includes("failed")) return "needs-attention";
  if (statuses.includes("blocked") || statuses.includes("unavailable")) return "blocked";
  if (statuses.includes("completed")) return "complete";
  if (statuses.includes("in-progress") || current) return "current";
  return "upcoming";
}

function blockerMessages(
  badge: ShellStageBadgeDto | undefined,
  readiness: ShellStageReadinessDto | undefined
): readonly string[] {
  return [...new Set([
    ...(badge?.issueMessage === undefined ? [] : [badge.issueMessage]),
    ...(readiness?.issues.map((issue) => issue.message) ?? [])
  ])];
}

function defaultSummary(label: string, status: WorkflowDisplayStatus): string {
  const summaries: Record<WorkflowDisplayStatus, string> = {
    complete: `${label} is complete.`,
    current: `${label} is the current production step.`,
    "needs-attention": `${label} needs attention before the workflow can continue.`,
    blocked: `${label} is blocked by unmet prerequisites.`,
    stale: `${label} contains stale evidence that must be refreshed.`,
    pending: "",
    upcoming: `${label} is available for inspection and has not started.`
  };
  return summaries[status];
}

function completionGuidance(
  step: WorkflowStepPresentation,
  laterSteps: readonly WorkflowStepPresentation[]
): string {
  if (step.status === "complete") {
    const nextStep = laterSteps.find((candidate) => candidate.status !== "complete");
    return nextStep === undefined ? "Production workflow complete." : `Continue to ${nextStep.label}.`;
  }
  if (step.status === "blocked") return `Resolve the ${step.label} blockers to continue.`;
  if (step.status === "needs-attention") return `Review and recover ${step.label} before continuing.`;
  if (step.status === "stale") return `Refresh ${step.label} against current upstream evidence.`;
  if (step.status === "upcoming") return `Complete the preceding production steps before ${step.label}.`;
  return `Complete ${step.label} to continue.`;
}

function recommendedAction(input: WorkflowPresentationInput): WorkflowPresentationAction | undefined {
  const actions = input.actions ?? [];
  return actions.find((action) => action.id === input.recommendedActionId && action.enabled)
    ?? actions.find((action) => action.primary === true && action.enabled)
    ?? actions.find((action) => action.enabled);
}
