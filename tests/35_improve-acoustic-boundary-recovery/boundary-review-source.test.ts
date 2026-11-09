import { afterEach, describe, expect, it } from "vitest";
import { mkdtemp, mkdir, writeFile, readFile, truncate, rm } from "node:fs/promises";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";
import { createHash } from "node:crypto";
import { createBoundaryReviewSourceReader } from "../../src/timeline/boundary-review-source-reader.js";
import { createProductionTimelineRuntimeInputReader } from "../../src/timeline/production-timeline-runtime.js";
import { createPacingFixture } from "../29_add-natural-scene-pauses/fixtures/pacing-fixtures.js";
import { createNarrationSegmentFixture, createNarrationStateFixture, createSubtitleExportFixture } from "../09_narration-subtitle-pipeline/fixtures/narration-fixtures.js";
import { pcmWaveHeader } from "../../src/filesystem/pcm-wave.js";
import { readSourceAudioIdentity } from "../../src/filesystem/source-audio-read.js";
import type { ProductionTimelineRuntimeDependencies } from "../../src/timeline/production-timeline-runtime.js";
import { boundaryPreviewLimits } from "../../src/timeline/boundary-preview-reader.js";
const roots: string[] = [];
afterEach(async () => { for (const root of roots.splice(0)) await rm(root, { recursive: true, force: true }); });
const hash = (bytes: Buffer | string) => `sha256:${createHash("sha256").update(bytes).digest("hex")}`;
async function fixture() {
  const root = await mkdtemp(join(tmpdir(), "review-source-")); roots.push(root);
  const f = createPacingFixture(), original = f.inputs.narration.segments[0];
  const wave = Buffer.concat([pcmWaveHeader(f.pcm.length, f.sampleRate, f.channels), f.pcm]);
  const source = { ...original, inputAudioHash: hash(wave) };
  const save = async (path: string, bytes: string | Buffer) => { await mkdir(dirname(join(root, path)), { recursive: true }); await writeFile(join(root, path), bytes); };
  const state = createNarrationStateFixture({ projectId: "project-test", segments: [createNarrationSegmentFixture({ ...source, sourceKind: "context", timingQuality: "exact",
    media: { kind: "verified-audio", artifactRef: source.audioArtifactRef, durationSeconds: source.durationSeconds, container: "wav", codec: "pcm_s16le",
      sampleRate: f.sampleRate, channels: f.channels, byteSize: wave.length } })],
    exports: [createSubtitleExportFixture(), createSubtitleExportFixture({ format: "vtt", artifactId: "vtt", artifactRef: "artifacts/narration/subtitles.vtt" })] });
  await save("artifacts/narration/active.json", JSON.stringify(state));
  await save(source.audioArtifactRef, wave);
  await save("artifacts/narration/subtitles.json", JSON.stringify({ schemaVersion: 1, cues: f.inputs.captions.cues }));
  const artifacts: any = { [`narration-audio-${source.segmentId}`]: { type: "narration-audio", stageId: "narration_subtitles", path: source.audioArtifactRef, hash: hash(wave.toString("utf8")) } };
  const manifest = { projectId: "project-test", artifacts };
  let timingCalls = 0, afterTiming: () => Promise<void> = async () => {};
  const workspace = { loadProject: async () => ({ status: "loaded" as const, snapshot: { projectPath: root, manifest: structuredClone(manifest) } }) };
  // Controlled persisted-domain boundaries, with the actual production input
  // adapter and source/original validators. No module or file reader is mocked.
  const dependencies = { workspace,
    artifacts: { loadActiveArtifactSet: async () => ({ status: "loaded", artifactSet: { script: { sections: f.inputs.editorial.scriptSections }, storyboard: { scenes: f.inputs.editorial.storyboardScenes } } }) },
    approvals: { readApproval: async ({ stage }: { stage: "script" | "storyboard" }) => ({ status: "current", approval: f.inputs.editorial[stage === "script" ? "scriptApproval" : "storyboardApproval"] }) },
    productionTiming: { readiness: async () => {
      timingCalls++;
      await readSourceAudioIdentity(root, source.audioArtifactRef); // same boundary as default timing hashing
      await afterTiming();
      return { status: "ready", timing: { schemaVersion: 1, projectId: "project-test", createdAt: state.createdAt, updatedAt: state.updatedAt,
        provenance: { engine: "fixture", model: "none", modelRevision: "1", language: "en" }, segments: [{ ...source, phrases: f.phrases }] }, issues: [] };
    } }, now: () => state.updatedAt, createId: () => "fixture" } as unknown as ProductionTimelineRuntimeDependencies;
  const inputReader = createProductionTimelineRuntimeInputReader(dependencies);
  const reader = createBoundaryReviewSourceReader({ workspace: workspace as any, inputReader });
  return { root, source, wave, state, artifacts, reader, inputReader, get timingCalls() { return timingCalls; }, afterTiming(fn: typeof afterTiming) { afterTiming = fn; } };
}
describe("registered bounded current boundary-review sources", () => {
  it("prepares current inputs with actual native and registration identities", async () => {
    const f = await fixture();
    expect(await f.reader.readCurrent({ projectId: "project-test" })).toMatchObject({ status: "ready", source: { projectId: "project-test", projectPath: f.root,
      inputs: { narration: { segments: [{ inputAudioHash: hash(f.wave) }] } } } });
  });
  it.each(["missing", "path", "type", "stage", "hash"])("rejects %s registration before upstream source preparation", async kind => {
    const f = await fixture(), key = `narration-audio-${f.source.segmentId}`;
    if (kind === "missing") delete f.artifacts[key];
    else f.artifacts[key][kind === "stage" ? "stageId" : kind] = "invalid";
    expect(await f.reader.readCurrent({ projectId: "project-test" })).toMatchObject({ status: "blocked", reason: "conflict" });
    expect(f.timingCalls).toBe(0);
  });
  it("rejects an oversized sparse source before upstream hashing/allocation", async () => {
    const f = await fixture(); await truncate(join(f.root, f.source.audioArtifactRef), boundaryPreviewLimits.maximumSourceBytes + 1);
    expect(await f.reader.readCurrent({ projectId: "project-test" })).toMatchObject({ status: "blocked", issues: [expect.objectContaining({ code: "preview-unavailable" })] });
    expect(f.timingCalls).toBe(0);
  });
  it("forwards cancellation across upstream source preparation", async () => {
    const f = await fixture(), controller = new AbortController();
    f.afterTiming(async () => controller.abort());
    expect(await f.reader.readCurrent({ projectId: "project-test", signal: controller.signal })).toMatchObject({ status: "blocked", reason: "cancelled" });
  });
  it("rejects changed registration at the final source barrier", async () => {
    const f = await fixture();
    f.afterTiming(async () => { f.artifacts[`narration-audio-${f.source.segmentId}`].hash = hash("changed"); });
    expect(await f.reader.readCurrent({ projectId: "project-test" })).toMatchObject({ status: "blocked", reason: "conflict" });
  });
  it("leaves source and narration bytes unchanged during reads", async () => {
    const f = await fixture(), path = join(f.root, "artifacts/narration/active.json"), before = await readFile(path);
    await f.reader.readCurrent({ projectId: "project-test" });
    expect(await readFile(path)).toEqual(before); expect(await readFile(join(f.root, f.source.audioArtifactRef))).toEqual(f.wave);
  });
});
