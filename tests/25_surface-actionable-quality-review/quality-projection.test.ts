import { describe, expect, it } from "vitest";
import { projectShellWorkflow } from "../../src/backend/index.js";
import { presentWorkflow } from "../../src/frontend/index.js";
import { input, narration } from "./projection-fixtures.js";
import { guidanceProject } from "./guidance-project.js";
import { normalWorkflowDashboard } from "../21_redesign-guided-frontend-workflow/fixtures/workflow-fixtures.js";

describe("quality-aware canonical projection", () => {
  it("returns failed quality work to Render while retaining output availability and one attention item", async () => {
    const p = await guidanceProject();
    try {
      const workflow = await p.service.read({ projectId: p.projectId });
      const result = projectShellWorkflow({ ...input(["research_brief", "script", "storyboard"]),
        narration: { state: "available", value: narration(true) }, production: { state: "available", value: workflow } });
      expect(result.lastValidStage).toBe("render");
      expect(result.readiness.find(x => x.stageId === "render")).toMatchObject({ status: "failed", quality: { state: "failed", action: "correct", technicalRenderAvailable: true } });
      expect(result.readiness.find(x => x.stageId === "outputs")?.summary).toMatch(/Render/);
      const dashboard = normalWorkflowDashboard();
      const presentation = presentWorkflow({ dashboard: { ...dashboard, project: { ...dashboard.project, stages: result.stages, lastValidStage: result.lastValidStage }, readiness: result.readiness, selectedStage: "render" } });
      expect(presentation.steps.find(x => x.stageId === "render")?.status).toBe("needs-attention");
      expect(presentation.guidance.summary).toMatch(/4 failed checks/);
    } finally { await p.cleanup(); }
  });
});
