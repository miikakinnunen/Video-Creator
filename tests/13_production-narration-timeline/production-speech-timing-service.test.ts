/**
 * Verifies production timing generation and freshness through injected state,
 * hashing, alignment, and persistence boundaries. It does not use project I/O.
 */
import { describe, expect, it } from "vitest";

import {
  createProductionSpeechTimingService,
  type NarrationStateFile,
  type SpeechTimingFile
} from "../../src/index.js";

import { createNarrationStateFixture } from "../09_narration-subtitle-pipeline/fixtures/narration-fixtures.js";

describe("production speech timing service", () => {
  it("generates from verified audio and reports stored timing stale after audio changes", async () => {
    let stored: SpeechTimingFile | undefined;
    let audioHash = "sha256:audio-v1";
    const narration = createNarrationStateFixture({
      segments: [
        {
          ...createNarrationStateFixture().segments[0],
          providerId: "kokoro-local",
          providerMetadata: { schemaVersion: 1, id: "kokoro-local", model: "kokoro-v1.0.int8", voice: "af_heart", speed: 1 },
          audioArtifactRef: "artifacts/narration/audio/script-hook.wav",
          durationSeconds: 2.4,
          timingQuality: "exact",
          media: {
            kind: "verified-audio",
            artifactRef: "artifacts/narration/audio/script-hook.wav",
            durationSeconds: 2.4,
            container: "wav",
            codec: "pcm_s16le",
            sampleRate: 24_000,
            channels: 1,
            byteSize: 115_244
          }
        }
      ]
    });
    const service = createProductionSpeechTimingService({
      now: () => "2026-07-11T08:00:00.000Z",
      narrationReader: { async readCurrent() { return narration as NarrationStateFile; } },
      audioHasher: { async hash() { return audioHash; } },
      alignment: {
        async align(input) {
          return {
            status: "aligned",
            segment: {
              segmentId: input.segmentId,
              audioArtifactRef: input.audioArtifactRef,
              inputAudioHash: input.inputAudioHash,
              durationSeconds: input.durationSeconds,
              phrases: [{
                phraseId: `phrase-${input.segmentId}-1`,
                text: input.approvedText,
                startSeconds: 0,
                endSeconds: 2.2,
                confidence: 0.96,
                provenance: "transcribed"
              }]
            }
          };
        }
      },
      timingStore: {
        async readCurrent() { return stored; },
        async writeCurrent(timing) { stored = timing; }
      },
      provenance: { engine: "faster-whisper", model: "tiny.en", modelRevision: "revision", language: "en" }
    });

    await expect(service.generate({ projectId: "project-test" })).resolves.toEqual(
      expect.objectContaining({ status: "generated", timing: expect.objectContaining({ segments: [expect.objectContaining({ inputAudioHash: "sha256:audio-v1" })] }) })
    );
    await expect(service.readiness({ projectId: "project-test" })).resolves.toEqual({ status: "ready", timing: stored, issues: [] });

    audioHash = "sha256:audio-v2";
    await expect(service.readiness({ projectId: "project-test" })).resolves.toEqual({
      status: "stale",
      timing: stored,
      issues: [expect.objectContaining({ code: "stale-audio", segmentId: "script-hook" })]
    });
  });

  it.each(["mock-metadata", "legacy-metadata-audio"] as const)("blocks %s narration media", async (kind) => {
    const base = createNarrationStateFixture();
    const narration: NarrationStateFile = {
      ...base,
      segments: [{
        ...base.segments[0],
        media: { kind, artifactRef: `artifacts/narration/audio/script-hook.${kind}.json` },
        recovery: { action: "regenerate-production-audio", issueCode: kind === "mock-metadata" ? "mock-audio-not-renderable" : "legacy-metadata-audio" }
      }]
    };
    const service = createProductionSpeechTimingService({
      now: () => "2026-07-11T08:00:00.000Z",
      narrationReader: { async readCurrent() { return narration; } },
      audioHasher: { async hash() { throw new Error("must not hash metadata"); } },
      alignment: { async align() { throw new Error("must not align metadata"); } },
      timingStore: { async readCurrent() { return undefined; }, async writeCurrent() {} },
      provenance: { engine: "faster-whisper", model: "tiny.en", modelRevision: "revision", language: "en" }
    });

    await expect(service.generate({ projectId: "project-test" })).resolves.toEqual({
      status: "blocked",
      issues: [expect.objectContaining({ segmentId: "script-hook", code: kind === "mock-metadata" ? "mock-audio-not-renderable" : "legacy-metadata-audio" })]
    });
  });

  it("blocks a required segment whose audio is missing", async () => {
    const base = createNarrationStateFixture();
    const service = createProductionSpeechTimingService({
      now: () => "2026-07-11T08:00:00.000Z",
      narrationReader: { async readCurrent() { return { ...base, segments: [{ ...base.segments[0], media: undefined, audioArtifactRef: undefined }] }; } },
      audioHasher: { async hash() { throw new Error("must not hash missing audio"); } },
      alignment: { async align() { throw new Error("must not align missing audio"); } },
      timingStore: { async readCurrent() { return undefined; }, async writeCurrent() {} },
      provenance: { engine: "faster-whisper", model: "tiny.en", modelRevision: "revision", language: "en" }
    });

    await expect(service.generate({ projectId: "project-test" })).resolves.toEqual({
      status: "blocked",
      issues: [expect.objectContaining({ code: "missing-audio", segmentId: "script-hook" })]
    });
  });
});
