import { describe, expect, it } from "vitest";
import { createStoryboardRendererService } from "../../src/render/storyboard-renderer-service.js";
import { createStoryboardRendererDependenciesFixture, renderFixtureProjectId } from "../10_storyboard-renderer-output/fixtures/render-fixtures.js";
import { createRenderPackageInputReader, type RenderPackageManifest } from "../../src/index.js";
import { createValidRenderPackageManifestFixture } from "../15_render-package-handoff-lifecycle/fixtures/render-package-fixtures.js";
import type { InspectionDiagnosticEvent } from "../../src/diagnostics/read-inspection.js";

// A ready result includes a fresh domain pass after the environment settles.
const checks = ["preflight", "package-readiness", "package-approval", "execution-input", "timeline", "hyperframes", "browser", "ffmpeg", "ffprobe", "disk",
  "package-readiness", "package-approval", "execution-input", "timeline", "activation-barriers"];

describe("preflight inspection diagnostics", () => {
  it("correlates nested package reads and observes cancellation without changing read outcomes", async () => {
    const events: InspectionDiagnosticEvent[] = [];
    const controller = new AbortController();
    const manifest = createValidRenderPackageManifestFixture() as unknown as RenderPackageManifest;
    const reader = createRenderPackageInputReader({
      upstreamReader: { readCurrent: async () => { controller.abort(); return { status: "current", identities: manifest.upstream }; } },
      memberValidator: { validate: async () => ({ valid: true, members: [], issues: [] }) }
    });
    const dependencies = createStoryboardRendererDependenciesFixture();
    const service = createStoryboardRendererService({
      ...dependencies,
      inspectionDiagnostics: { signal: controller.signal, onEvent: event => events.push(event) },
      packageReadinessReader: { checkReadiness: async input => {
        await reader.read({ ...input, projectPath: "/private/source", identity: { ...input, packageId: manifest.packageId, packageVersion: 1, packageHash: manifest.packageHash }, manifest });
        return dependencies.packageReadinessReader!.checkReadiness(input);
      } }
    });
    expect((await service.readPreflight({ projectId: renderFixtureProjectId })).status).toBe("ready");
    const parent = events.find(e => e.operation === "package-readiness")!;
    for (const operation of ["package-inputs.upstreamReader.readCurrent", "package-inputs.memberValidator.validate"]) {
      expect(events).toContainEqual(expect.objectContaining({ operation, parentSpanId: parent.spanId, event: "settled", cancelled: true }));
    }
    expect(events.at(-1)?.cancelled).toBe(true);
    expect(JSON.stringify(events)).not.toContain("/private/source");
  });
  it("reports each dependency, work counts, safe identity and final settlement through public preflight", async () => {
    const events: InspectionDiagnosticEvent[] = [];
    let now = 0;
    const service = createStoryboardRendererService({
      ...createStoryboardRendererDependenciesFixture(),
      inspectionDiagnostics: { now: () => ++now, onEvent: event => events.push(event) }
    });
    const result = await service.readPreflight({ projectId: renderFixtureProjectId });
    expect(result.status).toBe("ready");
    expect(events.filter(e => e.event === "started").map(e => e.operation).sort()).toEqual([...checks].sort());
    expect(events.filter(e => e.event === "settled")).toHaveLength(checks.length);
    const final = events.at(-1)!;
    expect(final).toMatchObject({ projectId: renderFixtureProjectId, operation: "preflight", outcome: "fulfilled", outstanding: [], cancelled: false });
    expect(final.packageIdentity).toMatchObject({ packageId: "render-package-main" });
    expect(final.elapsedMs).toBeGreaterThan(0);
    expect(final.invocations["package-readiness"]).toBe(2);
    expect(new Set(events.map(e => e.requestId)).size).toBe(1);
  });

  it("tracks unfinished work after a typed check failure and redacts rejection contents", async () => {
    const events: InspectionDiagnosticEvent[] = [];
    let finish!: (value: any) => void;
    const dependencies = createStoryboardRendererDependenciesFixture();
    const service = createStoryboardRendererService({
      ...dependencies,
      inspectionDiagnostics: { onEvent: event => events.push(event) },
      ffmpeg: { check: async () => { throw new Error("/private/secret/source-content"); } },
      disk: { check: () => new Promise(resolve => { finish = resolve; }) }
    });
    await expect(service.readPreflight({ projectId: renderFixtureProjectId })).resolves.toMatchObject({
      status: "blocked", blockingIssues: [expect.objectContaining({ code: "inspection-check-failed", check: "ffmpeg" })]
    });
    expect(events.find(e => e.operation === "preflight" && e.event === "settled")?.outstanding).toEqual(expect.arrayContaining([expect.objectContaining({ operation: "disk" })]));
    finish(await dependencies.disk.check({ projectId: renderFixtureProjectId }));
    await new Promise(resolve => setImmediate(resolve));
    expect(events.at(-1)?.outstanding).toEqual([]);
    expect(JSON.stringify(events)).not.toContain("/private/");
    expect(JSON.stringify(events)).not.toContain("source-content");
  });

  it("keeps overlapping requests isolated and ignores a failing diagnostic sink", async () => {
    const events: InspectionDiagnosticEvent[] = [];
    const service = createStoryboardRendererService({
      ...createStoryboardRendererDependenciesFixture(),
      inspectionDiagnostics: { onEvent: event => { events.push(event); throw new Error("observer failed"); } }
    });
    const results = await Promise.all([service.readPreflight({ projectId: "a" }), service.readPreflight({ projectId: "b" })]);
    expect(results.map(r => r.status)).toEqual(["ready", "ready"]);
    expect(new Set(events.map(e => e.requestId)).size).toBe(2);
    for (const projectId of ["a", "b"]) {
      const scoped = events.filter(e => e.projectId === projectId);
      expect(scoped.filter(e => e.event === "started")).toHaveLength(checks.length);
      expect(scoped.at(-1)?.outstanding).toEqual([]);
    }
  });
});
