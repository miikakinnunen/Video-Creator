import { afterEach, describe, expect, it, vi } from "vitest";
import { renderInspectionBudgetMs } from "../../src/render/render-inspection.js";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createLocalShellServerDependencies } from "../../src/backend/start.js";
import { createLocalShellServer } from "../../src/backend/server.js";
import { createShellApiClient } from "../../src/frontend/api-client.js";
import { createProductionWorkflowService } from "../../src/production-workflow/production-workflow-service.js";
import { createStoryboardRendererService } from "../../src/render/storyboard-renderer-service.js";
import { createStoryboardRendererDependenciesFixture, renderFixtureProjectId as projectId } from "../10_storyboard-renderer-output/fixtures/render-fixtures.js";

const cleanup: Array<() => Promise<unknown>> = [];
afterEach(async () => {
  vi.useRealTimers();
  for (const dispose of cleanup.splice(0).reverse()) await dispose();
});
function deferred() {
  let resolve!: () => void;
  const promise = new Promise<void>(done => { resolve = done; });
  return { promise, resolve };
}
const boundaries = [
  ["package-readiness", "packageReadinessReader", "checkReadiness"],
  ["package-approval", "packageApprovalReader", "readApproval"],
  ["execution-input", "executionInputReader", "resolveExecutionInput"],
  ["timeline", "timelineReader", "readTimeline"],
  ...["hyperframes", "browser", "ffmpeg", "ffprobe", "disk"].map(name => [name, name, "check"])
];
const prior = { artifactId: "prior", artifactRef: "artifacts/render/prior.mp4", renderedAt: "2026-11-04T00:00:00Z",
  sourceStoryboardVersion: 1, sourceStoryboardHash: "sha256:prior", subtitleArtifactRefs: [] };

describe.each(["full", "narrow"] as const)("%s workflow resource admission over HTTP/client", route => {
  it("isolates projects, retains timed-out ownership, ignores late values and retries without a completed cache", async () => {
    const release = deferred(), entered = deferred();
    const readState = vi.fn(async (input: { projectId: string }) => {
      if (input.projectId === projectId) { entered.resolve(); await release.promise; }
      return { status: "missing" as const, projectId: input.projectId, recovery: "regenerate-render-package" as const };
    });
    const workflow = createProductionWorkflowService({ packages: { readState }, inspectionPolicy: { now: () => Date.now() } });
    const workspaceRoot = await mkdtemp(join(tmpdir(), "readiness-client-admission-"));
    cleanup.push(() => rm(workspaceRoot, { recursive: true, force: true }));
    const server = createLocalShellServer(createLocalShellServerDependencies({ workspaceRoot, renderer: null, productionWorkflow: workflow }));
    cleanup.push(async () => { release.resolve(); await server.close(); });
    await server.ready();
    const statuses: number[] = [];
    const client = createShellApiClient({ fetch: async url => {
      const response = await server.inject({ method: "GET", url: String(url) });
      statuses.push(response.statusCode);
      return new Response(response.body, { status: response.statusCode });
    } });
    const read = (id = projectId) => route === "full" ? client.readProductionWorkflow(id) : client.readProductionPackageReadiness(id);
    vi.useFakeTimers();
    const pending = read();
    await entered.promise;
    expect((await read()).packagePreview).toMatchObject({ state: "unavailable", code: "inspection-busy", check: "package-preview" });
    expect((await read("other-project")).packagePreview.state).toBe("empty");
    expect(readState).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(renderInspectionBudgetMs);
    const expired = await pending;
    expect(expired.packagePreview).toMatchObject({ state: "unavailable", code: "inspection-timeout", check: "package-preview",
      elapsedMs: renderInspectionBudgetMs, budgetMs: renderInspectionBudgetMs, recovery: "retry-readiness-check" });
    expect((await read()).packagePreview).toMatchObject({ state: "unavailable", code: "inspection-busy" });
    expect(readState).toHaveBeenCalledTimes(2);
    release.resolve(); await vi.advanceTimersByTimeAsync(0);
    expect(expired.packagePreview.state).toBe("unavailable");
    expect((await read()).packagePreview.state).toBe("empty");
    expect((await read()).packagePreview.state).toBe("empty");
    expect(readState).toHaveBeenCalledTimes(4);
    expect(statuses).toEqual(Array(6).fill(200));
  });
});

describe.each(["direct", "aggregate", "narrow"] as const)("%s typed readiness failures", route => {
  it.each(boundaries.flatMap(boundary => ["timeout", "error"].map(mode => [...boundary, mode])))(
    "preserves %s diagnostics through HTTP/client after %s.%s %s", async (check, key, method, mode) => {
      const fixture = createStoryboardRendererDependenciesFixture();
      const release = deferred(), entered = deferred();
      const run = vi.fn(async () => {
        entered.resolve();
        if (mode === "timeout") await release.promise;
        throw new Error("/private/source secret dependency content");
      });
      const renderer = createStoryboardRendererService({ ...fixture,
        inspectionPolicy: { now: () => Date.now() }, [key]: { [method]: run } });
      const readableRenderer = { ...renderer,
        readLogs: async () => ({ status: "available" as const, attemptId: "prior", entries: [] }),
        discoverOutputs: async () => ({ status: "available" as const, outputs: [prior] }) };
      const workflow = createProductionWorkflowService({ renderer: readableRenderer, inspectionPolicy: { now: () => Date.now() } });
      const workspaceRoot = await mkdtemp(join(tmpdir(), "readiness-client-matrix-"));
      cleanup.push(() => rm(workspaceRoot, { recursive: true, force: true }));
      const dependencies = createLocalShellServerDependencies({ workspaceRoot, renderer: readableRenderer, productionWorkflow: workflow });
      const server = createLocalShellServer(dependencies);
      cleanup.push(async () => { release.resolve(); await server.close(); await renderer.shutdownInspections(); });
      await server.ready();
      const statuses: number[] = [];
      const client = createShellApiClient({ fetch: async url => {
        const response = await server.inject({ method: "GET", url: String(url) });
        statuses.push(response.statusCode);
        return new Response(response.body, { status: response.statusCode });
      } });
      vi.useFakeTimers();
      const read = async () => {
        if (route === "direct") return client.readRenderPreflight(projectId);
        const stage = route === "aggregate" ? await client.readRenderStage(projectId)
          : (await client.readProductionPackageReadiness(projectId)).render;
        expect(stage.outputs).toEqual({ state: "available", data: { status: "available", outputs: [prior] } });
        expect(stage.logs).toMatchObject({ state: "available", data: { attemptId: "prior" } });
        if (!("data" in stage.preflight)) throw new Error("Expected a typed blocked preflight");
        return stage.preflight.data;
      };
      const pending = read();
      await entered.promise;
      if (mode === "timeout") {
        let completed = false;
        void pending.then(() => { completed = true; });
        await vi.advanceTimersByTimeAsync(renderInspectionBudgetMs - 1);
        expect(completed).toBe(false);
        await vi.advanceTimersByTimeAsync(1);
      }
      const result = await pending;
      expect(result.status).toBe("blocked");
      expect(result.renderPackage).toBeUndefined();
      expect(result.blockingIssues).toContainEqual(expect.objectContaining({
        code: mode === "timeout" ? "inspection-timeout" : "inspection-check-failed",
        // The narrow route's shared request deadline owns its resource failure;
        // it can expire before the nested renderer's later-started deadline.
        check: route === "narrow" && mode === "timeout" ? "package-inspection" : check,
        recovery: "retry-readiness-check"
      }));
      expect(JSON.stringify(result)).not.toMatch(/private\/source|secret dependency content/u);
      expect(statuses).toEqual([200]);
      expect(run).toHaveBeenCalledTimes(1);
      release.resolve();
      await vi.advanceTimersByTimeAsync(0);
    }
  );
});
