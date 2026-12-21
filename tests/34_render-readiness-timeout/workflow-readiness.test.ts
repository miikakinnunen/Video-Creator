import { afterEach, describe, expect, it, vi } from "vitest";
import { renderInspectionBudgetMs } from "../../src/render/render-inspection.js";
import { mkdtemp, rm, readdir, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createLocalShellServerDependencies } from "../../src/backend/start.js";
import { createLocalShellServer } from "../../src/backend/server.js";
import { createProductionWorkflowService } from "../../src/production-workflow/production-workflow-service.js";
import { createStoryboardRendererService } from "../../src/render/storyboard-renderer-service.js";
import { createShellApiClient } from "../../src/frontend/api-client.js";
import { createProductionWorkflowAuxiliary } from "../../src/production-workflow/node-workflow-resource.js";
import { WorkflowCleanupUnconfirmed } from "../../src/production-workflow/bounded-workflow-reads.js";
import { createQualityReportFixture } from "../18_surface-production-workflow-and-quality/fixtures/quality-fixtures.js";
import type { PublishCandidateQualityReport } from "../../src/quality/index.js";
import { createStoryboardRendererDependenciesFixture, renderFixtureProjectId as projectId } from "../10_storyboard-renderer-output/fixtures/render-fixtures.js";

const cleanup: Array<() => Promise<unknown>> = [];
afterEach(async () => { vi.useRealTimers(); for (const dispose of cleanup.splice(0).reverse()) await dispose(); });
const turn = () => new Promise<void>(resolve => setImmediate(resolve));
function deferred<T>() { let resolve!: (value: T) => void; const promise = new Promise<T>(yes => { resolve = yes; }); return { promise, resolve }; }

describe("bounded production workflow readiness", () => {
  it("returns render and package authority from one complete inspection in a full workflow read", async () => {
    const fixture = createStoryboardRendererDependenciesFixture();
    const renderer = createStoryboardRendererService(fixture);
    const inspect = vi.spyOn(renderer, "readPackageInspection");
    const preflight = vi.spyOn(renderer, "readPreflight");
    const workflow = createProductionWorkflowService({ renderer });
    const result = await workflow.read({ projectId, includeRender: true });
    expect(result.packageReadiness.state).toBe("available");
    expect(result.render?.preflight).toMatchObject({ state: "available", data: { status: "ready" } });
    expect(result.render?.attempt.state).toBe("empty");
    expect(result.render?.outputs.state).toBe("empty");
    expect(inspect).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ projectId }), { domainOnly: false });
    expect(preflight).not.toHaveBeenCalled();
    await workflow.shutdownReads();
    await renderer.shutdownInspections();
  });
  it("preserves render outputs when the combined inspection times out", async () => {
    const release = deferred<any>();
    const fixture = createStoryboardRendererDependenciesFixture();
    const renderer = createStoryboardRendererService({ ...fixture, inspectionPolicy: { budgetMs: 5, now: () => Date.now() },
      hyperframes: { check: () => release.promise } });
    const output = { artifactId: "prior", artifactRef: "prior.mp4", renderedAt: "2026-11-04T00:00:00Z", sourceStoryboardVersion: 1,
      sourceStoryboardHash: "sha256:prior", subtitleArtifactRefs: [] };
    vi.spyOn(renderer, "discoverOutputs").mockResolvedValue({ status: "available", outputs: [output] });
    const workflow = createProductionWorkflowService({ renderer, inspectionPolicy: { budgetMs: 100, now: () => Date.now() } });
    vi.useFakeTimers();
    try {
      const pending = workflow.read({ projectId, includeRender: true });
      await vi.advanceTimersByTimeAsync(5);
      const result = await pending;
      expect(result.render?.preflight).toMatchObject({ state: "blocked", data: { blockingIssues: [expect.objectContaining({ code: "inspection-timeout" })] } });
      expect(result.packageReadiness.state).toBe("unavailable");
      expect(result.render?.outputs).toMatchObject({ state: "available", data: { outputs: [output] } });
      expect(result.technicalRender).toMatchObject({ state: "available", value: { outputs: [output] } });
    } finally {
      release.resolve(await fixture.hyperframes.check({ projectId }));
      await vi.advanceTimersByTimeAsync(0);
      await workflow.shutdownReads();
      await renderer.shutdownInspections();
    }
  });
  it("full workflow inspects domain authority without tool discovery while narrow refresh performs complete preflight", async () => {
    const fixture = createStoryboardRendererDependenciesFixture();
    const checker = (tool: "hyperframes" | "browser" | "ffmpeg" | "ffprobe" | "disk") => ({ check: vi.fn(fixture[tool].check) });
    const checks = { hyperframes: checker("hyperframes"), browser: checker("browser"), ffmpeg: checker("ffmpeg"), ffprobe: checker("ffprobe"), disk: checker("disk") };
    const renderer = createStoryboardRendererService({ ...fixture, ...checks });
    const workflow = createProductionWorkflowService({ renderer });
    expect((await workflow.read({ projectId })).packageReadiness.state).toBe("available");
    for (const tool of Object.values(checks)) expect(tool.check).not.toHaveBeenCalled();
    await turn();
    expect((await workflow.readPackageReadiness({ projectId })).render.preflight).toMatchObject({ state: "available", data: { status: "ready" } });
    for (const tool of Object.values(checks)) expect(tool.check).toHaveBeenCalledTimes(1);
  });
  it("preserves readable quality evidence when unrelated package-request inspection stalls", async () => {
    const wait = deferred<any>();
    const report = createQualityReportFixture() as unknown as PublishCandidateQualityReport;
    const readCurrentReport = vi.fn(async () => ({ status: "found" as const, value: report }));
    const service = createProductionWorkflowService({ packageRequests: { prepare: () => wait.promise },
      renderer: { discoverOutputs: async () => ({ status: "available", outputs: [{ artifactId: "prior", artifactRef: "prior.mp4", renderedAt: "2026-11-04T00:00:00Z", sourceStoryboardVersion: 1, sourceStoryboardHash: "sha256:prior", subtitleArtifactRefs: [], outputHash: "sha256:prior" }] }) },
      quality: { readCurrentReport, listReviewDecisions: async () => [], readCandidateClassification: async () => ({ status: "current", outputHash: "sha256:prior", candidateClassification: "review-candidate" }) }
    });
    vi.useFakeTimers();
    const pending = service.read({ projectId });
    await vi.advanceTimersByTimeAsync(renderInspectionBudgetMs);
    const result = await pending;
    wait.resolve({ status: "blocked", issues: [] }); await vi.advanceTimersByTimeAsync(0);
    expect(result.packageRequest).toMatchObject({ state: "unavailable", code: "inspection-timeout" });
    expect(result.qualityReport).toMatchObject({ state: "available", value: { reportId: report.reportId } });
    expect(readCurrentReport).toHaveBeenCalledTimes(1);
  });
  it.each(["execution", "timeline"] as const)("withholds authoritative package fields when %s contradicts a ready package", async check => {
    const fixture = createStoryboardRendererDependenciesFixture();
    const renderer = createStoryboardRendererService({ ...fixture,
      ...(check === "execution" ? { executionInputReader: { resolveExecutionInput: async () => ({ status: "blocked" as const,
        issues: [{ code: "stale-upstream-input" as const, message: "Execution inputs changed.", recovery: "regenerate-render-package" as const }] }) } }
        : { timelineReader: { readTimeline: async () => ({ status: "blocked" as const, issues: [], warnings: [] }) } })
    });
    const result = await renderer.readPackageInspection({ projectId });
    expect(result.preflight.status).toBe("blocked");
    expect(result.packageReadiness).toBeUndefined();
    expect(result.packageApproval).toBeUndefined();
  });
  it("retains auxiliary admission and reports shutdown failure when cleanup cannot be confirmed", async () => {
    const read = vi.fn(async () => { throw new WorkflowCleanupUnconfirmed("private cleanup detail"); });
    const service = createProductionWorkflowService({ auxiliary: { read } });
    expect((await service.read({ projectId })).packageRequest).toMatchObject({ state: "unavailable", code: "inspection-check-failed" });
    expect((await service.read({ projectId })).packageRequest).toMatchObject({ state: "unavailable", code: "inspection-busy" });
    expect(read).toHaveBeenCalledTimes(1);
    await expect(service.shutdownReads()).rejects.toBeInstanceOf(WorkflowCleanupUnconfirmed);
  });
  it("never publishes late package authority after timeout and keeps direct/narrow admission shared", async () => {
    const fixture = createStoryboardRendererDependenciesFixture();
    const current = await createStoryboardRendererService(fixture).readPackageInspection({ projectId });
    const result = deferred<any>();
    const start = vi.fn(() => ({ result: result.promise, stop: async () => undefined }));
    const renderer = createStoryboardRendererService({ ...fixture, inspectionExecutor: { start } });
    const service = createProductionWorkflowService({ renderer });
    vi.useFakeTimers();
    const pending = service.readPackageReadiness({ projectId });
    await vi.advanceTimersByTimeAsync(renderInspectionBudgetMs);
    const expired = await pending;
    expect(expired.packageReadiness).toMatchObject({ state: "unavailable", code: "inspection-timeout" });
    expect(expired.packageApproval.state).toBe("unavailable");
    expect(expired.render.preflight).toMatchObject({ state: "blocked" });
    expect((await renderer.readPreflight({ projectId })).blockingIssues).toContainEqual(expect.objectContaining({ code: "inspection-busy" }));
    expect(start).toHaveBeenCalledTimes(1);
    result.resolve({ ...current.preflight, packageInspection: { packageReadiness: current.packageReadiness, packageApproval: current.packageApproval } });
    await vi.advanceTimersByTimeAsync(0);
    expect(expired.packageReadiness.state).toBe("unavailable");
    expect((await service.readPackageReadiness({ projectId })).packageReadiness.state).toBe("available");
    expect(start).toHaveBeenCalledTimes(2);
    await service.shutdownReads(); await renderer.shutdownInspections();
  });

  it("cancels an auxiliary worker blocked in synchronous CPU and waits for actual termination", async () => {
    const workspaceRoot = await mkdtemp(join(tmpdir(), "readiness-workflow-cpu-"));
    cleanup.push(() => rm(workspaceRoot, { recursive: true, force: true }));
    const auxiliary = createProductionWorkflowAuxiliary({ workspaceRoot }, new URL("./fixtures/cpu-workflow-worker.mjs", import.meta.url));
    const entered = deferred<void>(), stopped = deferred<void>();
    const service = createProductionWorkflowService({ auxiliary: { async read(input, signal) {
      const pending = auxiliary.read(input, signal);
      await vi.waitFor(async () => expect(await readFile(join(workspaceRoot, "entered"), "utf8")).toBe("entered"));
      entered.resolve();
      try { return await pending; } finally { stopped.resolve(); }
    } } });
    cleanup.push(() => service.shutdownReads());
    const controller = new AbortController();
    const pending = service.read({ projectId, signal: controller.signal });
    await entered.promise;
    await turn(); // Parent can service cancellation while the worker cannot yield.
    controller.abort();
    const result = await pending;
    expect(result.packageRequest).toMatchObject({ state: "unavailable", code: "inspection-cancelled" });
    await stopped.promise;
    await service.shutdownReads();
  });

  it("selected handoff status remains readable when discovery times out, without preparation or quality calls", async () => {
    const discovery = deferred<any>();
    const status = vi.fn(async () => ({ status: "read", taskStatus: { taskId: "selected" } }) as never);
    const prepare = vi.fn(async () => { throw new Error("not a narrow-read dependency"); });
    const auxiliary = { read: vi.fn(async () => { throw new Error("not a narrow-read dependency"); }) };
    const service = createProductionWorkflowService({ handoffs: { listTasks: () => discovery.promise, readTaskStatus: status },
      packageRequests: { prepare }, auxiliary });
    vi.useFakeTimers();
    const pending = service.readPackageReadiness({ projectId, packageTaskId: "selected" });
    await vi.advanceTimersByTimeAsync(renderInspectionBudgetMs);
    const result = await pending;
    discovery.resolve({ status: "listed", tasks: [], issues: [] }); await vi.advanceTimersByTimeAsync(0);
    expect(result.packageHandoffs).toMatchObject({ state: "unavailable", code: "inspection-timeout" });
    expect(result.packageHandoff).toEqual({ state: "available", value: { taskId: "selected" } });
    expect(status).toHaveBeenCalledExactlyOnceWith({ projectId, taskId: "selected" });
    expect(prepare).not.toHaveBeenCalled(); expect(auxiliary.read).not.toHaveBeenCalled();
  });

  it("timed-out durable reads retain resource admission, isolate projects and retry freshly after settlement", async () => {
    const wait = deferred<any>();
    let delayed = true;
    const missing = { status: "missing" as const, projectId, recovery: "regenerate-render-package" as const };
    const readState = vi.fn(input => input.projectId === projectId && delayed ? wait.promise : Promise.resolve(missing));
    const service = createProductionWorkflowService({ packages: { readState } });
    vi.useFakeTimers();
    const pending = service.readPackageReadiness({ projectId });
    await vi.advanceTimersByTimeAsync(renderInspectionBudgetMs);
    expect((await pending).packagePreview).toMatchObject({ state: "unavailable", code: "inspection-timeout", check: "package-preview" });
    const busy = await service.readPackageReadiness({ projectId });
    expect(busy.packagePreview).toMatchObject({ state: "unavailable", code: "inspection-busy" });
    expect((await service.readPackageReadiness({ projectId: "other" })).packagePreview.state).toBe("empty");
    expect(readState).toHaveBeenCalledTimes(2);
    delayed = false; wait.resolve(missing); await vi.advanceTimersByTimeAsync(0);
    expect((await service.readPackageReadiness({ projectId })).packagePreview.state).toBe("empty");
    expect(readState).toHaveBeenCalledTimes(3);
  });

  it("default full workflow read-only request and quality workers preserve existing project bytes", async () => {
    const workspaceRoot = await mkdtemp(join(tmpdir(), "readiness-workflow-workers-"));
    cleanup.push(() => rm(workspaceRoot, { recursive: true, force: true }));
    const dependencies = createLocalShellServerDependencies({ workspaceRoot, renderer: null });
    const project = await dependencies.workspace.createProject({ source: { kind: "topic", value: "Auxiliary read safety" } });
    const before = await readdir(project.projectPath, { recursive: true });
    const bytes = await readFile(join(project.projectPath, "project.json"));
    const auxiliary = createProductionWorkflowAuxiliary({ workspaceRoot });
    const signal = new AbortController().signal;
    expect((await auxiliary.read({ kind: "package-request", projectId: project.projectId }, signal)).packageRequest?.state).toBe("blocked");
    await auxiliary.read({ kind: "quality", projectId: project.projectId, output: {
      artifactId: "prior", artifactRef: "artifacts/render/prior.mp4", renderedAt: "2026-11-04T00:00:00Z", sourceStoryboardVersion: 1, sourceStoryboardHash: "sha256:prior", subtitleArtifactRefs: [], outputHash: "sha256:prior"
    } }, signal);
    expect(await readdir(project.projectPath, { recursive: true })).toEqual(before);
    expect(await readFile(join(project.projectPath, "project.json"))).toEqual(bytes);
  });

  it("default startup exposes a distinct narrow route and typed client without request preparation or quality fan-out", async () => {
    const workspaceRoot = await mkdtemp(join(tmpdir(), "readiness-workflow-"));
    cleanup.push(() => rm(workspaceRoot, { recursive: true, force: true }));
    const fixture = createStoryboardRendererDependenciesFixture();
    const dependencies = createLocalShellServerDependencies({ workspaceRoot, environment: {}, renderRuntimeOverrides: {
      toolAdapters: { hyperframes: fixture.hyperframes, browser: fixture.browser, ffmpeg: fixture.ffmpeg, ffprobe: fixture.ffprobe, disk: fixture.disk }
    } });
    const project = await dependencies.workspace.createProject({ source: { kind: "topic", value: "Typed narrow route" } });
    const projectId = project.projectId;
    const server = createLocalShellServer(dependencies); cleanup.push(() => server.close());
    const url = `/api/projects/${projectId}/production-workflow/package-readiness?packageTaskId=explicit-task`;
    const response = await server.inject({ method: "GET", url });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({ projectId, packagePreview: { state: "empty" }, render: { preflight: { state: "blocked" } } });
    expect(response.json()).not.toHaveProperty("packageRequest");
    expect(response.json()).not.toHaveProperty("qualityReport");
    const fetch = vi.fn(async (request, _options) => {
      const res = await server.inject({ method: "GET", url: String(request) });
      return new Response(res.body, { status: res.statusCode });
    });
    const client = createShellApiClient({ fetch });
    const controller = new AbortController();
    const data = await client.readProductionPackageReadiness(projectId, "explicit/task with space", { signal: controller.signal });
    expect(data.projectId).toBe(projectId);
    expect(data.render.preflight.state).toBe("blocked");
    expect(fetch.mock.calls[0]).toEqual([`/api/projects/${projectId}/production-workflow/package-readiness?packageTaskId=explicit%2Ftask%20with%20space`, expect.objectContaining({ signal: controller.signal })]);
    const combined = await client.readProductionWorkflow(projectId, "explicit/task with space", { includeRender: true, signal: controller.signal });
    expect(combined.render?.preflight.state).toBe("blocked");
    expect(combined).toHaveProperty("qualityReport");
    expect(fetch.mock.calls[1]).toEqual([`/api/projects/${projectId}/production-workflow?packageTaskId=explicit%2Ftask%20with%20space&includeRender=true`, expect.objectContaining({ signal: controller.signal })]);
  });

  it("full workflow shares one readiness budget and retains resources despite stalled request, output and handoff reads", async () => {
    const wait = deferred<any>();
    const readState = vi.fn(async () => ({ status: "missing" as const, projectId, recovery: "regenerate-render-package" as const }));
    const discovery = vi.fn(() => wait.promise);
    const service = createProductionWorkflowService({ packages: { readState },
      handoffs: { listTasks: discovery }, renderer: { discoverOutputs: () => wait.promise }, packageRequests: { prepare: () => wait.promise } });
    vi.useFakeTimers();
    let value: any;
    const pending = service.read({ projectId }).then(result => { value = result; });
    await vi.advanceTimersByTimeAsync(30_000);
    expect(value).toBeUndefined();
    await vi.advanceTimersByTimeAsync(renderInspectionBudgetMs - 30_001);
    expect(value).toBeUndefined();
    await vi.advanceTimersByTimeAsync(1);
    const observed = value;
    // Unblock even on RED; do not leak unresolved work into the next test.
    wait.resolve({ status: "blocked", issues: [], outputs: [] });
    await vi.advanceTimersByTimeAsync(0); await pending;
    expect(observed).toMatchObject({ projectId, packagePreview: { state: "empty" },
      packageHandoffs: { state: "unavailable", code: "inspection-timeout", check: "package-handoffs", budgetMs: renderInspectionBudgetMs },
      technicalRender: { state: "unavailable", code: "inspection-timeout" },
      packageRequest: { state: "unavailable", code: "inspection-timeout" } });
    expect(readState).toHaveBeenCalledTimes(1);
  });

  it("one renderer inspection exposes unapproved domain readiness without adding duplicate validation or changing direct preflight DTO", async () => {
    const fixture = createStoryboardRendererDependenciesFixture();
    const readiness = vi.fn(fixture.packageReadinessReader!.checkReadiness);
    const renderer = createStoryboardRendererService({ ...fixture, packageReadinessReader: { checkReadiness: readiness },
      packageApprovalReader: { readApproval: async () => ({ status: "missing", stage: "render_package" }) } });
    const result = await renderer.readPackageInspection({ projectId });
    expect(result.preflight.status).toBe("blocked");
    expect(result.packageReadiness?.status).toBe("ready");
    expect(result.packageApproval?.status).toBe("missing");
    expect(readiness).toHaveBeenCalledTimes(1);
    await turn();
    const direct = await renderer.readPreflight({ projectId });
    expect(direct).not.toHaveProperty("packageInspection");
    expect(direct).not.toHaveProperty("packageReadiness");
    expect(readiness).toHaveBeenCalledTimes(2);
  });
});
