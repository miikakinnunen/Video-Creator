/**
 * Verifies deterministic readable caption layout from production speech timing.
 * It does not serialize subtitle files or persist timing artifacts.
 */
import { describe, expect, it } from "vitest";

import { formatCaptionCues, type SpeechTimingSegment } from "../../src/index.js";

const segment: SpeechTimingSegment = {
  segmentId: "script-hook",
  audioArtifactRef: "artifacts/narration/audio/script-hook.wav",
  inputAudioHash: "sha256:audio-hook",
  durationSeconds: 5,
  phrases: [{
    phraseId: "phrase-script-hook-1",
    text: "Build first, then verify every important detail.",
    startSeconds: 0,
    endSeconds: 4.8,
    confidence: 0.97,
    provenance: "transcribed",
    words: ["Build", "first,", "then", "verify", "every", "important", "detail."].map((text, index) => ({
      wordId: `word-${index + 1}`,
      text,
      startSeconds: index * 0.65,
      endSeconds: index * 0.65 + 0.55,
      confidence: 0.97,
      provenance: "transcribed" as const
    }))
  }]
};

describe("caption formatter", () => {
  it("splits deterministically at word and punctuation boundaries within readability and timing limits", () => {
    const options = {
      maxCharactersPerLine: 14,
      maxLines: 2,
      maxCharactersPerSecond: 18,
      minimumCueDurationSeconds: 0.5,
      maximumCueDurationSeconds: 2.5,
      safeGapSeconds: 0.05
    };
    const first = formatCaptionCues([segment], options);
    const second = formatCaptionCues([segment], options);

    expect(second).toEqual(first);
    expect(first.status).toBe("formatted");
    if (first.status !== "formatted") return;
    expect(first.cues.length).toBeGreaterThan(1);
    for (const [index, cue] of first.cues.entries()) {
      expect(cue.index).toBe(index + 1);
      expect(cue.lines.length).toBeLessThanOrEqual(2);
      expect(cue.lines.every((line) => line.length <= 14)).toBe(true);
      expect(cue.endSeconds - cue.startSeconds).toBeGreaterThanOrEqual(0.5);
      expect(cue.endSeconds - cue.startSeconds).toBeLessThanOrEqual(2.5);
      expect(cue.text.length / (cue.endSeconds - cue.startSeconds)).toBeLessThanOrEqual(18);
      expect(cue.endSeconds).toBeLessThanOrEqual(segment.durationSeconds);
      if (index > 0) expect(cue.startSeconds - first.cues[index - 1].endSeconds).toBeGreaterThanOrEqual(0.05 - 1e-9);
    }
    expect(first.cues[0].text.endsWith(",")).toBe(true);
  });

  it("returns a structured issue when overlapping short timing cannot preserve a safe gap", () => {
    const overlapping: SpeechTimingSegment = {
      ...segment,
      phrases: [{
        ...segment.phrases[0],
        words: [
          { wordId: "word-1", text: "Overlapping", startSeconds: 0, endSeconds: 0.2, confidence: 0.9, provenance: "transcribed" },
          { wordId: "word-2", text: "timing", startSeconds: 0.1, endSeconds: 0.25, confidence: 0.9, provenance: "transcribed" }
        ]
      }]
    };

    expect(formatCaptionCues([overlapping], {
      maxCharactersPerLine: 10,
      maxLines: 1,
      maxCharactersPerSecond: 30,
      minimumCueDurationSeconds: 0.5,
      maximumCueDurationSeconds: 2,
      safeGapSeconds: 0.1
    })).toEqual({
      status: "failed",
      issues: [expect.objectContaining({ code: "timing-limits-unsatisfied", segmentId: "script-hook" })]
    });
  });
});
