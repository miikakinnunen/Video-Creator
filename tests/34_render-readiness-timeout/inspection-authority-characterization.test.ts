/** Public acceptance evolved from task 2.1's repeated-read/race reproductions. */
import { writeFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import {
  createNodeRenderPackageFileInspector,
  createRenderPackageInputReader,
  createRenderPackageMemberValidator,
  createRenderPackagePersistence,
  createRenderPackageService,
  createProductionRenderPackageUpstreamReader,
  createProductionRenderRuntime,
  createStoryboardRendererService,
  hashRenderPackageManifest,
  renderPackageArtifactId,
  type ReadApprovalResult,
  type RenderPackageManifest
} from "../../src/index.js";
import type { InspectionDiagnosticEvent } from "../../src/diagnostics/read-inspection.js";
import { activateNarration } from "../../src/narration/narration-activation.js";
import { createStoryboardRendererDependenciesFixture, createRenderProductionTimelineFixture } from "../10_storyboard-renderer-output/fixtures/render-fixtures.js";
import { representativePackageFiles, renderPackageReferenceInspectionFixtures } from "../15_render-package-handoff-lifecycle/fixtures/render-package-fixtures.js";
import { createTempRenderPackageProject } from "../15_render-package-handoff-lifecycle/helpers/temp-render-package-project.js";
import { createProductionWorkflowService } from "../../src/production-workflow/production-workflow-service.js";
import { createLocalShellServerDependencies } from "../../src/backend/start.js";
import { createLocalShellServer } from "../../src/backend/server.js";
import { createShellApiClient } from "../../src/frontend/api-client.js";
import { resolveAcousticReferenceGroups } from "../../src/timeline/numeric-acoustic-references.js";
import { observeHashes, referenceInput } from "./fixtures/preparation.js";
import { vi } from "vitest";

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>(done => { resolve = done; });
  return { promise, resolve };
}

async function fixture(productionAdapters = false, inspectTimeline = () => {}) {
  const project = await createTempRenderPackageProject();
  try {
    const input = { projectId: project.projectId };
    await writeFile(project.resolve("project.json"), JSON.stringify(input));
    const base = createStoryboardRendererDependenciesFixture();
    const timeline = createRenderProductionTimelineFixture();
    const original = project.manifest as unknown as RenderPackageManifest;
    const manifest = { ...original, packageHash: hashRenderPackageManifest(original) };
    let currentUpstream = manifest.upstream;
    let approval: ReadApprovalResult = { status: "current", approval: {
      approvalId: "inspection-approval-1", stage: "render_package", artifactId: renderPackageArtifactId,
      artifactVersion: manifest.packageVersion, artifactHash: manifest.packageHash,
      approver: "fixture", approvedAt: "2026-11-03T10:00:00.000Z"
    } };
    let timelineReads = 0;
    const timelineBoundary = { readiness: async () => {
      timelineReads++;
      inspectTimeline();
      const current = { ...timeline, inputs: { ...timeline.inputs,
        storyboardApproval: { ...manifest.upstream.storyboardApproval, stage: "storyboard" as const },
        narration: { ...timeline.inputs.narration, artifactRef: "artifacts/narration/active.json" },
        captions: { ...timeline.inputs.captions, richJsonArtifactRef: "artifacts/narration/captions.json" }
      }, coverage: { ...timeline.coverage, totalDurationSeconds: manifest.upstream.productionTimeline.durationMs / 1000 },
      version: { ...timeline.version!, version: manifest.upstream.productionTimeline.artifactVersion, hash: manifest.upstream.productionTimeline.artifactHash } };
      return { status: "ready" as const, timeline: current,
        artifactRef: "artifacts/production-timeline/active.json", summary: current.coverage, issues: [] };
    } };
    const upstreamPaths = {
      productionTimeline: "artifacts/production-timeline/active.json", narration: "artifacts/narration/active.json",
      captions: "artifacts/narration/captions.json", visualMaterialization: "artifacts/visual-materialization/active.json",
      assetRegistry: "artifacts/assets/registry.json"
    } as const;
    const workspace = { capability: "project-workspace-manifest" as const,
      loadProject: async () => ({ status: "loaded" as const, snapshot: { projectPath: project.projectPath,
        manifest: { artifacts: Object.fromEntries(Object.entries(upstreamPaths).map(([key, path]) => {
          const identity = currentUpstream[key as keyof typeof upstreamPaths];
          return [identity.artifactId, { artifactId: identity.artifactId, path, version: identity.artifactVersion, hash: identity.artifactHash }];
        })) }
      } }),
      registerArtifact: async () => ({ status: "registered" }), unregisterArtifacts: async () => ({ status: "unregistered" })
    };
    const materialization = { readState: async () => ({ status: "ready", artifactRef: upstreamPaths.visualMaterialization,
      materialization: { entries: [], version: { version: currentUpstream.visualMaterialization.artifactVersion, hash: currentUpstream.visualMaterialization.artifactHash } } }) };
    const assets = { ensureAssetRegistry: async () => ({ status: "ready", path: upstreamPaths.assetRegistry, registry: { assets: {} } }),
      checkUsage: base.assetUsageReader.checkUsage, readWarnings: base.assetWarningReader.readWarnings };
    const productionUpstream = createProductionRenderPackageUpstreamReader({ workspace, timeline: timelineBoundary, materialization, assets } as never);
    const memberValidator = createRenderPackageMemberValidator({
      fileInspector: createNodeRenderPackageFileInspector(),
      referenceInspector: { inspectReferences: async () => renderPackageReferenceInspectionFixtures.contained }
    });
    const projectLocator = { resolve: async () => ({ status: "ready" as const, projectPath: project.projectPath }) };
    let sequence = 0;
    const persistence = createRenderPackagePersistence({
      now: base.now, createAttemptId: () => `inspection-import-${++sequence}`, projectLocator, memberValidator,
      registry: { registerActive: async () => undefined, restoreActive: async () => undefined }
    });
    // This approval boundary models the production workflow's metadata reread;
    // package validation, persistence and member-byte inspection are real.
    async function readApproval(): Promise<ReadApprovalResult> {
      const metadata = await service.readApprovalMetadata(input);
      if (metadata.status !== "ready" || approval.status !== "current") return { status: "missing", stage: "render_package" };
      if (metadata.metadata.packageHash !== approval.approval.artifactHash) return { status: "missing", stage: "render_package" };
      return structuredClone(approval);
    }
    const service = createRenderPackageService({
      projectLocator, persistence,
      inputReader: createRenderPackageInputReader({
        upstreamReader: productionAdapters ? productionUpstream : { readCurrent: async () => ({ status: "current", identities: currentUpstream }) }, memberValidator
      }),
      approvalReader: { readCurrent: async () => {
        const result = await readApproval();
        return result.status === "current" ? { status: "current", approvalId: result.approval.approvalId,
          packageVersion: result.approval.artifactVersion, packageHash: result.approval.artifactHash } : { status: "missing" };
      } }
    });
    const imported = await service.importCandidate({ ...input, projectPath: project.projectPath, manifest });
    expect(imported, JSON.stringify(imported)).toMatchObject({ status: "activated" });
    const events: InspectionDiagnosticEvent[] = [];
    const domainSettled = deferred<void>();
    const releaseDisk = deferred<void>();
    const settled = new Set<string>();
    const domain = ["package-readiness", "package-approval", "execution-input", "timeline"];
    const diagnostics = { onEvent: (event: InspectionDiagnosticEvent) => {
      events.push(event);
      if (event.event === "settled" && domain.includes(event.operation)) settled.add(event.operation);
      if (domain.every(name => settled.has(name))) domainSettled.resolve();
    } };
    const disk = { check: async (value: { projectId: string }) => { await releaseDisk.promise; return base.disk.check(value); } };
    const runtime = productionAdapters ? createProductionRenderRuntime({
      repositoryRoot: process.cwd(), now: base.now, createId: base.createId,
      workspace, approvals: { readApproval }, timeline: timelineBoundary, materialization, assets,
      artifacts: {}, referenceInspector: { inspectReferences: async () => renderPackageReferenceInspectionFixtures.contained },
      overrides: { packages: service, inspectionDiagnostics: diagnostics,
        toolAdapters: { hyperframes: base.hyperframes, browser: base.browser, ffmpeg: base.ffmpeg, ffprobe: base.ffprobe, disk } }
    } as never) : undefined;
    const renderer = runtime?.renderer ?? createStoryboardRendererService({
      ...base, packageReadinessReader: service, executionInputReader: service,
      packageApprovalReader: { readApproval },
      timelineReader: { readTimeline: async () => ({ status: "ready", timeline: {
        ...timeline, version: { ...timeline.version!, version: manifest.upstream.productionTimeline.artifactVersion,
          hash: manifest.upstream.productionTimeline.artifactHash }
      }, artifactRef: "artifacts/production-timeline/active.json", summary: timeline.coverage, issues: [] }) },
      disk, inspectionDiagnostics: diagnostics
    });
    return { project, input, manifest, service, renderer, events, domainSettled, releaseDisk, timelineReads: () => timelineReads,
      shutdown: async () => { await runtime?.shutdown(); },
      invalidateApproval: () => { approval = { status: "missing", stage: "render_package" }; },
      replaceApproval: () => {
        if (approval.status !== "current") throw new Error("Expected current approval");
        approval = { ...approval, approval: { ...approval.approval, approvalId: "inspection-approval-2" } };
      },
      changeUpstream: () => { currentUpstream = { ...currentUpstream, narration: {
        ...currentUpstream.narration, artifactHash: `sha256:${"e".repeat(64)}`
      } }; }
    };
  } catch (error) { await project.cleanup(); throw error; }
}

describe("operation-scoped inspection authority", () => {
  it("production adapters keep two fresh timeline/member passes while identical numeric group preparation is shared", async () => {
    const source = referenceInput();
    const f = await fixture(true, () => expect(resolveAcousticReferenceGroups(structuredClone(source)).status).toBe("resolved"));
    const hashes = observeHashes();
    try {
      f.releaseDisk.resolve();
      const before = f.timelineReads();
      expect((await f.renderer.readPreflight(f.input)).status).toBe("ready");
      expect(f.timelineReads() - before).toBe(2);
      expect(f.events.filter(e => e.event === "started" && e.operation === "package-inputs.memberValidator.validate")).toHaveLength(2);
      expect(hashes.bindings()).toBe(source.groups.length);
      expect((await f.renderer.readPreflight(f.input)).status).toBe("ready");
      expect(f.timelineReads() - before).toBe(4);
      expect(hashes.bindings()).toBe(source.groups.length * 2);
      await f.service.checkReadiness(f.input);
      expect(hashes.bindings()).toBe(source.groups.length * 3);
    } finally { vi.restoreAllMocks(); f.releaseDisk.resolve(); await f.shutdown(); await f.project.cleanup(); }
  });
  it.each(["during inspection", "after ready response"] as const)("narrow HTTP/client rejects changed actual bytes %s and rechecks restored content", async when => {
    const f = await fixture();
    const workflow = createProductionWorkflowService({ renderer: f.renderer, packages: f.service });
    const dependencies = createLocalShellServerDependencies({ workspaceRoot: f.project.rootPath, renderer: f.renderer, productionWorkflow: workflow });
    const server = createLocalShellServer({ ...dependencies, sceneImages: undefined });
    const client = createShellApiClient({ fetch: async url => {
      const response = await server.inject({ method: "GET", url: String(url) });
      expect(response.statusCode).toBe(200);
      return new Response(response.body, { status: response.statusCode });
    } });
    const path = "render-package/captions/en.vtt";
    let pending: ReturnType<typeof client.readProductionPackageReadiness> | undefined;
    try {
      await server.ready();
      if (when === "after ready response") f.releaseDisk.resolve();
      pending = client.readProductionPackageReadiness(f.input.projectId);
      await f.domainSettled.promise;
      if (when === "after ready response") {
        const ready = await pending;
        expect(ready.render.preflight).toMatchObject({ state: "available", data: { status: "ready" } });
        await new Promise<void>(resolve => setImmediate(resolve));
      }
      // Neither the manifest's claimed identity nor the byte count changes.
      await writeFile(f.project.resolve(path), representativePackageFiles[path].replace("frozen", "BROKEN"));
      f.releaseDisk.resolve();
      const stale = when === "during inspection" ? await pending : await client.readProductionPackageReadiness(f.input.projectId);
      expect(stale.packageReadiness.state).not.toBe("available");
      expect(stale.render.preflight).toMatchObject({ state: "blocked", data: {
        status: "blocked", blockingIssues: expect.arrayContaining([
          expect.objectContaining({ code: "changed-render-package-member", memberPath: path })
        ])
      } });
      if ("data" in stale.render.preflight) expect(stale.render.preflight.data.renderPackage).toBeUndefined();
      await writeFile(f.project.resolve(path), representativePackageFiles[path]);
      await new Promise<void>(resolve => setImmediate(resolve));
      const restored = await client.readProductionPackageReadiness(f.input.projectId);
      expect(restored.packageReadiness).toMatchObject({ state: "available", value: { identity: {
        packageHash: f.manifest.packageHash
      } } });
      expect(restored.render.preflight).toMatchObject({ state: "available", data: { status: "ready" } });
    } finally {
      f.releaseDisk.resolve();
      await pending;
      await server.close();
      await f.renderer.shutdownInspections();
      await f.project.cleanup();
    }
  });

  it("keeps independent public package operations fresh while a preflight is still active", async () => {
    const f = await fixture();
    const pending = f.renderer.readPreflight(f.input);
    try {
      await f.domainSettled.promise;
      const path = "render-package/captions/en.vtt";
      await writeFile(f.project.resolve(path), representativePackageFiles[path].replace("frozen", "BROKEN"));
      expect(await f.service.checkReadiness(f.input)).toMatchObject({ status: "blocked" });
      expect(await f.service.readApprovalMetadata(f.input)).toMatchObject({ status: "blocked" });
      expect(await f.service.resolveExecutionInput(f.input)).toMatchObject({ status: "blocked" });
      f.releaseDisk.resolve();
      expect((await pending).status).toBe("blocked");
    } finally { f.releaseDisk.resolve(); await pending; await f.project.cleanup(); }
  });

  it.each(["package-id", "package-version", "package-hash", "approval-id", "member-hash"] as const)(
    "rejects mixed %s authority even if every dependency claims ready",
    async changed => {
      const dependencies = createStoryboardRendererDependenciesFixture();
      const resolved = await dependencies.executionInputReader!.resolveExecutionInput({ projectId: "project-render-test" });
      if (resolved.status !== "ready") throw new Error("Expected ready fixture");
      const input = { ...resolved.input,
        ...(changed === "package-id" ? { packageId: "replacement" } : {}),
        ...(changed === "package-version" ? { packageVersion: 2 } : {}),
        ...(changed === "package-hash" ? { packageHash: `sha256:${"f".repeat(64)}` } : {}),
        ...(changed === "approval-id" ? { approvalId: "replacement" } : {}),
        ...(changed === "member-hash" ? { members: resolved.input.members.map(member => ({ ...member, contentHash: `sha256:${"f".repeat(64)}` })) } : {})
      };
      const service = createStoryboardRendererService({ ...dependencies,
        executionInputReader: { resolveExecutionInput: async () => ({ status: "ready", input }) } });
      expect(await service.readPreflight({ projectId: "project-render-test" })).toMatchObject({ status: "blocked",
        blockingIssues: expect.arrayContaining([expect.objectContaining({ code: "stale-render-package" })]) });
    }
  );

  it("shares timeline readiness through production upstream and renderer adapters, with fresh public calls", async () => {
    const f = await fixture(true);
    try {
      const before = f.timelineReads();
      f.releaseDisk.resolve();
      const result = await f.renderer.readPreflight(f.input);
      expect(result, JSON.stringify(result)).toMatchObject({ status: "ready" });
      expect(f.timelineReads() - before).toBe(2);
      await f.service.checkReadiness(f.input);
      await f.service.readApprovalMetadata(f.input);
      await f.service.resolveExecutionInput(f.input);
      expect(f.timelineReads() - before).toBe(6);
    } finally { f.releaseDisk.resolve(); await f.shutdown(); await f.project.cleanup(); }
  });
  it("shares equivalent member validation per pass but independently validates the final pass and later requests", async () => {
    const f = await fixture();
    try {
      f.releaseDisk.resolve();
      expect((await f.renderer.readPreflight(f.input)).status).toBe("ready");
      const validations = () => f.events.filter(e => e.event === "started" && e.operation === "package-inputs.memberValidator.validate").length;
      expect(validations()).toBe(2);
      expect((await f.renderer.readPreflight(f.input)).status).toBe("ready");
      expect(validations()).toBe(4);
    } finally { f.releaseDisk.resolve(); await f.project.cleanup(); }
  });

  it.each(["member-bytes", "package-replacement", "approval-invalidation", "approval-replacement", "upstream-activation", "completed-activation"] as const)(
    "rejects %s changes while the last environment check is pending",
    async change => {
      const f = await fixture();
      const pending = f.renderer.readPreflight(f.input);
      try {
        await f.domainSettled.promise;
        if (change === "member-bytes") {
          const path = "render-package/captions/en.vtt";
          // Same length and unchanged manifest hash: actual bytes must decide.
          await writeFile(f.project.resolve(path), representativePackageFiles[path].replace("frozen", "BROKEN"));
        } else if (change === "package-replacement") {
          const source = { ...f.manifest, packageVersion: 2 };
          const successor = { ...source, packageHash: hashRenderPackageManifest(source) };
          expect(await f.service.importCandidate({ ...f.input, projectPath: f.project.projectPath, manifest: successor })).toMatchObject({ status: "activated" });
        } else if (change === "approval-invalidation") f.invalidateApproval();
        else if (change === "approval-replacement") f.replaceApproval();
        else if (change === "completed-activation") {
          expect(await activateNarration({ ...f.input, projectPath: f.project.projectPath }, async () => ({ status: "generated" as const }))).toMatchObject({ status: "generated" });
        }
        else f.changeUpstream();
        f.releaseDisk.resolve();
        const stale = await pending;
        expect(stale.status).toBe("blocked");
        expect(stale.blockingIssues.length).toBeGreaterThan(0);
        expect(stale.renderPackage).toBeUndefined();
        const fresh = await f.renderer.readPreflight(f.input);
        if (change === "approval-replacement" || change === "completed-activation") {
          expect(fresh.status).toBe("ready");
          expect(fresh.renderPackage?.approvalId).toBe(change === "approval-replacement" ? "inspection-approval-2" : "inspection-approval-1");
        } else expect(fresh.status).toBe("blocked");
        if (change === "member-bytes") {
          expect(stale.blockingIssues).toEqual(expect.arrayContaining([
            expect.objectContaining({ code: "changed-render-package-member", memberPath: "render-package/captions/en.vtt" })
          ]));
          expect(await f.service.checkReadiness(f.input)).toMatchObject({ status: "blocked", issues: expect.arrayContaining([
            expect.objectContaining({ code: "changed-member-hash", memberPath: "render-package/captions/en.vtt" })
          ]) });
        }
      } finally { f.releaseDisk.resolve(); await pending; await f.project.cleanup(); }
    }
  );
});
