import { readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { afterEach, expect, it } from "vitest";
import { defaultProject } from "./helpers/default-project.js";
import { createProductionWorkflowService } from "../../src/index.js";

const cleanup: (() => Promise<void>)[] = [];
afterEach(async () => { await Promise.all(cleanup.splice(0).map((remove) => remove())); });

it("reaches read-only authoring inspection and explicit preparation through default startup, routes and the real client", async () => {
  const p = await defaultProject(); cleanup.push(p.cleanup);
  const files = await readdir(p.projectPath, { recursive: true });
  const before = await p.runtime().workspace.loadProject!({ projectId: p.projectId });
  const inspected = await p.client.readProductionWorkflow(p.projectId);
  expect(inspected.packageRequest.state, JSON.stringify(inspected.packageRequest)).toBe("available");
  expect(inspected).toMatchObject({ packageRequest: { state: "available", preparation: { required: true, missingArtifacts: ["asset-registry", "visual-materialization"], pendingGraphics: expect.any(Array), visualReadiness: "blocked" } } });
  expect(await readdir(p.projectPath, { recursive: true })).toEqual(files);
  expect(await p.runtime().workspace.loadProject!({ projectId: p.projectId })).toEqual(before);
  if (inspected.packageRequest.state !== "available") throw new Error(JSON.stringify(inspected.packageRequest));
  const created = await p.client.createProductionPackageRequest(p.projectId, { request: inspected.packageRequest.value });
  expect(created).toMatchObject({ status: "created", request: { projectArtifacts: expect.arrayContaining(["asset-registry", "visual-materialization", "research-script-storyboard-artifacts", "narration-subtitles-rich", "narration-subtitles-srt", "narration-subtitles-vtt"]) } });
  const ledger = JSON.parse(await readFile(join(p.projectPath, "artifacts/visual-materialization/active.json"), "utf8"));
  expect(ledger.entries).toHaveLength(6);
  expect(ledger.entries.every((entry: { status: string }) => entry.status === "unresolved")).toBe(true);
  const refreshed = await p.client.readProductionWorkflow(p.projectId);
  expect(refreshed).toMatchObject({ packageRequest: { state: "available", preparation: { required: false, visualReadiness: "blocked" } }, packageReadiness: { state: "blocked" }, packageApproval: { state: "empty" }, technicalRender: { state: "empty" } });
  expect(p.statuses[0]).toBe(201);
  expect(p.statuses.slice(1).every((status) => status === 200)).toBe(true);
}, 20_000);

it("rejects a stale browser snapshot and recovers through refreshed default API declarations without rewriting selected legacy history", async () => {
  const p = await defaultProject(); cleanup.push(p.cleanup);
  const inspected = await p.client.readProductionWorkflow(p.projectId);
  if (inspected.packageRequest.state !== "available") throw new Error(JSON.stringify(inspected));
  const legacy = await p.runtime().handoffs!.createTaskRequest!({ projectId: p.projectId, request: {
    ...inspected.packageRequest.value, instructions: "Legacy timeline-only authoring task",
    expectedInputs: inspected.packageRequest.value.expectedInputs.filter((input) => input.artifactId === "production-timeline"),
    projectArtifacts: ["production-timeline"]
  } });
  if (legacy.status !== "created") throw new Error(JSON.stringify(legacy));
  const taskId = legacy.request.taskId;
  const oldStatus = await p.client.readProductionPackageTask(p.projectId, taskId);
  const packageBefore = await p.runtime().renderPackages!.readState!({ projectId: p.projectId });
  await p.runtime().assets!.ensureAssetRegistry!({ projectId: p.projectId });
  expect(await p.client.createProductionPackageRequest(p.projectId, { request: inspected.packageRequest.value })).toMatchObject({
    status: "conflict", issues: [{ code: "package-request-conflict", recovery: "refresh-package-request" }]
  });
  const refreshed = await p.client.readProductionWorkflow(p.projectId, taskId);
  expect(refreshed.packageHandoffs).toMatchObject({ state: "available", value: { selection: { state: "explicit", taskId } } });
  if (refreshed.packageRequest.state !== "available") throw new Error(JSON.stringify(refreshed));
  const retry = await p.client.createProductionPackageRequest(p.projectId, { request: refreshed.packageRequest.value });
  expect(retry).toMatchObject({ status: "created" });
  if (retry.status !== "created") throw new Error(JSON.stringify(retry));
  expect(retry.request.taskId).not.toBe(taskId);
  expect(await p.client.readProductionPackageTask(p.projectId, taskId)).toEqual(oldStatus);
  expect(await p.runtime().renderPackages!.readState!({ projectId: p.projectId })).toEqual(packageBefore);
  const selected = await p.client.readProductionWorkflow(p.projectId, taskId);
  expect(selected.packageHandoffs).toMatchObject({ state: "available", value: { selection: { state: "explicit", taskId } } });
  expect(p.statuses.slice(1).every((status) => status === 200)).toBe(true);
}, 20_000);

it("keeps package and task resources readable when one current declaration is invalid and recovers after restoring its bytes", async () => {
  const p = await defaultProject(); cleanup.push(p.cleanup);
  const initial = await p.client.readProductionWorkflow(p.projectId);
  if (initial.packageRequest.state !== "available") throw new Error(JSON.stringify(initial));
  const srt = initial.packageRequest.value.expectedInputs.find((input) => input.artifactId === "narration-subtitles-srt")!;
  const path = join(p.projectPath, srt.path);
  const original = await readFile(path);
  await writeFile(path, "Changed outside the domain workflow");
  const blocked = await p.client.readProductionWorkflow(p.projectId);
  expect(blocked.packageRequest).toMatchObject({ state: "blocked", issues: expect.arrayContaining([
    { code: "package-input-identity-invalid", field: "narration-subtitles-srt", message: expect.any(String), recovery: "restore-current-registration" }
  ]) });
  expect(blocked.packagePreview).toEqual(initial.packagePreview);
  expect(blocked.packageHandoffs).toEqual(initial.packageHandoffs);
  expect(await p.client.createProductionPackageRequest(p.projectId, { request: initial.packageRequest.value })).toMatchObject({ status: "blocked" });
  await writeFile(path, original);
  const restored = await p.client.readProductionWorkflow(p.projectId);
  if (restored.packageRequest.state !== "available") throw new Error(JSON.stringify(restored));
  expect(await p.client.createProductionPackageRequest(p.projectId, { request: restored.packageRequest.value })).toMatchObject({ status: "created" });
}, 20_000);

it("returns actionable missing preparation dependencies through the actual route/client without allocating a task", async () => {
  const p = await defaultProject(); cleanup.push(p.cleanup);
  const initial = await p.client.readProductionWorkflow(p.projectId);
  if (initial.packageRequest.state !== "available") throw new Error(JSON.stringify(initial));
  const files = await readdir(p.projectPath, { recursive: true });
  const missing = createProductionWorkflowService({ handoffs: p.runtime().handoffs });
  await p.serveWorkflow({ ...p.runtime().productionWorkflow, createPackageRequest: missing.createPackageRequest });
  expect(await p.client.createProductionPackageRequest(p.projectId, { request: initial.packageRequest.value })).toMatchObject({
    status: "unavailable", code: "production-workflow-dependency-unavailable", message: expect.stringMatching(/preparation/i)
  });
  expect(await readdir(p.projectPath, { recursive: true })).toEqual(files);
  expect((await p.client.readProductionWorkflow(p.projectId)).packageHandoffs).toEqual(initial.packageHandoffs);
}, 20_000);
