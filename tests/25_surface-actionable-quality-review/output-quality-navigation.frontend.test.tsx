// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { App } from "../../src/frontend/App.js";
import type { PublishCandidateQualityReport } from "../../src/quality/index.js";
import { projectId, qualityClient, qualityWorkflow, openRender, workflowWithCustomReport } from "./frontend-fixtures.js";
import { reportFixture, failedReport } from "./fixtures.js";

function reportForDisplayedProject(report: PublishCandidateQualityReport): PublishCandidateQualityReport {
  return { ...report, inputs: { ...report.inputs, output: { ...report.inputs.output, projectId } } };
}

describe("output quality navigation", () => {
  it.each(["unassessed", "active", "stale", "review", "accepted"] as const)("links %s to its owning gate", async state => {
    const report = reportForDisplayedProject(reportFixture());
    const base = workflowWithCustomReport(report as unknown as Record<string, unknown>);
    const workflow = state === "unassessed" ? qualityWorkflow()
      : state === "active" ? qualityWorkflow({ qualityAssessment: { state: "available", value: { assessmentId: "active", status: "running", input: report.inputs, issues: [] } } })
      : state === "stale" ? qualityWorkflow({ review: { state: "blocked", issues: [], value: { decisions: [], classification: { status: "stale", outputHash: report.inputs.output.outputHash, issues: [] } } } })
      : state === "accepted" ? { ...base, review: { state: "available", value: { decisions: [], classification: { status: "current", candidateClassification: "publish-candidate", outputHash: report.inputs.output.outputHash, reportId: report.reportId, reportHash: report.reportHash } } } } : base;
    render(<App apiClient={qualityClient({ readProductionWorkflow: vi.fn(async () => workflow as typeof base), buildOutputMediaUrl: () => "/exact", buildOutputDownloadUrl: () => "/download" })} />);
    await openRender();
    if (state === "accepted") expect((await screen.findByRole("link", { name: "Download accepted output" })).getAttribute("href")).toBe("/download");
    fireEvent.click(screen.getByRole("tab", { name: /Review & Publish/ }));
    await screen.findByRole("heading", { name: "Selected deliverable" });
    if (state === "accepted") expect(screen.queryByRole("region", { name: "Outstanding publication gate" })).toBeNull();
    else {
      const label = state === "review" ? "Open Render human review" : "Open Render quality assessment";
      expect(await screen.findByRole("button", { name: label })).toBeTruthy();
    }
  });

  it("keeps controls in Render and focuses correction guidance from the deliverable surface", async () => {
    const report = reportForDisplayedProject(failedReport());
    const api = qualityClient({ readProductionWorkflow: vi.fn(async () => workflowWithCustomReport(report as unknown as Record<string, unknown>)),
      buildOutputMediaUrl: () => "/exact-output", buildOutputDownloadUrl: () => "/exact-download" });
    render(<App apiClient={api} />);
    await openRender();
    fireEvent.click(screen.getByRole("tab", { name: /Review & Publish/ }));
    const back = await screen.findByRole("button", { name: "Open Render correction guidance" });
    expect(screen.queryByRole("button", { name: "Assess technical render" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Accept publish candidate" })).toBeNull();
    fireEvent.click(back);
    expect(await screen.findByRole("button", { name: "Assess technical render" })).toBeTruthy();
    await waitFor(() => expect(document.activeElement?.id).toBe("quality-correction"));
    expect(screen.getByRole("button", { name: "Accept publish candidate" })).toBeTruthy();
  });
});
