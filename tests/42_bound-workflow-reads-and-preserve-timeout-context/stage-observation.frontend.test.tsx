// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { App } from "../../src/frontend/App.js";
import { createShellApiClient, type ShellApiClient } from "../../src/frontend/api-client.js";
import { inspectionWorkflowReadBudgetMs, lightWorkflowReadBudgetMs, workflowReadDelayMs } from "../../src/frontend/read-with-deadline.js";
import { composeNarrationStage } from "../../src/narration/narration-stage.js";
import type { ShellDashboardDto } from "../../src/shared/index.js";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  window.history.replaceState(null, "", "/");
});

function dashboard(title = "Project One", selectedStage: ShellDashboardDto["selectedStage"] = "sources"): ShellDashboardDto {
  return {
    project: { projectId: "one", title, folderName: "one", source: { kind: "topic", value: "news" },
      updatedAt: "2026-12-01T10:00:00Z", lastValidStage: selectedStage, stages: [] },
    selectedStage, providers: { selections: {}, providers: [] }, readiness: []
  };
}

function sources(message: string) {
  return { issues: [{ code: "fixture", message, actions: [], recordedAt: "2026-12-01T10:00:00Z" }] };
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: Error) => void;
  const promise = new Promise<T>((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
}

async function click(name: string) {
  await act(async () => { fireEvent.click(screen.getByRole("button", { name })); });
}

async function mount(overrides: Partial<ShellApiClient>) {
  vi.useFakeTimers();
  const project = dashboard().project;
  render(<App apiClient={{
    ...createShellApiClient(),
    discoverProjects: async () => ({ projects: [{
      projectId: project.projectId, title: project.title, folderName: project.folderName, source: project.source,
      updatedAt: project.updatedAt, workflowStatus: "pending"
    }], invalidProjects: [] }),
    openProject: async () => dashboard(),
    readProjectWorkspace: async () => ({
      projectId: project.projectId, title: project.title, updatedAt: project.updatedAt, workflowStatus: "pending"
    }),
    readActiveArtifacts: async () => ({ artifacts: [], approvals: [], handoffs: [] }),
    ...overrides
  }} />);
  await act(async () => {});
  await click("Open project");
}

async function advance(ms: number) {
  await act(async () => { await vi.advanceTimersByTimeAsync(ms); });
}

it("reports a slow stage entry and clears it when evidence arrives before the deadline", async () => {
  const stage = deferred<unknown>();
  await mount({ readSourceIssues: vi.fn().mockReturnValue(stage.promise) });
  await advance(workflowReadDelayMs);
  expect(screen.getByText(/still checking Sources evidence/i)).toBeTruthy();
  await act(async () => { stage.resolve(sources("Current source evidence")); });
  expect(screen.queryByText(/still checking/i)).toBeNull();
  expect(screen.getByText("Current source evidence")).toBeTruthy();
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "Refresh Sources" }).disabled).toBe(false);
});

it("enables cached caption refresh when Narration audio verification exceeds the editorial read budget", async () => {
  const preview = deferred<Awaited<ReturnType<ShellApiClient["readNarrationPreview"]>>>();
  const readNarrationPreview = vi.fn<ShellApiClient["readNarrationPreview"]>().mockReturnValue(preview.promise);
  const stage = composeNarrationStage({
    projectId: "one",
    segments: [{ segmentId: "script-context", sourceLabel: "Context", textPreview: "Ethiopic",
      status: "generated", audioValidity: "verified", warnings: [] }],
    timing: { status: "missing", cueCount: 0 },
    artifacts: [],
    issues: [{ code: "caption-correspondence-unresolved", message: "Caption wording review is saved." }],
    warnings: [],
  });
  await mount({ openProject: async () => dashboard("Project One", "narration_subtitles"), readNarrationPreview });
  await advance(lightWorkflowReadBudgetMs + 1);
  expect(readNarrationPreview.mock.calls[0]?.[1]?.signal?.aborted).toBe(false);
  await act(async () => { preview.resolve({ status: "ready", segments: stage.segments, warnings: [], stage }); });
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "Refresh captions from existing alignment" }).disabled).toBe(false);
});

it("keeps the independent 315-second deadline for an ordinary Narration stage read", async () => {
  const preview = deferred<Awaited<ReturnType<ShellApiClient["readNarrationPreview"]>>>();
  const readNarrationPreview = vi.fn<ShellApiClient["readNarrationPreview"]>().mockReturnValue(preview.promise);
  await mount({ openProject: async () => dashboard("Project One", "narration_subtitles"), readNarrationPreview });
  const signal = readNarrationPreview.mock.calls[0]?.[1]?.signal;
  await advance(314_999);
  expect(signal?.aborted).toBe(false);
  await advance(1);
  expect(signal?.aborted).toBe(true);
  expect(screen.getByText(/browser stopped waiting/i)).toBeTruthy();
});

it("applies a refreshed dashboard while stage evidence stalls, then retries just the stage", async () => {
  const stage = deferred<unknown>();
  const openProject = vi.fn<ShellApiClient["openProject"]>().mockResolvedValueOnce(dashboard())
    .mockResolvedValueOnce(dashboard("Updated project", "script"));
  const readSourceIssues = vi.fn<ShellApiClient["readSourceIssues"]>().mockResolvedValueOnce(sources("Previous sources"))
    .mockReturnValueOnce(stage.promise).mockResolvedValueOnce(sources("Fresh sources"));
  await mount({ openProject, readSourceIssues });

  await click("Refresh Sources");
  expect(screen.getByRole("heading", { name: "Updated project", level: 1 })).toBeTruthy();
  await advance(lightWorkflowReadBudgetMs);
  expect(readSourceIssues.mock.calls[1]?.[1]?.signal?.aborted).toBe(true);
  expect(screen.getByText(/browser stopped waiting/i).closest("details")).toBeNull();
  expect(screen.getByText(/evidence may be stale/i)).toBeTruthy();
  expect(screen.getByText("Previous sources")).toBeTruthy();
  await click("Retry Sources evidence");
  await act(async () => { stage.resolve(sources("Obsolete sources")); });
  expect(screen.getByText("Fresh sources")).toBeTruthy();
  expect(screen.queryByText("Obsolete sources")).toBeNull();
  expect(screen.getByRole("tab", { name: /Sources/, selected: true })).toBeTruthy();
  expect(openProject).toHaveBeenCalledTimes(2);
  expect(readSourceIssues).toHaveBeenCalledTimes(3);
});

it("retries a failed dashboard without repeating independently successful stage evidence", async () => {
  const fetcher = vi.fn().mockResolvedValueOnce(Response.json(dashboard()))
    .mockResolvedValueOnce(new Response("<html>timeout</html>", { status: 504 }))
    .mockResolvedValueOnce(Response.json(dashboard("Recovered project")));
  const readSourceIssues = vi.fn().mockResolvedValueOnce(sources("Previous sources"))
    .mockResolvedValueOnce(sources("Refreshed sources"));
  await mount({ openProject: createShellApiClient({ fetch: fetcher }).openProject, readSourceIssues });
  await click("Refresh Sources");
  expect(screen.getByText(/gateway timeout.*HTTP 504/i).closest("details")).toBeNull();
  expect(screen.getByText("Refreshed sources")).toBeTruthy();
  await click("Retry dashboard");
  expect(screen.getByRole("heading", { name: "Recovered project", level: 1 })).toBeTruthy();
  expect(readSourceIssues).toHaveBeenCalledTimes(2);
});

it("keeps a dashboard refresh owned by the project when the operator changes tabs", async () => {
  const refresh = deferred<ShellDashboardDto>();
  const openProject = vi.fn<ShellApiClient["openProject"]>().mockResolvedValueOnce(dashboard()).mockReturnValueOnce(refresh.promise);
  const readSourceIssues = vi.fn().mockResolvedValue(sources("Sources evidence"));
  await mount({ openProject, readSourceIssues });
  await click("Refresh Sources");
  await advance(workflowReadDelayMs);
  expect(screen.getByText(/still checking the dashboard/i)).toBeTruthy();

  await act(async () => { fireEvent.click(screen.getByRole("tab", { name: /Script/ })); });
  expect(openProject.mock.calls[1]?.[1]?.signal?.aborted).toBe(false);
  await act(async () => { refresh.resolve(dashboard("Updated project")); });
  expect(screen.getByRole("heading", { name: "Updated project", level: 1 })).toBeTruthy();
  expect(screen.getByRole("tab", { name: /Script/, selected: true })).toBeTruthy();
  expect(screen.queryByText(/still checking the dashboard/i)).toBeNull();
  expect(readSourceIssues).toHaveBeenCalledTimes(1);
});

it.each([
  { failure: "network", message: /could not connect to the workflow service/i },
  { failure: "payload", message: /workflow service returned an invalid response/i }
])("distinguishes a $failure failure and restores a stage retry", async ({ failure, message }) => {
  const fetcher = vi.fn();
  if (failure === "network") fetcher.mockRejectedValueOnce(new TypeError("fetch failed"));
  else fetcher.mockResolvedValueOnce(new Response("not JSON"));
  fetcher.mockResolvedValueOnce(Response.json(sources("Recovered sources")));
  await mount({ readSourceIssues: createShellApiClient({ fetch: fetcher }).readSourceIssues });
  expect(screen.getByText(message).closest("details")).toBeNull();
  await click("Retry Sources evidence");
  expect(screen.getByText("Recovered sources")).toBeTruthy();
  expect(fetcher).toHaveBeenCalledTimes(2);
});

it("keeps editorial evidence readable when a Storyboard resource reaches its deadline", async () => {
  const visuals = vi.fn<NonNullable<ShellApiClient["readSceneVisuals"]>>(() => new Promise(() => {}));
  await mount({
    openProject: async () => dashboard("Project One", "storyboard"),
    readSceneVisuals: visuals,
    readActiveArtifacts: async () => ({
      artifacts: [{ stageId: "storyboard", readiness: "ready", artifactVersion: 1, artifactHash: "fixture",
        editableFields: [], validationIssues: [{ code: "fixture", message: "Current editorial evidence" }] }],
      approvals: [], handoffs: []
    }),
    readGeneratedResult: async () => undefined
  });
  await advance(workflowReadDelayMs);
  expect(screen.getByText(/still checking Storyboard evidence/i)).toBeTruthy();
  await advance(lightWorkflowReadBudgetMs - workflowReadDelayMs);
  expect(visuals.mock.calls[0]?.[1]?.signal?.aborted).toBe(true);
  expect(screen.getByText(/browser stopped waiting/i)).toBeTruthy();
  expect(screen.getByText("Current editorial evidence")).toBeTruthy();
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "Refresh Storyboard" }).disabled).toBe(false);
});

it.each(["success", "failure"])("keeps a new package task pending after late %s for the old task", async outcome => {
  const previous = deferred<Awaited<ReturnType<ShellApiClient["readProductionWorkflow"]>>>();
  const current = deferred<Awaited<ReturnType<ShellApiClient["readProductionWorkflow"]>>>();
  const readProductionWorkflow = vi.fn<ShellApiClient["readProductionWorkflow"]>()
    .mockReturnValueOnce(previous.promise).mockReturnValueOnce(current.promise);
  window.history.replaceState(null, "", "/?packageTaskId=old");
  await mount({ openProject: async () => dashboard("Project One", "render"), readProductionWorkflow });
  await advance(workflowReadDelayMs);
  await act(async () => {
    window.history.replaceState(null, "", "/?packageTaskId=next");
    window.dispatchEvent(new PopStateEvent("popstate"));
  });
  expect(readProductionWorkflow.mock.calls.map(call => call[1])).toEqual(["old", "next"]);
  expect(readProductionWorkflow.mock.calls[0]?.[2]?.signal?.aborted).toBe(true);

  await advance(inspectionWorkflowReadBudgetMs - workflowReadDelayMs);
  await act(async () => {
    if (outcome === "success") previous.resolve({ projectId: "obsolete" } as never);
    else previous.reject(new Error("Obsolete task failure"));
  });
  expect(screen.queryByText("Obsolete task failure")).toBeNull();
  expect(screen.queryByText(/browser stopped waiting/i)).toBeNull();
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "Refresh Render" }).disabled).toBe(true);
  expect(screen.getByText(/still checking Render evidence/i)).toBeTruthy();
  await advance(workflowReadDelayMs);
  expect(screen.getByText(/browser stopped waiting/i)).toBeTruthy();
});
