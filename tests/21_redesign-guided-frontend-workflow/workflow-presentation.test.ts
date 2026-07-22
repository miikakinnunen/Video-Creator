import { describe, expect, it } from "vitest";

import { presentWorkflow } from "../../src/frontend/index.js";
import { normalWorkflowDashboard, workflowFixtureBuilders } from "./fixtures/workflow-fixtures.js";

describe("guided workflow presentation", () => {
  it("derives the ordered semantic workflow states from existing dashboard evidence", () => {
    const presentation = presentWorkflow({ dashboard: normalWorkflowDashboard() });

    expect(presentation.steps.map(({ number, stageId, label, status, selected }) => ({
      number,
      stageId,
      label,
      status,
      selected
    }))).toEqual([
      { number: 1, stageId: "sources", label: "Sources", status: "complete", selected: false },
      { number: 2, stageId: "research_brief", label: "Research Brief", status: "complete", selected: false },
      { number: 3, stageId: "script", label: "Script", status: "current", selected: true },
      { number: 4, stageId: "storyboard", label: "Storyboard", status: "upcoming", selected: false },
      { number: 5, stageId: "narration_subtitles", label: "Narration & Subtitles", status: "blocked", selected: false },
      { number: 6, stageId: "render", label: "Render", status: "needs-attention", selected: false },
      { number: 7, stageId: "outputs", label: "Review & Publish", status: "stale", selected: false }
    ]);
  });

  it("keeps last-valid lifecycle state distinct from an inspectable future selection", () => {
    const dashboard = workflowFixtureBuilders.empty();
    const presentation = presentWorkflow({
      dashboard: {
        ...dashboard,
        project: {
          ...dashboard.project,
          lastValidStage: "script",
          stages: dashboard.project.stages.map((stage) => ({
            ...stage,
            status: stage.stageId === "sources" || stage.stageId === "research_brief" ? "completed" as const : "ready" as const
          }))
        },
        selectedStage: "storyboard" as const
      }
    });

    expect(presentation.steps.find((step) => step.stageId === "script")).toMatchObject({
      status: "current",
      selected: false
    });
    expect(presentation.steps.find((step) => step.stageId === "storyboard")).toMatchObject({
      status: "upcoming",
      selected: true
    });
  });

  it("keeps Sources current when a new project inspects a future stage", () => {
    const dashboard = workflowFixtureBuilders.empty();
    const presentation = presentWorkflow({
      dashboard: { ...dashboard, selectedStage: "research_brief" }
    });

    expect(presentation.steps.find((step) => step.stageId === "sources")).toMatchObject({
      status: "current",
      selected: false
    });
    expect(presentation.steps.find((step) => step.stageId === "research_brief")).toMatchObject({
      status: "upcoming",
      selected: true
    });
  });

  it("recommends only an enabled operation already exposed by the selected stage", () => {
    const actions = [
      { id: "approve", label: "Approve script", enabled: false, primary: true },
      { id: "request-regeneration", label: "Request regeneration", enabled: true }
    ] as const;

    const presentation = presentWorkflow({
      dashboard: normalWorkflowDashboard(),
      actions,
      recommendedActionId: "approve"
    });

    expect(presentation.guidance.recommendedAction).toEqual(actions[1]);
    expect(actions[0].enabled).toBe(false);
  });

  it("does not synthesize availability when every exposed mutation is disabled", () => {
    const actions = [{ id: "approve", label: "Approve script", enabled: false, primary: true }] as const;
    const presentation = presentWorkflow({ dashboard: normalWorkflowDashboard(), actions });

    expect(presentation.guidance.recommendedAction).toBeUndefined();
    expect(actions).toEqual([{ id: "approve", label: "Approve script", enabled: false, primary: true }]);
  });

  it("guides a completed stage to the next incomplete or attention-needed step", () => {
    const dashboard = normalWorkflowDashboard();
    const presentation = presentWorkflow({ dashboard: { ...dashboard, selectedStage: "sources" } });

    expect(presentation.guidance).toMatchObject({
      stageId: "sources",
      status: "complete",
      completion: "Continue to Script."
    });
  });

  it("treats a complete selected stage as continuation guidance instead of inventing a mutation", () => {
    const presentation = presentWorkflow({
      dashboard: workflowFixtureBuilders.completed(),
      actions: [{ id: "publish-again", label: "Publish again", enabled: false }]
    });

    expect(presentation.guidance.status).toBe("complete");
    expect(presentation.guidance.recommendedAction).toBeUndefined();
    expect(presentation.guidance.completion).toBe("Production workflow complete.");
  });

  it("preserves readable partial state while exposing its blocker separately", () => {
    const presentation = presentWorkflow({ dashboard: workflowFixtureBuilders.partialData() });

    expect(presentation.guidance).toMatchObject({
      stageId: "outputs",
      status: "stale",
      summary: "The previous publish candidate remains available.",
      blockers: ["Current assessment could not be read."]
    });
  });

  it("provides reusable fixtures for each required workflow condition", () => {
    expect(Object.keys(workflowFixtureBuilders)).toEqual([
      "normal",
      "empty",
      "blocked",
      "stale",
      "recovery",
      "partialData",
      "inProgress",
      "completed"
    ]);
    expect(Object.values(workflowFixtureBuilders).map((build) => build().project.stages)).toSatisfy(
      (stageSets: readonly (readonly unknown[])[]) => stageSets.every((stages) => stages.length === 7)
    );
  });
});
