import { describe, expect, it, vi } from "vitest";
import { createStoryboardRendererService } from "../../src/render/storyboard-renderer-service.js";
import { createNodeInspectionExecutor } from "../../src/render/node-inspection-executor.js";
import { createProductionInspectionExecutor } from "../../src/render/production-inspection-executor.js";
import { createLocalShellServerDependencies } from "../../src/backend/start.js";
import { mkdtemp, readdir, rm, mkdir, readFile, writeFile } from "node:fs/promises";
import { createHash, randomUUID } from "node:crypto";
import { recoverNarrationActivation, narrationTransactionsPath } from "../../src/narration/narration-activation.js";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createStoryboardRendererDependenciesFixture, renderFixtureProjectId as projectId } from "../10_storyboard-renderer-output/fixtures/render-fixtures.js";

const moduleUrl = new URL("./fixtures/cpu-inspection-worker.mjs", import.meta.url);
async function snapshot(root: string, prefix = ""): Promise<Record<string, string>> {
  const result: Record<string, string> = {};
  for (const entry of await readdir(join(root, prefix), { withFileTypes: true })) {
    const path = join(prefix, entry.name);
    if (entry.isDirectory()) { result[path] = "directory"; Object.assign(result, await snapshot(root, path)); }
    else result[path] = createHash("sha256").update(await readFile(join(root, path))).digest("hex");
  }
  return result;
}
describe("terminable preflight worker", () => {
  it.each([false, true])("performs no implicit initialization or recovery writes for an existing project; pending=%s", async pendingJournal => {
    const workspaceRoot = await mkdtemp(join(tmpdir(), "readiness-worker-preservation-"));
    try {
      const fixture = createStoryboardRendererDependenciesFixture();
      const tools = { hyperframes: fixture.hyperframes, browser: fixture.browser, ffmpeg: fixture.ffmpeg, ffprobe: fixture.ffprobe, disk: fixture.disk };
      const runtime = createLocalShellServerDependencies({ workspaceRoot,
        renderRuntimeOverrides: { toolAdapters: tools, inspectionExecutor: createProductionInspectionExecutor({ workspaceRoot }) } });
      const project = await runtime.workspace.createProject({ source: { kind: "topic", value: "Worker preservation" } });
      const transactionId = randomUUID();
      const journalPath = join(project.projectPath, narrationTransactionsPath, transactionId, "journal.json");
      if (pendingJournal) {
        const original = await readFile(join(project.projectPath, "project.json"));
        await mkdir(join(project.projectPath, narrationTransactionsPath, transactionId, "staging"), { recursive: true });
        await writeFile(journalPath, JSON.stringify({ schemaVersion: 1, transactionId, projectId: project.projectId, status: "pending",
          documents: [{ path: "project.json", original: original.toString("base64"), originalHash: `sha256:${createHash("sha256").update(original).digest("hex")}`, allowed: [] },
            { path: "artifacts/narration/active.json", original: null, originalHash: "absent", allowed: [] }], partials: [] }));
      }
      const before = await snapshot(project.projectPath);
      const result = await runtime.renderer!.readPreflight!({ projectId: project.projectId });
      expect(result.status).toBe("blocked");
      expect(await snapshot(project.projectPath)).toEqual(before);
      if (pendingJournal) {
        expect(result.blockingIssues).toContainEqual(expect.objectContaining({ code: "inspection-check-failed", check: "activation-recovery" }));
        expect(result.blockingIssues.find(issue => issue.check === "activation-recovery")?.message).toMatch(/recover/i);
        expect(await recoverNarrationActivation({ projectPath: project.projectPath, projectId: project.projectId })).toBeUndefined();
        expect(JSON.parse(await readFile(journalPath, "utf8")).status).toBe("rolled-back");
      }
    } finally { await rm(workspaceRoot, { recursive: true, force: true }); }
  });

  it("terminates synchronous worker work on disconnect and never returns executable evidence", async () => {
    const controller = new AbortController();
    const executor = createNodeInspectionExecutor({ moduleUrl, configuration: "cpu" });
    let stopped = false;
    const service = createStoryboardRendererService({ ...createStoryboardRendererDependenciesFixture(),
      inspectionExecutor: { start(input, hooks) {
        const execution = executor.start(input, { ...hooks, progress(checks) {
          hooks.progress(checks); controller.abort();
        } });
        return { result: execution.result, async stop() { await execution.stop(); stopped = true; } };
      } }
    });
    const result = await service.readPreflight({ projectId, signal: controller.signal });
    expect(result).toMatchObject({ status: "blocked", blockingIssues: expect.arrayContaining([
      expect.objectContaining({ code: "inspection-cancelled", check: "numeric-binding-cpu" })
    ]) });
    expect(result.renderPackage).toBeUndefined();
    await vi.waitFor(() => expect(stopped).toBe(true));
  });

  it("reports worker startup failure without exposing its module path", async () => {
    const service = createStoryboardRendererService({ ...createStoryboardRendererDependenciesFixture(),
      inspectionExecutor: createNodeInspectionExecutor({ moduleUrl: new URL("./fixtures/absent-worker.mjs", import.meta.url) }) });
    const result = await service.readPreflight({ projectId });
    expect(result.blockingIssues).toContainEqual(expect.objectContaining({ code: "inspection-check-failed", check: "inspection-worker" }));
    expect(JSON.stringify(result)).not.toContain("absent-worker");
  });

  it("constructs the production domain graph in a worker without starting a server or writing project files", async () => {
    const workspaceRoot = await mkdtemp(join(tmpdir(), "readiness-worker-production-"));
    const fixture = createStoryboardRendererDependenciesFixture();
    const checks = Object.fromEntries(["hyperframes", "browser", "ffmpeg", "ffprobe", "disk"].map(tool => [tool,
      { check: vi.fn(fixture[tool as "ffmpeg"].check) }])) as any;
    const previous = process.env.NODE_ENV;
    try {
      process.env.NODE_ENV = "production";
      const runtime = createLocalShellServerDependencies({ workspaceRoot,
        renderRuntimeOverrides: { toolAdapters: checks,
          inspectionExecutor: createProductionInspectionExecutor({ workspaceRoot, repositoryRoot: process.cwd() }) } });
      const result = await runtime.renderer!.readPreflight!({ projectId });
      expect(result.status).toBe("blocked");
      expect(result.blockingIssues).toContainEqual(expect.objectContaining({ code: "missing-render-package" }));
      expect(result.blockingIssues.some(issue => issue.code.startsWith("inspection-"))).toBe(false);
      for (const tool of Object.values(checks) as any[]) expect(tool.check).toHaveBeenCalledTimes(1);
      expect(await readdir(workspaceRoot)).toEqual([]);
    } finally {
      if (previous === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = previous;
      await rm(workspaceRoot, { recursive: true, force: true });
    }
  });

  it("dispatches the parent deadline during synchronous CPU and awaits real worker exit", async () => {
    let progressed!: () => void;
    const progress = new Promise<void>(resolve => { progressed = resolve; });
    let stopped = false;
    const executor = createNodeInspectionExecutor({ moduleUrl, configuration: "cpu" });
    const service = createStoryboardRendererService({ ...createStoryboardRendererDependenciesFixture(),
      inspectionPolicy: { budgetMs: 5_000 },
      inspectionExecutor: { start(input, hooks) {
        const execution = executor.start(input, { ...hooks, progress(checks) { hooks.progress(checks); progressed(); } });
        return { result: execution.result, async stop() { await execution.stop(); stopped = true; } };
      } }
    });
    const pending = service.readPreflight({ projectId });
    await Promise.race([progress, pending.then(() => { throw new Error("Worker did not enter CPU work"); })]);
    // The worker remains CPU-bound while the parent can service an unrelated turn.
    await new Promise(resolve => setImmediate(resolve));
    const result = await pending;
    expect(result).toMatchObject({ status: "blocked", blockingIssues: expect.arrayContaining([
      expect.objectContaining({ code: "inspection-timeout", check: "numeric-binding-cpu", budgetMs: 5_000 })
    ]) });
    expect(result.renderPackage).toBeUndefined();
    await vi.waitFor(() => expect(stopped).toBe(true));
  });

  it("keeps tool execution in the parent and sanitizes worker failures", async () => {
    const fixture = createStoryboardRendererDependenciesFixture();
    const check = vi.fn(fixture.ffmpeg.check);
    const service = (configuration: string) => createStoryboardRendererService({ ...fixture,
      ffmpeg: { check }, inspectionExecutor: createNodeInspectionExecutor({ moduleUrl, configuration }) });
    const result = await service("tools").readPreflight({ projectId });
    expect(result.tools).toHaveLength(1);
    expect(check).toHaveBeenCalledTimes(1);
    const failed = await service("unexpected").readPreflight({ projectId });
    expect(failed).toMatchObject({ status: "blocked", blockingIssues: expect.arrayContaining([
      expect.objectContaining({ code: "inspection-check-failed", check: "inspection-worker" })
    ]) });
    expect(JSON.stringify(failed)).not.toContain("secret");
  });
});
