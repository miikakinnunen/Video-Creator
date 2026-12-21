import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as pause } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { describe, expect, it, vi, onTestFinished } from "vitest";
import { createProductionRenderToolAdapters, type ProductionRenderToolAdaptersDependencies } from "../../src/render/production-render-tool-adapters.js";
import { renderInspectionBudgetMs, beginRenderInspection } from "../../src/render/render-inspection.js";
import { runToolDiscovery, ToolDiscoveryFailure } from "../../src/render/node-tool-discovery.js";

const project = { projectId: "discovery-project" };
const ready = { status: "ready" as const, blockingIssues: [], warnings: [], tools: [], requiredAssetIds: [], subtitleArtifactRefs: [] };

function tools(run: ProductionRenderToolAdaptersDependencies["run"]) {
  return createProductionRenderToolAdapters({ repositoryRoot: "/unused", resolveProjectPath: async () => "/unused",
    browserCandidates: () => ["/chrome-one", "/chrome-two"], pathExists: async () => true,
    run, availableDiskBytes: async () => 1000, minimumDiskBytes: 500 });
}

describe("bounded tool discovery", () => {
  it("caps independent discovery commands at five seconds", async () => {
    const run = vi.fn(async () => ({ exitCode: 0, stdout: "ffmpeg version 7.1", stderr: "" }));
    expect(await tools(run).ffmpeg.check(project)).toMatchObject({ status: "available" });
    expect(run).toHaveBeenCalledWith({ command: "ffmpeg", args: ["-version"] }, { timeoutMs: 5000 });
  });

  it("caps each command at the remaining inspection budget", async () => {
    const run = vi.fn(async () => ({ exitCode: 0, stdout: "ffprobe version 7.1", stderr: "" }));
    let now = 0;
    const operation = beginRenderInspection(project, { policy: { now: () => now }, checkTool: () => tools(run).ffprobe.check(project),
      read: async () => { now = renderInspectionBudgetMs - 1_200; await tools(run).ffprobe.check(project); return ready; } });
    await operation.result;
    await operation.settled;
    expect(run).toHaveBeenCalledWith({ command: "ffprobe", args: ["-version"] },
      { timeoutMs: 1200, signal: expect.any(AbortSignal) });
  });

  it("does not launch a discovery command after the budget expires", async () => {
    const run = vi.fn(async () => ({ exitCode: 0, stdout: "ffmpeg version 7.1", stderr: "" }));
    let now = 0;
    let check: unknown;
    const operation = beginRenderInspection(project, { policy: { now: () => now }, checkTool: () => tools(run).ffmpeg.check(project),
      read: async () => { now = renderInspectionBudgetMs; check = await tools(run).ffmpeg.check(project); return ready; } });
    await operation.result;
    await operation.settled;
    expect(run).not.toHaveBeenCalled();
    expect(check).toMatchObject({ status: "unavailable", issue: { code: "inspection-timeout", tool: "ffmpeg", recovery: "retry-readiness-check" } });
  });

  it("does not try another browser after inspection cancellation", async () => {
    const abort = new AbortController();
    const run = vi.fn(async () => { abort.abort(); return { exitCode: 1, stdout: "", stderr: "" }; });
    const operation = beginRenderInspection({ ...project, signal: abort.signal }, {
      checkTool: () => tools(run).browser.check(project), read: async () => { await tools(run).browser.check(project); return ready; } });
    expect(await operation.result).toMatchObject({ status: "blocked" });
    await operation.settled;
    expect(run).toHaveBeenCalledTimes(1);
  });

  it.each([5000, 1200])("kills and reaps a real discovery child after %i fake milliseconds", async timeoutMs => {
    const fixture = await childFixture();
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    onTestFinished(() => { vi.useRealTimers(); });
    let settled = false;
    const run = runToolDiscovery(fixture.command, { timeoutMs }).catch(error => error).finally(() => { settled = true; });
    const pid = await fixture.started();
    await vi.advanceTimersByTimeAsync(timeoutMs - 1);
    expect(settled).toBe(false);
    expect(() => process.kill(pid, 0)).not.toThrow();
    await vi.advanceTimersByTimeAsync(1);
    expect(await run).toMatchObject({ reason: "timeout", budgetMs: timeoutMs, elapsedMs: expect.any(Number) });
    expect(() => process.kill(pid, 0)).toThrow(expect.objectContaining({ code: "ESRCH" }));
    expect(vi.getTimerCount()).toBe(0);
  });

  it("keeps cancelled parent discovery tracked until real child cleanup", async () => {
    const fixture = await childFixture();
    const abort = new AbortController();
    let cleaned = false;
    const adapters = tools((_input, options) => runToolDiscovery(fixture.command, options).finally(() => { cleaned = true; }));
    const operation = beginRenderInspection({ ...project, signal: abort.signal }, {
      checkTool: () => adapters.ffmpeg.check(project), read: async () => { await adapters.ffmpeg.check(project); return ready; } });
    const pid = await fixture.started();
    abort.abort();
    expect(await operation.result).toMatchObject({ status: "blocked", blockingIssues: [expect.objectContaining({ code: "inspection-cancelled" })] });
    await operation.settled;
    expect(cleaned).toBe(true);
    expect(() => process.kill(pid, 0)).toThrow(expect.objectContaining({ code: "ESRCH" }));
  });

  it("returns a named retryable failure for timed-out managed-browser discovery", async () => {
    const run = vi.fn(async () => { throw new ToolDiscoveryFailure("timeout"); });
    const adapters = createProductionRenderToolAdapters({ repositoryRoot: "/unused", resolveProjectPath: async () => "/unused",
      managedBrowserCommand: { command: "managed-chrome", args: ["browser", "path"] },
      browserCandidates: () => ["/chrome"], pathExists: async () => true, run,
      availableDiskBytes: async () => 1000, minimumDiskBytes: 500 });
    expect(await adapters.browser.check(project)).toMatchObject({ status: "unavailable",
      issue: { code: "inspection-timeout", tool: "hyperframes-browser", check: "tool-browser", recovery: "retry-readiness-check" } });
    expect(run).toHaveBeenCalledTimes(1);
  });

  it("does not spawn for an already cancelled command", async () => {
    const fixture = await childFixture();
    const abort = new AbortController();
    abort.abort();
    await expect(runToolDiscovery(fixture.command, { timeoutMs: 5000, signal: abort.signal })).rejects.toMatchObject({ reason: "cancelled" });
    await expect(readFile(fixture.path, "utf8")).rejects.toMatchObject({ code: "ENOENT" });
  });

  it("reports real missing binaries without leaking child error text", async () => {
    const adapters = tools((_input, options) => runToolDiscovery({ command: "/missing/private/tool", args: [] }, options));
    expect(await adapters.ffprobe.check(project)).toMatchObject({ status: "unavailable",
      issue: { code: "ffprobe-unavailable", message: "FFprobe is unavailable. Install FFprobe and ensure ffprobe is on PATH." } });
  });

  it("preserves successful discovery output and nonzero exits", async () => {
    await expect(runToolDiscovery({ command: process.execPath, args: ["-e", "process.stdout.write('Chrome 123.0 ü'); process.stderr.write('diagnostic'); process.exitCode = 3"] },
      { timeoutMs: 5000 })).resolves.toEqual({ exitCode: 3, stdout: "Chrome 123.0 ü", stderr: "diagnostic" });
  });

  it("bounds discovery output and cleans up a child exceeding the previous execFile limit", async () => {
    await expect(runToolDiscovery({ command: process.execPath, args: ["-e", "setInterval(() => process.stdout.write('x'.repeat(65536)), 1)"] },
      { timeoutMs: 5000 })).rejects.toThrow("Tool discovery output exceeded its limit");
  });
});

async function childFixture() {
  const root = await mkdtemp(join(tmpdir(), "readiness-discovery-"));
  const path = join(root, "pid");
  const pids: number[] = [];
  onTestFinished(async () => {
    // Also clean a surviving fixture when an assertion fails.
    try { pids.push(Number(await readFile(path, "utf8"))); } catch { /* Never started. */ }
    for (const pid of pids) { try { process.kill(pid, "SIGKILL"); } catch { /* Already reaped. */ } }
    await rm(root, { recursive: true, force: true });
  });
  return { path, command: { command: process.execPath, args: [fileURLToPath(new URL("./fixtures/discovery-child.mjs", import.meta.url)), path] },
    async started() {
      const deadline = Date.now() + 5000;
      while (Date.now() < deadline) {
        try { const pid = Number(await readFile(path, "utf8")); if (pid > 0) { pids.push(pid); return pid; } } catch { /* Await child readiness. */ }
        await pause(10);
      }
      throw new Error("Controlled discovery child did not start");
    } };
}
