// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { App } from "../../src/frontend/App.js";
import { createShellApiClient, type ShellFetch } from "../../src/frontend/api-client.js";
import { workflowReadDelayMs } from "../../src/frontend/read-with-deadline.js";
import type { ShellDashboardDto, ShellStageId } from "../../src/shared/index.js";
import { projectId as renderProjectId } from "../24_repair-quality-assessment-tracking/fixtures.js";
import { initialAttempt, mountRender, observation, renderWorkflow, tick } from "../39_recover-render-tracking-across-tabs/render-observation-fixture.js";

const updatedAt = "2026-12-18T16:00:00.000Z";
const root = "/api/projects";

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: Error) => void;
  const promise = new Promise<T>((done, fail) => { resolve = done; reject = fail; });
  return { promise, resolve, reject };
}

function entry(projectId: string, title: string) {
  return { projectId, title, updatedAt, workflowStatus: "pending" as const };
}

function dashboard(projectId: string, selectedStage: ShellStageId = "script", title = `Current ${projectId}`): ShellDashboardDto {
  return {
    project: { projectId, title, folderName: projectId, source: { kind: "topic", value: projectId },
      updatedAt, lastValidStage: selectedStage, stages: [{ stageId: selectedStage, status: "ready" }] },
    selectedStage, providers: { selections: {}, providers: [] }, readiness: []
  };
}

function mount(read: ShellFetch) {
  const fetch = vi.fn<ShellFetch>(async (url, init) => {
    if (url === `${root}/discovery`) {
      return Response.json({
        projects: ["A", "B"].map(id => ({
          ...entry(id, `Listed ${id}`), folderName: id, source: { kind: "topic", value: id }
        })),
        invalidProjects: []
      });
    }
    return read(url, init);
  });
  render(<App apiClient={createShellApiClient({ fetch })} />);
  return fetch;
}

function card(id: string) {
  return within(screen.getByRole("article", { name: `Listed ${id}` }));
}

async function click(element: HTMLElement) {
  await act(async () => { fireEvent.click(element); });
}

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  window.history.replaceState(null, "", "/");
});

it("keeps entry delay and failure on the card and lets another project open", async () => {
  vi.useFakeTimers();
  const pending = deferred<Response>();
  const fetch = mount(async url => {
    if (url === `${root}/A/workspace`) return pending.promise;
    if (url === `${root}/B/workspace`) return Response.json(entry("B", "Current B"));
    return new Promise<Response>(() => {});
  });
  await act(async () => {});
  await click(card("A").getByRole("button", { name: "Open project" }));
  await act(async () => { await vi.advanceTimersByTimeAsync(workflowReadDelayMs); });
  expect(card("A").getByRole("status").textContent).toMatch(/still checking/i);
  expect(card("B").getByRole<HTMLButtonElement>("button", { name: "Open project" }).disabled).toBe(false);
  expect(fetch.mock.calls.map(([url]) => url)).toEqual([`${root}/discovery`, `${root}/A/workspace`]);

  await act(async () => { pending.resolve(Response.json({
    kind: "not-found", message: "The project manifest is missing or invalid.", choices: ["reload-project"]
  }, { status: 404 })); });
  expect(card("A").getByRole("alert").textContent).toContain("The project manifest is missing or invalid.");
  expect(card("A").getByRole("button", { name: "Retry opening project" })).toBeTruthy();
  expect(card("B").queryByRole("alert")).toBeNull();
  await click(card("B").getByRole("button", { name: "Open project" }));
  expect(screen.getByRole("heading", { name: "Current B", level: 1 })).toBeTruthy();
});

it("mounts a neutral workspace and supports keyboard inspection with no prerequisite authority", async () => {
  const fetch = mount(async url => {
    if (url === `${root}/A/workspace`) return Response.json(entry("A", "Current A"));
    if (url === `${root}/A/sources/issues`) return Response.json({
      projectId: "A", sources: [{ sourceId: "readable", title: "Readable source", url: "https://example.test/source", status: "ready", issues: [] }]
    });
    return new Promise<Response>(() => {});
  });
  await click(await within(await screen.findByRole("article", { name: "Listed A" })).findByRole("button", { name: "Open project" }));
  expect(screen.getByRole("heading", { name: "Current A", level: 1 })).toBeTruthy();
  expect(screen.getByText("Checking workflow readiness…")).toBeTruthy();
  const tabs = within(screen.getByRole("tablist", { name: "Production steps" })).getAllByRole("tab");
  expect(tabs).toHaveLength(7);
  expect(tabs.every(tab => tab.getAttribute("aria-selected") === "false")).toBe(true);
  expect(tabs[0].tabIndex).toBe(0);
  expect(screen.queryByText("Recommended step")).toBeNull();
  expect(fetch.mock.calls.some(([url]) => url.endsWith("/sources/issues"))).toBe(false);

  tabs[0].focus();
  fireEvent.keyDown(tabs[0], { key: "ArrowRight" });
  expect(document.activeElement).toBe(tabs[1]);
  fireEvent.keyDown(tabs[1], { key: "Home" });
  expect(document.activeElement).toBe(tabs[0]);
  await click(tabs[0]);
  expect(tabs[0].getAttribute("aria-selected")).toBe("true");
  expect(await screen.findByText("Readable source")).toBeTruthy();
  expect(fetch.mock.calls.map(([url]) => url)).toContain(`${root}/A/sources/issues`);
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "Remove source" }).disabled).toBe(true);
});

it("aborts stalled manifest entry and retries that card without waiting for readiness", async () => {
  vi.useFakeTimers();
  const first = deferred<Response>();
  const readEntry = vi.fn().mockReturnValueOnce(first.promise).mockResolvedValueOnce(Response.json(entry("A", "Current A")));
  const fetch = mount(async url => url === `${root}/A/workspace` ? readEntry() : new Promise<Response>(() => {}));
  await act(async () => {});
  await click(card("A").getByRole("button", { name: "Open project" }));
  await act(async () => { await vi.advanceTimersByTimeAsync(30_000); });
  expect(fetch.mock.calls.find(([url]) => url.endsWith("/workspace"))?.[1]?.signal?.aborted).toBe(true);
  expect(card("A").getByRole("alert").textContent).toMatch(/browser stopped waiting/i);
  await click(card("A").getByRole("button", { name: "Retry opening project" }));
  await act(async () => { first.resolve(Response.json(entry("A", "Obsolete A"))); });
  expect(screen.getByRole("heading", { name: "Current A", level: 1 })).toBeTruthy();
  expect(readEntry).toHaveBeenCalledTimes(2);
});

it("observes the dashboard once after mount and applies its recommended stage beyond the former deadline", async () => {
  vi.useFakeTimers();
  const pending = deferred<Response>();
  const readDashboard = vi.fn(() => {
    expect(screen.getByRole("heading", { name: "Current A", level: 1 })).toBeTruthy();
    return pending.promise;
  });
  const fetch = mount(async url => {
    if (url === `${root}/A/workspace`) return Response.json(entry("A", "Current A"));
    if (url === `${root}/A`) return readDashboard();
    return Response.json({ artifacts: [], approvals: [], handoffs: [] });
  });
  await act(async () => {});
  await click(card("A").getByRole("button", { name: "Open project" }));
  expect(readDashboard).toHaveBeenCalledTimes(1);
  expect(screen.getByText("Checking workflow readiness…")).toBeTruthy();
  await act(async () => { await vi.advanceTimersByTimeAsync(315_001); });
  expect(fetch.mock.calls.find(([url]) => url === `${root}/A`)?.[1]?.signal?.aborted).toBe(false);
  await act(async () => { pending.resolve(Response.json(dashboard("A"))); });
  expect(screen.getByRole("tab", { name: /Script/, selected: true })).toBeTruthy();
  expect(screen.queryByText("Checking workflow readiness…")).toBeNull();
  expect(readDashboard).toHaveBeenCalledTimes(1);
});

it("updates guidance without changing explicit stage or package selection", async () => {
  window.history.replaceState(null, "", "/?packageTaskId=task-operator");
  const pending = deferred<Response>();
  const fetch = mount(async url => {
    if (url === `${root}/A/workspace`) return Response.json(entry("A", "Current A"));
    if (url === `${root}/A`) return pending.promise;
    return new Promise<Response>(() => {});
  });
  await click(within(await screen.findByRole("article", { name: "Listed A" })).getByRole("button", { name: "Open project" }));
  await click(screen.getByRole("tab", { name: /Render/ }));
  const workflowReads = () => fetch.mock.calls.filter(([url]) => url.startsWith(`${root}/A/production-workflow?`));
  expect(workflowReads()).toHaveLength(1);
  expect(workflowReads()[0][0]).toContain("packageTaskId=task-operator");
  await act(async () => { pending.resolve(Response.json(dashboard("A", "script", "Authoritative A"))); });
  expect(screen.getByRole("heading", { name: "Authoritative A", level: 1 })).toBeTruthy();
  expect(screen.getByRole("tab", { name: /Render/, selected: true })).toBeTruthy();
  expect(screen.getByRole("tab", { name: /Script/, selected: false }).getAttribute("aria-describedby")).toBeTruthy();
  expect(new URL(window.location.href).searchParams.get("packageTaskId")).toBe("task-operator");
  expect(workflowReads()).toHaveLength(1);
});

it("keeps stage evidence visible and gives each dashboard retry a fresh 20-minute deadline", async () => {
  vi.useFakeTimers();
  const first = deferred<Response>(), second = deferred<Response>();
  const readDashboard = vi.fn().mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise)
    .mockResolvedValueOnce(Response.json(dashboard("A")));
  const fetch = mount(async url => {
    if (url === `${root}/A/workspace`) return Response.json(entry("A", "Current A"));
    if (url === `${root}/A`) return readDashboard();
    return Response.json({ projectId: "A", sources: [
      { sourceId: "shown", title: "Evidence stays visible", url: "https://example.test/visible", status: "ready", issues: [] }
    ] });
  });
  await act(async () => {});
  await click(card("A").getByRole("button", { name: "Open project" }));
  await click(screen.getByRole("tab", { name: /Sources/ }));
  const dashboardRequests = () => fetch.mock.calls.filter(([url]) => url === `${root}/A`);
  const advance = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });
  const retry = () => click(screen.getByRole("button", { name: "Retry workflow readiness" }));

  await advance(1_199_999);
  expect(dashboardRequests()[0][1]?.signal?.aborted).toBe(false);
  expect(screen.getByText("Evidence stays visible")).toBeTruthy();
  await advance(1);
  expect(dashboardRequests()[0][1]?.signal?.aborted).toBe(true);
  expect(screen.getByRole("alert", { name: /Workflow readiness/ }).textContent).toMatch(/browser stopped waiting/i);
  await advance(60_000);
  await retry();
  await act(async () => { first.resolve(Response.json(dashboard("A", "storyboard", "Obsolete title"))); });
  expect(screen.getByRole("heading", { name: "Current A", level: 1 })).toBeTruthy();
  expect(screen.getByText("Checking workflow readiness…")).toBeTruthy();
  await advance(1_199_999);
  expect(dashboardRequests()[1][1]?.signal?.aborted).toBe(false);
  await advance(1);
  expect(dashboardRequests()[1][1]?.signal?.aborted).toBe(true);
  await retry();
  await act(async () => { second.reject(new Error("Obsolete retry failure")); });
  expect(screen.getByRole("tab", { name: /Sources/, selected: true })).toBeTruthy();
  expect(screen.getByText("Evidence stays visible")).toBeTruthy();
  expect(screen.queryByRole("alert", { name: /Workflow readiness/ })).toBeNull();
  expect(fetch.mock.calls.map(([url]) => url)).toEqual([
    `${root}/discovery`, `${root}/A/workspace`, `${root}/A`, `${root}/A/sources/issues`, `${root}/A`, `${root}/A`
  ]);
});

it.each([
  ["switch projects", "success"], ["switch projects", "failure"],
  ["return to browser", "success"], ["return to browser", "failure"]
] as const)("drops dashboard %s with a late %s", async (navigation, outcome) => {
  const old = deferred<Response>();
  const fetch = mount(async url => {
    if (url === `${root}/A/workspace`) return Response.json(entry("A", "Current A"));
    if (url === `${root}/A`) return old.promise;
    if (url === `${root}/B/workspace`) return Response.json(entry("B", "Current B"));
    if (url === `${root}/B`) return Response.json(dashboard("B", "script"));
    return Response.json({ artifacts: [], approvals: [], handoffs: [] });
  });
  await click(within(await screen.findByRole("article", { name: "Listed A" })).getByRole("button", { name: "Open project" }));
  await click(screen.getByRole("button", { name: "Projects" }));
  if (navigation === "switch projects") await click(card("B").getByRole("button", { name: "Open project" }));
  expect(fetch.mock.calls.find(([url]) => url === `${root}/A`)?.[1]?.signal?.aborted).toBe(true);
  await act(async () => {
    if (outcome === "success") old.resolve(Response.json(dashboard("A", "storyboard", "Obsolete title")));
    else old.reject(new Error("Obsolete dashboard failure"));
  });
  expect(screen.queryByRole("alert")).toBeNull();
  expect(screen.queryByRole("heading", { name: "Obsolete title" })).toBeNull();
  if (navigation === "switch projects") {
    expect(screen.getByRole("heading", { name: "Current B", level: 1 })).toBeTruthy();
    expect(screen.getByRole("tab", { name: /Script/, selected: true })).toBeTruthy();
  } else {
    expect(card("A").getByRole("button", { name: "Open project" })).toBeTruthy();
    expect(screen.queryByRole("tablist")).toBeNull();
  }
});

it.each(["success", "failure"] as const)("supersedes a background read before its late %s when terminal render refresh publishes", async outcome => {
  const pending = deferred<ShellDashboardDto>();
  const terminal = { ...initialAttempt, status: "failed" } as const;
  const openProject = vi.fn().mockReturnValueOnce(pending.promise)
    .mockResolvedValueOnce(dashboard(renderProjectId, "script", "Newer render projection"));
  await mountRender({
    readProjectWorkspace: async () => entry(renderProjectId, "Quality Project"),
    openProject,
    readProductionWorkflow: vi.fn().mockResolvedValueOnce(renderWorkflow(initialAttempt)).mockResolvedValue(renderWorkflow(terminal)),
    readRenderAttemptObservation: async () => observation(terminal)
  });
  await click(screen.getByRole("tab", { name: /Render/ }));
  await tick(1_000);
  expect(openProject).toHaveBeenCalledTimes(2);
  expect(screen.getByRole("heading", { name: "Newer render projection", level: 1 })).toBeTruthy();
  expect(openProject.mock.calls[0][1].signal.aborted).toBe(true);
  await act(async () => {
    if (outcome === "success") pending.resolve(dashboard(renderProjectId, "storyboard", "Obsolete projection"));
    else pending.reject(new Error("Obsolete background failure"));
  });
  expect(screen.getByRole("heading", { name: "Newer render projection", level: 1 })).toBeTruthy();
  expect(screen.getByRole("tab", { name: /Render/, selected: true })).toBeTruthy();
  expect(screen.queryByRole("alert", { name: /Workflow readiness/ })).toBeNull();
});

it.each(["gateway", "network"] as const)("keeps %s dashboard failures and retry inside the workspace", async failure => {
  const read = vi.fn<ShellFetch>().mockResolvedValueOnce(new Response("<html>timeout</html>", { status: 504 }))
    .mockResolvedValueOnce(Response.json(dashboard("A")));
  if (failure === "network") read.mockReset().mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce(Response.json(dashboard("A")));
  mount(async url => {
    if (url === `${root}/A/workspace`) return Response.json(entry("A", "Current A"));
    if (url === `${root}/A`) return read(url);
    return Response.json({ artifacts: [], approvals: [], handoffs: [] });
  });
  await click(within(await screen.findByRole("article", { name: "Listed A" })).getByRole("button", { name: "Open project" }));
  const alert = await screen.findByRole("alert", { name: /Workflow readiness/ }, { timeout: 500 });
  expect(alert.textContent).toMatch(failure === "gateway" ? /gateway timeout.*HTTP 504/i : /could not connect/i);
  expect(screen.getByRole("heading", { name: "Current A", level: 1 })).toBeTruthy();
  await click(screen.getByRole("button", { name: "Retry workflow readiness" }));
  expect(screen.getByRole("tab", { name: /Script/, selected: true })).toBeTruthy();
  expect(read.mock.calls.map(([url]) => url)).toEqual([`${root}/A`, `${root}/A`]);
});

it("retries dashboard readiness after confirmed creation without repeating creation or entry", async () => {
  const created = dashboard("C");
  const read = vi.fn().mockResolvedValueOnce(Response.json({ message: "Dashboard temporarily unavailable." }, { status: 503 }))
    .mockResolvedValueOnce(Response.json(created));
  const fetch = mount(async (url, init) => {
    if (url === root && init?.method === "POST") return Response.json({ project: created.project }, { status: 201 });
    if (url === `${root}/C`) return read();
    return Response.json({ artifacts: [], approvals: [], handoffs: [] });
  });
  fireEvent.change(screen.getByLabelText("Project topic or recent-news query"), { target: { value: "C" } });
  await click(screen.getByRole("button", { name: "Create project" }));
  expect(screen.getByRole("heading", { name: "Current C", level: 1 })).toBeTruthy();
  expect(screen.getByRole("alert", { name: /Workflow readiness/ }).textContent).toContain("Dashboard temporarily unavailable.");
  await click(screen.getByRole("button", { name: "Retry workflow readiness" }));
  expect(screen.getByRole("tab", { name: /Script/, selected: true })).toBeTruthy();
  expect(fetch.mock.calls.filter(([, init]) => init?.method === "POST").map(([url]) => url)).toEqual([root]);
  expect(fetch.mock.calls.filter(([url]) => url.startsWith(`${root}/C`)).map(([url]) => url)).toEqual([
    `${root}/C`, `${root}/C`, `${root}/C/artifacts/active`
  ]);
});
