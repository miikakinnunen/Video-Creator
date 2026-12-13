import { afterEach, describe, expect, it } from "vitest";
import { join } from "node:path";
import type { FastifyInstance } from "fastify";
import { createLocalShellServer, createShellProjectSummary } from "../../src/backend/index.js";
import { createLocalShellServerDependencies } from "../../src/backend/start.js";
import { shellStageIds, type ShellDashboardDto, type ShellProjectListDto, type ShellWorkflowProjectionDto } from "../../src/shared/index.js";
import type { LocalShellServerDependencies } from "../../src/backend/server.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";
import { createArtifactSetFixture } from "../06_research-script-storyboard-artifacts/fixtures/artifact-fixtures.js";

const cleanup: Array<() => Promise<unknown>> = [];
afterEach(async () => {
  for (const close of cleanup.splice(0).reverse()) await close();
});

async function setup() {
  const workspace = await createTempWorkspace();
  cleanup.push(workspace.cleanup);
  let nextId = 0;
  const dependencies = createLocalShellServerDependencies({
    workspaceRoot: workspace.rootPath, environment: {}, createId: () => `source-${++nextId}`,
    fetch: async () => { throw new Error("Workflow reads must not call external providers."); }
  });
  const server = createLocalShellServer(dependencies);
  cleanup.push(() => server.close());
  const create = await server.inject({ method: "POST", url: "/api/projects", payload: { source: { kind: "topic", value: "Transit budget" } } });
  expect(create.statusCode).toBe(201);
  const projectId: string = create.json().project.projectId;
  return { server, dependencies, workspace, projectId };
}

async function approveSources(server: FastifyInstance, projectId: string) {
  for (const index of [1, 2, 3]) {
    const added = await server.inject({ method: "POST", url: `/api/projects/${projectId}/sources/manual-url`, payload: { url: `https://example.com/transit/${index}` } });
    expect(added.statusCode).toBe(200);
    expect(added.json().result.status).toBe("added");
    const sourceId: string = added.json().result.source.sourceId;
    const pasted = await server.inject({ method: "POST", url: `/api/projects/${projectId}/sources/${sourceId}/paste-text`, payload: { text: "Council members approved a transit budget, increasing frequency and maintenance for core bus routes in the next fiscal year." } });
    expect(pasted.statusCode).toBe(200);
    expect(pasted.json().status).toBe("updated");
  }
  const approved = await server.inject({ method: "POST", url: `/api/projects/${projectId}/sources/approve-readiness`, payload: { approver: "operator" } });
  expect(approved.statusCode).toBe(200);
  expect(approved.json().result.status).toBe("approved");
  return approved.json().result.approval.collectionHash as string;
}

async function importBundle(server: FastifyInstance, projectId: string, sourceCollectionHash: string) {
  const imported = await server.inject({ method: "POST", url: `/api/projects/${projectId}/artifacts/import`, payload: {
    source: "manual-json", artifactSet: createArtifactSetFixture({ projectId, sourceCollectionHash })
  } });
  expect(imported.statusCode).toBe(200);
  expect(imported.json().status).toBe("imported");
}

async function assertConsistent(server: FastifyInstance, projectId: string, expected: typeof shellStageIds[number]) {
  // Run separate reads sequentially: the assertion is about independently recomputed durable state.
  const list = await server.inject({ method: "GET", url: "/api/projects" });
  const open = await server.inject({ method: "GET", url: `/api/projects/${projectId}` });
  const select = await server.inject({ method: "POST", url: `/api/projects/${projectId}/select` });
  const resume = await server.inject({ method: "POST", url: `/api/projects/${projectId}/resume`, payload: {} });
  const readiness = await server.inject({ method: "GET", url: `/api/projects/${projectId}/readiness` });
  for (const response of [list, open, select, resume, readiness]) expect(response.statusCode).toBe(200);
  const dashboard = open.json<ShellDashboardDto>();
  expect(dashboard.selectedStage).toBe(expected);
  expect(dashboard.project.lastValidStage).toBe(expected);
  expect(list.json<ShellProjectListDto>().projects.find((p) => p.projectId === projectId)).toEqual(dashboard.project);
  expect(select.json().project).toEqual(dashboard.project);
  expect(select.json().selectedStage).toBe(expected);
  expect(select.json().readiness).toEqual(dashboard.readiness);
  expect(resume.json().stageId).toBe(expected);
  expect(readiness.json().readiness).toEqual(dashboard.readiness);
  expect(dashboard.readiness.map((entry) => entry.stageId)).toEqual(shellStageIds);
  expect(dashboard.project.stages).toEqual(dashboard.readiness.map(({ stageId, status }) => ({ stageId, status })));
  return dashboard;
}

function reopen(dependencies: LocalShellServerDependencies) {
  const server = createLocalShellServer(dependencies);
  cleanup.push(() => server.close());
  return server;
}

describe("project workflow routes through default services", () => {
  it("returns complete canonical readiness for a fresh project", async () => {
    const { server, projectId } = await setup();
    const dashboard = await assertConsistent(server, projectId, "sources");
    expect(dashboard.readiness[0]).toMatchObject({ status: "blocked", actionable: true });
    expect(dashboard.editorialHandoff).toBeUndefined();
  });

  it("resumes source approval and imported producer artifacts consistently across reopen and ordered editorial approvals", async () => {
    const { server, dependencies, workspace, projectId } = await setup();
    const hash = await approveSources(server, projectId);
    const missing = await assertConsistent(server, projectId, "research_brief");
    expect(missing.readiness[1].summary).toMatch(/generate.*import/i);
    expect(missing.editorialHandoff).toEqual({ projectPath: join(workspace.rootPath, missing.project.folderName) });
    await importBundle(server, projectId, hash);
    const loaded = await dependencies.workspace.loadProject!({ projectId });
    expect(loaded.status).toBe("loaded");
    if (loaded.status !== "loaded") throw new Error("Project was not loaded");
    expect(Object.values(loaded.snapshot.manifest.artifacts)).toEqual(expect.arrayContaining([expect.objectContaining({ stageId: "artifacts" })]));
    expect((await assertConsistent(server, projectId, "research_brief")).editorialHandoff).toBeUndefined();
    const restarted = reopen(createLocalShellServerDependencies({ workspaceRoot: workspace.rootPath, environment: {} }));
    await assertConsistent(restarted, projectId, "research_brief");
    for (const [stage, next] of [["research_brief", "script"], ["script", "storyboard"], ["storyboard", "narration_subtitles"]] as const) {
      const active = await server.inject({ method: "GET", url: `/api/projects/${projectId}/artifacts/active` });
      const metadata = active.json().artifacts.find((artifact: { stageId: string }) => artifact.stageId === stage);
      const approved = await server.inject({ method: "POST", url: `/api/projects/${projectId}/approvals`, payload: {
        stage, artifactVersion: metadata.artifactVersion, artifactHash: metadata.artifactHash, approver: "operator"
      } });
      expect(approved.json().status).toBe("approved");
      await assertConsistent(server, projectId, next);
      await assertConsistent(restarted, projectId, next);
    }
    const inspected = await server.inject({ method: "POST", url: `/api/projects/${projectId}/resume`, payload: { stageId: "sources" } });
    expect(inspected.json().stageId).toBe("sources");
  });

  it("withdraws the editorial handoff when its source approval becomes stale", async () => {
    const { server, projectId } = await setup();
    await approveSources(server, projectId);
    expect((await assertConsistent(server, projectId, "research_brief")).editorialHandoff).toBeDefined();
    const changed = await server.inject({ method: "POST", url: `/api/projects/${projectId}/sources/source-1/paste-text`,
      payload: { text: "The council changed the transit funding plan." } });
    expect(changed.json().status).toBe("updated");
    const stale = await assertConsistent(server, projectId, "sources");
    expect(stale.readiness[0].status).toBe("stale");
    expect(stale.editorialHandoff).toBeUndefined();
  });

  it.each(["absent", "throwing"] as const)("preserves source and editorial progression with %s downstream services", async (failure) => {
    const { server, dependencies, projectId } = await setup();
    const hash = await approveSources(server, projectId);
    await importBundle(server, projectId, hash);
    const failing = reopen({ ...dependencies,
      narration: failure === "absent" ? undefined : { async readStage() { throw new Error("private /workspace/path credential=secret"); } },
      productionWorkflow: failure === "absent" ? undefined : { async read() { throw new Error("private /workspace/path credential=secret"); } }
    });
    const dashboard = await assertConsistent(failing, projectId, "research_brief");
    expect(dashboard.readiness[0].status).toBe("completed");
    expect(dashboard.readiness.find((entry) => entry.stageId === "narration_subtitles")).toMatchObject({ status: "unavailable", actionable: false });
    expect(dashboard.readiness.find((entry) => entry.stageId === "render")).toMatchObject({ status: "unavailable", actionable: false });
    expect(JSON.stringify(dashboard)).not.toMatch(/credential=secret|private \/workspace/);
  });

  it("retains stage identity when only a Script approval read throws", async () => {
    const { server, dependencies, projectId } = await setup();
    const hash = await approveSources(server, projectId);
    await importBundle(server, projectId, hash);
    const failing = reopen({ ...dependencies, approvals: { ...dependencies.approvals,
      async readApproval(input) {
        if (input.stage === "script") throw new Error("private approval details");
        return dependencies.approvals!.readApproval!(input);
      }
    } });
    const dashboard = await assertConsistent(failing, projectId, "research_brief");
    expect(dashboard.readiness.find((entry) => entry.stageId === "script")).toMatchObject({ status: "unavailable", actionable: false });
    expect(dashboard.readiness.find((entry) => entry.stageId === "research_brief")?.status).toBe("ready");
  });

  it("recomputes source and artifact staleness after a source edit without a workspace downstream graph", async () => {
    const { server, dependencies, projectId } = await setup();
    const hash = await approveSources(server, projectId);
    await importBundle(server, projectId, hash);
    const changed = await server.inject({ method: "POST", url: `/api/projects/${projectId}/sources/source-1/paste-text`, payload: { text: "Updated source evidence: the council changed its transit funding plan." } });
    expect(changed.json().status).toBe("updated");
    const dashboard = await assertConsistent(reopen(dependencies), projectId, "sources");
    expect(dashboard.readiness[0].status).toBe("stale");
    expect(dashboard.readiness[1]).toMatchObject({ status: "stale", actionable: false });
  });

  it("requires canonical projection evidence even when legacy manifest IDs appear complete", () => {
    const projection: ShellWorkflowProjectionDto = { lastValidStage: "sources", readiness: [],
      stages: shellStageIds.map((stageId) => ({ stageId, status: stageId === "sources" ? "stale" : "blocked" })) };
    const result = createShellProjectSummary({ projectId: "project-legacy", projectPath: "/workspace/legacy", folderName: "legacy",
      title: "Legacy", source: { kind: "topic", value: "News" }, updatedAt: "2026-10-10T12:00:00Z",
      stageState: { sources: "completed", research_brief: "completed", script: "completed" }
    }, projection);
    expect(result.lastValidStage).toBe("sources");
    expect(result.stages).toEqual(projection.stages);
  });

  it.each(["failed", "rendering"] as const)("retains %s renderer evidence even when the production facade has no successful output", async (status) => {
    const { server, dependencies, projectId } = await setup();
    const hash = await approveSources(server, projectId);
    await importBundle(server, projectId, hash);
    const observed = reopen({ ...dependencies, renderer: { ...dependencies.renderer,
      async readStatus() {
        return { status, attempt: { attemptId: "attempt-1", status }, outputs: [], warnings: [],
          blockingIssues: status === "failed" ? [{ code: "hyperframes-render-failed", severity: "blocking", message: "Encoder failed." }] : [] };
      }
    } });
    const dashboard = await assertConsistent(observed, projectId, "research_brief");
    expect(dashboard.readiness.find((entry) => entry.stageId === "render")?.status).toBe(status === "failed" ? "failed" : "in-progress");
  });
});
