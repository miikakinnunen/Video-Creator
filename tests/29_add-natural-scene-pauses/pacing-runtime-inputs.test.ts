import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";
import { describe, expect, it } from "vitest";
import * as runtime from "../../src/timeline/production-timeline-runtime.js";
import type { ProductionTimelineRuntimeDependencies } from "../../src/timeline/production-timeline-runtime.js";
import type { ProductionTimelineInputReader } from "../../src/timeline/timeline-input-reader.js";
import { createPacingFixture } from "./fixtures/pacing-fixtures.js";
import { createNarrationSegmentFixture, createNarrationStateFixture, createSubtitleExportFixture } from "../09_narration-subtitle-pipeline/fixtures/narration-fixtures.js";

describe("production pacing input adapter", () => {
  it("retains source words, phrases, scene narration and measured sample format", async () => {
    const factory = (runtime as unknown as { createProductionTimelineRuntimeInputReader: (dependencies: ProductionTimelineRuntimeDependencies) => ProductionTimelineInputReader }).createProductionTimelineRuntimeInputReader;
    expect(factory).toBeTypeOf("function");
    const root = await mkdtemp(join(tmpdir(), "pacing-inputs-"));
    try {
      const fixture = createPacingFixture();
      const source = fixture.inputs.narration.segments[0];
      const save = async (path: string, data: string | Buffer) => {
        await mkdir(dirname(join(root, path)), { recursive: true });
        await writeFile(join(root, path), data);
      };
      const state = createNarrationStateFixture({
        segments: [createNarrationSegmentFixture({
          ...source, sourceKind: "context", timingQuality: "exact",
          media: { kind: "verified-audio", artifactRef: source.audioArtifactRef, durationSeconds: source.durationSeconds,
            container: "wav", codec: "pcm_s16le", sampleRate: fixture.sampleRate, channels: fixture.channels, byteSize: fixture.pcm.length }
        })],
        exports: [createSubtitleExportFixture(), createSubtitleExportFixture({ format: "vtt", artifactId: "vtt", artifactRef: "artifacts/narration/subtitles.vtt" })]
      });
      await save("artifacts/narration/active.json", JSON.stringify(state));
      await save(source.audioArtifactRef, fixture.pcm);
      await save("artifacts/narration/subtitles.json", JSON.stringify({ schemaVersion: 1, cues: fixture.inputs.captions.cues }));
      // Only external persistence/domain-reader boundaries are substituted. No model API exists here.
      const dependencies = {
        workspace: { loadProject: async () => ({ status: "loaded", snapshot: { projectPath: root } }) },
        artifacts: { loadActiveArtifactSet: async () => ({ status: "loaded", artifactSet: {
          script: { sections: fixture.inputs.editorial.scriptSections }, storyboard: { scenes: fixture.inputs.editorial.storyboardScenes }
        } }) },
        approvals: { readApproval: async ({ stage }: { stage: "script" | "storyboard" }) => ({ status: "current", approval: fixture.inputs.editorial[stage === "script" ? "scriptApproval" : "storyboardApproval"] }) },
        productionTiming: { readiness: async () => ({ status: "ready", timing: {
          schemaVersion: 1, projectId: "project-test", createdAt: state.createdAt, updatedAt: state.updatedAt,
          provenance: { engine: "fixture", model: "none", modelRevision: "1", language: "en" },
          segments: [{ ...source, phrases: fixture.phrases }]
        }, issues: [] }) },
        now: () => state.updatedAt, createId: () => "fixture"
      } as unknown as ProductionTimelineRuntimeDependencies;
      const result = await factory(dependencies).read({ projectId: "project-test" });
      expect(result.status).toBe("ready");
      if (result.status !== "ready") throw new Error(JSON.stringify(result));
      expect(result.value.speechTiming.segments[0].phrases).toEqual(fixture.phrases);
      expect(result.value.narration.segments[0]).toMatchObject({ sampleRate: fixture.sampleRate, channels: fixture.channels, inputAudioHash: fixture.audioHash });
      expect(result.value.editorial.storyboardScenes.map((scene) => scene.narration))
        .toEqual(fixture.inputs.editorial.storyboardScenes.map((scene) => scene.narration));
    } finally { await rm(root, { recursive: true, force: true }); }
  });
});
