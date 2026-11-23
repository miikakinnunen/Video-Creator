import { createHash } from "node:crypto";
import { readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { afterEach, expect, it } from "vitest";
import { createProductionVisualRuntime, validateRenderPackageManifest, type RenderPackageManifest } from "../../src/index.js";
import { defaultProject } from "./helpers/default-project.js";
import { prepareRequest, producer, recordAllGraphics, seal, structuralPackage } from "./helpers/persisted-package.js";

const cleanups: (() => Promise<void>)[] = [];
afterEach(async () => { await Promise.all(cleanups.splice(0).map((cleanup) => cleanup())); });

function visual(p: Awaited<ReturnType<typeof defaultProject>>) {
  const runtime = p.runtime();
  return createProductionVisualRuntime({ workspace: runtime.workspace, artifacts: runtime.artifacts, approvals: runtime.approvals,
    now: () => new Date().toISOString(), createId: () => crypto.randomUUID(),
    projectLocator: { resolve: async (input) => input.projectId === p.projectId ? { status: "ready", projectPath: p.projectPath } : { status: "not-found" } }
  });
}

async function projectBytes(root: string) {
  const files = await readdir(root, { recursive: true, withFileTypes: true });
  return Object.fromEntries(await Promise.all(files.filter((entry) => entry.isFile()).map(async (entry) => {
    const path = join(entry.parentPath, entry.name);
    return [path, createHash("sha256").update(await readFile(path)).digest("hex")];
  })));
}

it("persists complete unresolved first-run preparation and exact registered request inputs across default-service restart", async () => {
  const p = await defaultProject(); cleanups.push(p.cleanup);
  expect(await visual(p).persistence.read({ projectId: p.projectId })).toMatchObject({ status: "missing" });
  expect(await p.runtime().assets.inspectAssetRegistry({ projectId: p.projectId })).toMatchObject({ status: "missing" });
  const beforeInspection = await projectBytes(p.projectPath);
  const inspected = await p.client.readProductionWorkflow(p.projectId);
  expect(inspected.packageRequest).toMatchObject({ state: "available", preparation: { required: true, visualReadiness: "blocked", pendingGraphics: expect.any(Array) } });
  expect(await projectBytes(p.projectPath)).toEqual(beforeInspection);
  if (inspected.packageRequest.state !== "available") throw new Error(JSON.stringify(inspected));
  const created = await p.client.createProductionPackageRequest(p.projectId, { request: inspected.packageRequest.value });
  if (created.status !== "created") throw new Error(JSON.stringify(created));
  const prepared = await visual(p).persistence.read({ projectId: p.projectId });
  const registry = await p.runtime().assets.inspectAssetRegistry({ projectId: p.projectId });
  const loaded = await p.runtime().workspace.loadProject({ projectId: p.projectId });
  if (prepared.status !== "current" || registry.status !== "ready" || loaded.status !== "loaded") throw new Error("Missing prepared evidence");
  expect(prepared.materialization.entries).toEqual(Array.from({ length: 6 }, (_, index) => expect.objectContaining({
    sceneId: `scene-${index + 1}`, requirementId: `graphic-${index + 1}`, status: "unresolved"
  })));
  expect(registry.registry.assets).toEqual({});
  for (const input of created.request.expectedInputs) {
    const registered = loaded.snapshot.manifest.artifacts[input.artifactId];
    expect(registered).toMatchObject({ path: input.path, type: input.type });
    expect(registered.hash).toBe(`sha256:${createHash("sha256").update(await readFile(join(p.projectPath, input.path), "utf8")).digest("hex")}`);
  }
  expect(created.request.projectArtifacts).toEqual(expect.arrayContaining([
    "research-script-storyboard-artifacts", "production-timeline", "narration-state", "narration-speech-timing",
    "narration-subtitles-rich", "narration-subtitles-srt", "narration-subtitles-vtt", "visual-materialization", "asset-registry"
  ]));
  const beforeRestart = await projectBytes(p.projectPath);
  const taskBefore = await p.client.readProductionPackageTask(p.projectId, created.request.taskId);
  await p.restart();
  expect(await visual(p).persistence.read({ projectId: p.projectId })).toEqual(prepared);
  expect(await p.runtime().assets.inspectAssetRegistry({ projectId: p.projectId })).toEqual(registry);
  expect(await p.runtime().workspace.loadProject({ projectId: p.projectId })).toEqual(loaded);
  expect(await p.client.readProductionPackageTask(p.projectId, created.request.taskId)).toEqual(taskBefore);
  const refreshed = await p.client.readProductionWorkflow(p.projectId, created.request.taskId);
  expect(refreshed).toMatchObject({
    packageRequest: { state: "available", preparation: { required: false, visualReadiness: "blocked" } },
    packageHandoffs: { state: "available", value: { selection: { state: "explicit", taskId: created.request.taskId } } },
    packageReadiness: { state: "blocked" }, packageApproval: { state: "empty" }, technicalRender: { state: "empty" }
  });
  expect(await projectBytes(p.projectPath)).toEqual(beforeRestart);
  expect(p.statuses[0]).toBe(201);
  expect(p.statuses.slice(1).every((status) => status === 200)).toBe(true);
}, 20_000);

it("records every authorized graphic in real producer processes, seals refreshed identities and imports the exact selected package across restart", async () => {
  const p = await defaultProject(); cleanups.push(p.cleanup);
  const task = await prepareRequest(p);
  const taskBytes = await readFile(join(p.projectPath, task.request.statusRef));
  const requestBytes = await readFile(join(p.projectPath, task.requestPath));
  const before = await p.runtime().workspace.loadProject({ projectId: p.projectId });
  if (before.status !== "loaded") throw new Error("Missing project");
  const upstream = Object.fromEntries(await Promise.all(task.request.expectedInputs.filter((input) => input.artifactId !== "visual-materialization")
    .map(async (input) => [input.path, await readFile(join(p.projectPath, input.path))])));
  await p.restart();
  const { initial, current } = await recordAllGraphics(p.projectPath, task.requestPath);
  expect(initial.pendingGraphics).toHaveLength(6);
  expect(current).toMatchObject({ status: "current", visualReadiness: "ready", pendingGraphics: [] });
  expect(current.identities.visualMaterialization.artifactVersion).toBe(initial.identities.visualMaterialization.artifactVersion + 6);
  expect(current.identities.visualMaterialization.artifactHash).not.toBe(initial.identities.visualMaterialization.artifactHash);
  expect(current.identities.assetRegistry).toEqual(initial.identities.assetRegistry);
  expect(await readFile(join(p.projectPath, task.requestPath))).toEqual(requestBytes);
  expect(await readFile(join(p.projectPath, task.request.statusRef))).toEqual(taskBytes);
  for (const [path, bytes] of Object.entries(upstream)) expect(await readFile(join(p.projectPath, path))).toEqual(bytes);
  const built = await structuralPackage(p, current);
  const refreshed = (await producer(p.projectPath, task.requestPath)).data;
  if (refreshed.status !== "current") throw new Error(JSON.stringify(refreshed));
  expect(built.draft.upstream).toEqual(refreshed.identities);
  const sealed = await seal(p.projectPath);
  expect(sealed).toMatchObject({ status: "created", packageVersion: 1 });
  const manifestPath = join(p.projectPath, "render-package/manifest.json");
  const manifestBytes = await readFile(manifestPath);
  const manifest = JSON.parse(manifestBytes.toString()) as RenderPackageManifest;
  expect(validateRenderPackageManifest(manifest)).toMatchObject({ valid: true });
  expect(manifest.upstream).toEqual(current.identities);
  expect(manifest.qualityReview?.reviewPoints).toHaveLength(6);
  expect(await seal(p.projectPath)).toMatchObject({ status: "idempotent", packageHash: manifest.packageHash });
  expect(await readFile(manifestPath)).toEqual(manifestBytes);
  await writeFile(join(p.projectPath, "producer-work/draft.json"), JSON.stringify({ ...built.draft, qualityReview: undefined }));
  await expect(seal(p.projectPath)).rejects.toMatchObject({ stderr: expect.stringContaining("Producer draft must include qualityReview") });
  expect(await readFile(manifestPath)).toEqual(manifestBytes);
  await writeFile(join(p.projectPath, "producer-work/draft.json"), JSON.stringify(built.draft));
  const outputRefs = ["render-package/manifest.json", "render-package/report.md"];
  expect(await p.client.importProductionPackage(p.projectId, { taskId: task.request.taskId, outputRefs })).toMatchObject({
    status: "imported", result: { taskId: task.request.taskId, renderPackage: { identity: { packageHash: manifest.packageHash, packageVersion: 1 } } }
  });
  await p.restart();
  const workflow = await p.client.readProductionWorkflow(p.projectId, task.request.taskId);
  expect(workflow).toMatchObject({ packageReadiness: { state: "available", value: { status: "ready", identity: { packageHash: manifest.packageHash } } },
    packageHandoffs: { state: "available", value: { selection: { state: "explicit", taskId: task.request.taskId } } },
    packageApproval: { state: "empty" }, technicalRender: { state: "empty" } });
  expect(await p.runtime().renderPackages!.readApprovalMetadata({ projectId: p.projectId })).toMatchObject({ status: "ready", metadata: { packageVersion: 1, packageHash: manifest.packageHash } });
  expect(await p.runtime().approvals.readApproval({ projectId: p.projectId, stage: "render_package" })).toMatchObject({ status: "missing" });
  const activeBefore = await p.runtime().renderPackages!.readState({ projectId: p.projectId });
  const importedTaskBefore = await p.client.readProductionPackageTask(p.projectId, task.request.taskId);
  const failedTask = await prepareRequest(p);
  const failedRequestBytes = await readFile(join(p.projectPath, failedTask.requestPath));
  const staleDraft = { ...built.draft, upstream: { ...current.identities, visualMaterialization: initial.identities.visualMaterialization } };
  await writeFile(join(p.projectPath, "producer-work/draft.json"), JSON.stringify(staleDraft));
  await seal(p.projectPath);
  expect(await p.client.importProductionPackage(p.projectId, { taskId: failedTask.request.taskId, outputRefs })).toMatchObject({ status: "invalid", issues: expect.arrayContaining([expect.objectContaining({ code: "stale-upstream-input" })]) });
  await writeFile(manifestPath, manifestBytes);
  const entrypointPath = join(p.projectPath, manifest.renderSettings.entrypoint);
  const entrypointBytes = await readFile(entrypointPath);
  await writeFile(entrypointPath, "tampered candidate");
  expect(await p.client.importProductionPackage(p.projectId, { taskId: failedTask.request.taskId, outputRefs })).toMatchObject({ status: "invalid", issues: expect.arrayContaining([expect.objectContaining({ code: "changed-member-hash", memberPath: manifest.renderSettings.entrypoint })]) });
  await writeFile(entrypointPath, entrypointBytes);
  expect(await p.runtime().renderPackages!.readState({ projectId: p.projectId })).toEqual(activeBefore);
  expect(await p.client.readProductionPackageTask(p.projectId, task.request.taskId)).toEqual(importedTaskBefore);
  expect(await readFile(join(p.projectPath, failedTask.requestPath))).toEqual(failedRequestBytes);
  expect(await p.client.readProductionPackageTask(p.projectId, failedTask.request.taskId)).toMatchObject({ status: "read", taskStatus: { status: "recovery-required" } });
  expect(await p.client.readProductionWorkflow(p.projectId, task.request.taskId)).toMatchObject({ packageReadiness: { state: "available" }, packageApproval: { state: "empty" }, technicalRender: { state: "empty" } });
  expect(p.statuses.slice(1).every((status) => status === 200)).toBe(true);
}, 240_000);
