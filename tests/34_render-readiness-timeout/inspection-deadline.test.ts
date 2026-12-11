import { afterEach, describe, expect, it, vi } from "vitest";
import { createStoryboardRendererService } from "../../src/render/storyboard-renderer-service.js";
import { renderInspectionBudgetMs, beginRenderInspection, currentInspection } from "../../src/render/render-inspection.js";
import { createStoryboardRendererDependenciesFixture, renderFixtureProjectId } from "../10_storyboard-renderer-output/fixtures/render-fixtures.js";

const projectId = renderFixtureProjectId;
const never = () => new Promise<never>(() => {});
const boundaries = [
  ["package-readiness", "packageReadinessReader", "checkReadiness"],
  ["package-approval", "packageApprovalReader", "readApproval"],
  ["execution-input", "executionInputReader", "resolveExecutionInput"],
  ["timeline", "timelineReader", "readTimeline"],
  ...["hyperframes", "browser", "ffmpeg", "ffprobe", "disk"].map(name => [name, name, "check"])
];
afterEach(() => vi.useRealTimers());

describe("bounded public package preflight", () => {
  it("can finish ready after the former 60-second deadline", async () => {
    vi.useFakeTimers();
    const fixture = createStoryboardRendererDependenciesFixture();
    const disk = vi.fn(() => new Promise<Awaited<ReturnType<typeof fixture.disk.check>>>(resolve => {
      setTimeout(() => { void fixture.disk.check({ projectId }).then(resolve); }, 75_000);
    }));
    const service = createStoryboardRendererService({ ...fixture, disk: { check: disk }, inspectionPolicy: { now: () => Date.now() } });
    let result: any;
    void service.readPreflight({ projectId }).then(value => { result = value; });
    await vi.advanceTimersByTimeAsync(60_000);
    expect(result).toBeUndefined();
    await vi.advanceTimersByTimeAsync(15_000);
    expect(result).toMatchObject({ status: "ready", blockingIssues: [] });
    expect(disk).toHaveBeenCalledTimes(1);
    await service.shutdownInspections();
  });

  it("keeps settlement pending until worker exit and uncancellable parent tool work both finish", async () => {
    vi.useFakeTimers();
    const fixture = createStoryboardRendererDependenciesFixture();
    let exit!: () => void;
    let tool!: (value: any) => void;
    let complete!: (value: any) => void;
    const exited = new Promise<void>(resolve => { exit = resolve; });
    const operation = beginRenderInspection({ projectId }, {
      read: async () => { throw new Error("Must use worker inspection"); },
      checkTool: () => new Promise(resolve => { tool = resolve; }),
      executor: { start(_input, hooks) {
        void hooks.checkTool("disk").catch(() => undefined);
        return { result: new Promise(resolve => { complete = resolve; }), async stop() {
          await exited;
          complete({ status: "ready", requiredAssetIds: [], subtitleArtifactRefs: [], blockingIssues: [], warnings: [], tools: [] });
        } };
      } }
    });
    let settled = false;
    void operation.settled.then(() => { settled = true; });
    await vi.advanceTimersByTimeAsync(renderInspectionBudgetMs);
    expect(await operation.result).toMatchObject({ status: "blocked" });
    expect(settled).toBe(false);
    exit();
    await vi.advanceTimersByTimeAsync(0);
    expect(settled).toBe(false);
    tool(await fixture.disk.check({ projectId }));
    await operation.settled;
    expect(settled).toBe(true);
    expect(await operation.result).toMatchObject({ status: "blocked" });
  });

  it("also bounds the compatibility path without package adapters", async () => {
    vi.useFakeTimers();
    const service = createStoryboardRendererService({ ...createStoryboardRendererDependenciesFixture(),
      packageReadinessReader: undefined, disk: { check: never } });
    let result: any;
    void service.readPreflight({ projectId }).then(value => { result = value; });
    await vi.advanceTimersByTimeAsync(renderInspectionBudgetMs);
    expect(result).toMatchObject({ status: "blocked", blockingIssues: expect.arrayContaining([
      expect.objectContaining({ code: "inspection-timeout", check: "disk" })
    ]) });
  });

  it("retains a settled domain blocker and tool failure when another check times out", async () => {
    vi.useFakeTimers();
    const fixture = createStoryboardRendererDependenciesFixture();
    const service = createStoryboardRendererService({ ...fixture,
      packageApprovalReader: { readApproval: async () => ({ status: "missing", stage: "render_package" }) },
      ffmpeg: { check: async () => ({ status: "unavailable", availability: { tool: "ffmpeg", status: "unavailable" },
        issue: { code: "ffmpeg-unavailable", severity: "blocking", message: "Install FFmpeg and retry." } }) },
      disk: { check: never }
    });
    const pending = service.readPreflight({ projectId });
    await vi.advanceTimersByTimeAsync(renderInspectionBudgetMs);
    const result = await pending;
    expect(result.blockingIssues.map(issue => issue.code)).toEqual(expect.arrayContaining([
      "missing-render-package-approval", "ffmpeg-unavailable", "inspection-timeout"
    ]));
    expect(result.tools).toContainEqual(expect.objectContaining({ tool: "ffmpeg", status: "unavailable" }));
  });

  it.each(boundaries)("names unfinished %s at the shared readiness deadline", async (check, key, method) => {
    vi.useFakeTimers();
    const service = createStoryboardRendererService({
      ...createStoryboardRendererDependenciesFixture(),
      inspectionPolicy: { now: () => Date.now() },
      [key]: { [method]: never }
    });
    let result: any;
    void service.readPreflight({ projectId }).then(value => { result = value; });
    await vi.advanceTimersByTimeAsync(15_000);
    expect(result).toBeUndefined();
    await vi.advanceTimersByTimeAsync(15_000);
    expect(result).toBeUndefined(); // The former 30-second deadline must remain pending.
    await vi.advanceTimersByTimeAsync(renderInspectionBudgetMs - 30_001);
    expect(result).toBeUndefined();
    await vi.advanceTimersByTimeAsync(1);
    expect(result?.status).toBe("blocked");
    expect(result?.renderPackage).toBeUndefined();
    expect(result?.blockingIssues).toContainEqual(expect.objectContaining({
      code: "inspection-timeout", check, recovery: "retry-readiness-check", budgetMs: renderInspectionBudgetMs, elapsedMs: renderInspectionBudgetMs
    }));
  });

  it.each(boundaries)("sanitizes unexpected %s failure into a named non-ready issue", async (check, key, method) => {
    const service = createStoryboardRendererService({
      ...createStoryboardRendererDependenciesFixture(),
      [key]: { [method]: async () => { throw new Error("/private/source secret content"); } }
    });
    const result = await service.readPreflight({ projectId });
    expect(result.status).toBe("blocked");
    expect(result.renderPackage).toBeUndefined();
    expect(result.blockingIssues).toContainEqual(expect.objectContaining({ code: "inspection-check-failed", check, recovery: "retry-readiness-check" }));
    expect(JSON.stringify(result)).not.toContain("/private/source");
    expect(JSON.stringify(result)).not.toContain("secret content");
  });

  it("cancels after disconnect and cannot publish a late ready result or begin another pass", async () => {
    let finish!: (value: any) => void;
    const fixture = createStoryboardRendererDependenciesFixture();
    const readiness = vi.fn(fixture.packageReadinessReader!.checkReadiness);
    const controller = new AbortController();
    let adapterSignal: AbortSignal | undefined;
    const service = createStoryboardRendererService({ ...fixture,
      packageReadinessReader: { checkReadiness: readiness },
      disk: { check: () => {
        adapterSignal = currentInspection()?.signal;
        return new Promise(resolve => { finish = resolve; });
      } }
    });
    const pending = service.readPreflight({ projectId, signal: controller.signal } as any);
    await vi.waitFor(() => expect(finish).toBeTypeOf("function"));
    controller.abort();
    expect(adapterSignal?.aborted).toBe(true);
    const result = await Promise.race([pending, new Promise(resolve => setImmediate(() => resolve("not-cancelled")))]);
    expect(result).not.toBe("not-cancelled");
    expect(result).toMatchObject({ status: "blocked", blockingIssues: expect.arrayContaining([expect.objectContaining({ code: "inspection-cancelled" })]) });
    finish(await fixture.disk.check({ projectId }));
    await new Promise(resolve => setImmediate(resolve));
    expect(readiness).toHaveBeenCalledTimes(1);
  });

  it("starts no dependency for a signal already cancelled", async () => {
    const fixture = createStoryboardRendererDependenciesFixture();
    const check = vi.fn(fixture.packageReadinessReader!.checkReadiness);
    const controller = new AbortController(); controller.abort();
    const service = createStoryboardRendererService({ ...fixture, packageReadinessReader: { checkReadiness: check } });
    expect(await service.readPreflight({ projectId, signal: controller.signal } as any)).toMatchObject({ status: "blocked" });
    expect(check).not.toHaveBeenCalled();
  });
});
