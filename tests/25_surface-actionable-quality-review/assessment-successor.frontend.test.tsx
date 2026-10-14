// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { App } from "../../src/frontend/App.js";
import { openRender, qualityClient, qualityWorkflow, workflowWithCustomReport } from "./frontend-fixtures.js";
import { failedReport } from "./fixtures.js";

it("resumes a new backend assessment after applying a previous assessment on the same output", async () => {
  const report = failedReport();
  let workflow = qualityWorkflow();
  const start = vi.fn(async () => {
    workflow = workflowWithCustomReport(report as unknown as Record<string, unknown>);
    return { status: "started", assessment: { assessmentId: report.assessmentId, status: "succeeded", issues: [] } };
  });
  const read = vi.fn(async (_project: string, assessmentId: string) => ({ status: "found", value: { assessmentId, status: assessmentId === "successor" ? "failed" : "succeeded", issues: [] } }));
  render(<App apiClient={qualityClient({ readProductionWorkflow: vi.fn(async () => workflow), startProductionAssessment: start, readProductionAssessment: read })} />);
  await openRender();
  fireEvent.click(await screen.findByRole("button", { name: "Assess technical render" }));
  await screen.findByRole("heading", { name: "Current quality report" });
  workflow = { ...workflow, qualityAssessment: { state: "available", value: { schemaVersion: 1, projectId: report.inputs.output.projectId, policyId: report.policy.policyId, queuedAt: report.createdAt, assessmentId: "successor", status: "running", input: report.inputs, issues: [] } } } as typeof workflow;
  fireEvent.click(screen.getByRole("button", { name: "Refresh Render" }));
  fireEvent.click(await screen.findByRole("button", { name: "Resume assessment tracking" }));
  expect(await screen.findByText("Quality assessment failed")).toBeTruthy();
  expect(read).toHaveBeenCalledWith(expect.any(String), "successor", expect.any(Object));
  expect(start).toHaveBeenCalledTimes(1);
});
