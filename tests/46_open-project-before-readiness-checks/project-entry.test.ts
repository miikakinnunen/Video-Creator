import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { expect, it, vi } from "vitest";
import { createLocalShellServer } from "../../src/backend/server.js";
import { createLocalShellServerDependencies } from "../../src/backend/start.js";
import type { WorkflowReadLog } from "../../src/backend/workflow-read-diagnostics.js";
import { workspaceManifestFileName } from "../../src/filesystem/workspace-files.js";
import { createShellApiClient } from "../../src/frontend/api-client.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";

it("reads current manifest metadata through the typed client before the dashboard reads workflow evidence", async () => {
  const workspace = await createTempWorkspace();
  const dependencies = createLocalShellServerDependencies({ workspaceRoot: workspace.rootPath, environment: {} });
  const events: WorkflowReadLog[] = [];
  const server = createLocalShellServer(dependencies, { workflowReadLog: event => events.push(event) });
  try {
    const project = await dependencies.workspace.createProject!({ source: { kind: "topic", value: "Discovered title" } });
    await server.ready();
    const workflowAndProviderReads = [
      vi.spyOn(dependencies.sources!, "readReadiness"),
      vi.spyOn(dependencies.artifacts!, "loadActiveArtifactSet"),
      vi.spyOn(dependencies.approvals!, "readApproval"),
      vi.spyOn(dependencies.narration!, "readStage"),
      vi.spyOn(dependencies.productionWorkflow!, "read"),
      vi.spyOn(dependencies.renderer!, "readStatus"),
      vi.spyOn(dependencies.providerConfiguration, "loadSelections"),
      vi.spyOn(dependencies.providerConfiguration, "validateConfiguration")
    ];
    const fetch = vi.fn(async (url: string, _init?: RequestInit) => {
      const response = await server.inject({ method: "GET", url });
      return new Response(response.body, { status: response.statusCode });
    });
    const client = createShellApiClient({ fetch });
    expect((await client.discoverProjects()).projects[0]?.title).toBe("Discovered title");
    const updatedAt = "2026-12-18T16:00:00.000Z";
    await writeFile(join(project.projectPath, workspaceManifestFileName), JSON.stringify({
      ...project.manifest, title: "Current manifest title", updatedAt
    }));

    const signal = new AbortController().signal;
    expect(await client.readProjectWorkspace(project.projectId, { signal })).toEqual({
      projectId: project.projectId, title: "Current manifest title", updatedAt, workflowStatus: "pending"
    });
    expect(fetch).toHaveBeenLastCalledWith(`/api/projects/${project.projectId}/workspace`, expect.objectContaining({ signal }));
    workflowAndProviderReads.forEach(read => expect(read).not.toHaveBeenCalled());
    expect(events).toHaveLength(0);

    const dashboard = await client.openProject(project.projectId);
    expect(dashboard).toMatchObject({
      project: { projectId: project.projectId, title: "Current manifest title", stages: expect.any(Array) },
      selectedStage: "sources",
      readiness: expect.arrayContaining([expect.objectContaining({ stageId: "sources" })]),
      providers: expect.objectContaining({ providers: expect.any(Array) })
    });
    expect(dashboard.project).not.toHaveProperty("workflowStatus");
    workflowAndProviderReads.forEach(read => expect(read).toHaveBeenCalled());
    expect(events.map(event => event.operation)).toEqual(expect.arrayContaining([
      "dashboard.manifest", "dashboard.providers", "sources", "dashboard.artifacts", "dashboard.approvals",
      "narration", "production", "render-status", "dashboard.manifest-refresh"
    ]));
    const dashboardRequestId = events[0].requestId;
    const settledDashboard = events.find(event => event.requestId === dashboardRequestId &&
      event.operation === "dashboard" && event.spanId === 1 && event.event === "settled");
    expect(settledDashboard).toMatchObject({ outcome: "fulfilled" });
    // The response can settle while the worker is still exiting.
    expect(settledDashboard?.outstanding.filter(({ operation }) => operation !== "inspection-cleanup")).toEqual([]);

    await client.readNarrationPreview(project.projectId);
    await client.readProductionWorkflow(project.projectId, undefined, { includeRender: true });
    expect(events.filter(event => event.event === "started" && event.spanId === 1).map(event => event.route))
      .toEqual(["dashboard", "narration-preview", "production-workflow"]);
    expect(new Set(events.map(event => event.requestId)).size).toBe(3);
    expect(events.filter(event => event.requestId !== dashboardRequestId)).toEqual(expect.arrayContaining([
      expect.objectContaining({ operation: "narration.stage", route: "narration-preview", event: "settled" }),
      expect.objectContaining({ operation: "package-inspection", route: "production-workflow", event: "settled" })
    ]));
  } finally {
    await server.close();
    await workspace.cleanup();
  }
});

it.each(["missing", "invalid"])("returns scoped recovery for a %s project manifest", async kind => {
  const workspace = await createTempWorkspace();
  const dependencies = createLocalShellServerDependencies({ workspaceRoot: workspace.rootPath, environment: {} });
  const server = createLocalShellServer(dependencies);
  try {
    const project = await dependencies.workspace.createProject!({ source: { kind: "topic", value: "Project" } });
    const sibling = await dependencies.workspace.createProject!({ source: { kind: "topic", value: "Sibling" } });
    const projectId = kind === "missing" ? "missing-project" : project.projectId;
    if (kind === "invalid") await writeFile(join(project.projectPath, workspaceManifestFileName), "{invalid");

    const response = await server.inject({ method: "GET", url: `/api/projects/${projectId}/workspace` });
    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({
      kind: "not-found", message: expect.stringMatching(/project/i), choices: ["reload-project"]
    });
    const available = await server.inject({ method: "GET", url: `/api/projects/${sibling.projectId}/workspace` });
    expect(available.statusCode).toBe(200);
    expect(available.json()).toMatchObject({ projectId: sibling.projectId, workflowStatus: "pending" });
  } finally {
    await server.close();
    await workspace.cleanup();
  }
});
