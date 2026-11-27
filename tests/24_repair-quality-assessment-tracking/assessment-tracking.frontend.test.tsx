// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { App } from "../../src/frontend/App.js";
import { ShellApiError } from "../../src/frontend/api-client.js";
import { deferred, openRender, projectId, qualityClient, qualityWorkflow, workflowWithReport } from "./fixtures.js";

afterEach(() => { cleanup(); vi.useRealTimers(); });
const assessment = (status: string, id = "tracked") => ({ status: "found", value: { assessmentId: id, status, issues: [] } });
async function tick(ms: number) { await act(async () => { await vi.advanceTimersByTimeAsync(ms); }); }

async function mount(options: { budget?: number; publicationBudget?: number; read?: ReturnType<typeof vi.fn>; prior?: boolean; startStatus?: string } = {}) {
  let published = false;
  const read = options.read ?? vi.fn(async () => assessment("running"));
  const start = vi.fn(async () => ({ status: "started", assessment: assessment(options.startStatus ?? "queued").value }));
  const workflowRead = vi.fn(async () => published ? workflowWithReport("tracked") : options.prior ? workflowWithReport("prior") : qualityWorkflow());
  const client = qualityClient({ readProductionWorkflow: workflowRead, readProductionAssessment: read, startProductionAssessment: start });
  const view = render(<App apiClient={client} assessmentExecutionBudgetMs={options.budget} assessmentPublicationBudgetMs={options.publicationBudget ?? 30_000} />);
  await openRender();
  await screen.findByRole("button", { name: "Assess technical render" });
  vi.useFakeTimers();
  fireEvent.click(screen.getByRole("button", { name: "Assess technical render" }));
  await tick(0);
  return { ...view, start, read, workflowRead, client, publish: () => { published = true; } };
}

describe("exact assessment observation through Render", () => {
  it("tracks a slow assessment past two minutes and automatically applies only its report", async () => {
    let status = "queued";
    const read = vi.fn(async () => assessment(status));
    const view = await mount({ read, prior: true });
    await tick(15_000); status = "running"; await tick(128_000);
    expect(screen.getByText("Quality assessment running")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Assess technical render" }).hasAttribute("disabled")).toBe(true);
    expect(screen.getByRole("heading", { name: "Prior quality report" })).toBeTruthy();
    expect(view.workflowRead).toHaveBeenCalledTimes(1);
    status = "succeeded"; view.publish(); await tick(2_000);
    expect(screen.getByRole("heading", { name: "Current quality report" })).toBeTruthy();
    expect(screen.queryByText("Loading Render")).toBeNull();
    expect(view.start).toHaveBeenCalledTimes(1);
  });

  it("exhausts execution honestly, releases loading, and resumes without another start", async () => {
    const view = await mount({ budget: 3_000, prior: true });
    await tick(3_000);
    expect(screen.getByText("Quality assessment status needs a refresh")).toBeTruthy();
    expect(screen.queryByText("Quality assessment running")).toBeNull();
    expect(screen.getByText(/tracking paused.*running/i)).toBeTruthy();
    expect(screen.queryByText(/succeeded, but/)).toBeNull();
    expect(screen.queryByText("Loading Render")).toBeNull();
    expect(screen.getByRole("button", { name: "Refresh Render" }).hasAttribute("disabled")).toBe(false);
    expect(screen.getByRole("button", { name: "Assess technical render" }).hasAttribute("disabled")).toBe(true);
    view.read.mockResolvedValue(assessment("succeeded")); view.publish();
    fireEvent.click(screen.getByRole("button", { name: "Resume assessment tracking" })); await tick(0);
    expect(screen.getByRole("heading", { name: "Current quality report" })).toBeTruthy();
    expect(view.start).toHaveBeenCalledTimes(1);
  });

  it("starts the publication budget only after success, then offers delayed-publication recovery", async () => {
    let status = "running";
    const view = await mount({ publicationBudget: 3_000, read: vi.fn(async () => assessment(status)) });
    await tick(30_000); status = "succeeded"; await tick(2_000);
    expect(screen.getByText("Quality assessment succeeded — awaiting report publication")).toBeTruthy();
    await tick(3_000);
    expect(screen.getByText(/tracked succeeded, but its authoritative report is not available yet/i)).toBeTruthy();
    expect(screen.queryByText("Loading Render")).toBeNull();
    view.publish(); fireEvent.click(screen.getByRole("button", { name: "Resume assessment tracking" })); await tick(0);
    expect(screen.getByRole("heading", { name: "Current quality report" })).toBeTruthy();
  });

  it.each(["failed", "interrupted"])("shows %s truthfully and releases owned loading", async (status) => {
    await mount({ read: vi.fn(async () => assessment(status)), prior: true });
    expect(screen.getByText(`Quality assessment ${status}`)).toBeTruthy();
    expect(screen.queryByText("Loading Render")).toBeNull();
    expect(screen.getByRole("heading", { name: "Prior quality report" })).toBeTruthy();
  });

  it("preserves prior evidence and exposes enabled recovery after a read error", async () => {
    await mount({ read: vi.fn(async () => { throw new Error("temporary transport failure"); }), prior: true });
    expect(screen.getByText(/Assessment tracked could not be read/)).toBeTruthy();
    expect(screen.queryByText("Loading Render")).toBeNull();
    expect(screen.getByRole("button", { name: "Resume assessment tracking" }).hasAttribute("disabled")).toBe(false);
    expect(screen.getByRole("heading", { name: "Prior quality report" })).toBeTruthy();
  });

  it("keeps raw read transport diagnostics behind an expandable inspector", async () => {
    await mount({ read: vi.fn(async () => { throw new ShellApiError("/assessment", 503, { message: "Unavailable", debug: "debug-only-marker" }); }) });
    expect(screen.getByText(/Assessment tracked could not be read/).textContent).not.toContain("debug-only-marker");
    expect(screen.getByText("Assessment read diagnostics")).toBeTruthy();
  });

  it("bounds an unresponsive read and ignores its late terminal response", async () => {
    const late = deferred<unknown>();
    const view = await mount({ budget: 3_000, read: vi.fn(() => late.promise), prior: true });
    await tick(3_000);
    expect(screen.queryByText("Loading Render")).toBeNull();
    expect(screen.getByRole("button", { name: "Resume assessment tracking" })).toBeTruthy();
    view.publish(); await act(async () => { late.resolve(assessment("succeeded")); });
    expect(screen.getByRole("heading", { name: "Prior quality report" })).toBeTruthy();
  });

  it("aborts reads on unmount and ignores late responses", async () => {
    const late = deferred<unknown>(); const read = vi.fn((_project: string, _id: string, _options?: { signal?: AbortSignal }) => late.promise);
    const view = await mount({ read });
    const signal = read.mock.calls[0]?.[2]?.signal as AbortSignal;
    view.unmount();
    expect(signal.aborted).toBe(true);
    await act(async () => { late.resolve(assessment("succeeded")); });
    expect(view.workflowRead).toHaveBeenCalledTimes(1);
  });

  it("detaches on navigation, preserves identity, and resumes the same job on return", async () => {
    const late = deferred<unknown>();
    const read = vi.fn((_project: string, _id: string, _options?: { signal?: AbortSignal }) => late.promise);
    const view = await mount({ read });
    const signal = read.mock.calls[0][2]!.signal!;
    fireEvent.click(screen.getByRole("tab", { name: /Review.*Publish/ })); await tick(0);
    expect(signal.aborted).toBe(true);
    await act(async () => { late.resolve(assessment("succeeded")); });
    fireEvent.click(screen.getByRole("tab", { name: /Render/ })); await tick(0);
    expect(screen.queryByText("Loading Render")).toBeNull();
    expect(screen.getByRole("button", { name: "Resume assessment tracking" })).toBeTruthy();
    view.publish(); fireEvent.click(screen.getByRole("button", { name: "Resume assessment tracking" })); await tick(0);
    expect(screen.getByRole("heading", { name: "Current quality report" })).toBeTruthy();
    expect(view.start).toHaveBeenCalledTimes(1);
  });

  it("output replacement aborts old reads and late evidence cannot overwrite the replacement", async () => {
    const late = deferred<unknown>();
    const read = vi.fn((_project: string, _id: string, _options?: { signal?: AbortSignal }) => late.promise);
    const view = await mount({ read });
    const signal = read.mock.calls[0][2]!.signal!;
    const original = qualityWorkflow() as unknown as { technicalRender: { value: { outputs: Record<string, unknown>[] } } };
    const replacement = qualityWorkflow({ technicalRender: { state: "available", value: { status: "available", outputs: [{ ...original.technicalRender.value.outputs[0], outputHash: "replacement-hash" }] } } });
    const nextClient = { ...view.client, readProductionWorkflow: vi.fn(async () => replacement) };
    view.rerender(<App apiClient={nextClient} />); await tick(0);
    expect(signal.aborted).toBe(true);
    await act(async () => { late.resolve(assessment("succeeded")); });
    expect(screen.queryByRole("heading", { name: "Current quality report" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Resume assessment tracking" })).toBeNull();
    expect(screen.queryByText("Loading Render")).toBeNull();
    expect(nextClient.readProductionWorkflow).toHaveBeenCalledTimes(1);
  });

  it("project replacement releases only the old observer and ignores its late response", async () => {
    const late = deferred<unknown>();
    const read = vi.fn((_project: string, _id: string, _options?: { signal?: AbortSignal }) => late.promise);
    const view = await mount({ read });
    const signal = read.mock.calls[0][2]!.signal!;
    fireEvent.click(screen.getByRole("button", { name: "Projects" })); await tick(0);
    expect(signal.aborted).toBe(true);
    await act(async () => { late.resolve(assessment("succeeded")); });
    expect(screen.queryByText("Loading Render")).toBeNull();
    expect(view.workflowRead).toHaveBeenCalledTimes(1);
  });

  it("revalidates a suspended active job on Refresh and does not permit another start", async () => {
    const view = await mount({ budget: 3_000 }); await tick(3_000);
    const before = view.read.mock.calls.length;
    fireEvent.click(screen.getByRole("button", { name: "Refresh Render" })); await tick(0);
    expect(view.read.mock.calls.length).toBeGreaterThan(before);
    expect(screen.getByRole("button", { name: "Assess technical render" }).hasAttribute("disabled")).toBe(true);
    expect(view.start).toHaveBeenCalledTimes(1);
  });

  it("uses the publication budget when the start response already confirms success", async () => {
    const late = deferred<unknown>();
    await mount({ startStatus: "succeeded", publicationBudget: 3_000, read: vi.fn(() => late.promise) });
    await tick(3_000);
    expect(screen.queryByText("Loading Render")).toBeNull();
    expect(screen.getByText(/tracked succeeded, but its authoritative report is not available yet/i)).toBeTruthy();
  });

  it("rejects assessment responses for a different output without reading publication", async () => {
    const view = await mount({ read: vi.fn(async () => ({ ...assessment("succeeded"), value: { ...assessment("succeeded").value, input: { output: { outputHash: "wrong-output" } } } })) });
    expect(screen.getByText(/Assessment tracked could not be read/)).toBeTruthy();
    expect(view.workflowRead).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("Loading Render")).toBeNull();
  });

  it.each(["wrong-output", "stale"])("does not apply a matching assessment report with %s evidence", async (kind) => {
    const view = await mount({ publicationBudget: 3_000 });
    const candidate = structuredClone(workflowWithReport("tracked")) as unknown as { qualityReport: { state: string; issues: unknown[]; value: { inputs: { output: { outputHash: string } } } } };
    if (kind === "stale") { candidate.qualityReport.state = "blocked"; candidate.qualityReport.issues = []; }
    else candidate.qualityReport.value.inputs.output.outputHash = "wrong-output";
    view.workflowRead.mockResolvedValue(candidate as never);
    view.read.mockResolvedValue(assessment("succeeded")); await tick(500);
    expect(screen.getByText("Quality assessment succeeded — awaiting report publication")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Prior quality report" })).toBeTruthy();
    await tick(3_000);
    expect(screen.getByText(/tracked succeeded, but its authoritative report is not available yet/i)).toBeTruthy();
    expect(screen.queryByText("Loading Render")).toBeNull();
  });
});
