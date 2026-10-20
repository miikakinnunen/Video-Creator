import { describe, expect, it } from "vitest";
import { formatCaptionCues, type CaptionFormatterOptions, type SpeechTimingSegment } from "../../src/index.js";

type Word = readonly [text: string, startMs: number, endMs: number];
const tinyOptions: CaptionFormatterOptions = {
  maxCharactersPerLine: 6, maxLines: 1, maxCharactersPerSecond: 500,
  minimumCueDurationSeconds: 0.004, maximumCueDurationSeconds: 0.012,
  safeGapSeconds: 0.002, synchronizationToleranceSeconds: 0.003
};

function input(words: readonly Word[], durationMs: number): SpeechTimingSegment {
  return {
    segmentId: "oracle", audioArtifactRef: "oracle.wav", inputAudioHash: "sha256:oracle",
    durationSeconds: durationMs / 1000,
    phrases: [{ phraseId: "phrase", text: words.map(([text]) => text).join(" "),
      startSeconds: words[0][1] / 1000, endSeconds: Math.max(...words.map((word) => word[2])) / 1000,
      confidence: 1, provenance: "forced-aligned",
      words: words.map(([text, start, end], index) => ({ wordId: `word-${index}`, text,
        startSeconds: start / 1000, endSeconds: end / 1000, confidence: 1, provenance: "forced-aligned" })) }]
  };
}

/** Exhaust all splits and integer endpoints; no production window/allocation helper. */
function exhaustive(words: readonly Word[], durationMs: number, options: CaptionFormatterOptions): boolean {
  const tolerance = options.synchronizationToleranceSeconds! * 1000;
  const gap = Math.ceil(options.safeGapSeconds * 1000);
  const memo = new Map<string, boolean>();
  function visit(offset: number, previousEnd: number): boolean {
    if (offset === words.length) return true;
    const key = `${offset}/${previousEnd}`;
    if (memo.has(key)) return memo.get(key)!;
    for (let last = offset; last < words.length; last++) {
      const text = words.slice(offset, last + 1).map(([word]) => word).join(" ");
      if (text.length > options.maxCharactersPerLine) break;
      const speechStart = words[offset][1];
      const speechEnd = Math.max(...words.slice(offset, last + 1).map((word) => word[2]));
      for (let start = 0; start <= durationMs; start++) {
        if (start < previousEnd + gap || start >= speechEnd || start > speechStart + tolerance ||
            start < Math.min(speechStart - tolerance, offset === 0 ? 0 : words[offset - 1][2])) continue;
        for (let end = start + 1; end <= durationMs; end++) {
          if (end <= speechStart || end < speechEnd - tolerance ||
              end > Math.max(speechEnd + tolerance, last + 1 === words.length ? durationMs : words[last + 1][1])) continue;
          if (end - start < Math.ceil(options.minimumCueDurationSeconds * 1000) ||
              end - start > Math.floor(options.maximumCueDurationSeconds * 1000) ||
              text.length / (end / 1000 - start / 1000) > options.maxCharactersPerSecond) continue;
          if (visit(last + 1, end)) { memo.set(key, true); return true; }
        }
      }
    }
    memo.set(key, false);
    return false;
  }
  return visit(0, -gap);
}

describe("constructive caption allocation", () => {
  it("agrees with exhaustive splits and millisecond intervals for 256 independent tiny inputs", () => {
    let state = 17;
    const next = (limit: number) => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return (state >>> 16) % limit; };
    const mismatches: unknown[] = [];
    let feasibleCount = 0;
    for (let example = 0; example < 256; example++) {
      const starts = [next(12), next(12), next(12)].sort((a, b) => a - b);
      const words: Word[] = starts.map((start) => [next(2) === 0 ? "a," : "bbb", start, start + 1 + next(6)]);
      const expected = exhaustive(words, 24, tinyOptions);
      if (expected) feasibleCount++;
      const actual = formatCaptionCues([input(words, 24)], tinyOptions);
      if ((actual.status === "formatted") !== expected) mismatches.push({ words, expected, actual });
      if (actual.status === "formatted") {
        expect(actual.cues.map((cue) => cue.text).join(" ")).toBe(words.map(([text]) => text).join(" "));
        let offset = 0;
        for (const [index, cue] of actual.cues.entries()) {
          const count = cue.text.split(" ").length;
          const group = words.slice(offset, offset + count);
          const start = Math.round(cue.startSeconds * 1000);
          const end = Math.round(cue.endSeconds * 1000);
          const speechStart = group[0][1];
          const speechEnd = Math.max(...group.map((word) => word[2]));
          expect(cue.text).toBe(group.map(([text]) => text).join(" "));
          expect(start).toBeGreaterThanOrEqual(Math.max(0, Math.min(speechStart - 3, offset === 0 ? 0 : words[offset - 1][2])));
          expect(start).toBeLessThanOrEqual(speechStart + 3);
          expect(end).toBeGreaterThanOrEqual(speechEnd - 3);
          expect(end).toBeLessThanOrEqual(Math.min(24, Math.max(speechEnd + 3, offset + count === words.length ? 24 : words[offset + count][1])));
          expect(Math.min(end, speechEnd) - Math.max(start, speechStart)).toBeGreaterThan(0);
          expect(end - start).toBeGreaterThanOrEqual(4);
          expect(end - start).toBeLessThanOrEqual(12);
          expect(cue.text.length).toBeLessThanOrEqual(6);
          expect(cue.text.length / (cue.endSeconds - cue.startSeconds)).toBeLessThanOrEqual(tinyOptions.maxCharactersPerSecond);
          if (index > 0) expect(start - Math.round(actual.cues[index - 1].endSeconds * 1000)).toBeGreaterThanOrEqual(2);
          offset += count;
        }
      }
    }
    expect(feasibleCount).toBeGreaterThan(0);
    expect(feasibleCount).toBeLessThan(256);
    expect(mismatches).toEqual([]);
  });

  it("retains the feasible suffix at a fractional-second window boundary", () => {
    const words: Word[] = [["a,", 9, 15], ["a,", 10, 14], ["a,", 11, 17]];
    // A complete witness is "a, a," at 2–12 ms, then "a," at 14–19 ms.
    expect(exhaustive(words, 24, tinyOptions)).toBe(true);
    const result = formatCaptionCues([input(words, 24)], tinyOptions);
    expect(result.status).toBe("formatted");
  });

  it("finds an exact-threshold allocation even when the first maximum-duration placement rounds over speed", () => {
    const options = { ...tinyOptions, maxCharactersPerLine: 3, minimumCueDurationSeconds: 0.006,
      maximumCueDurationSeconds: 0.006, synchronizationToleranceSeconds: 0.01 };
    const words: Word[] = [["bbb", 10, 16]];
    expect(3 / (0.011 - 0.005)).toBeGreaterThan(500);
    expect(3 / (0.012 - 0.006)).toBeLessThanOrEqual(500);
    expect(exhaustive(words, 30, options)).toBe(true);
    const result = formatCaptionCues([input(words, 30)], options);
    expect(result.status).toBe("formatted");
    if (result.status !== "formatted") return;
    for (const cue of result.cues) expect(cue.text.length / (cue.endSeconds - cue.startSeconds)).toBeLessThanOrEqual(500);
  });

  it("chooses the split with a complete suffix rather than the locally preferred display", () => {
    const words: Word[] = [["a,", 7, 8], ["bbb", 8, 9], ["a,", 10, 15]];
    // The feasible split is 0–5 ms / 7–19 ms. Extending the first cue to
    // its aligned end or merging the first two words consumes suffix slack.
    expect(exhaustive(words, 24, tinyOptions)).toBe(true);
    const result = formatCaptionCues([input(words, 24)], tinyOptions);
    expect(result.status).toBe("formatted");
    if (result.status !== "formatted") return;
    expect(result.cues.map((cue) => cue.text)).toEqual(["a,", "bbb a,"]);
  });

  it("handles 5000 dense words deterministically without search-budget or word-count cutoffs", () => {
    const words: Word[] = Array.from({ length: 5000 }, (_, index) => [index % 4 === 3 ? "word." : "word", index * 300, index * 300 + 250]);
    const options = { maxCharactersPerLine: 42, maxLines: 2, maxCharactersPerSecond: 20,
      minimumCueDurationSeconds: 0.4, maximumCueDurationSeconds: 7, safeGapSeconds: 0.04 };
    const segment = input(words, 1500000);
    const result = formatCaptionCues([segment], options);
    expect(result.status).toBe("formatted");
    expect(formatCaptionCues([segment], options)).toEqual(result);
    if (result.status !== "formatted") return;
    expect(result.cues.map((cue) => cue.text).join(" ")).toBe(segment.phrases[0].text);
    for (const [index, cue] of result.cues.entries()) {
      expect(cue.lines.length).toBeLessThanOrEqual(2);
      expect(cue.lines.every((line) => line.length <= 42)).toBe(true);
      expect(cue.text.length / (cue.endSeconds - cue.startSeconds)).toBeLessThanOrEqual(20);
      if (index > 0) expect(Math.round(cue.startSeconds * 1000) - Math.round(result.cues[index - 1].endSeconds * 1000)).toBeGreaterThanOrEqual(40);
    }
  });
});
