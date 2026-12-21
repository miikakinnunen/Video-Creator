import { setImmediate as turn } from "node:timers/promises";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createStoryboardRendererService } from "../../src/render/storyboard-renderer-service.js";
import type { RenderPreflightResult } from "../../src/render/index.js";
import { renderInspectionBudgetMs, type RenderInspectionExecutor } from "../../src/render/render-inspection.js";
import { createStoryboardRendererDependenciesFixture, renderFixtureProjectId as projectId } from "../10_storyboard-renderer-output/fixtures/render-fixtures.js";

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>(done => { resolve = done; });
  return { promise, resolve };
}
const ready: RenderPreflightResult = { status: "ready", blockingIssues: [], warnings: [], tools: [], requiredAssetIds: [], subtitleArtifactRefs: [] };
const busy = { status: "blocked", blockingIssues: [expect.objectContaining({ code: "inspection-busy", check: "inspection-admission", recovery: "retry-readiness-check" })] };
afterEach(() => { vi.useRealTimers(); });

describe("public preflight admission", () => {
  it("rejects overlapping reads and render start without duplicating dependencies, then validates afresh", async () => {
    const fixture = createStoryboardRendererDependenciesFixture();
    const disk = deferred<Awaited<ReturnType<typeof fixture.disk.check>>>();
    const entered = deferred<void>();
    const checkDisk = vi.fn(() => { entered.resolve(); return disk.promise; });
    const readiness = vi.fn(fixture.packageReadinessReader!.checkReadiness);
    const command = vi.fn(fixture.commandExecutor.run);
    const service = createStoryboardRendererService({ ...fixture, disk: { check: checkDisk },
      packageReadinessReader: { checkReadiness: readiness }, commandExecutor: { run: command } });
    const first = service.readPreflight({ projectId });
    await entered.promise;
    try {
      expect(await Promise.race([service.readPreflight({ projectId }), turn().then(() => "pending")])).toMatchObject(busy);
      expect(await Promise.race([service.startRender({ projectId }), turn().then(() => "pending")])).toMatchObject({
        status: "blocked", issues: [expect.objectContaining({ code: "inspection-busy" })] });
      expect(checkDisk).toHaveBeenCalledTimes(1);
      expect(readiness).toHaveBeenCalledTimes(1);
      expect(command).not.toHaveBeenCalled();
    } finally { disk.resolve(await fixture.disk.check({ projectId })); await first; }
    expect(await first).toMatchObject({ status: "ready" });
    await turn();
    expect(await service.readPreflight({ projectId })).toMatchObject({ status: "ready" });
    expect(checkDisk).toHaveBeenCalledTimes(2);
    expect(readiness).toHaveBeenCalledTimes(4);
  });

  it("isolates projects and keeps successful-response cleanup admitted until it finishes", async () => {
    const result = deferred<RenderPreflightResult>();
    const exit = deferred<void>();
    const starts: string[] = [];
    const executor: RenderInspectionExecutor = { start(input) {
      starts.push(input.projectId);
      return input.projectId === projectId && starts.filter(id => id === projectId).length === 1
        ? { result: result.promise, stop: () => exit.promise }
        : { result: Promise.resolve(ready), stop: async () => undefined };
    } };
    const service = createStoryboardRendererService({ ...createStoryboardRendererDependenciesFixture(), inspectionExecutor: executor });
    const first = service.readPreflight({ projectId });
    try {
      expect(await service.readPreflight({ projectId: "other-project" })).toMatchObject({ status: "ready" });
      result.resolve(ready);
      expect(await first).toMatchObject({ status: "ready" });
      expect(await Promise.race([service.readPreflight({ projectId }), turn().then(() => "pending")])).toMatchObject(busy);
      expect(starts).toEqual([projectId, "other-project"]);
    } finally { result.resolve(ready); exit.resolve(); await first; await turn(); }
    expect(await service.readPreflight({ projectId })).toMatchObject({ status: "ready" });
    expect(starts).toEqual([projectId, "other-project", projectId]);
  });

  it("preserves duplicate Start semantics while starting only one readiness graph", async () => {
    const fixture = createStoryboardRendererDependenciesFixture();
    const disk = deferred<Awaited<ReturnType<typeof fixture.disk.check>>>();
    const entered = deferred<void>();
    const checkDisk = vi.fn(() => { entered.resolve(); return disk.promise; });
    const checkReadiness = vi.fn(fixture.packageReadinessReader!.checkReadiness);
    const schedule = vi.fn(fixture.attemptScheduler.schedule);
    const service = createStoryboardRendererService({ ...fixture, disk: { check: checkDisk },
      packageReadinessReader: { checkReadiness }, attemptScheduler: { schedule } });
    const first = service.startRender({ projectId });
    await entered.promise;
    const duplicate = service.startRender({ projectId });
    await turn();
    disk.resolve(await fixture.disk.check({ projectId }));
    const started = await first;
    expect(started).toMatchObject({ status: "started" });
    expect(await duplicate).toMatchObject({ status: "active-attempt", attempt: { attemptId: started.status === "started" ? started.attempt.attemptId : "" } });
    expect(checkDisk).toHaveBeenCalledTimes(1);
    expect(checkReadiness).toHaveBeenCalledTimes(2);
    expect(schedule).toHaveBeenCalledTimes(1);
  });

  it("does not retain a blocked Start result across later retries", async () => {
    const fixture = createStoryboardRendererDependenciesFixture();
    const disk = deferred<Awaited<ReturnType<typeof fixture.disk.check>>>();
    const entered = deferred<void>();
    let blocking = true;
    const checkDisk = vi.fn(() => { entered.resolve(); return blocking ? disk.promise : fixture.disk.check({ projectId }); });
    const schedule = vi.fn(fixture.attemptScheduler.schedule);
    const service = createStoryboardRendererService({ ...fixture, disk: { check: checkDisk }, attemptScheduler: { schedule } });
    const first = service.startRender({ projectId });
    await entered.promise;
    const duplicate = service.startRender({ projectId });
    await turn();
    disk.resolve({ status: "unavailable", availability: { tool: "disk", status: "unavailable" },
      issue: { code: "insufficient-disk-space", severity: "blocking", message: "Free storage and retry." } });
    expect(await first).toMatchObject({ status: "blocked", issues: expect.arrayContaining([expect.objectContaining({ code: "insufficient-disk-space" })]) });
    expect(await duplicate).toEqual(await first);
    expect(checkDisk).toHaveBeenCalledTimes(1);
    expect(schedule).not.toHaveBeenCalled();
    await turn();
    blocking = false;
    expect(await service.startRender({ projectId })).toMatchObject({ status: "started" });
    expect(checkDisk).toHaveBeenCalledTimes(2);
    expect(schedule).toHaveBeenCalledTimes(1);
  });

  it.each(["timeout", "disconnect"])("holds admission after %s through worker exit, root completion and parent reads", async reason => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    const fixture = createStoryboardRendererDependenciesFixture();
    const result = deferred<RenderPreflightResult>();
    const exit = deferred<void>();
    const disk = deferred<Awaited<ReturnType<typeof fixture.disk.check>>>();
    const entered = deferred<void>();
    const controller = new AbortController();
    let starts = 0;
    const checkDisk = vi.fn(() => { entered.resolve(); return disk.promise; });
    const service = createStoryboardRendererService({ ...fixture, disk: { check: checkDisk },
      inspectionExecutor: { start(_input, hooks) {
        if (++starts > 1) return { result: Promise.resolve(ready), stop: async () => undefined };
        void hooks.checkTool("disk").catch(() => undefined);
        return { result: result.promise, stop: () => exit.promise };
      } } });
    const first = service.readPreflight({ projectId, signal: controller.signal });
    await entered.promise;
    try {
      if (reason === "timeout") await vi.advanceTimersByTimeAsync(renderInspectionBudgetMs); else controller.abort();
      const failed = await first;
      expect(failed).toMatchObject({ status: "blocked", blockingIssues: expect.arrayContaining([expect.objectContaining({
        code: reason === "timeout" ? "inspection-timeout" : "inspection-cancelled" })]) });
      const attempt = () => Promise.race([service.readPreflight({ projectId }), turn().then(() => "pending")]);
      expect(await attempt()).toMatchObject(busy);
      exit.resolve(); await turn();
      expect(await attempt()).toMatchObject(busy);
      result.resolve(ready); await turn();
      expect(await attempt()).toMatchObject(busy);
      expect(starts).toBe(1);
      expect(checkDisk).toHaveBeenCalledTimes(1);
      expect(await first).toBe(failed);
      expect(failed.renderPackage).toBeUndefined();
    } finally { exit.resolve(); result.resolve(ready); disk.resolve(await fixture.disk.check({ projectId })); await first; await turn(); }
    expect(await service.readPreflight({ projectId })).toMatchObject({ status: "ready" });
    expect(starts).toBe(2);
  });

  it("does not let an already-cancelled competitor cancel the admitted operation", async () => {
    const result = deferred<RenderPreflightResult>();
    const start = vi.fn(() => ({ result: result.promise, stop: async () => undefined }));
    const service = createStoryboardRendererService({ ...createStoryboardRendererDependenciesFixture(), inspectionExecutor: { start } });
    const first = service.readPreflight({ projectId });
    const controller = new AbortController(); controller.abort();
    try {
      const cancelled = await service.readPreflight({ projectId, signal: controller.signal });
      expect(cancelled.status).toBe("blocked");
      expect(start).toHaveBeenCalledTimes(1);
    } finally { result.resolve(ready); }
    expect(await first).toMatchObject({ status: "ready" });
  });

  it("holds a failed domain inspection until outstanding tools settle, then retries current evidence", async () => {
    const fixture = createStoryboardRendererDependenciesFixture();
    const disk = deferred<Awaited<ReturnType<typeof fixture.disk.check>>>();
    const entered = deferred<void>();
    let failing = true;
    const checkReadiness = vi.fn(async (input: { projectId: string }) => {
      if (failing) throw new Error("private dependency failure");
      return fixture.packageReadinessReader!.checkReadiness(input);
    });
    const service = createStoryboardRendererService({ ...fixture, packageReadinessReader: { checkReadiness },
      disk: { check: () => { entered.resolve(); return disk.promise; } } });
    const first = service.readPreflight({ projectId });
    await entered.promise;
    try {
      expect(await first).toMatchObject({ status: "blocked", blockingIssues: expect.arrayContaining([
        expect.objectContaining({ code: "inspection-check-failed", check: "package-readiness" })]) });
      expect(await Promise.race([service.readPreflight({ projectId }), turn().then(() => "pending")])).toMatchObject(busy);
      expect(checkReadiness).toHaveBeenCalledTimes(1);
    } finally { disk.resolve(await fixture.disk.check({ projectId })); await first; await turn(); }
    failing = false;
    expect(await service.readPreflight({ projectId })).toMatchObject({ status: "ready" });
    expect(checkReadiness).toHaveBeenCalledTimes(3);
  });

  it("retains admission when cleanup fails instead of claiming that unfinished work is gone", async () => {
    const start = vi.fn((input: { projectId: string }) => ({ result: Promise.resolve(ready), stop: async () => {
      if (input.projectId === projectId) throw new Error("Worker exit could not be confirmed");
    } }));
    const service = createStoryboardRendererService({ ...createStoryboardRendererDependenciesFixture(), inspectionExecutor: { start } });
    expect(await service.readPreflight({ projectId })).toMatchObject({ status: "ready" });
    await turn();
    expect(await service.readPreflight({ projectId })).toMatchObject(busy);
    expect(await service.readPreflight({ projectId: "other-project" })).toMatchObject({ status: "ready" });
    expect(start).toHaveBeenCalledTimes(2);
  });

  it("releases a startup rejection before any work exists", async () => {
    const inspectionPolicy = { budgetMs: 0 };
    const service = createStoryboardRendererService({ ...createStoryboardRendererDependenciesFixture(), inspectionPolicy });
    await expect(service.readPreflight({ projectId })).rejects.toThrow("Inspection budget must be a positive finite number");
    inspectionPolicy.budgetMs = renderInspectionBudgetMs;
    expect(await service.readPreflight({ projectId })).toMatchObject({ status: "ready" });
  });
});
