import { execFile } from "node:child_process";
import { copyFile, mkdir, readFile, readdir, symlink, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { afterEach, expect, it } from "vitest";
import { defaultProject } from "./helpers/default-project.js";

// Covers the full disposable workflow, including package producer subprocesses.
const producerWorkflowTimeoutMs = 60_000;
const cleanup: (() => Promise<void>)[] = [];
afterEach(async () => { await Promise.all(cleanup.splice(0).map((remove) => remove())); });
const launcher = resolve("scripts/render-package-visuals.mjs");
function runProducer(args: readonly string[], cwd = "/tmp", command = launcher) {
  return new Promise<{ exitCode: number; stdout: string; stderr: string }>((resolveResult) => {
    execFile(process.execPath, [command, ...args], { cwd, env: { PATH: process.env.PATH, HOME: process.env.HOME }, encoding: "utf8" }, (error, stdout, stderr) => {
      resolveResult({ exitCode: error === null ? 0 : typeof error.code === "number" ? error.code : 1, stdout, stderr });
    });
  });
}

async function project() {
  const p = await defaultProject(); cleanup.push(p.cleanup);
  const workflow = await p.client.readProductionWorkflow(p.projectId);
  if (workflow.packageRequest.state !== "available") throw new Error(JSON.stringify(workflow));
  const created = await p.client.createProductionPackageRequest(p.projectId, { request: workflow.packageRequest.value });
  if (created.status !== "created") throw new Error(JSON.stringify(created));
  const loaded = await p.runtime().workspace.loadProject({ projectId: p.projectId });
  if (loaded.status !== "loaded") throw new Error("Missing project");
  const requestPath = loaded.snapshot.manifest.artifacts[`agent-handoff-${created.request.taskId}-request`].path;
  const args = ["--project", p.projectPath, "--request", requestPath];
  const declarationPath = "graphic-declaration.json";
  await writeFile(join(p.projectPath, declarationPath), JSON.stringify({ sceneId: "scene-1", requirementId: "graphic-1", declaration: {
    declarationId: "graphic-1-layout", kind: "layout", sourceRefs: [], dataIdentities: [], parameters: { title: "Approved original graphic" }
  } }));
  return { ...p, args, request: created.request, declarationPath };
}

it("inspects a prepared mounted-style project with the actual launcher and no server/provider dependencies", async () => {
  const p = await project();
  await p.server().close();
  const before = await readdir(p.projectPath, { recursive: true });
  const result = await runProducer([...p.args, "--operation", "inspect"]);
  expect(result.exitCode, result.stderr).toBe(0);
  expect(JSON.parse(result.stdout)).toMatchObject({ ok: true, code: "visual-producer-inspected", data: { status: "current", visualReadiness: "blocked", pendingGraphics: expect.any(Array), identities: { visualMaterialization: { artifactId: "visual-materialization" } } } });
  expect(await readdir(p.projectPath, { recursive: true })).toEqual(before);
}, 30_000);

it("records and repeats a declaration through the actual command while preserving task history", async () => {
  const p = await project();
  const taskBefore = await readFile(join(p.projectPath, p.request.statusRef));
  const args = [...p.args, "--operation", "record-composition", "--declaration", p.declarationPath];
  const first = await runProducer(args);
  expect(first.exitCode, first.stderr).toBe(0);
  expect(JSON.parse(first.stdout)).toMatchObject({ ok: true, code: "visual-producer-recorded", data: { status: "saved", current: { identities: { visualMaterialization: { artifactId: "visual-materialization" } } } } });
  const before = await readFile(join(p.projectPath, "artifacts/visual-materialization/active.json"));
  const second = await runProducer(args);
  expect(second.exitCode, second.stderr).toBe(0);
  expect(JSON.parse(second.stdout)).toMatchObject({ ok: true, data: { status: "unchanged" } });
  expect(await readFile(join(p.projectPath, "artifacts/visual-materialization/active.json"))).toEqual(before);
  expect(await readFile(join(p.projectPath, p.request.statusRef))).toEqual(taskBefore);
  expect(await readdir(p.projectPath)).not.toContain(".render-package-visuals.lock");
}, 30_000);

it("rejects unsupported operation and escaped input paths before recording", async () => {
  const p = await project();
  const before = await readdir(p.projectPath, { recursive: true });
  for (const args of [[...p.args, "--operation", "approve"], ["--project", p.projectPath, "--request", "../request.json", "--operation", "inspect"]]) {
    const result = await runProducer(args);
    expect(result.exitCode).not.toBe(0);
    expect(JSON.parse(result.stderr)).toMatchObject({ ok: false, code: expect.any(String), data: { issues: expect.any(Array) } });
  }
  expect(await readdir(p.projectPath, { recursive: true })).toEqual(before);
});

it("rejects an active producer lock without removing it or changing evidence", async () => {
  const p = await project();
  await mkdir(join(p.projectPath, ".render-package-visuals.lock"));
  const before = await readFile(join(p.projectPath, "artifacts/visual-materialization/active.json"));
  const result = await runProducer([...p.args, "--operation", "record-composition", "--declaration", p.declarationPath]);
  expect(result.exitCode).not.toBe(0);
  expect(JSON.parse(result.stderr)).toMatchObject({ ok: false, code: "visual-producer-conflict", data: { issues: [{ recovery: "refresh-package-request" }] } });
  expect(await readFile(join(p.projectPath, "artifacts/visual-materialization/active.json"))).toEqual(before);
  expect(await readdir(p.projectPath)).toContain(".render-package-visuals.lock");
});

it.each(["missing-authorization", "wrong-project", "unknown-task", "unknown-requirement", "stale-approval", "unsupported-declaration", "symlink", "registered-input-change"] as const)("rejects %s through a subprocess and preserves project evidence", async (failure) => {
  const p = await project();
  const requestPath = join(p.projectPath, p.args[3]);
  if (failure === "missing-authorization") await writeFile(requestPath, JSON.stringify({ ...p.request, instructions: "Legacy broad graphic instructions" }));
  if (failure === "wrong-project") await writeFile(requestPath, JSON.stringify({ ...p.request, instructions: p.request.instructions!.replace(p.projectId, "wrong-project") }));
  if (failure === "unknown-task") await writeFile(requestPath, JSON.stringify({ ...p.request, taskId: "another-task" }));
  if (failure === "unknown-requirement" || failure === "unsupported-declaration") {
    const value = JSON.parse(await readFile(join(p.projectPath, p.declarationPath), "utf8"));
    if (failure === "unknown-requirement") value.requirementId = "unknown";
    else value.declaration.kind = "footage";
    await writeFile(join(p.projectPath, p.declarationPath), JSON.stringify(value));
  }
  if (failure === "stale-approval") await p.runtime().approvals.invalidateApproval({ projectId: p.projectId, stage: "storyboard", reason: "manual-invalidation", invalidatedBy: "operator", invalidatedAt: new Date().toISOString() });
  if (failure === "symlink") {
    const target = join(p.options.workspaceRoot!, "outside-empty");
    await mkdir(target);
    await symlink(target, join(p.projectPath, "unsafe"));
  }
  if (failure === "registered-input-change") {
    const entry = p.request.expectedInputs.find((entry) => entry.artifactId === "narration-subtitles-srt")!;
    await writeFile(join(p.projectPath, entry.path), "Replacement subtitles");
    await p.runtime().workspace.registerArtifact({ projectId: p.projectId, stageId: "narration_subtitles", artifactId: entry.artifactId, path: entry.path, type: entry.type });
  }
  const paths = await readdir(p.projectPath, { recursive: true });
  const before = await Promise.all(paths.map(async (path) => { try { return [path, await readFile(join(p.projectPath, path))] as const; } catch { return [path, undefined] as const; } }));
  const result = await runProducer([...p.args, "--operation", "record-composition", "--declaration", p.declarationPath]);
  expect(result.exitCode).toBe(1);
  expect(JSON.parse(result.stderr)).toMatchObject({ ok: false, data: { issues: expect.any(Array) } });
  expect(await readdir(p.projectPath, { recursive: true })).toEqual(paths);
  for (const [path, bytes] of before) if (bytes !== undefined) expect(await readFile(join(p.projectPath, path)), path).toEqual(bytes);
}, producerWorkflowTimeoutMs);

it("fulfills sequential graphics, rejects conflicting replacement, and retains unrelated task/package bytes", async () => {
  const p = await project();
  await mkdir(join(p.projectPath, "render-package"));
  await writeFile(join(p.projectPath, "render-package/previous-candidate.txt"), "Previous candidate must remain intact");
  const requestBefore = await readFile(join(p.projectPath, p.args[3]));
  const taskBefore = await readFile(join(p.projectPath, p.request.statusRef));
  for (const n of [1, 2]) {
    await writeFile(join(p.projectPath, p.declarationPath), JSON.stringify({ sceneId: `scene-${n}`, requirementId: `graphic-${n}`, declaration: { declarationId: `graphic-${n}-layout`, kind: "layout", sourceRefs: [], dataIdentities: [], parameters: { title: `Graphic ${n}` } } }));
    const result = await runProducer([...p.args, "--operation", "record-composition", "--declaration", p.declarationPath]);
    expect(result.exitCode, result.stderr).toBe(0);
  }
  const ledgerPath = join(p.projectPath, "artifacts/visual-materialization/active.json");
  const before = await readFile(ledgerPath);
  await writeFile(join(p.projectPath, p.declarationPath), JSON.stringify({ sceneId: "scene-1", requirementId: "graphic-1", declaration: { declarationId: "replacement", kind: "layout", sourceRefs: [], dataIdentities: [], parameters: {} } }));
  const conflict = await runProducer([...p.args, "--operation", "record-composition", "--declaration", p.declarationPath]);
  expect(conflict.exitCode).toBe(1);
  expect(JSON.parse(conflict.stderr)).toMatchObject({ code: "visual-producer-conflict" });
  expect(await readFile(ledgerPath)).toEqual(before);
  const ledger = JSON.parse(before.toString("utf8"));
  expect(ledger.entries.map((entry: { status: string }) => entry.status)).toEqual(["fulfilled", "fulfilled", "unresolved", "unresolved", "unresolved", "unresolved"]);
  expect(await readFile(join(p.projectPath, p.args[3]))).toEqual(requestBefore);
  expect(await readFile(join(p.projectPath, p.request.statusRef))).toEqual(taskBefore);
  expect(await readFile(join(p.projectPath, "render-package/previous-candidate.txt"), "utf8")).toBe("Previous candidate must remain intact");
}, producerWorkflowTimeoutMs);

it("serializes or rejects simultaneous producer processes without losing either accepted update", async () => {
  const p = await project();
  const declarations = [1, 2].map((n) => `concurrent-${n}.json`);
  await Promise.all(declarations.map((path, index) => writeFile(join(p.projectPath, path), JSON.stringify({ sceneId: `scene-${index + 1}`, requirementId: `graphic-${index + 1}`, declaration: { declarationId: `concurrent-${index + 1}`, kind: "layout", sourceRefs: [], dataIdentities: [], parameters: {} } }))));
  const results = await Promise.all(declarations.map((path) => runProducer([...p.args, "--operation", "record-composition", "--declaration", path])));
  expect(results.filter((result) => result.exitCode === 0).length).toBeGreaterThanOrEqual(1);
  const ledger = JSON.parse(await readFile(join(p.projectPath, "artifacts/visual-materialization/active.json"), "utf8"));
  for (let index = 0; index < results.length; index++) {
    if (results[index].exitCode === 0) expect(ledger.entries[index].status).toBe("fulfilled");
    else expect(JSON.parse(results[index].stderr)).toMatchObject({ code: "visual-producer-conflict" });
  }
  expect(ledger.entries.slice(2).every((entry: { status: string }) => entry.status === "unresolved")).toBe(true);
  expect(await readdir(p.projectPath)).not.toContain(".render-package-visuals.lock");
}, 30_000);

it("reports absent runtime/command/project setup without touching the project", async () => {
  const p = await project();
  const copy = join(p.projectPath, "standalone-launcher.mjs");
  await copyFile(launcher, copy);
  const before = await readdir(p.projectPath, { recursive: true });
  const missingRuntime = await runProducer(p.args, "/tmp", copy);
  expect(missingRuntime.exitCode).toBe(1);
  expect(JSON.parse(missingRuntime.stderr)).toMatchObject({ code: "visual-producer-runtime-unavailable", data: { issues: [{ message: expect.stringContaining("npm ci") }] } });
  const missingCommand = await runProducer(p.args, "/tmp", join(p.projectPath, "missing-command.mjs"));
  expect(missingCommand.exitCode).toBe(1);
  expect(missingCommand.stderr).toContain("Cannot find module");
  const missingProject = await runProducer(["--project", join(p.projectPath, "absent"), "--request", p.args[3], "--operation", "inspect"]);
  expect(missingProject.exitCode).toBe(1);
  expect(JSON.parse(missingProject.stderr)).toMatchObject({ code: "visual-producer-setup-invalid" });
  const oldRuntime = await new Promise<{ stdout: string; stderr: string; failed: boolean }>((done) => {
    execFile(process.execPath, ["--input-type=module", "-e", `Object.defineProperty(process.versions, 'node', {value:'20.0.0'}); await import(${JSON.stringify(pathToFileURL(launcher).href)});`], { encoding: "utf8" }, (error, stdout, stderr) => done({ stdout, stderr, failed: error !== null }));
  });
  expect(oldRuntime.failed).toBe(true);
  expect(JSON.parse(oldRuntime.stderr)).toMatchObject({ code: "visual-producer-runtime-unavailable", data: { issues: [{ message: expect.stringContaining("Node >=22") }] } });
  expect(await readdir(p.projectPath, { recursive: true })).toEqual(before);
});

it("keeps a legacy timeline-only task and missing preparation unchanged while directing explicit recovery", async () => {
  const p = await defaultProject(); cleanup.push(p.cleanup);
  const workflow = await p.client.readProductionWorkflow(p.projectId);
  if (workflow.packageRequest.state !== "available") throw new Error(JSON.stringify(workflow));
  const legacy = await p.runtime().handoffs!.createTaskRequest({ projectId: p.projectId, request: { ...workflow.packageRequest.value,
    instructions: "Legacy timeline-only request", expectedInputs: workflow.packageRequest.value.expectedInputs.filter((entry) => entry.artifactId === "production-timeline"), projectArtifacts: ["production-timeline"]
  } });
  if (legacy.status !== "created") throw new Error(JSON.stringify(legacy));
  const loaded = await p.runtime().workspace.loadProject({ projectId: p.projectId });
  if (loaded.status !== "loaded") throw new Error("Missing project");
  const requestPath = loaded.snapshot.manifest.artifacts[`agent-handoff-${legacy.request.taskId}-request`].path;
  const before = await readdir(p.projectPath, { recursive: true });
  const request = await readFile(join(p.projectPath, requestPath));
  const status = await readFile(join(p.projectPath, legacy.request.statusRef));
  const result = await runProducer(["--project", p.projectPath, "--request", requestPath, "--operation", "inspect"]);
  expect(result.exitCode).toBe(1);
  expect(JSON.parse(result.stderr)).toMatchObject({ data: { issues: [{ code: "visual-producer-authorization-missing", message: expect.stringContaining("prepare inputs"), recovery: "refresh-package-request" }] } });
  expect(await readdir(p.projectPath, { recursive: true })).toEqual(before);
  expect(await readFile(join(p.projectPath, requestPath))).toEqual(request);
  expect(await readFile(join(p.projectPath, legacy.request.statusRef))).toEqual(status);
  expect(before).not.toContain("assets/asset-registry.json");
  expect(before).not.toContain("artifacts/visual-materialization/active.json");
});
