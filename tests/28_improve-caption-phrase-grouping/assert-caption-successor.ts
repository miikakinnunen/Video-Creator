/** Synthetic package/output context around real caption/timeline successor services. */
import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createRenderPackageInputReader, createRenderPackagePersistence, createRenderPackageService, hashRenderPackageManifest,
  type RenderPackageManifest, type RenderPackageMemberValidator } from "../../src/index.js";
import type { ProductionTimelineService } from "../../src/timeline/production-timeline-service.js";
import { createValidRenderPackageManifestFixture } from "../15_render-package-handoff-lifecycle/fixtures/render-package-fixtures.js";

export async function assertCaptionSuccessor(input: { projectId: string; projectPath: string; timeline: ProductionTimelineService;
  regenerate: () => Promise<void> }) {
  const fixture = createValidRenderPackageManifestFixture() as unknown as RenderPackageManifest;
  const current = async () => {
    const result = await input.timeline.read({ projectId: input.projectId });
    assert.equal(result.status, "current");
    if (result.status !== "current") throw new Error("Expected current successor timeline");
    const timeline = result.timeline;
    return { ...fixture.upstream,
      productionTimeline: { ...fixture.upstream.productionTimeline, artifactVersion: timeline.version!.version,
        artifactHash: timeline.version!.hash, durationMs: Math.round(timeline.coverage.totalDurationSeconds * 1000) },
      captions: { ...fixture.upstream.captions, artifactHash: timeline.inputs.captions.cueSetHash },
      narration: { ...fixture.upstream.narration, artifactVersion: timeline.inputs.narration.version, artifactHash: timeline.inputs.narration.hash } };
  };
  const upstream = await current();
  const draft = { ...fixture, projectId: input.projectId, upstream,
    renderSettings: { ...fixture.renderSettings, durationMs: upstream.productionTimeline.durationMs } };
  const manifest = { ...draft, packageHash: hashRenderPackageManifest(draft) };
  const approval = Object.freeze({ status: "current" as const, approvalId: "synthetic-approved-package",
    packageVersion: manifest.packageVersion, packageHash: manifest.packageHash });
  const projectLocator = { resolve: async () => ({ status: "ready" as const, projectPath: input.projectPath }) };
  // Member validation and approval are external package context, not a new package/render acceptance.
  const memberValidator: RenderPackageMemberValidator = { validate: async ({ manifest: value }) => ({ valid: true,
    members: value.members.map(member => ({ ...member, resolvedProjectPath: join(input.projectPath, member.path) })), issues: [] }) };
  let attempt = 0;
  const persistence = createRenderPackagePersistence({ projectLocator, memberValidator, now: () => "2026-10-21T00:00:00.000Z",
    createAttemptId: () => `caption-successor-${++attempt}`, registry: { registerActive: async () => {}, restoreActive: async () => {} } });
  const restart = () => createRenderPackageService({ projectLocator, persistence,
    inputReader: createRenderPackageInputReader({ memberValidator, upstreamReader: { readCurrent: async () => ({ status: "current", identities: await current() }) } }),
    approvalReader: { readCurrent: async () => approval } });
  const service = restart();
  assert.equal((await service.importCandidate({ ...input, manifest })).status, "activated");
  assert.equal((await service.resolveExecutionInput(input)).status, "ready");
  const historical = await service.readVersion({ ...input, packageVersion: manifest.packageVersion });
  const outputPath = join(input.projectPath, "historical-output-evidence.bin");
  const output = Buffer.from("Synthetic prior output evidence; no rendered video");
  await writeFile(outputPath, output);
  const stateBefore = JSON.parse(await readFile(join(input.projectPath, "artifacts/narration/active.json"), "utf8"));
  const exportsBefore = await Promise.all(["json", "srt", "vtt"].map(ext => readFile(join(input.projectPath, `artifacts/narration/subtitles.${ext}`))));
  await input.regenerate();
  const after = await current();
  assert.notEqual(after.productionTimeline.artifactHash, upstream.productionTimeline.artifactHash);
  assert.notEqual(after.captions.artifactHash, upstream.captions.artifactHash);
  const stale = await restart().checkReadiness(input);
  assert.equal(stale.status, "stale");
  assert.ok(stale.issues.some(issue => issue.code === "stale-upstream-input" && issue.upstream === "captions"));
  assert.equal((await restart().resolveExecutionInput(input)).status, "blocked");
  assert.deepEqual(await restart().readVersion({ ...input, packageVersion: manifest.packageVersion }), historical);
  assert.equal(approval.packageHash, manifest.packageHash);
  assert.deepEqual(await readFile(outputPath), output);
  const archive = join(input.projectPath, `artifacts/narration/versions/v${stateBefore.version.version}`);
  assert.deepEqual(JSON.parse(await readFile(join(archive, "active.json"), "utf8")), stateBefore);
  for (const [index, ext] of ["json", "srt", "vtt"].entries()) {
    assert.deepEqual(await readFile(join(archive, `subtitles.${ext}`)), exportsBefore[index]);
  }
  return { status: "verified", packageReadiness: "stale", historicalPackageAndApproval: "unchanged",
    previousExports: "byte-identical in history", previousOutput: "synthetic bytes unchanged", successorBindings: "current after reload" };
}
