/**
 * Verifies the public production speech-timing persistence contract. It does
 * not exercise alignment processes, caption layout policy, or workspace I/O.
 */
import { describe, expect, it } from "vitest";

import {
  hashSpeechTiming,
  serializeSpeechTiming,
  validateSpeechTiming,
  type SpeechTimingFile
} from "../../src/index.js";

const timing: SpeechTimingFile = {
  schemaVersion: 1,
  projectId: "project-timing",
  segments: [
    {
      segmentId: "script-hook",
      audioArtifactRef: "artifacts/narration/audio/script-hook.wav",
      inputAudioHash: "sha256:audio-hook",
      durationSeconds: 2.4,
      phrases: [
        {
          phraseId: "phrase-script-hook-1",
          text: "Maps reward preparation.",
          startSeconds: 0.1,
          endSeconds: 2.2,
          confidence: 0.97,
          provenance: "transcribed",
          words: [
            {
              wordId: "word-script-hook-1",
              text: "Maps",
              startSeconds: 0.1,
              endSeconds: 0.5,
              confidence: 0.99,
              provenance: "transcribed"
            }
          ]
        }
      ]
    }
  ],
  provenance: {
    engine: "faster-whisper",
    model: "Systran/faster-whisper-tiny.en",
    modelRevision: "0d3d19a32d3338f10357c0889762bd8d64bbdeba",
    language: "en"
  },
  createdAt: "2026-07-11T08:00:00.000Z",
  updatedAt: "2026-07-11T08:00:00.000Z"
};

describe("production speech timing contract", () => {
  it("round-trips current timing and rejects malformed or stale audio bindings", () => {
    expect(
      validateSpeechTiming(timing, {
        currentAudioHashes: { "script-hook": "sha256:audio-hook" }
      })
    ).toEqual({ valid: true, timing, issues: [] });

    expect(serializeSpeechTiming(timing)).toContain('"schemaVersion": 1');
    expect(
      hashSpeechTiming({
        ...timing,
        createdAt: "2026-07-11T09:00:00.000Z",
        updatedAt: "2026-07-11T09:00:00.000Z"
      })
    ).toBe(hashSpeechTiming(timing));
    expect(
      hashSpeechTiming({
        ...timing,
        segments: [{ ...timing.segments[0], inputAudioHash: "sha256:changed" }]
      })
    ).not.toBe(hashSpeechTiming(timing));

    expect(
      validateSpeechTiming(
        {
          ...timing,
          segments: [
            {
              ...timing.segments[0],
              phrases: [{ ...timing.segments[0].phrases[0], confidence: 1.5 }]
            }
          ]
        },
        { currentAudioHashes: { "script-hook": "sha256:superseding-audio" } }
      )
    ).toEqual(
      expect.objectContaining({
        valid: false,
        issues: expect.arrayContaining([
          expect.objectContaining({ code: "malformed-confidence", field: "segments.0.phrases.0.confidence" }),
          expect.objectContaining({ code: "stale-audio", segmentId: "script-hook" })
        ])
      })
    );
  });
});
