import { afterEach, describe, expect, it, vi } from "vitest";
import { mkdtemp, readdir, rm, mkdir, writeFile, readFile } from "node:fs/promises";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createLocalShellServerDependencies } from "../../src/backend/start.js";
import { createLocalShellServer } from "../../src/backend/server.js";
import { createShellApiClient } from "../../src/frontend/api-client.js";
import { createNodeInspectionExecutor } from "../../src/render/node-inspection-executor.js";
import type { InspectionDiagnosticEvent } from "../../src/diagnostics/read-inspection.js";
import type { RenderPreflightResult } from "../../src/render/index.js";
import type { RenderInspectionExecutor } from "../../src/render/render-inspection.js";
import { createStoryboardRendererDependenciesFixture, renderFixtureProjectId as projectId } from "../10_storyboard-renderer-output/fixtures/render-fixtures.js";

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>(yes => { resolve = yes; });
  return { promise, resolve };
}
const blocked: RenderPreflightResult = { status: "blocked", requiredAssetIds: [], subtitleArtifactRefs: [], blockingIssues: [], warnings: [], tools: [] };
const roots: string[] = [];
const cleanup: Array<() => Promise<unknown>> = [];
afterEach(async () => {
  vi.useRealTimers();
  for (const dispose of cleanup.splice(0).reverse()) await dispose();
  await Promise.all(roots.splice(0).map(root => rm(root, { recursive: true, force: true })));
});
async function root() { const path = await mkdtemp(join(tmpdir(), "readiness-default-")); roots.push(path); return path; }
function tools() {
  const fixture = createStoryboardRendererDependenciesFixture();
  return { hyperframes: fixture.hyperframes, browser: fixture.browser, ffmpeg: fixture.ffmpeg, ffprobe: fixture.ffprobe, disk: fixture.disk };
}

describe("default bounded inspection wiring", () => {
  it.each(["SIGTERM", "SIGINT"] as const)("%s closes the default application and reaps its active discovery child", async signal => {
    const workspaceRoot = await root(), bin = join(workspaceRoot, "bin"), pidFile = join(workspaceRoot, "discovery.pid");
    await mkdir(bin);
    await writeFile(join(bin, "ffmpeg"), `#!${process.execPath}\nrequire('node:fs').writeFileSync(${JSON.stringify(pidFile)}, String(process.pid));\nprocess.on('SIGTERM', () => {});\nsetInterval(() => {}, 1000);\n`, { mode: 0o755 });
    const child = spawn(process.execPath, ["--import", "tsx", fileURLToPath(new URL("./fixtures/default-server.mjs", import.meta.url))], {
      env: { ...process.env, NODE_ENV: "test", VIDEO_CREATOR_WORKSPACE_ROOT: workspaceRoot, VIDEO_CREATOR_BACKEND_PORT: "0", PATH: `${bin}:${process.env.PATH}` },
      stdio: ["ignore", "ignore", "pipe", "ipc"]
    });
    let pid: number | undefined;
    let errors = ""; child.stderr!.on("data", value => { errors += value; });
    const exited = once(child, "exit");
    try {
      const [{ address }] = await Promise.race([once(child, "message"), exited.then(() => { throw new Error(`Startup failed: ${errors}`); })]);
      const response = fetch(`${address}/api/projects/${projectId}/render/preflight`).catch(() => undefined);
      await vi.waitFor(async () => { pid = Number(await readFile(pidFile, "utf8")); expect(pid).toBeGreaterThan(0); }, { timeout: 10_000 });
      child.kill(signal);
      const outcome = await exited;
      await response;
      let reaped = false;
      try { process.kill(pid!, 0); } catch (error) { reaped = (error as NodeJS.ErrnoException).code === "ESRCH"; }
      expect({ outcome, reaped }).toEqual({ outcome: [0, null], reaped: true });
    } finally {
      if (child.exitCode === null && child.signalCode === null) { child.kill("SIGKILL"); await exited; }
      if (pid !== undefined) { try { process.kill(pid, "SIGKILL"); } catch { /* Already reaped. */ } }
    }
  });
  it("installs the read-only production worker and correlates its nested diagnostics", async () => {
    const workspaceRoot = await root();
    const events: InspectionDiagnosticEvent[] = [];
    const dependencies = createLocalShellServerDependencies({ workspaceRoot, environment: {},
      renderRuntimeOverrides: { toolAdapters: tools(), inspectionDiagnostics: { onEvent: event => events.push(event) } } });
    cleanup.push(() => dependencies.shutdown!());
    const project = await dependencies.workspace.createProject({ source: { kind: "topic", value: "Read-only default" } });
    const before = await readdir(project.projectPath, { recursive: true });
    const manifestBytes = await readFile(join(project.projectPath, "project.json"));
    const result = await dependencies.renderer!.readPreflight!({ projectId: project.projectId });
    expect(result.status).toBe("blocked");
    expect(await readdir(project.projectPath, { recursive: true })).toEqual(before);
    expect(await readFile(join(project.projectPath, "project.json"))).toEqual(manifestBytes);
    expect(events).toContainEqual(expect.objectContaining({ operation: "inspection-workspace", event: "settled" }));
    expect(events).toContainEqual(expect.objectContaining({ operation: "package-readiness", event: "settled" }));
    expect(new Set(events.map(event => event.requestId)).size).toBe(1);
    expect(events.every(event => event.projectId === project.projectId)).toBe(true);
    expect(JSON.stringify(events)).not.toContain(workspaceRoot);
    const spans = events.filter(event => event.event === "started");
    expect(new Set(spans.map(event => event.spanId)).size).toBe(spans.length);
    for (const event of events) if (event.parentSpanId !== undefined)
      expect(spans.some(parent => parent.spanId === event.parentSpanId)).toBe(true);
  });

  it.each([undefined, 800])("default startup preserves route evidence through deadline and cleanup (override: %s)", async override => {
    const budgetMs = override ?? 1_800_000;
    const disk = deferred<any>(), started = deferred<void>();
    const events: InspectionDiagnosticEvent[] = [];
    const checks = tools();
    const diskCheck = vi.fn(() => { started.resolve(); return disk.promise; });
    const dependencies = createLocalShellServerDependencies({ workspaceRoot: await root(), environment: {},
      renderRuntimeOverrides: { inspectionDiagnostics: { onEvent: event => events.push(event) },
        inspectionPolicy: { budgetMs: override, now: () => Date.now() }, toolAdapters: { ...checks, disk: { check: diskCheck } } } });
    const output = { artifactId: "prior-output", artifactRef: "artifacts/render/outputs/prior.mp4", renderedAt: "2026-11-04T00:00:00Z",
      sourceStoryboardVersion: 1, sourceStoryboardHash: "sha256:prior", subtitleArtifactRefs: [] };
    const server = createLocalShellServer({ ...dependencies, renderer: { ...dependencies.renderer!,
      readStatus: async () => ({ status: "none", blockingIssues: [], warnings: [], outputs: [output] }),
      readLogs: async () => ({ status: "available", attemptId: "prior", entries: [] }),
      discoverOutputs: async () => ({ status: "available", outputs: [output] }) } });
    await server.ready();
    cleanup.push(async () => { disk.resolve(await checks.disk.check({ projectId })); await server.close(); });
    const client = createShellApiClient({ fetch: async url => {
      const response = await server.inject({ method: "GET", url: String(url) });
      return new Response(response.body, { status: response.statusCode });
    } });
    vi.useFakeTimers();
    const pending = client.readRenderStage(projectId);
    await started.promise;
    const busy = await client.readRenderStage(projectId);
    expect(busy.preflight).toMatchObject({ state: "blocked", data: { blockingIssues: [expect.objectContaining({ code: "inspection-busy" })] } });
    expect(busy.outputs).toEqual({ state: "available", data: { status: "available", outputs: [output] } });
    await vi.advanceTimersByTimeAsync(budgetMs - 1);
    let finished = false; void pending.then(() => { finished = true; });
    await vi.advanceTimersByTimeAsync(0); expect(finished).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    const response = await pending;
    expect(events.filter(event => event.operation === "preflight" && event.event === "settled" && event.parentSpanId === undefined)
      .map(event => event.cancelled)).toContain(true);
    expect(response.preflight).toMatchObject({ state: "blocked", data: { blockingIssues: expect.arrayContaining([
      expect.objectContaining({ code: "inspection-timeout", check: "disk", budgetMs, elapsedMs: budgetMs, recovery: "retry-readiness-check" })
    ]) } });
    expect(response.attempt.state).toBe("empty");
    expect(response.logs.state).toBe("available");
    expect(response.outputs).toEqual(busy.outputs);
    expect((await client.readRenderPreflight(projectId)).blockingIssues).toContainEqual(expect.objectContaining({ code: "inspection-busy" }));
    expect(diskCheck).toHaveBeenCalledTimes(1);
  });

  it.each(["readRenderPreflight", "readRenderStage"] as const)("%s abort terminates a real CPU worker and holds admission through parent settlement", async method => {
    const started = deferred<void>(), stopped = deferred<void>(), disk = deferred<any>();
    const checks = tools();
    const executor = createNodeInspectionExecutor({ moduleUrl: new URL("./fixtures/cpu-inspection-worker.mjs", import.meta.url), configuration: "cpu" });
    let starts = 0;
    const events: InspectionDiagnosticEvent[] = [];
    const dependencies = createLocalShellServerDependencies({ workspaceRoot: await root(), renderRuntimeOverrides: {
      inspectionDiagnostics: { onEvent: event => events.push(event) },
      toolAdapters: { ...checks, disk: { check: () => disk.promise } },
      inspectionExecutor: { start(input, hooks) {
        starts++;
        void hooks.checkTool("disk").catch(() => undefined);
        const execution = executor.start(input, { ...hooks, progress(names) { hooks.progress(names); started.resolve(); } });
        return { result: execution.result, async stop() { await execution.stop(); stopped.resolve(); } };
      } }
    } });
    const server = createLocalShellServer(dependencies);
    const address = await server.listen({ host: "127.0.0.1", port: 0 });
    cleanup.push(async () => { disk.resolve(await checks.disk.check({ projectId })); await server.close(); });
    const client = createShellApiClient({ baseUrl: address });
    const controller = new AbortController();
    const pending = client[method](projectId, { signal: controller.signal });
    const rejected = expect(pending).rejects.toMatchObject({ name: "AbortError" });
    await started.promise;
    expect(await (await fetch(`${address}/api/health`)).json()).toMatchObject({ status: "ok" });
    controller.abort(); await rejected; await stopped.promise;
    expect(events).toContainEqual(expect.objectContaining({ operation: "preflight", event: "settled", cancelled: true,
      outstanding: expect.arrayContaining([expect.objectContaining({ operation: "parent-tool.disk" })]) }));
    const busy = await client.readRenderPreflight(projectId);
    expect(busy.blockingIssues).toContainEqual(expect.objectContaining({ code: "inspection-busy" }));
    expect(starts).toBe(1);
    disk.resolve(await checks.disk.check({ projectId }));
    await dependencies.shutdown!();
    expect(events.at(-1)?.outstanding).toEqual([]);
  });

  it("server shutdown cancels publication and waits for worker exit and parent reads", async () => {
    const workspaceRoot = await root();
    const result = deferred<RenderPreflightResult>(), exit = deferred<void>(), disk = deferred<any>(), started = deferred<void>();
    const stop = vi.fn(async () => { result.resolve(blocked); await exit.promise; });
    const executor: RenderInspectionExecutor = { start(_input, hooks) {
      void hooks.checkTool("disk").catch(() => undefined);
      hooks.progress(["package-readiness"]); started.resolve();
      return { result: result.promise, stop };
    } };
    const dependencies = createLocalShellServerDependencies({ workspaceRoot, renderRuntimeOverrides: {
      inspectionExecutor: executor, toolAdapters: { ...tools(), disk: { check: () => disk.promise } }
    } });
    const server = createLocalShellServer(dependencies);
    await server.ready();
    vi.useFakeTimers();
    const pending = dependencies.renderer!.readPreflight!({ projectId });
    await started.promise;
    let response: RenderPreflightResult | undefined, closed = false;
    void pending.then(value => { response = value; });
    const closing = server.close().then(() => { closed = true; });
    await vi.advanceTimersByTimeAsync(0);
    const observed = { response, closed, stops: stop.mock.calls.length };
    // Always settle the fixture, including on RED, so no worker/read is leaked.
    result.resolve(blocked); exit.resolve(); disk.resolve(await tools().disk.check({ projectId }));
    await vi.advanceTimersByTimeAsync(0); await closing; await pending;
    expect(observed).toMatchObject({ closed: false, stops: 1,
      response: { status: "blocked", blockingIssues: expect.arrayContaining([expect.objectContaining({ code: "inspection-cancelled" })]) } });
    expect((await dependencies.renderer!.readPreflight!({ projectId })).blockingIssues)
      .toContainEqual(expect.objectContaining({ code: "inspection-cancelled" }));
  });

  it.each(["direct", "aggregate"])("passes disconnect cancellation from the %s route", async kind => {
    const dependencies = createLocalShellServerDependencies({ workspaceRoot: await root(), renderer: null });
    const received = deferred<AbortSignal | undefined>();
    const server = createLocalShellServer({ ...dependencies, renderer: { readPreflight: async input => {
      received.resolve(input.signal); return blocked;
    } } });
    try {
      await server.inject({ method: "GET", url: `/api/projects/${projectId}/render${kind === "direct" ? "/preflight" : ""}` });
      const signal = await received.promise;
      expect(signal).toBeInstanceOf(AbortSignal);
      expect(signal?.aborted).toBe(false);
    } finally { await server.close(); }
  });

  it.each(["readRenderPreflight", "readRenderStage"] as const)("typed client %s forwards caller cancellation", async method => {
    const controller = new AbortController();
    const fetch = vi.fn(async () => new Response(JSON.stringify(blocked), { status: 200 }));
    const client = createShellApiClient({ fetch });
    await (client[method] as (id: string, options: { signal: AbortSignal }) => Promise<unknown>)(projectId, { signal: controller.signal });
    expect(fetch.mock.calls[0]).toEqual([expect.stringContaining(`/api/projects/${projectId}/render`), expect.objectContaining({ signal: controller.signal })]);
  });
});
