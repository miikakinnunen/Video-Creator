import { describe, expect, it } from "vitest";
import { formatCaptionCues, type CaptionFormatterOptions, type SpeechTimingSegment } from "../../src/index.js";

const limits: CaptionFormatterOptions = {
  maxCharactersPerLine: 42, maxLines: 2, maxCharactersPerSecond: 20,
  minimumCueDurationSeconds: 0.4, maximumCueDurationSeconds: 7, safeGapSeconds: 0.04
};

function segment(durationSeconds: number, phrases: readonly (readonly [string, number, number][])[]): SpeechTimingSegment {
  return {
    segmentId: "script-hook", audioArtifactRef: "artifacts/narration/audio/script-hook.wav",
    inputAudioHash: "sha256:unchanged", durationSeconds,
    phrases: phrases.map((words, index) => ({
      phraseId: `phrase-${index + 1}`, text: words.map(([text]) => text).join(" "),
      startSeconds: words[0][1], endSeconds: words[words.length - 1][2],
      confidence: 1, provenance: "forced-aligned",
      words: words.map(([text, startSeconds, endSeconds], wordIndex) => ({
        wordId: `word-${index}-${wordIndex}`, text, startSeconds, endSeconds,
        confidence: 1, provenance: "forced-aligned"
      }))
    }))
  };
}

const cases = [
  {
    name: "formats the durable touching-phrase example",
    input: segment(2, [[["One.", 0, 1]], [["Two.", 1, 2]]]),
    options: limits,
    witness: [[0, 1], [1.04, 2]]
  },
  {
    name: "delays a display start when its predecessor needs the available reading time",
    input: segment(1.44, [[["12345678901234567890", 0, 1]], [["Two.", 1, 1.44]]]),
    options: { ...limits, maxCharactersPerLine: 20, maxLines: 1 },
    witness: [[0, 1], [1.04, 1.44]]
  },
  {
    name: "ends a display early when its successor needs the available reading time",
    input: segment(2, [[["One.", 0, 1]], [["12345678901234567890", 1, 2]]]),
    options: { ...limits, maxCharactersPerLine: 20, maxLines: 1 },
    witness: [[0, 0.96], [1, 2]]
  },
  {
    name: "reserves a feasible suffix instead of committing preferred full-span displays",
    input: segment(1.4, [[["One,", 0, 0.7], ["two", 0.7, 1.1], ["three.", 1.1, 1.4]]]),
    options: { ...limits, maxCharactersPerLine: 6, maxLines: 1 },
    witness: [[0, 0.4], [0.44, 0.84], [0.88, 1.4]]
  }
] as const;

describe("bounded caption display allocation", () => {
  it("accepts exactly 300 ms delayed starts and early ends, but rejects one millisecond beyond", () => {
    for (const [input, expected] of [
      [segment(1.44, [[["12345678901234567890", 0, 1]], [["Two.", 0.74, 1.44]]]), "formatted"],
      [segment(1.44, [[["12345678901234567890", 0, 1]], [["Two.", 0.739, 1.44]]]), "failed"],
      [segment(2.04, [[["One.", 0, 1.3]], [["12345678901234567890", 1.04, 2.04]]]), "formatted"],
      [segment(2.04, [[["One.", 0, 1.301]], [["12345678901234567890", 1.04, 2.04]]]), "failed"]
    // Force separate cues so cross-phrase grouping cannot remove the join
    // whose exact synchronization bound this fixture is intended to test.
    ] as const) expect(formatCaptionCues([input], { ...limits, maxCharactersPerLine: 20, maxLines: 1 }).status).toBe(expected);
  });

  it("borrows more than 300 ms of actual preceding and trailing silence", () => {
    for (const input of [
      segment(1.2, [[["12345678901234567890", 0.8, 0.9]]]),
      segment(1.2, [[["12345678901234567890", 0.2, 0.3]]])
    ]) {
      const result = formatCaptionCues([input], limits);
      expect(result.status).toBe("formatted");
      if (result.status !== "formatted") continue;
      const cue = result.cues[0];
      expect(cue.text.length / (cue.endSeconds - cue.startSeconds)).toBeLessThanOrEqual(20);
      expect(cue.startSeconds).toBeGreaterThanOrEqual(0);
      expect(cue.endSeconds).toBeLessThanOrEqual(input.durationSeconds);
      expect(cue.startSeconds < 0.5 || cue.endSeconds > 0.6).toBe(true);
    }
  });

  it("accepts optional finite nonnegative tolerance and applies it without changing defaults", () => {
    const touching = cases[0].input;
    const tolerance = (value: number | undefined) => ({ ...limits, maxCharactersPerLine: 4, maxLines: 1, synchronizationToleranceSeconds: value });
    expect(formatCaptionCues([touching], tolerance(undefined))).toEqual(formatCaptionCues([touching], tolerance(0.3)));
    expect(formatCaptionCues([touching], tolerance(0.3)).status).toBe("formatted");
    expect(formatCaptionCues([touching], tolerance(0)).status).toBe("failed");
    for (const invalid of [-0.001, NaN, Infinity]) expect(formatCaptionCues([touching], tolerance(invalid))).toMatchObject({
      status: "failed", issues: [expect.objectContaining({ message: expect.stringContaining("synchronization") })]
    });
  });

  it("requires positive intersection with its own speech even with a wide tolerance", () => {
    const options = { ...limits, maxCharactersPerLine: 4, maxLines: 1, synchronizationToleranceSeconds: 1 };
    expect(formatCaptionCues([segment(1, [[["One.", 0, 0.1]], [["Two.", 0, 0.1]]])], options).status).toBe("failed");
  });

  it("bounds early starts and late ends across neighboring speech even when distant audio is free", () => {
    // The middle cue needs 1 s, but its start cannot precede 0.7 and its end
    // cannot exceed 1.7: neighboring speech is not arbitrary spare silence.
    const bounded = segment(3, [[["One.", 0, 0.96]], [["12345678901234567890", 1, 1.4]], [["Two.", 1.44, 2]]]);
    const separate = { ...limits, maxCharactersPerLine: 20, maxLines: 1 };
    const feasible = formatCaptionCues([bounded], separate);
    expect(feasible.status).toBe("formatted");
    if (feasible.status === "formatted") {
      expect(feasible.cues[1].startSeconds).toBeGreaterThanOrEqual(0.7);
      expect(feasible.cues[1].endSeconds).toBeLessThanOrEqual(1.7);
    }
    const blocked = { ...bounded, phrases: [{ ...bounded.phrases[0],
      text: "12345678901234567890", words: [{ ...bounded.phrases[0].words![0], text: "12345678901234567890" }]
    }, ...bounded.phrases.slice(1)] };
    expect(formatCaptionCues([blocked], separate).status).toBe("failed");
  });

  it("retains missing timing, long-word and impossible-audio failures", () => {
    const input = segment(1, [[["One.", 0, 1]]]);
    expect(formatCaptionCues([{ ...input, phrases: [{ ...input.phrases[0], words: undefined }] }], limits)).toMatchObject({
      status: "failed", issues: [expect.objectContaining({ code: "missing-word-timing" })]
    });
    expect(formatCaptionCues([segment(3, [[["x".repeat(43), 0, 1]]])], limits)).toMatchObject({
      status: "failed", issues: [expect.objectContaining({ code: "word-too-long" })]
    });
    expect(formatCaptionCues([segment(0.5, [[["12345678901234567890", 0, 0.5]]])], limits).status).toBe("failed");
  });

  it("has explicit feasible millisecond witnesses independent of the allocator", () => {
    for (const { input, options, witness } of cases) {
      const words = input.phrases.flatMap((phrase) => phrase.words!);
      expect(witness).toHaveLength(words.length);
      for (const [index, [start, end]] of witness.entries()) {
        const word = words[index];
        expect(start).toBeGreaterThanOrEqual(0);
        expect(end).toBeLessThanOrEqual(input.durationSeconds);
        expect(start).toBeGreaterThanOrEqual(word.startSeconds - 0.3 - 1e-9);
        expect(start).toBeLessThanOrEqual(word.startSeconds + 0.3 + 1e-9);
        expect(end).toBeGreaterThanOrEqual(word.endSeconds - 0.3 - 1e-9);
        expect(end).toBeLessThanOrEqual(word.endSeconds + 0.3 + 1e-9);
        expect(Math.min(end, word.endSeconds) - Math.max(start, word.startSeconds)).toBeGreaterThan(0);
        expect(Math.round((end - start) * 1000)).toBeGreaterThanOrEqual(400);
        expect(end - start).toBeLessThanOrEqual(7);
        expect(word.text.length / (end - start)).toBeLessThanOrEqual(20);
        expect(word.text.length).toBeLessThanOrEqual(options.maxCharactersPerLine);
        if (index > 0) expect(Math.round(start * 1000) - Math.round(witness[index - 1][1] * 1000)).toBeGreaterThanOrEqual(40);
      }
    }
  });

  for (const { name, input, options } of cases) {
    it(name, () => {
      const original = structuredClone(input);
      const first = formatCaptionCues([input], options);
      expect(input).toEqual(original);
      expect(formatCaptionCues([input], options)).toEqual(first);
      expect(first.status).toBe("formatted");
      if (first.status !== "formatted") return;
      expect(first.cues.map((cue) => cue.text).join(" ")).toBe(input.phrases.map((phrase) => phrase.text).join(" "));
      for (const [index, cue] of first.cues.entries()) {
        expect(cue.segmentId).toBe(input.segmentId);
        expect(cue.phraseIds).toHaveLength(1);
        expect(input.phrases.some((phrase) => phrase.phraseId === cue.phraseIds[0] && phrase.text.includes(cue.text))).toBe(true);
        const words = input.phrases.find((phrase) => phrase.phraseId === cue.phraseIds[0])!.words!;
        const firstWord = words.findIndex((word) => word.text === cue.text.split(" ")[0]);
        const selected = words.slice(firstWord, firstWord + cue.text.split(" ").length);
        const speechStart = selected[0].startSeconds;
        const speechEnd = Math.max(...selected.map((word) => word.endSeconds));
        expect(cue.startSeconds).toBeLessThanOrEqual(speechStart + 0.3 + 1e-9);
        expect(cue.endSeconds).toBeGreaterThanOrEqual(speechEnd - 0.3 - 1e-9);
        expect(Math.min(cue.endSeconds, speechEnd) - Math.max(cue.startSeconds, speechStart)).toBeGreaterThan(0);
        expect(cue.lines.length).toBeLessThanOrEqual(options.maxLines);
        expect(cue.lines.every((line) => line.length <= options.maxCharactersPerLine)).toBe(true);
        expect(cue.startSeconds).toBeGreaterThanOrEqual(0);
        expect(cue.endSeconds).toBeLessThanOrEqual(input.durationSeconds);
        expect(Math.round(cue.endSeconds * 1000) - Math.round(cue.startSeconds * 1000)).toBeGreaterThanOrEqual(400);
        expect(cue.endSeconds - cue.startSeconds).toBeLessThanOrEqual(7);
        expect(cue.text.length / (cue.endSeconds - cue.startSeconds)).toBeLessThanOrEqual(20);
        if (index > 0) expect(Math.round(cue.startSeconds * 1000) - Math.round(first.cues[index - 1].endSeconds * 1000)).toBeGreaterThanOrEqual(40);
      }
      if (name.startsWith("delays")) expect(first.cues[1].startSeconds).toBeGreaterThan(1);
      if (name.startsWith("ends")) expect(first.cues[0].endSeconds).toBeLessThan(1);
    });
  }
});
