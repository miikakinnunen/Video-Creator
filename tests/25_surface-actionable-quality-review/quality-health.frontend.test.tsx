// @vitest-environment jsdom
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { App } from "../../src/frontend/App.js";
import { qualityClient, qualityWorkflow, openRender } from "./frontend-fixtures.js";
import { failedReport } from "./fixtures.js";
import { presentQualityOutput } from "../../src/frontend/production-workflow-presentation.js";

describe("quality work in the mounted shell", () => {
  it("counts pending quality once and recommends assessment instead of another render", async () => {
    const workflow = qualityWorkflow();
    const quality = presentQualityOutput(workflow);
    const api = qualityClient({ readProductionWorkflow: vi.fn(async () => workflow) });
    const original = api.openProject;
    api.openProject = async (...args) => ({ ...await original(...args), readiness: [{ stageId: "render", status: "ready", actionable: true, summary: quality.summary, issues: [], quality }] });
    render(<App apiClient={api} />);
    await openRender();
    expect(await screen.findByRole("link", { name: "Assess technical render" })).toBeTruthy();
    const health = screen.getByRole("region", { name: "Workflow health summary" });
    expect(within(health).getByText("Needs attention").nextElementSibling?.textContent).toBe("1");
  });
  it("offers read-only resume for an existing backend assessment after reopening", async () => {
    const report = failedReport();
    const workflow = qualityWorkflow({ qualityAssessment: { state: "available", value: { assessmentId: "active", status: "running", input: report.inputs, issues: [] } } });
    const start = vi.fn();
    const read = vi.fn(async () => ({ status: "found", value: { assessmentId: "active", status: "failed", issues: [] } }));
    render(<App apiClient={qualityClient({ readProductionWorkflow: vi.fn(async () => workflow), startProductionAssessment: start, readProductionAssessment: read })} />);
    await openRender();
    fireEvent.click(await screen.findByRole("button", { name: "Resume assessment tracking" }));
    expect(await screen.findByText("Quality assessment failed")).toBeTruthy();
    expect(start).not.toHaveBeenCalled();
    expect(read).toHaveBeenCalledWith(expect.any(String), "active", expect.any(Object));
  });
});
