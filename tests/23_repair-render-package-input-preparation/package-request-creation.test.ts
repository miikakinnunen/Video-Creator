import { readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { createAgentSkillHandoffService, createProductionWorkflowService } from "../../src/index.js";
import type { ProductionWorkflowServiceDependencies } from "../../src/production-workflow/production-workflow-service.js";
import { requestProject } from "./helpers/request-project.js";
import { now } from "./helpers/materialization-project.js";

const cleanup: (() => Promise<void>)[] = [];
afterEach(async () => { await Promise.all(cleanup.splice(0).map((remove) => remove())); });
async function project(overrides: (p: Awaited<ReturnType<typeof requestProject>>) => Partial<ProductionWorkflowServiceDependencies> = () => ({})) {
  const p = await requestProject(); cleanup.push(p.cleanup);
  let taskId = 0;
  const handoffs = createAgentSkillHandoffService({ workspace: p.workspace, now: () => now, createId: () => `request-${++taskId}`, fileReferences: { exists: async () => true } });
  const dependencies = { packageRequests: p.builder, assets: p.assets, materialization: p.service, handoffs, ...overrides(p) } as ProductionWorkflowServiceDependencies;
  const workflow = createProductionWorkflowService(dependencies);
  const inspected = await p.builder.prepare({ projectId: p.projectId });
  if (inspected.status !== "ready") throw new Error(JSON.stringify(inspected));
  return { ...p, handoffs, workflow, request: inspected.request };
}

describe("explicit production package request creation", () => {
  it("prepares sequentially and publishes only fresh complete declarations through durable handoffs", async () => {
    const p = await project();
    const result = await p.workflow.createPackageRequest({ projectId: p.projectId, request: p.request });
    expect(result).toMatchObject({ status: "created", request: { projectArtifacts: expect.arrayContaining(["visual-materialization", "asset-registry"]) } });
    const prepared = await p.builder.prepare({ projectId: p.projectId });
    if (prepared.status !== "ready" || result.status !== "created") throw new Error(JSON.stringify(result));
    expect(result.request.expectedInputs).toEqual(prepared.request.expectedInputs);
    expect(result.request.instructions).toEqual(prepared.request.instructions);
    expect(await p.persistence.read({ projectId: p.projectId })).toMatchObject({ status: "current", materialization: { entries: p.storyboard().requirements.map((r) => ({ sceneId: r.sceneId, requirementId: r.requirementId, status: "unresolved" })) } });
    expect(await p.handoffs.listTasks({ projectId: p.projectId, taskKind: "render-package" })).toMatchObject({ status: "listed", tasks: [{ taskId: result.request.taskId }] });
  });

  it.each(["inputs", "outputs", "approval", "constraints"])("rejects stale or conflicting submitted %s before preparation or task allocation", async (changed) => {
    const p = await project();
    let request = p.request;
    if (changed === "inputs") request = { ...request, expectedInputs: request.expectedInputs.slice(1) };
    if (changed === "outputs") request = { ...request, expectedOutputs: [] };
    if (changed === "constraints") request = { ...request, instructions: request.instructions!.replace('"operatorConstraints": ""', '"operatorConstraints": "Acquire new footage"') };
    if (changed === "approval") p.setStoryboard({ ...p.storyboard(), identity: { ...p.storyboard().identity, approvalId: "replacement-approval" } });
    const before = await readdir(p.projectPath, { recursive: true });
    expect(await p.workflow.createPackageRequest({ projectId: p.projectId, request })).not.toMatchObject({ status: "created" });
    expect(await readdir(p.projectPath, { recursive: true })).toEqual(before);
    expect(await p.persistence.read({ projectId: p.projectId })).toEqual({ status: "missing" });
  });

  it("detects changed registered identities in an otherwise identical browser payload", async () => {
    const p = await project();
    await writeFile(join(p.projectPath, "artifacts/narration/subtitles.srt"), "replacement export");
    await p.workspace.registerArtifact({ projectId: p.projectId, artifactId: "narration-subtitles-srt", stageId: "narration_subtitles", path: "artifacts/narration/subtitles.srt", type: "subtitle-srt" });
    expect(await p.workflow.createPackageRequest({ projectId: p.projectId, request: p.request })).toMatchObject({ status: "conflict", issues: [{ code: "package-request-conflict" }] });
    expect(await p.persistence.read({ projectId: p.projectId })).toEqual({ status: "missing" });
  });

  it("keeps successful preparation after allocation failure and retries without redundant versions", async () => {
    const p = await project(() => ({ handoffs: { createTaskRequest: async () => ({ status: "dependency-failed", dependency: "workspace.registerArtifact", message: "Retry allocation" }) } }));
    expect(await p.workflow.createPackageRequest({ projectId: p.projectId, request: p.request })).toMatchObject({ status: "dependency-failed" });
    const bytes = await readFile(join(p.projectPath, "artifacts/visual-materialization/active.json"), "utf8");
    const refreshed = await p.builder.prepare({ projectId: p.projectId });
    if (refreshed.status !== "ready") throw new Error(JSON.stringify(refreshed));
    const retry = createProductionWorkflowService({ packageRequests: p.builder, assets: p.assets, materialization: p.service, handoffs: p.handoffs } as ProductionWorkflowServiceDependencies);
    expect(await retry.createPackageRequest({ projectId: p.projectId, request: refreshed.request })).toMatchObject({ status: "created" });
    expect(await readFile(join(p.projectPath, "artifacts/visual-materialization/active.json"), "utf8")).toBe(bytes);
  });

  it("does not allocate after registration failure; a refreshed retry can recover", async () => {
    const p = await project();
    p.setFailRegistration(true);
    expect(await p.workflow.createPackageRequest({ projectId: p.projectId, request: p.request })).toMatchObject({ status: "blocked", issues: expect.any(Array) });
    expect(await p.handoffs.listTasks({ projectId: p.projectId, taskKind: "render-package" })).toMatchObject({ status: "listed", tasks: [] });
    p.setFailRegistration(false);
    const refreshed = await p.builder.prepare({ projectId: p.projectId });
    if (refreshed.status !== "ready") throw new Error(JSON.stringify(refreshed));
    expect(await p.workflow.createPackageRequest({ projectId: p.projectId, request: refreshed.request })).toMatchObject({ status: "created" });
  });

  it("requires preparation dependencies before writing or allocating", async () => {
    const p = await project(() => ({ assets: undefined }));
    expect(await p.workflow.createPackageRequest({ projectId: p.projectId, request: p.request })).toMatchObject({ status: "unavailable", code: "production-workflow-dependency-unavailable" });
    expect(await p.persistence.read({ projectId: p.projectId })).toEqual({ status: "missing" });
  });

  it("detects upstream change after preparation and preserves the prepared evidence without a task", async () => {
    const p = await project((p) => ({ materialization: { prepareForAuthoring: async (input) => {
      const result = await p.service.prepareForAuthoring(input);
      p.setStoryboard({ ...p.storyboard(), identity: { ...p.storyboard().identity, approvalId: "changed-after-save" } });
      return result;
    } } }));
    expect(await p.workflow.createPackageRequest({ projectId: p.projectId, request: p.request })).toMatchObject({ status: "blocked" });
    expect(await p.persistence.read({ projectId: p.projectId })).toMatchObject({ status: "current" });
    expect(await p.handoffs.listTasks({ projectId: p.projectId, taskKind: "render-package" })).toMatchObject({ status: "listed", tasks: [] });
  });

  it("leaves legacy task history untouched while creating a separately prepared request", async () => {
    const p = await project();
    const legacy = await p.handoffs.createTaskRequest({ projectId: p.projectId, request: { ...p.request, instructions: "Legacy timeline-only task", expectedInputs: p.request.expectedInputs.filter((input) => input.artifactId === "production-timeline"), projectArtifacts: ["production-timeline"] } });
    if (legacy.status !== "created") throw new Error(JSON.stringify(legacy));
    const before = await p.handoffs.readTaskStatus({ projectId: p.projectId, taskId: legacy.request.taskId });
    expect(await p.workflow.createPackageRequest({ projectId: p.projectId, request: p.request })).toMatchObject({ status: "created" });
    expect(await p.handoffs.readTaskStatus({ projectId: p.projectId, taskId: legacy.request.taskId })).toEqual(before);
  });

  it("rejects overlapping creation on one facade and releases the guard for retry", async () => {
    const p = await project();
    let release!: () => void;
    let entered!: () => void;
    const gate = new Promise<void>((resolve) => { release = resolve; });
    const started = new Promise<void>((resolve) => { entered = resolve; });
    p.setReadHook(async () => { entered(); await gate; });
    const first = p.workflow.createPackageRequest({ projectId: p.projectId, request: p.request });
    await started;
    try {
      expect(await p.workflow.createPackageRequest({ projectId: p.projectId, request: p.request })).toMatchObject({ status: "conflict" });
    } finally { release(); }
    expect(await first).toMatchObject({ status: "created" });
    p.setReadHook(undefined);
    const refreshed = await p.builder.prepare({ projectId: p.projectId });
    if (refreshed.status !== "ready") throw new Error(JSON.stringify(refreshed));
    expect(await p.workflow.createPackageRequest({ projectId: p.projectId, request: refreshed.request })).toMatchObject({ status: "created" });
  });
});
