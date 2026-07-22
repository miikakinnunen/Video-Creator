import type {
  ShellDashboardDto,
  ShellStageBadgeDto,
  ShellStageId,
  ShellStageReadinessDto
} from "../../../src/shared/index.js";

const orderedStages: readonly ShellStageId[] = [
  "sources",
  "research_brief",
  "script",
  "storyboard",
  "narration_subtitles",
  "render",
  "outputs"
];

type StageOverrides = Partial<Record<ShellStageId, ShellStageBadgeDto["status"]>>;

export interface WorkflowDashboardOptions {
  readonly selectedStage?: ShellStageId;
  readonly lastValidStage?: ShellStageId | null;
  readonly stages?: StageOverrides;
  readonly readiness?: readonly ShellStageReadinessDto[];
}

export function workflowDashboard(options: WorkflowDashboardOptions = {}): ShellDashboardDto {
  const stages = options.stages ?? {};
  return {
    project: {
      projectId: "guided-workflow",
      folderName: "guided-workflow",
      title: "Guided Workflow",
      source: { kind: "topic", value: "A guided production workflow" },
      updatedAt: "2026-07-22T08:00:00.000Z",
      lastValidStage: options.lastValidStage === undefined ? "script" : options.lastValidStage,
      stages: orderedStages.map((stageId) => ({ stageId, status: stages[stageId] ?? "ready" }))
    },
    selectedStage: options.selectedStage ?? "script",
    providers: { selections: {}, providers: [] },
    readiness: options.readiness ?? []
  };
}

export function normalWorkflowDashboard(): ShellDashboardDto {
  return workflowDashboard({
    stages: {
      sources: "completed",
      research_brief: "completed",
      script: "in-progress",
      narration_subtitles: "blocked",
      render: "failed",
      outputs: "stale"
    },
    readiness: [
      {
        stageId: "narration_subtitles",
        status: "blocked",
        actionable: false,
        summary: "Narration is waiting for an approved script.",
        issues: [{ code: "script-approval-missing", message: "Approve the current script." }]
      },
      {
        stageId: "outputs",
        status: "stale",
        actionable: false,
        summary: "Previous deliverables remain readable but are stale.",
        issues: [{ code: "assessment-stale", message: "Reassess the current render." }]
      }
    ]
  });
}

export const workflowFixtureBuilders = {
  normal: normalWorkflowDashboard,
  empty: () => workflowDashboard({ lastValidStage: null, selectedStage: "sources" }),
  blocked: () => workflowDashboard({ stages: { sources: "blocked" }, lastValidStage: null, selectedStage: "sources" }),
  stale: () => workflowDashboard({ stages: { storyboard: "stale" }, lastValidStage: "script", selectedStage: "storyboard" }),
  recovery: () => ({
    ...workflowDashboard({ stages: { script: "blocked" }, selectedStage: "script" }),
    recovery: {
      kind: "stale-stage" as const,
      message: "The script changed outside this application.",
      choices: ["reload-project" as const],
      stageId: "script" as const
    }
  }),
  partialData: () => workflowDashboard({
    stages: { render: "failed", outputs: "stale" },
    lastValidStage: "render",
    selectedStage: "outputs",
    readiness: [{
      stageId: "outputs",
      status: "stale",
      actionable: false,
      summary: "The previous publish candidate remains available.",
      issues: [{ code: "assessment-read-failed", message: "Current assessment could not be read." }]
    }]
  }),
  inProgress: () => workflowDashboard({ stages: { script: "in-progress" }, selectedStage: "script" }),
  completed: () => workflowDashboard({
    stages: Object.fromEntries(orderedStages.map((stageId) => [stageId, "completed"])) as StageOverrides,
    lastValidStage: "outputs",
    selectedStage: "outputs"
  })
} as const;

