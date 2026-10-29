import { readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { afterEach, expect, it } from "vitest";
import * as api from "../../src/index.js";
import { defaultProject } from "./helpers/default-project.js";
import { materializationProject } from "./helpers/materialization-project.js";

const cleanups: (() => Promise<void>)[] = [];
afterEach(async () => { await Promise.all(cleanups.splice(0).map((cleanup) => cleanup())); });
const declaration: api.VisualCompositionDeclaration = {
  declarationId: "graphic-1-layout", kind: "layout", sourceRefs: [], dataIdentities: [], parameters: { title: "Approved original graphic" }
};

async function project() {
  const p = await defaultProject(); cleanups.push(p.cleanup);
  const services = p.runtime();
  const visual = api.createProductionVisualRuntime({
    workspace: services.workspace, artifacts: services.artifacts!, approvals: services.approvals!,
    projectLocator: { resolve: async (input) => {
      const loaded = await services.workspace.loadProject!({ projectId: input.projectId });
      return loaded.status === "loaded" ? { status: "ready" as const, projectPath: loaded.snapshot.projectPath } : { status: "not-found" as const };
    } }, now: () => "2026-10-12T12:00:00.000Z", createId: () => crypto.randomUUID()
  });
  const producer = api.createRenderPackageVisualProducer({ visual, workspace: services.workspace, timeline: services.timeline! });
  const initial = await p.client.readProductionWorkflow(p.projectId);
  if (initial.packageRequest.state !== "available") throw new Error(JSON.stringify(initial));
  const created = await p.client.createProductionPackageRequest(p.projectId, { request: initial.packageRequest.value });
  if (created.status !== "created") throw new Error(JSON.stringify(created));
  const input = { projectId: p.projectId, request: created.request };
  const record = { ...input, sceneId: "scene-1", requirementId: "graphic-1", declaration };
  return { ...p, visual, producer, input, record };
}

it("inspects authorized unresolved inputs without writes and exposes the current six-field snapshot", async () => {
  const p = await project();
  const files = await readdir(p.projectPath, { recursive: true });
  const before = await p.runtime().workspace.loadProject!({ projectId: p.projectId });
  const result = await p.producer.inspect(p.input);
  expect(result).toMatchObject({ status: "current", visualReadiness: "blocked", pendingGraphics: expect.any(Array), identities: {
    storyboardApproval: { approvalId: expect.any(String) }, productionTimeline: { durationMs: expect.any(Number) },
    narration: { artifactId: "narration-state" }, captions: { artifactId: "narration-subtitles-rich" },
    visualMaterialization: { artifactId: "visual-materialization" }, assetRegistry: { artifactId: "asset-registry" }
  } });
  expect(await readdir(p.projectPath, { recursive: true })).toEqual(files);
  expect(await p.runtime().workspace.loadProject!({ projectId: p.projectId })).toEqual(before);
}, 30_000);

it("records through production persistence, refreshes identities, reuses identical declarations and rejects replacement", async () => {
  const p = await project();
  const before = await p.producer.inspect(p.input);
  const taskPath = join(p.projectPath, p.input.request.statusRef);
  const taskBefore = await readFile(taskPath);
  const first = await p.producer.recordComposition(p.record);
  expect(first).toMatchObject({ status: "saved", current: { status: "current", visualReadiness: "blocked" } });
  if (before.status !== "current" || first.status !== "saved") throw new Error(JSON.stringify(first));
  expect(first.current.identities.visualMaterialization).not.toEqual(before.identities.visualMaterialization);
  const ledgerPath = join(p.projectPath, "artifacts/visual-materialization/active.json");
  const bytes = await readFile(ledgerPath);
  expect(await p.producer.recordComposition(p.record)).toMatchObject({ status: "unchanged", current: { identities: first.current.identities } });
  expect(await p.producer.recordComposition({ ...p.record, declaration: { ...declaration, parameters: { title: "Replacement" } } })).toMatchObject({
    status: "conflict", issues: [{ code: "visual-producer-conflict", sceneId: "scene-1", requirementId: "graphic-1", recovery: "refresh-package-request" }]
  });
  expect(await readFile(ledgerPath)).toEqual(bytes);
  expect(await readFile(taskPath)).toEqual(taskBefore);
  expect((await p.visual.persistence.read({ projectId: p.projectId }))).toMatchObject({ status: "current", materialization: { entries: [
    { sceneId: "scene-1", status: "fulfilled" }, ...[2, 3, 4, 5, 6].map((n) => ({ sceneId: `scene-${n}`, status: "unresolved" }))
  ] } });
}, 30_000);

it.each(["wrong-project", "missing-authorization", "unregistered-task", "changed-authorization"] as const)("rejects %s without changing visual or task evidence", async (failure) => {
  const p = await project();
  const input = structuredClone(p.record);
  if (failure === "wrong-project") input.projectId = "another-project";
  if (failure === "missing-authorization") input.request = { ...input.request, instructions: "Author graphics" };
  if (failure === "unregistered-task") input.request = { ...input.request, taskId: "unknown-task" };
  if (failure === "changed-authorization") input.request = { ...input.request, instructions: input.request.instructions + "\nDifferent constraints" };
  const ledgerBefore = await p.visual.persistence.read({ projectId: p.projectId });
  const files = await readdir(p.projectPath, { recursive: true });
  expect(await p.producer.recordComposition(input)).toMatchObject({ status: "blocked", issues: expect.arrayContaining([{ code: expect.any(String), message: expect.any(String), recovery: "refresh-package-request" }]) });
  expect(await p.visual.persistence.read({ projectId: p.projectId })).toEqual(ledgerBefore);
  expect(await readdir(p.projectPath, { recursive: true })).toEqual(files);
});

it("rejects immutable registered input changes even when the new bytes are registered", async () => {
  const p = await project();
  const expected = p.input.request.expectedInputs.find((entry) => entry.artifactId === "narration-subtitles-srt")!;
  await writeFile(join(p.projectPath, expected.path), "Current replaced captions");
  await p.runtime().workspace.registerArtifact!({ projectId: p.projectId, stageId: "narration_subtitles", artifactId: expected.artifactId, path: expected.path, type: expected.type });
  const before = await p.visual.persistence.read({ projectId: p.projectId });
  expect(await p.producer.recordComposition(p.record)).toMatchObject({ status: "blocked", issues: expect.arrayContaining([{ code: "visual-producer-stale-input", field: expected.artifactId, message: expect.any(String), recovery: "refresh-package-request" }]) });
  expect(await p.visual.persistence.read({ projectId: p.projectId })).toEqual(before);
});

it("rejects unknown requirements and malformed declarations before domain writes", async () => {
  const p = await project();
  const before = await readdir(p.projectPath, { recursive: true });
  expect(await p.producer.recordComposition({ ...p.record, requirementId: "unknown" })).toMatchObject({ status: "blocked", issues: [{ code: "visual-producer-unauthorized-requirement", sceneId: "scene-1", requirementId: "unknown" }] });
  expect(await p.producer.recordComposition({ ...p.record, declaration: { kind: "footage" } })).toMatchObject({ status: "blocked", issues: expect.arrayContaining([{ code: "invalid-composition-declaration", sceneId: "scene-1", requirementId: "graphic-1", message: expect.any(String), recovery: "correct-composition-declaration" }]) });
  expect(await readdir(p.projectPath, { recursive: true })).toEqual(before);
});

it("does not initialize missing preparation files for a legacy task", async () => {
  const p = await defaultProject(); cleanups.push(p.cleanup);
  const runtime = p.runtime();
  const visual = api.createProductionVisualRuntime({ workspace: runtime.workspace, artifacts: runtime.artifacts!, approvals: runtime.approvals!, now: () => new Date().toISOString(), createId: () => crypto.randomUUID(),
    projectLocator: { resolve: async () => ({ status: "ready", projectPath: p.projectPath }) } });
  const producer = api.createRenderPackageVisualProducer({ visual, workspace: runtime.workspace, timeline: runtime.timeline! });
  const before = await readdir(p.projectPath, { recursive: true });
  expect(await producer.inspect({ projectId: p.projectId, request: {} })).toMatchObject({ status: "blocked", issues: expect.any(Array) });
  expect(await readdir(p.projectPath, { recursive: true })).toEqual(before);
});

it.each(["storyboard", "ledger"] as const)("rejects a changed expected %s at the domain recording boundary", async (changed) => {
  const p = await project();
  const current = await p.visual.persistence.read({ projectId: p.projectId });
  if (current.status !== "current") throw new Error(JSON.stringify(current));
  const before = await readdir(p.projectPath, { recursive: true });
  const result = await p.visual.materialization.recordCompositionDeclaration({ ...p.record,
    expectedStoryboard: changed === "storyboard" ? { ...current.materialization.storyboard, approvalId: "old-approval" } : current.materialization.storyboard,
    expectedMaterializationHash: changed === "ledger" ? `sha256:${"f".repeat(64)}` : current.materialization.version!.hash
  });
  expect(result).toMatchObject({ status: "blocked", issues: [{ code: "materialization-conflict", recovery: "retry-materialization-save" }] });
  expect(await p.visual.persistence.read({ projectId: p.projectId })).toEqual(current);
  expect(await readdir(p.projectPath, { recursive: true })).toEqual(before);
});

it("rechecks guarded upstream authority before saving and preserves the original ledger", async () => {
  const p = await materializationProject(); cleanups.push(p.cleanup);
  await p.assets.ensureAssetRegistry({ projectId: p.projectId });
  const prepared = await p.service.prepareForAuthoring({ projectId: p.projectId });
  if (prepared.status !== "saved") throw new Error(JSON.stringify(prepared));
  const before = await p.persistence.read({ projectId: p.projectId });
  p.setReadHook(async () => { p.setStoryboard({ ...p.storyboard(), identity: { ...p.storyboard().identity, approvalId: "changed-during-recording" } }); });
  expect(await p.service.recordCompositionDeclaration({ projectId: p.projectId, sceneId: "scene-1", requirementId: "graphic-1", declaration,
    expectedStoryboard: prepared.materialization.storyboard, expectedMaterializationHash: prepared.materialization.version!.hash
  })).toMatchObject({ status: "blocked", issues: [{ code: "materialization-conflict" }] });
  expect(await p.persistence.read({ projectId: p.projectId })).toEqual(before);
});
