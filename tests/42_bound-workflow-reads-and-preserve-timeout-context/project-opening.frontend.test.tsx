// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { App } from "../../src/frontend/App.js";
import { createShellApiClient, type ShellApiClient } from "../../src/frontend/api-client.js";
import { inspectionWorkflowReadBudgetMs, workflowReadDelayMs } from "../../src/frontend/read-with-deadline.js";
import type { ShellDashboardDto } from "../../src/shared/index.js";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

function dashboard(id: string): ShellDashboardDto {
  return {
    project: { projectId: id, title: id, folderName: id, source: { kind: "topic", value: id },
      updatedAt: "2026-12-01T10:00:00Z", lastValidStage: "script", stages: [] },
    selectedStage: "script", providers: { selections: {}, providers: [] }, readiness: []
  };
}

function mount(openProject: ShellApiClient["openProject"], overrides: Partial<ShellApiClient> = {}) {
  vi.useFakeTimers();
  return render(<App apiClient={{
    ...createShellApiClient(),
    discoverProjects: async () => ({ projects: ["A", "B"].map(id => ({
      projectId: id, title: id, folderName: id, source: { kind: "topic", value: id },
      updatedAt: dashboard(id).project.updatedAt, workflowStatus: "pending"
    })), invalidProjects: [] }),
    readActiveArtifacts: async () => ({ artifacts: [], approvals: [], handoffs: [] }),
    openProject, ...overrides
  }} />);
}

function card(id: string) {
  return within(screen.getByRole("article", { name: id }));
}

async function click(button: HTMLElement) {
  await act(async () => { fireEvent.click(button); });
}

function deferredDashboard() {
  let resolve!: (value: ShellDashboardDto) => void;
  let reject!: (error: Error) => void;
  const promise = new Promise<ShellDashboardDto>((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
}

it("shows delayed status and a read-only retry on the stalled project card", async () => {
  const stalled = deferredDashboard();
  const openProject = vi.fn<ShellApiClient["openProject"]>().mockReturnValueOnce(stalled.promise)
    .mockResolvedValueOnce(dashboard("A"));
  const createProject = vi.fn<ShellApiClient["createProject"]>();
  mount(openProject, { createProject });
  await act(async () => {});
  await click(card("A").getByRole("button", { name: "Open project" }));
  expect(card("A").queryByRole("status")).toBeNull();

  await act(async () => { await vi.advanceTimersByTimeAsync(workflowReadDelayMs); });
  expect(card("A").getByRole("status").textContent).toMatch(/still checking/i);
  expect(card("B").queryByRole("status")).toBeNull();
  expect(card("B").getByRole<HTMLButtonElement>("button", { name: "Open project" }).disabled).toBe(false);

  await act(async () => { await vi.advanceTimersByTimeAsync(inspectionWorkflowReadBudgetMs - workflowReadDelayMs); });
  expect(openProject.mock.calls[0]?.[1]?.signal?.aborted).toBe(true);
  expect(card("A").getByRole("alert").textContent).toMatch(/browser stopped waiting/i);
  await click(card("A").getByRole("button", { name: "Retry opening project" }));
  await act(async () => { stalled.resolve(dashboard("obsolete")); });
  expect(screen.getByRole("heading", { name: "A", level: 1 })).toBeTruthy();
  expect(openProject.mock.calls.map(([id]) => id)).toEqual(["A", "A"]);
  expect(createProject).not.toHaveBeenCalled();
});

it("reopens a confirmed creation after its dashboard returns an HTML gateway timeout", async () => {
  const fetcher = vi.fn<typeof fetch>().mockResolvedValueOnce(new Response("<html>timeout</html>", { status: 504 }))
    .mockResolvedValueOnce(Response.json(dashboard("C")));
  const createProject = vi.fn(async () => ({ project: dashboard("C").project }));
  mount(createShellApiClient({ fetch: fetcher }).openProject, { createProject });
  await act(async () => {});
  fireEvent.change(screen.getByLabelText("Project topic or recent-news query"), { target: { value: "C" } });
  await click(screen.getByRole("button", { name: "Create project" }));
  expect(card("C").getByRole("alert").textContent).toMatch(/gateway timeout.*HTTP 504/i);
  await click(card("C").getByRole("button", { name: "Retry opening project" }));
  expect(screen.getByRole("heading", { name: "C", level: 1 })).toBeTruthy();
  expect(createProject).toHaveBeenCalledTimes(1);
  expect(fetcher.mock.calls.map(([url]) => url)).toEqual(["/api/projects/C", "/api/projects/C"]);
});

it.each(["switch project", "return to browser", "unmount"])("aborts pending dashboard reads on %s", async action => {
  const stalled = deferredDashboard();
  const openProject = vi.fn<ShellApiClient["openProject"]>().mockReturnValueOnce(stalled.promise)
    .mockResolvedValueOnce(dashboard("B"));
  const view = mount(openProject);
  await act(async () => {});
  await click(card("A").getByRole("button", { name: "Open project" }));
  if (action === "switch project") await click(card("B").getByRole("button", { name: "Open project" }));
  if (action === "return to browser") await click(screen.getByRole("button", { name: "Projects" }));
  if (action === "unmount") view.unmount();
  expect(openProject.mock.calls[0]?.[1]?.signal?.aborted).toBe(true);

  await act(async () => { stalled.reject(new Error("Obsolete dashboard error")); });
  expect(screen.queryByText("Obsolete dashboard error")).toBeNull();
  if (action === "switch project") expect(screen.getByRole("heading", { name: "B", level: 1 })).toBeTruthy();
  if (action === "return to browser") expect(card("A").getByRole("button", { name: "Open project" })).toBeTruthy();
});
