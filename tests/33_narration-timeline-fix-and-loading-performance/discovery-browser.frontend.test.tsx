// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { App } from "../../src/frontend/App.js";
import { createShellApiClient, type ShellApiClient } from "../../src/frontend/api-client.js";
import { shellStageIds, type ShellDashboardDto, type ShellProjectDiscoveryDto, type ShellProjectWorkspaceDto } from "../../src/shared/index.js";

afterEach(cleanup);
function dashboard(id: string, stage: typeof shellStageIds[number] = "script"): ShellDashboardDto {
  return { project: { projectId: id, folderName: id, title: id, source: { kind: "topic", value: id }, updatedAt: "2026-11-02T10:00:00Z",
    lastValidStage: stage, stages: shellStageIds.map(stageId => ({ stageId, status: "ready" })) }, selectedStage: stage,
    providers: { selections: {}, providers: [] }, readiness: shellStageIds.map(stageId => ({ stageId, status: "ready", actionable: true, summary: `${id} ${stageId} current`, issues: [] })) };
}
function discovery(...ids: string[]): ShellProjectDiscoveryDto {
  return { projects: ids.map(id => { const { stages, lastValidStage, ...metadata } = dashboard(id).project; return { ...metadata, workflowStatus: "pending" }; }), invalidProjects: [] };
}
function workspace(projectId: string): ShellProjectWorkspaceDto {
  const { title, updatedAt } = dashboard(projectId).project;
  return { projectId, title, updatedAt, workflowStatus: "pending" };
}
function client(overrides: Partial<ShellApiClient> = {}) {
  return { ...createShellApiClient(), discoverProjects: vi.fn(async () => discovery("A", "B")),
    listProjects: vi.fn(async () => { throw new Error("Expensive list must not run"); }),
    readProjectWorkspace: vi.fn(async (id: string) => workspace(id)),
    openProject: vi.fn(async (id: string) => dashboard(id)),
    readActiveArtifacts: vi.fn(async () => ({ artifacts: [], approvals: [], handoffs: [] })), ...overrides };
}
async function open(id: string) { fireEvent.click(within(await screen.findByRole("article", { name: id })).getByRole("button", { name: "Open project" })); }
function deferred<T>() {
  let resolve!: (value: T) => void, reject!: (reason: Error) => void;
  const promise = new Promise<T>((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
}
async function settle(run: () => void) { await act(async () => { run(); }); }
async function create() {
  await act(async () => {
    fireEvent.change(screen.getByLabelText("Project topic or recent-news query"), { target: { value: "C" } });
    fireEvent.click(screen.getByRole("button", { name: "Create project" }));
  });
}

it("loads pending metadata without readiness fan-out and opens at the authoritative stage", async () => {
  const api = client(); render(<App apiClient={api} />);
  const a = within(await screen.findByRole("article", { name: "A" }));
  expect(a.getByText(/workflow status pending/i)).toBeTruthy();
  expect(a.queryByText(/Current step|steps complete/)).toBeNull();
  expect(a.queryByRole("progressbar")).toBeNull();
  expect(api.openProject).not.toHaveBeenCalled(); expect(api.listProjects).not.toHaveBeenCalled();
  expect(api.readProjectWorkspace).not.toHaveBeenCalled();
  await open("A");
  await screen.findByRole("tab", { name: /Script/, selected: true });
  expect(api.readProjectWorkspace).toHaveBeenCalledWith("A", { signal: expect.any(AbortSignal) });
  expect(api.openProject).toHaveBeenCalledWith("A", { signal: expect.any(AbortSignal) });
});

it.each(["success", "failure"])("a late A %s cannot replace B or clear its pending slot", async outcome => {
  const a = deferred<ShellProjectWorkspaceDto>(), b = deferred<ShellProjectWorkspaceDto>();
  const api = client({
    readProjectWorkspace: id => id === "A" ? a.promise : b.promise,
    openProject: async id => dashboard(id, "storyboard")
  });
  render(<App apiClient={api} />); await open("A"); await open("B");
  if (outcome === "failure") {
    await settle(() => a.reject(new Error("Obsolete A failure")));
    expect(within(screen.getByRole("article", { name: "B" })).getByRole("button", { name: /Opening/ }).hasAttribute("disabled")).toBe(true);
  }
  await settle(() => b.resolve(workspace("B")));
  await screen.findByRole("heading", { name: "B" });
  if (outcome === "success") await settle(() => a.resolve(workspace("A")));
  expect(screen.getByRole("heading", { name: "B" })).toBeTruthy();
  expect(screen.getByRole("tab", { name: /Storyboard/, selected: true })).toBeTruthy();
  expect(screen.queryByText("Obsolete A failure")).toBeNull();
});

it.each(["success", "failure"])("returning to browser cancels pending open %s", async outcome => {
  const a = deferred<ShellProjectWorkspaceDto>();
  render(<App apiClient={client({ readProjectWorkspace: () => a.promise })} />);
  await open("A"); fireEvent.click(screen.getByRole("button", { name: "Projects" }));
  await settle(() => outcome === "success" ? a.resolve(workspace("A")) : a.reject(new Error("Obsolete failure")));
  expect(screen.getByRole("heading", { name: "Projects" })).toBeTruthy();
  expect(screen.queryByRole("tab")).toBeNull();
  expect(screen.queryByText("Obsolete failure")).toBeNull();
});

it.each(["create", "open"])("late creation during %s phase updates its card without reclaiming navigation", async delay => {
  const created = deferred<{ project: ShellDashboardDto["project"] }>(), opened = deferred<ShellDashboardDto>();
  const api = client({ createProject: () => created.promise,
    openProject: id => id === "C" ? opened.promise : Promise.resolve(dashboard(id)) });
  render(<App apiClient={api} />); await screen.findByRole("article", { name: "A" });
  await create();
  if (delay === "open") {
    await settle(() => created.resolve({ project: dashboard("C").project }));
    fireEvent.click(screen.getByRole("button", { name: "Projects" }));
  }
  await open("B"); await screen.findByRole("heading", { name: "B" });
  await settle(() => { created.resolve({ project: dashboard("C").project }); opened.resolve(dashboard("C")); });
  expect(screen.getByRole("heading", { name: "B" })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Projects" }));
  expect(await screen.findByRole("article", { name: "C" })).toBeTruthy();
});

it("refreshes metadata without regressing authoritative progress and retains creation if its open fails", async () => {
  const api = client({ createProject: async () => ({ project: dashboard("C").project }),
    openProject: async id => { if (id === "C") throw new Error("Created but open failed"); return dashboard(id); } });
  render(<App apiClient={api} />); await open("A");
  await screen.findByRole("tab", { name: /Script/, selected: true });
  fireEvent.click(screen.getByRole("button", { name: "Projects" }));
  fireEvent.click(screen.getByRole("button", { name: "Refresh projects" }));
  await waitFor(() => expect(api.discoverProjects).toHaveBeenCalledTimes(2));
  const card = within(screen.getByRole("article", { name: "A" }));
  expect(card.getByRole("button", { name: "Resume Script" })).toBeTruthy();
  await create();
  expect((await screen.findByRole("alert", { name: /Workflow readiness/ })).textContent).toContain("Created but open failed");
  fireEvent.click(screen.getByRole("button", { name: "Projects" }));
  await screen.findByRole("article", { name: "C" });
  expect(screen.getByRole("heading", { name: "Projects" })).toBeTruthy();
});

it("late initial discovery preserves a concurrently created authoritative card", async () => {
  const listed = deferred<ShellProjectDiscoveryDto>();
  const api = client({ discoverProjects: () => listed.promise, createProject: async () => ({ project: dashboard("C").project }) });
  render(<App apiClient={api} />); await create(); await screen.findByRole("heading", { name: "C" });
  fireEvent.click(screen.getByRole("button", { name: "Projects" }));
  await settle(() => listed.resolve(discovery("A", "B")));
  expect(within(screen.getByRole("article", { name: "C" })).getByRole("button", { name: "Resume Script" })).toBeTruthy();
  expect(screen.getByRole("article", { name: "B" })).toBeTruthy();
});

it("late metadata cannot overwrite a newer dashboard, but a fresh refresh updates metadata only", async () => {
  const listed = deferred<ShellProjectDiscoveryDto>();
  const read = vi.fn().mockResolvedValueOnce(discovery("A", "B")).mockImplementationOnce(() => listed.promise)
    .mockResolvedValueOnce({ ...discovery("A", "B"), projects: discovery("A", "B").projects.map(p => ({ ...p, title: p.projectId + " renamed" })) });
  render(<App apiClient={client({ discoverProjects: read })} />);
  await screen.findByRole("article", { name: "A" });
  fireEvent.click(screen.getByRole("button", { name: "Refresh projects" }));
  await open("A"); await screen.findByRole("tab", { name: /Script/, selected: true });
  fireEvent.click(screen.getByRole("button", { name: "Projects" }));
  await settle(() => listed.resolve({ ...discovery("A", "B"), projects: discovery("A", "B").projects.map(p => ({ ...p, title: "obsolete " + p.projectId })) }));
  expect(screen.getByRole("article", { name: "A" })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Refresh projects" }));
  const a = within(await screen.findByRole("article", { name: "A renamed" }));
  expect(a.getByRole("button", { name: "Resume Script" })).toBeTruthy();
});

it.each(["create", "created-open"])("an obsolete %s failure cannot clear a newer open", async delay => {
  const created = deferred<{ project: ShellDashboardDto["project"] }>(), c = deferred<ShellDashboardDto>(), b = deferred<ShellProjectWorkspaceDto>();
  render(<App apiClient={client({
    createProject: () => created.promise,
    readProjectWorkspace: () => b.promise,
    openProject: id => id === "C" ? c.promise : Promise.resolve(dashboard(id))
  })} />);
  await screen.findByRole("article", { name: "A" }); await create();
  if (delay === "created-open") {
    await settle(() => created.resolve({ project: dashboard("C").project }));
    fireEvent.click(screen.getByRole("button", { name: "Projects" }));
  }
  await open("B");
  await settle(() => delay === "create" ? created.reject(new Error("Obsolete creation failure")) : c.reject(new Error("Obsolete created open failure")));
  expect(within(screen.getByRole("article", { name: "B" })).getByRole("button", { name: /Opening/ }).hasAttribute("disabled")).toBe(true);
  expect(screen.queryByRole("alert")).toBeNull();
  await settle(() => b.resolve(workspace("B"))); await screen.findByRole("heading", { name: "B" });
});

it("reopening the same project ignores its previous open response", async () => {
  const first = deferred<ShellDashboardDto>();
  const read = vi.fn().mockImplementationOnce(() => first.promise).mockResolvedValueOnce(dashboard("A", "storyboard"));
  render(<App apiClient={client({ openProject: read })} />); await open("A");
  await screen.findByRole("heading", { name: "A", level: 1 });
  fireEvent.click(screen.getByRole("button", { name: "Projects" })); await open("A");
  await screen.findByRole("tab", { name: /Storyboard/, selected: true });
  await settle(() => first.resolve(dashboard("A", "script")));
  expect(screen.getByRole("tab", { name: /Storyboard/, selected: true })).toBeTruthy();
});

it("keeps a failed card local and retryable while another project stays usable", async () => {
  let failed = true;
  const api = client({
    readProjectWorkspace: async id => { if (id === "A" && failed) throw new Error("A unavailable"); return workspace(id); }
  });
  render(<App apiClient={api} />); await open("A");
  const a = within(await screen.findByRole("article", { name: "A" }));
  await waitFor(() => expect(a.getByRole("alert").textContent).toContain("A unavailable"));
  expect(within(screen.getByRole("article", { name: "B" })).getByRole("button", { name: "Open project" }).hasAttribute("disabled")).toBe(false);
  failed = false; fireEvent.click(a.getByRole("button", { name: /Retry/ }));
  await screen.findByRole("tab", { name: /Script/, selected: true });
});
