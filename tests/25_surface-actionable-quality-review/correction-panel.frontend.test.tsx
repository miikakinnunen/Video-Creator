// @vitest-environment jsdom
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { App } from "../../src/frontend/App.js";
import { createCorrectionGuidance } from "../../src/production-workflow/correction-guidance.js";
import { failedReport } from "./fixtures.js";
import { qualityClient, openRender, workflowWithCustomReport, projectId } from "./frontend-fixtures.js";

const report = failedReport();
const scope = { projectId, taskId: "task-1", packageId: report.inputs.packageId, packageVersion: report.inputs.packageVersion, packageHash: report.inputs.packageHash,
  artifactId: report.inputs.output.artifactId, attemptId: report.inputs.output.attemptId, outputHash: report.inputs.output.outputHash,
  reportId: report.reportId, reportHash: report.reportHash, assessmentId: report.assessmentId, policyId: report.policy.policyId };
const ready = createCorrectionGuidance(scope, report, { taskId: "task-1", taskKind: "render-package", targetSkill: "codex", requestRef: "agent-handoff/tasks/task-1/request.json", instructionText: "Correct only identified findings." } as never);
function workflow() {
  const base = workflowWithCustomReport(report as unknown as Record<string, unknown>);
  return { ...base, packageHandoffs: { state: "available", value: { tasks: [], issues: [], selection: { state: "explicit", taskId: "task-1" } } } } as typeof base;
}

describe("scoped correction panel", () => {
  it("replaces a copyable brief with the successor report scope on refresh", async () => {
    let current = workflow();
    const successor = { ...report, reportId: "successor-report", reportHash: `sha256:${"e".repeat(64)}` };
    const successorScope = { ...scope, reportId: successor.reportId, reportHash: successor.reportHash };
    const successorGuidance = createCorrectionGuidance(successorScope, successor, { ...ready.request, expectedStructuredJsonOutputs: [], expectedMarkdownCompanions: [], projectArtifacts: [], instructionText: "Correct only identified findings." });
    const read = vi.fn().mockResolvedValueOnce(ready).mockResolvedValueOnce(successorGuidance);
    render(<App apiClient={qualityClient({ readProductionWorkflow: vi.fn(async () => current), readProductionCorrectionGuidance: read })} />);
    await openRender();
    fireEvent.click(await screen.findByRole("button", { name: "Prepare correction guidance" }));
    await screen.findByRole("textbox", { name: "Scoped correction brief" });
    current = { ...current, qualityReport: { state: "available", value: successor }, review: { state: "available", value: { classification: { status: "current", outputHash: scope.outputHash, reportId: successor.reportId, reportHash: successor.reportHash, candidateClassification: "technical-render" }, decisions: [] } } } as typeof current;
    fireEvent.click(screen.getByRole("button", { name: "Refresh Render" }));
    await screen.findByText(new RegExp(`Report ${successor.reportId}`));
    expect(screen.queryByRole("textbox", { name: "Scoped correction brief" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Prepare correction guidance" }));
    expect((await screen.findByRole("textbox", { name: "Scoped correction brief" }) as HTMLTextAreaElement).value).toContain(successor.reportId);
    expect(read).toHaveBeenLastCalledWith(projectId, expect.objectContaining({ reportId: successor.reportId, reportHash: successor.reportHash }), expect.any(Object));
  });

  it("keeps failed report evidence readable after a read error and offers manual copy when clipboard is unavailable", async () => {
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: undefined });
    const read = vi.fn().mockRejectedValueOnce(new Error("Refresh Render and retry guidance.")).mockResolvedValueOnce(ready);
    render(<App apiClient={qualityClient({ readProductionWorkflow: vi.fn(async () => workflow()), readProductionCorrectionGuidance: read })} />);
    await openRender();
    fireEvent.click(await screen.findByRole("button", { name: "Prepare correction guidance" }));
    await screen.findByRole("alert");
    expect(screen.getByText("4 failed checks")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Prepare correction guidance" }));
    await screen.findByRole("textbox", { name: "Scoped correction brief" });
    fireEvent.click(screen.getByRole("button", { name: "Copy correction brief" }));
    expect(await screen.findByText("Clipboard unavailable. Select and copy the scoped correction brief above.")).toBeTruthy();
    expect(screen.getByRole("textbox", { name: "Scoped correction brief" })).toBeTruthy();
  });

  it("shows concise checks and all expandable exact evidence, then a read-only scoped brief", async () => {
    const read = vi.fn(async (_projectId: string, _body: unknown, _options?: { signal?: AbortSignal }) => ready);
    const writeText = vi.fn(async () => undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    render(<App apiClient={qualityClient({ readProductionWorkflow: vi.fn(async () => workflow()), readProductionCorrectionGuidance: read, readNarrationPreview: vi.fn(async () => ({ status: "blocked" as const, issues: [] })) })} />);
    await openRender();
    expect(await screen.findByText("4 failed checks")).toBeTruthy();
    expect(screen.getByRole("table", { name: "Quality checks" })).toBeTruthy();
    expect(screen.getByText("47 findings · 47 cues · 4 scenes · identified")).toBeTruthy();
    const details = screen.getByText("47 findings · 47 cues · 4 scenes · identified").closest("details")!;
    fireEvent.click(within(details).getByText("47 findings · 47 cues · 4 scenes · identified"));
    expect(within(details).getByText("Cue cue-46 is too fast (67 cps).")).toBeTruthy();
    expect(screen.getByText("121 findings · 121 cues · 4 scenes · identified")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Prepare correction guidance" }));
    const brief = await screen.findByRole("textbox", { name: "Scoped correction brief" });
    expect((brief as HTMLTextAreaElement).value).toContain(scope.outputHash);
    expect((brief as HTMLTextAreaElement).value).toContain("Import corrected package → Approve current package → Render approved package → Reassess exact output");
    expect(screen.getByRole("button", { name: "Open Narration & Subtitles" })).toBeTruthy();
    expect(screen.getByText(/Use the application audio mastering workflow/, { selector: "p" })).toBeTruthy();
    expect(read).toHaveBeenCalledWith(projectId, expect.objectContaining({ taskId: "task-1", reportHash: report.reportHash }), expect.objectContaining({ signal: expect.any(AbortSignal) }));
    fireEvent.click(screen.getByRole("button", { name: "Copy correction brief" }));
    expect(await screen.findByText("Correction brief copied.")).toBeTruthy();
    expect(writeText).toHaveBeenCalledWith(ready.brief);
    fireEvent.click(screen.getByRole("button", { name: "Open Narration & Subtitles" }));
    expect(await screen.findByRole("tab", { name: /Narration & Subtitles/, selected: true })).toBeTruthy();
    expect(screen.queryByRole("textbox", { name: "Scoped correction brief" })).toBeNull();
  });

  it("preserves the report with an actionable stale-guidance result", async () => {
    render(<App apiClient={qualityClient({ readProductionWorkflow: vi.fn(async () => workflow()), readProductionCorrectionGuidance: vi.fn(async () => ({ status: "blocked", schemaId: "production-correction-guidance.v1", issues: [{ code: "correction-guidance-stale", recovery: "refresh-quality-evidence", message: "Refresh exact quality evidence and retry." }] } as const)) })} />);
    await openRender();
    fireEvent.click(await screen.findByRole("button", { name: "Prepare correction guidance" }));
    expect(await screen.findByText("Refresh exact quality evidence and retry.")).toBeTruthy();
    expect(screen.getByText("4 failed checks")).toBeTruthy();
    expect(screen.queryByRole("textbox", { name: "Scoped correction brief" })).toBeNull();
  });

  it("discards guidance completing after navigation away from Render", async () => {
    let resolve!: (v: typeof ready) => void;
    const pending = new Promise<typeof ready>(r => { resolve = r; });
    const read = vi.fn(async (_projectId: string, _body: unknown, _options?: { signal?: AbortSignal }) => pending);
    const api = qualityClient({ readProductionWorkflow: vi.fn(async () => workflow()), readProductionCorrectionGuidance: read,
      readNarrationPreview: vi.fn(async () => ({ status: "blocked" as const, issues: [] })) });
    render(<App apiClient={api} />);
    await openRender();
    fireEvent.click(await screen.findByRole("button", { name: "Prepare correction guidance" }));
    fireEvent.click(screen.getByRole("tab", { name: /Narration & Subtitles/ }));
    await act(async () => { resolve(ready); await pending; });
    expect(read.mock.calls[0]?.[2]?.signal?.aborted).toBe(true);
    expect(screen.queryByRole("textbox", { name: "Scoped correction brief" })).toBeNull();
  });
});
