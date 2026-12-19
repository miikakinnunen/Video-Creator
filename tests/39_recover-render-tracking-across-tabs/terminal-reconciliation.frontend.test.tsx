// @vitest-environment jsdom
import { act, cleanup, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import type { ShellApiClient } from "../../src/frontend/api-client.js";
import type { ShellDashboardDto, ShellProductionWorkflowDto, ShellRenderOutputDiscoveryDto } from "../../src/shared/index.js";
import { deferred, projectId, qualityClient } from "../24_repair-quality-assessment-tracking/fixtures.js";
import { initialAttempt, mountRender, observation, renderWorkflow, tick } from "./render-observation-fixture.js";

const terminal = { ...initialAttempt, status: "succeeded", completedAt: "2026-12-11T13:00:00Z" } as const;
const terminalFailure = { ...initialAttempt, status: "failed" } as const;
const previous = {
  artifactId: "previous", artifactRef: "outputs/previous.mp4", attemptId: "previous-attempt",
  outputHash: "previous-hash", renderedAt: "2026-12-10T12:00:00Z",
  sourceStoryboardVersion: 1, sourceStoryboardHash: "storyboard-hash", subtitleArtifactRefs: []
};
const latest = { ...previous, artifactId: "latest", artifactRef: "outputs/latest.mp4", attemptId: terminal.attemptId, outputHash: "latest-hash" };
const latestDiscovery = { status: "available", outputs: [latest, previous] } as const;

function workflowWithOutputs(attempt = initialAttempt as typeof initialAttempt | typeof terminal | typeof terminalFailure, ready = true) {
  const workflow: ShellProductionWorkflowDto = renderWorkflow(attempt, ready);
  return { ...workflow, render: { ...workflow.render!, outputs: { state: "available", data: { status: "available", outputs: [previous] } } } } as const;
}

async function clickTab(name: RegExp) {
  await act(async () => { fireEvent.click(screen.getByRole("tab", { name })); });
}

async function clickButton(name: string) {
  await act(async () => { fireEvent.click(screen.getByRole("button", { name })); });
}

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it("updates output discovery independently of dashboard failure and pending readiness, then retries just the dashboard", async () => {
  const initialDashboard = await qualityClient({}).openProject(projectId);
  const dashboard = { ...initialDashboard, selectedStage: "sources", project: { ...initialDashboard.project, lastValidStage: "outputs" } } as const;
  const openProject = vi.fn<ShellApiClient["openProject"]>().mockResolvedValueOnce(initialDashboard)
    .mockRejectedValueOnce(new Error("Projection unavailable.")).mockResolvedValue(dashboard);
  const readiness = deferred<ShellProductionWorkflowDto>();
  const readProductionWorkflow = vi.fn<ShellApiClient["readProductionWorkflow"]>()
    .mockResolvedValueOnce(workflowWithOutputs()).mockResolvedValueOnce(workflowWithOutputs()).mockReturnValue(readiness.promise);
  const discoverRenderOutputs = vi.fn(async () => latestDiscovery);
  const startProductionRender = vi.fn();
  await mountRender({
    openProject, readProductionWorkflow, discoverRenderOutputs, startProductionRender,
    readRenderAttemptObservation: async () => observation(terminal)
  });
  await clickTab(/Review & Publish/);
  expect(screen.getByText("Selected path: outputs/previous.mp4")).toBeTruthy();
  await tick(1_000);
  expect(screen.getByRole("tab", { name: /Render/ }).textContent).toContain("Render complete");
  expect(screen.getByText("Selected path: outputs/latest.mp4")).toBeTruthy();
  expect(readProductionWorkflow).toHaveBeenCalledTimes(3);
  expect(discoverRenderOutputs).toHaveBeenCalledTimes(1);
  await clickButton("Retry dashboard refresh");
  expect(screen.getByRole("tab", { name: /Review & Publish/ }).getAttribute("aria-selected")).toBe("true");
  expect(screen.getByRole("tab", { name: /Review & Publish/ }).textContent).toContain("Recommended step");
  expect(openProject).toHaveBeenCalledTimes(3);
  expect(discoverRenderOutputs).toHaveBeenCalledTimes(1);
  expect(readProductionWorkflow).toHaveBeenCalledTimes(3);
  await tick(299_000);
  expect(readProductionWorkflow.mock.calls[2]?.[2]?.signal?.aborted).toBe(false);
  readiness.resolve(workflowWithOutputs(terminal));
  await tick(0);
  expect(screen.getByText("Selected path: outputs/latest.mp4")).toBeTruthy();
  expect(startProductionRender).not.toHaveBeenCalled();
});

it("preserves prior Render evidence through refresh failure until an exact, retryable read restores Start authority", async () => {
  const readProductionWorkflow = vi.fn<ShellApiClient["readProductionWorkflow"]>()
    .mockResolvedValueOnce(workflowWithOutputs()).mockRejectedValueOnce(new Error("Readiness unavailable."))
    .mockResolvedValue(workflowWithOutputs(terminalFailure));
  const startProductionRender = vi.fn();
  await mountRender({
    readProductionWorkflow, startProductionRender,
    readRenderAttemptObservation: async () => observation(terminalFailure)
  });
  await tick(1_000);
  const render = within(screen.getByRole("region", { name: "Render video" }));
  expect(render.getByText("Status: Render failed")).toBeTruthy();
  expect(render.getByText("ready")).toBeTruthy();
  expect(render.getByRole("button", { name: "Start render" })).toHaveProperty("disabled", true);
  await clickButton("Retry Render evidence refresh");
  expect(render.getByRole("button", { name: "Start render" })).toHaveProperty("disabled", false);
  expect(startProductionRender).not.toHaveBeenCalled();
});

it("keeps a stalled terminal readiness read pending through the server allowance and ignores settlement after its deadline", async () => {
  const pending = deferred<ShellProductionWorkflowDto>();
  const readProductionWorkflow = vi.fn<ShellApiClient["readProductionWorkflow"]>()
    .mockResolvedValueOnce(workflowWithOutputs()).mockReturnValueOnce(pending.promise)
    .mockResolvedValue(workflowWithOutputs(terminalFailure));
  await mountRender({ readProductionWorkflow, readRenderAttemptObservation: async () => observation(terminalFailure) });
  await tick(1_000);
  const signal = readProductionWorkflow.mock.calls[1]?.[2]?.signal;
  await tick(1_814_999);
  expect(signal?.aborted).toBe(false);
  expect(screen.getByText("Refreshing Render evidence…")).toBeTruthy();
  await tick(1);
  expect(signal?.aborted).toBe(true);
  expect(screen.getByText("Status: Render failed")).toBeTruthy();
  pending.resolve(workflowWithOutputs(terminalFailure));
  await tick(0);
  expect(screen.getByRole("button", { name: "Start render" })).toHaveProperty("disabled", true);
  await clickButton("Retry Render evidence refresh");
  expect(screen.getByRole("button", { name: "Start render" })).toHaveProperty("disabled", false);
});

it("ends output-only discovery at five seconds while terminal inspection continues", async () => {
  const readiness = deferred<ShellProductionWorkflowDto>();
  const readProductionWorkflow = vi.fn<ShellApiClient["readProductionWorkflow"]>()
    .mockResolvedValueOnce(workflowWithOutputs()).mockResolvedValueOnce(workflowWithOutputs()).mockReturnValue(readiness.promise);
  const discovery = deferred<ShellRenderOutputDiscoveryDto>();
  const discoverRenderOutputs = vi.fn<ShellApiClient["discoverRenderOutputs"]>().mockReturnValue(discovery.promise);
  await mountRender({
    readProductionWorkflow, discoverRenderOutputs, readRenderAttemptObservation: async () => observation(terminal)
  });
  await clickTab(/Review & Publish/);
  await tick(1_000);
  const inspectionSignal = readProductionWorkflow.mock.calls[2]?.[2]?.signal;
  const outputSignal = discoverRenderOutputs.mock.calls[0]?.[1]?.signal;
  await tick(4_999);
  expect(outputSignal?.aborted).toBe(false);
  await tick(1);
  expect(outputSignal?.aborted).toBe(true);
  expect(inspectionSignal?.aborted).toBe(false);
  expect(screen.getByText("Selected path: outputs/previous.mp4")).toBeTruthy();
});

it("drops delayed stage and dashboard results after newer navigation and a newer manual read", async () => {
  const initialDashboard = await qualityClient({}).openProject(projectId);
  const oldDashboard = deferred<ShellDashboardDto>();
  const oldReadiness = deferred<ShellProductionWorkflowDto>();
  const oldOutputs = deferred<ShellRenderOutputDiscoveryDto>();
  const openProject = vi.fn<ShellApiClient["openProject"]>()
    .mockResolvedValueOnce(initialDashboard).mockReturnValueOnce(oldDashboard.promise).mockResolvedValue(initialDashboard);
  const readProductionWorkflow = vi.fn<ShellApiClient["readProductionWorkflow"]>()
    .mockResolvedValueOnce(workflowWithOutputs()).mockResolvedValueOnce(workflowWithOutputs())
    .mockReturnValueOnce(oldReadiness.promise).mockResolvedValue(workflowWithOutputs(terminal));
  const discoverRenderOutputs = vi.fn<ShellApiClient["discoverRenderOutputs"]>().mockReturnValue(oldOutputs.promise);
  await mountRender({
    openProject, readProductionWorkflow, discoverRenderOutputs,
    readSourceIssues: vi.fn().mockResolvedValue({}),
    readRenderAttemptObservation: async () => observation(terminal)
  });
  await clickTab(/Review & Publish/);
  await tick(1_000);
  const staleStageSignal = readProductionWorkflow.mock.calls[2]?.[2]?.signal;
  const staleOutputSignal = discoverRenderOutputs.mock.calls[0]?.[1]?.signal;
  await clickTab(/Sources/);
  expect(staleStageSignal?.aborted).toBe(true);
  expect(staleOutputSignal?.aborted).toBe(true);
  await clickButton("Refresh Sources");
  oldReadiness.resolve(workflowWithOutputs(terminal));
  oldOutputs.resolve(latestDiscovery);
  oldDashboard.resolve({ ...initialDashboard, selectedStage: "outputs", project: { ...initialDashboard.project, title: "Obsolete title" } });
  await tick(0);
  expect(screen.getByRole("tab", { name: /Sources/ }).getAttribute("aria-selected")).toBe("true");
  expect(screen.getByRole("heading", { name: "Quality Project" })).toBeTruthy();
  expect(screen.queryByText("Selected path: outputs/latest.mp4")).toBeNull();
});

it("releases the superseded post-Start loading state when the attempt finishes first", async () => {
  const initialDashboard = await qualityClient({}).openProject(projectId);
  const currentDashboard = { ...initialDashboard, project: { ...initialDashboard.project, title: "Current projection" } };
  const postStart = deferred<ShellDashboardDto>();
  const openProject = vi.fn<ShellApiClient["openProject"]>().mockResolvedValueOnce(initialDashboard)
    .mockReturnValueOnce(postStart.promise).mockResolvedValue(currentDashboard);
  const readProductionWorkflow = vi.fn<ShellApiClient["readProductionWorkflow"]>()
    .mockResolvedValueOnce(renderWorkflow(undefined, true)).mockResolvedValue(workflowWithOutputs(terminal));
  const startProductionRender = vi.fn(async () => ({ status: "started", attempt: initialAttempt }));
  await mountRender({
    openProject, readProductionWorkflow, startProductionRender, readRenderAttemptObservation: async () => observation(terminal)
  });
  await clickButton("Start render");
  expect(screen.getByText("Loading Render")).toBeTruthy();
  await tick(1_000);
  expect(screen.getByText("Status: Render complete")).toBeTruthy();
  expect(screen.queryByText("Loading Render")).toBeNull();
  expect(screen.getByRole("heading", { name: "Current projection" })).toBeTruthy();
  postStart.resolve(initialDashboard);
  await tick(0);
  expect(screen.getByRole("heading", { name: "Current projection" })).toBeTruthy();
  expect(startProductionRender).toHaveBeenCalledTimes(1);
});

it("keeps an explicit historical output selected when discovery reuses its artifact ID for the new attempt", async () => {
  const reusedArtifact = { ...latest, artifactId: previous.artifactId };
  const historical = { ...previous, qualityAssessment: {
    currency: "current", candidateClassification: "publish-candidate", reportId: "historical-report", decisionId: "historical-decision"
  } } as const;
  const initial = workflowWithOutputs();
  const readiness = deferred<ShellProductionWorkflowDto>();
  const discovered = deferred<ShellRenderOutputDiscoveryDto>();
  const readProductionWorkflow = vi.fn<ShellApiClient["readProductionWorkflow"]>()
    .mockResolvedValueOnce(initial).mockResolvedValueOnce({ ...initial, render: {
      ...initial.render, outputs: { state: "available", data: { status: "available", outputs: [historical] } }
    } }).mockReturnValue(readiness.promise);
  const discoverRenderOutputs = vi.fn<ShellApiClient["discoverRenderOutputs"]>().mockReturnValue(discovered.promise);
  await mountRender({ readProductionWorkflow, discoverRenderOutputs, readRenderAttemptObservation: async () => observation(terminal) });
  await clickTab(/Review & Publish/);
  await tick(1_000);
  await clickButton("Select previous");
  discovered.resolve({ status: "available", outputs: [reusedArtifact, historical] });
  await tick(0);
  const selected = within(screen.getByRole("region", { name: "Selected deliverable" }));
  expect(selected.getByText("Selected path: outputs/previous.mp4")).toBeTruthy();
  expect(screen.getByText("outputs/latest.mp4")).toBeTruthy();
  readiness.resolve({
    ...workflowWithOutputs(terminal),
    technicalRender: { state: "available", value: { status: "available", outputs: [reusedArtifact] } }
  });
  await tick(0);
  expect(selected.getByText("Selected classification: Publish candidate")).toBeTruthy();
  expect(screen.queryByRole("region", { name: "Outstanding publication gate" })).toBeNull();
  await clickButton("Select previous from attempt-1");
  expect(selected.getByText("Selected path: outputs/latest.mp4")).toBeTruthy();
  expect(selected.getByText("Selected classification: Technical render")).toBeTruthy();
  expect(screen.getByRole("region", { name: "Outstanding publication gate" })).toBeTruthy();
});

it("keeps the selected prior output through delayed discovery and shows only exact current quality guidance", async () => {
  const initial = workflowWithOutputs();
  const readProductionWorkflow = vi.fn<ShellApiClient["readProductionWorkflow"]>()
    .mockResolvedValueOnce(initial).mockResolvedValueOnce(initial)
    .mockResolvedValue({
      ...workflowWithOutputs(terminal),
      technicalRender: { state: "available", value: { status: "available", outputs: [previous] } }
    });
  const discoverRenderOutputs = vi.fn<ShellApiClient["discoverRenderOutputs"]>()
    .mockResolvedValueOnce({ status: "available", outputs: [previous] }).mockResolvedValue(latestDiscovery);
  await mountRender({ readProductionWorkflow, discoverRenderOutputs, readRenderAttemptObservation: async () => observation(terminal) });
  await clickTab(/Review & Publish/);
  await tick(1_000);
  expect(screen.getByText("Selected path: outputs/previous.mp4")).toBeTruthy();
  expect(screen.getByRole("tab", { name: /Render/ }).textContent).toContain("Render complete");
  await clickButton("Retry output discovery refresh");
  expect(screen.getByText("Selected path: outputs/latest.mp4")).toBeTruthy();
  expect(screen.queryByRole("region", { name: "Outstanding publication gate" })).toBeNull();
  expect(readProductionWorkflow).toHaveBeenCalledTimes(3);
});

it("keeps previous successful output through a failed terminal attempt and an empty discovery read", async () => {
  const readProductionWorkflow = vi.fn(async () => workflowWithOutputs(terminalFailure))
    .mockResolvedValueOnce(workflowWithOutputs()).mockResolvedValueOnce(workflowWithOutputs());
  const discoverRenderOutputs = vi.fn<ShellApiClient["discoverRenderOutputs"]>()
    .mockResolvedValueOnce({ status: "no-outputs-yet", outputs: [] })
    .mockResolvedValue({ status: "available", outputs: [previous] });
  await mountRender({ readProductionWorkflow, discoverRenderOutputs, readRenderAttemptObservation: async () => observation(terminalFailure) });
  await clickTab(/Review & Publish/);
  await clickButton("Select previous");
  await tick(1_000);
  expect(screen.getByText("Selected path: outputs/previous.mp4")).toBeTruthy();
  expect(within(screen.getByRole("region", { name: "Render attempt history" })).getByText("Status: Failed")).toBeTruthy();
  await clickButton("Retry output discovery refresh");
  expect(screen.getByText("Selected path: outputs/previous.mp4")).toBeTruthy();
  expect(screen.getByText("Selected classification: Technical render")).toBeTruthy();
  expect(screen.queryByText("Selected path: outputs/latest.mp4")).toBeNull();
});
