// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { App } from "../../src/frontend/App.js";
import { qualityClient, openRender, workflowWithCustomReport, projectId } from "./frontend-fixtures.js";
import { reportFixture } from "./fixtures.js";

const report = reportFixture();
describe("identified frame review", () => {
  it("requires explicit baseline review again after report replacement", async () => {
    const initial = workflowWithCustomReport(report as unknown as Record<string, unknown>);
    const first = { ...initial, review: { state: "available" as const, value: { decisions: [], classification: { status: "current" as const,
      candidateClassification: "review-candidate" as const, outputHash: report.inputs.output.outputHash, reportId: report.reportId, reportHash: report.reportHash, baselineId: "old-baseline" } } } };
    const successor = reportFixture({ reportId: "successor-report", reportHash: `sha256:${"a".repeat(64)}` });
    const read = vi.fn().mockResolvedValueOnce(first).mockResolvedValue(workflowWithCustomReport(successor as unknown as Record<string, unknown>));
    render(<App apiClient={qualityClient({ readProductionWorkflow: read })} />);
    await openRender();
    await screen.findByText("Review candidate");
    await waitFor(() => expect(screen.queryByText("Accept the current representative frame baseline.")).toBeNull());
    fireEvent.click(screen.getByRole("button", { name: "Refresh Render" }));
    expect(await screen.findByText("Accept the current representative frame baseline.")).toBeTruthy();
    expect((screen.getByRole("button", { name: "Accept publish candidate" }) as HTMLButtonElement).disabled).toBe(true);
  });
  it("labels frames, seeks and opens only their exact output, and keeps baseline separate from publication", async () => {
    const accept = vi.fn(async () => ({ status: "accepted", baseline: { baselineId: "baseline" } }));
    const workflow = { ...workflowWithCustomReport(report as unknown as Record<string, unknown>), frameComparison: { state: "available", value: {
      status: "review-required", reportId: report.reportId, baselineId: "prior", comparisons: [
        { frameId: "frame-intro", status: "changed", sceneId: "scene-intro", role: "kinetic-typography", visualRequirementId: "title", reviewRequired: true, acceptedHash: "old", currentHash: "new" },
        { frameId: "removed-frame", status: "missing", sceneId: "scene-old", role: "diagram", visualRequirementId: "old", reviewRequired: true },
        { frameId: "frame-diagram", status: "added", sceneId: "scene-diagram", role: "generated-diagram", visualRequirementId: "diagram", reviewRequired: true }
      ] } } };
    const media = vi.fn(() => "/exact-output");
    const api = qualityClient({ readProductionWorkflow: vi.fn(async () => workflow as never), buildOutputMediaUrl: media,
      acceptProductionBaseline: accept, openProject: vi.fn(async () => { const base = await qualityClient({}).openProject(projectId); return base; }) });
    render(<App apiClient={api} />);
    await openRender();
    expect(await screen.findByText("Scene scene-intro · kinetic-typography · 00:04.000 · 1920 × 1080")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Open frame-intro at 00:04.000" }).getAttribute("href")).toBe("/exact-output#t=4");
    fireEvent.click(screen.getByRole("button", { name: "Seek frame-intro to 00:04.000" }));
    expect((screen.getByLabelText("Exact output for frame review") as HTMLVideoElement).currentTime).toBe(4);
    expect(media).toHaveBeenCalledWith({ projectId, attemptId: report.inputs.output.attemptId, outputHash: report.inputs.output.outputHash });
    expect(screen.getByText(/Baseline acceptance records reviewed frames/)).toBeTruthy();
    expect(screen.getByText("frame-intro · changed · scene-intro · kinetic-typography")).toBeTruthy();
    expect(screen.getByText("removed-frame · missing · scene-old · diagram")).toBeTruthy();
    expect(screen.getByText("frame-diagram · added · scene-diagram · generated-diagram")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Accept representative frame baseline" }));
    await waitFor(() => expect(accept).toHaveBeenCalledWith(projectId, expect.objectContaining({ outputHash: report.inputs.output.outputHash, reportId: report.reportId, reportHash: report.reportHash,
      frames: report.representativeFrames.map(frame => ({ frameId: frame.frameId, contentHash: frame.contentHash })) })));
  });
});
