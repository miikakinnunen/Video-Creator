import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it, onTestFinished, vi } from "vitest";
import {
  createNodeRenderPackageFileInspector, createRenderPackageInputReader, createRenderPackageMemberValidator,
  createRenderPackagePersistence, createRenderPackageService, createStoryboardRendererService,
  hashRenderPackageManifest, renderPackageArtifactId,
  type ApprovalRecord, type RenderPackageManifest, type RenderPackageUpstreamIdentities,
  type StoryboardRendererServiceDependencies
} from "../../src/index.js";
import type { RenderInspectionExecutor } from "../../src/render/render-inspection.js";
import { createStoryboardRendererDependenciesFixture, createRenderProductionTimelineFixture, drainRenderer } from "../10_storyboard-renderer-output/fixtures/render-fixtures.js";
import { createTempRenderPackageProject } from "../15_render-package-handoff-lifecycle/helpers/temp-render-package-project.js";
import { representativePackageFiles, renderPackageReferenceInspectionFixtures } from "../15_render-package-handoff-lifecycle/fixtures/render-package-fixtures.js";

const changes = ["member-bytes", "upstream", "approval-missing", "approval-replaced", "package-replaced"] as const;
type Change = typeof changes[number];
const stages = ["before-start", "worker-delivery", "workspace", "prepared-view", "command-builder", "command-builder-direct"] as const;

async function snapshot(root: string, prefix = ""): Promise<Record<string, string>> {
  const result: Record<string, string> = {};
  for (const entry of await readdir(join(root, prefix), { withFileTypes: true })) {
    const name = join(prefix, entry.name);
    if (entry.isDirectory()) Object.assign(result, await snapshot(root, name));
    else result[name] = createHash("sha256").update(await readFile(join(root, name))).digest("hex");
  }
  return result;
}

async function fixture() {
  const project = await createTempRenderPackageProject();
  onTestFinished(() => project.cleanup());
  const input = { projectId: project.projectId };
  const base = createStoryboardRendererDependenciesFixture();
  const raw = project.manifest as unknown as RenderPackageManifest;
  const manifest = { ...raw, packageHash: hashRenderPackageManifest(raw) };
  const approval: ApprovalRecord = { approvalId: "launch-approval", stage: "render_package", artifactId: renderPackageArtifactId,
    artifactVersion: manifest.packageVersion, artifactHash: manifest.packageHash, approver: "fixture", approvedAt: base.now() };
  const approvalPath = project.resolve("approval.json");
  const upstreamPath = project.resolve("upstream.json");
  await writeFile(project.resolve("project.json"), JSON.stringify(input));
  await writeFile(approvalPath, JSON.stringify(approval));
  await writeFile(project.resolve("approval-history.json"), JSON.stringify([approval]));
  await mkdir(project.resolve("artifacts/render/outputs"), { recursive: true });
  await writeFile(project.resolve("artifacts/render/outputs/prior.mp4"), "preserved prior output bytes");
  await writeFile(upstreamPath, JSON.stringify(manifest.upstream));
  const readApproval = async () => JSON.parse(await readFile(approvalPath, "utf8")) as ApprovalRecord | null;
  const memberValidator = createRenderPackageMemberValidator({ fileInspector: createNodeRenderPackageFileInspector(),
    referenceInspector: { inspectReferences: async () => renderPackageReferenceInspectionFixtures.contained } });
  const projectLocator = { resolve: async () => ({ status: "ready" as const, projectPath: project.projectPath }) };
  let sequence = 0;
  const persistence = createRenderPackagePersistence({ now: base.now, createAttemptId: () => `launch-import-${++sequence}`,
    projectLocator, memberValidator, registry: { registerActive: async () => undefined, restoreActive: async () => undefined } });
  const packages = createRenderPackageService({ projectLocator, persistence,
    inputReader: createRenderPackageInputReader({ memberValidator, upstreamReader: { readCurrent: async () => ({
      status: "current", identities: JSON.parse(await readFile(upstreamPath, "utf8")) as RenderPackageUpstreamIdentities }) } }),
    approvalReader: { readCurrent: async ({ packageHash, packageVersion }) => {
      const current = await readApproval();
      return current && current.artifactHash === packageHash && current.artifactVersion === packageVersion
        ? { status: "current", approvalId: current.approvalId, packageHash, packageVersion } : { status: "missing" };
    } } });
  expect(await packages.importCandidate({ ...input, projectPath: project.projectPath, manifest })).toMatchObject({ status: "activated" });
  const timeline = createRenderProductionTimelineFixture();
  const command = vi.fn(base.commandExecutor.run);
  const cleanup = vi.fn(async () => undefined);
  const dependencies: StoryboardRendererServiceDependencies = { ...base,
    packageReadinessReader: packages, executionInputReader: packages,
    packageApprovalReader: { readApproval: async () => {
      const current = await readApproval();
      return current ? { status: "current", approval: current } : { status: "missing", stage: "render_package" };
    } },
    timelineReader: { readTimeline: async () => ({ status: "ready", timeline: { ...timeline, version: {
      ...timeline.version!, version: manifest.upstream.productionTimeline.artifactVersion, hash: manifest.upstream.productionTimeline.artifactHash } },
      artifactRef: "artifacts/production-timeline/active.json", summary: timeline.coverage, issues: [] }) },
    commandExecutor: { run: command },
    packageExecution: { prepare: async () => ({ cwd: project.projectPath, entrypoint: manifest.renderSettings.entrypoint,
      diagnosticsPath: project.resolve("unused-diagnostics.json"), cleanup }) }
  };
  return { input, project, manifest, dependencies, command, cleanup,
    async change(kind: Change) {
      if (kind === "member-bytes") {
        const path = "render-package/captions/en.vtt";
        await writeFile(project.resolve(path), representativePackageFiles[path].replace("frozen", "BROKEN"));
      } else if (kind === "upstream") {
        await writeFile(upstreamPath, JSON.stringify({ ...manifest.upstream, narration: { ...manifest.upstream.narration, artifactHash: `sha256:${"e".repeat(64)}` } }));
      } else if (kind === "approval-missing") await writeFile(approvalPath, "null");
      else if (kind === "approval-replaced") await writeFile(approvalPath, JSON.stringify({ ...approval, approvalId: "replacement-approval" }));
      else {
        const rawSuccessor = { ...manifest, packageVersion: 2 };
        const successor = { ...rawSuccessor, packageHash: hashRenderPackageManifest(rawSuccessor) };
        expect(await packages.importCandidate({ ...input, projectPath: project.projectPath, manifest: successor })).toMatchObject({ status: "activated" });
        await writeFile(approvalPath, JSON.stringify({ ...approval, approvalId: "successor-approval", artifactVersion: 2, artifactHash: successor.packageHash }));
      }
    } };
}

describe("fresh launch authority", () => {
  it.each(stages.flatMap(stage => changes.map(change => [stage, change] as const)))("checks %s / %s without changing preserved project bytes", async (stage, change) => {
    const f = await fixture();
    const prior = createStoryboardRendererService(f.dependencies);
    const ready = await prior.readPreflight(f.input);
    expect(ready.status).toBe("ready");
    const original = await snapshot(f.project.projectPath);
    let preserved: Record<string, string> | undefined;
    const mutate = async () => { await f.change(change); preserved = await snapshot(f.project.projectPath); };
    const overrides: { -readonly [K in keyof StoryboardRendererServiceDependencies]?: StoryboardRendererServiceDependencies[K] } = {};
    if (stage === "before-start") await mutate();
    if (stage === "worker-delivery") overrides.inspectionExecutor = { start() {
      // Completed worker evidence may become obsolete while its message is delivered.
      return { result: mutate().then(() => ready), stop: async () => undefined };
    } } satisfies RenderInspectionExecutor;
    if (stage === "workspace") overrides.attemptWorkspace = { createAttemptWorkspace: async input => {
      await mutate(); return f.dependencies.attemptWorkspace.createAttemptWorkspace(input);
    } };
    if (stage === "prepared-view") overrides.packageExecution = { prepare: async input => {
      const view = await f.dependencies.packageExecution!.prepare(input); await mutate(); return view;
    } };
    if (stage === "command-builder-direct") overrides.packageExecution = undefined;
    overrides.renderCommandBuilder = { build: async input => {
      if (stage === "command-builder" || stage === "command-builder-direct") await mutate();
      return { command: "fixture-render", args: [input.entrypoint], cwd: input.cwd };
    } };
    const service = createStoryboardRendererService({ ...f.dependencies, ...overrides });
    const result = await service.startRender(f.input);
    await drainRenderer(service.dependencies);
    // A wholly current, newly approved successor before Start is allowed.
    const allowed = stage === "before-start" && (change === "approval-replaced" || change === "package-replaced");
    if (allowed) expect(f.command).toHaveBeenCalledTimes(1);
    else {
      expect(f.command).not.toHaveBeenCalled();
      if (stage === "before-start" || stage === "worker-delivery") {
        expect(result.status).toBe("blocked");
        expect(await service.dependencies.attemptRepository.listAttempts(f.input)).toEqual([]);
      }
      else expect(await service.readStatus(f.input)).toMatchObject({ status: "failed", blockingIssues: expect.arrayContaining([
        expect.objectContaining({ severity: "blocking" })]) });
    }
    expect(preserved).toBeDefined();
    const after = await snapshot(f.project.projectPath);
    expect(after).toEqual(preserved);
    const historical = Object.keys(original).filter(path => path.endsWith("/versions/v1/manifest.json") || path === "approval-history.json" || path === "artifacts/render/outputs/prior.mp4");
    expect(historical).toHaveLength(3);
    for (const path of historical) expect(after[path]).toBe(original[path]);
    if (stage === "prepared-view" || stage === "command-builder") expect(f.cleanup).toHaveBeenCalledTimes(1);
  });
});
