import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { expect, it, vi } from "vitest";
import { createLocalShellServer } from "../../src/backend/server.js";
import { createLocalShellServerDependencies } from "../../src/backend/start.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";
import { createShellApiClient } from "../../src/frontend/api-client.js";

it("discovers manifest metadata and guided invalid recovery without projecting workflow", async () => {
  const temporary = await createTempWorkspace();
  const dependencies = createLocalShellServerDependencies({ workspaceRoot: temporary.rootPath, environment: {} });
  const project = await dependencies.workspace.createProject!({ source: { kind: "topic", value: "Discovery only" } });
  await mkdir(join(temporary.rootPath, "broken"));
  await writeFile(join(temporary.rootPath, "broken", "project.json"), "{broken");
  await mkdir(join(temporary.rootPath, "ordinary-folder"));
  const expected = await dependencies.workspace.discoverProjects();
  expect(expected.invalidProjects).toHaveLength(1);
  const readers = [
    vi.spyOn(dependencies.sources!, "readReadiness").mockRejectedValue(new Error("No workflow reads")),
    vi.spyOn(dependencies.narration!, "readStage").mockRejectedValue(new Error("No workflow reads")),
    vi.spyOn(dependencies.productionWorkflow!, "read"),
    vi.spyOn(dependencies.workspace, "loadProject")
  ];
  const server = createLocalShellServer(dependencies);
  try {
    await server.ready(); // Startup image recovery has a separate existing contract.
    readers.forEach(reader => reader.mockClear());
    const response = await server.inject({ method: "GET", url: "/api/projects/discovery" });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ projects: [{
      projectId: project.projectId, folderName: project.folderName, title: project.manifest.title,
      source: project.manifest.source, updatedAt: project.manifest.updatedAt, workflowStatus: "pending"
    }], invalidProjects: expected.invalidProjects.map(({ folderName, reason, recoveryOptions }) => ({ folderName, reason, recoveryOptions })) });
    readers.forEach(reader => expect(reader).not.toHaveBeenCalled());
  } finally { await server.close(); await temporary.cleanup(); }
});

it.each(["deferred", "failing"])("typed discovery bypasses %s workflow while canonical routes retain projection", async mode => {
  const temporary = await createTempWorkspace();
  const dependencies = createLocalShellServerDependencies({ workspaceRoot: temporary.rootPath, environment: {} });
  const project = await dependencies.workspace.createProject!({ source: { kind: "topic", value: "Authoritative open" } });
  let release!: () => void;
  const barrier = new Promise<void>(resolve => { release = resolve; });
  const original = dependencies.sources!.readReadiness!.bind(dependencies.sources);
  const read = vi.spyOn(dependencies.sources!, "readReadiness").mockImplementation(async input => {
    if (mode === "failing") throw new Error("Workflow temporarily unavailable");
    await barrier;
    return original(input);
  });
  const server = createLocalShellServer(dependencies);
  const client = createShellApiClient({ fetch: async (url, init) => {
    const response = await server.inject({ method: (init?.method ?? "GET") as "GET" | "POST", url, ...(init?.body === undefined ? {} : { payload: String(init.body), headers: { "content-type": "application/json" } }) });
    return new Response(response.body, { status: response.statusCode });
  } });
  try {
    await server.ready();
    const discovered = await client.discoverProjects();
    expect(discovered.projects[0]).toMatchObject({ projectId: project.projectId, workflowStatus: "pending" });
    expect(read).not.toHaveBeenCalled();
    const opening = client.openProject(project.projectId);
    await vi.waitFor(() => expect(read).toHaveBeenCalled());
    expect(await client.discoverProjects()).toEqual(discovered);
    release();
    const dashboard = await opening;
    expect(dashboard.project).toHaveProperty("stages");
    expect(dashboard.project).not.toHaveProperty("workflowStatus");
    expect((await client.listProjects()).projects[0]).toEqual(dashboard.project);
    expect(await client.selectProject(project.projectId)).toMatchObject({ selectedStage: dashboard.selectedStage });
    expect(await client.resumeProject(project.projectId, {})).toMatchObject({ stageId: dashboard.selectedStage });
    expect(await client.readReadiness(project.projectId)).toMatchObject({ readiness: dashboard.readiness });
  } finally { release(); await server.close(); await temporary.cleanup(); }
});
