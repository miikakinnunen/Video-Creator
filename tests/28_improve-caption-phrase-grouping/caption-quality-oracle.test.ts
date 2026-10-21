import { performance } from "node:perf_hooks";
import { describe, expect, it } from "vitest";
import { formatCaptionCues, type CaptionFormatterOptions, type SpeechTimingSegment } from "../../src/index.js";

type Word = readonly [text: string, start: number, end: number];
type Display = { first: number; after: number; start: number; end: number };
const tiny: CaptionFormatterOptions = {
  maxCharactersPerLine: 6, maxLines: 1, maxCharactersPerSecond: 500,
  minimumCueDurationSeconds: 0.004, maximumCueDurationSeconds: 0.012,
  safeGapSeconds: 0.002, synchronizationToleranceSeconds: 0.003
};
function input(words: readonly Word[], duration: number, separatePhrases = false): SpeechTimingSegment {
  const groups = separatePhrases ? words.map((word) => [word]) : [words];
  return { segmentId: "oracle", audioArtifactRef: "unchanged.wav", inputAudioHash: "sha256:unchanged", durationSeconds: duration / 1000,
    phrases: groups.map((group, index) => ({ phraseId: `phrase-${index}`, text: group.map(([word]) => word).join(" "),
      startSeconds: group[0][1] / 1000, endSeconds: Math.max(...group.map((word) => word[2])) / 1000,
      confidence: 1, provenance: "forced-aligned", words: group.map(([text, start, end], i) => ({ wordId: `word-${index}-${i}`,
        text, startSeconds: start / 1000, endSeconds: end / 1000, confidence: 1, provenance: "forced-aligned" })) })) };
}

// Deliberately independent: enumerate every split and every integer endpoint;
// calculate acceptance costs here, without importing production score/windows.
function cost(words: readonly Word[], group: Display, options: CaptionFormatterOptions): number[] {
  const selected = words.slice(group.first, group.after);
  const text = selected.map(([word]) => word).join(" ");
  let natural = 0;
  for (let i = group.first + 1; i < group.after; i++) {
    const previous = words[i - 1][0].replace(/["'”’\])}]+$/u, "");
    if ([".", "?", "!"].some((mark) => previous.endsWith(mark)) || words[i][1] - words[i - 1][2] >= 500) natural++;
  }
  const final = selected[selected.length - 1][0].replace(/["'”’\])}]+$/u, "");
  return [natural, Math.max(0, (options.preferredMinimumWords ?? 5) - text.trim().split(/\s+/u).length),
    Math.max(0, (options.preferredMinimumCueDurationSeconds ?? 1) * 1000 - group.end + group.start), 1,
    [",", ";", ":"].some((mark) => final.endsWith(mark)) ? -1 : 0,
    Math.abs(group.start - selected[0][1]) + Math.abs(group.end - Math.max(...selected.map((word) => word[2])))];
}
function compare(a: readonly number[], b: readonly number[]): number {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] < b[i] ? -1 : 1;
  return 0;
}
function exhaustive(words: readonly Word[], duration: number, options: CaptionFormatterOptions): number[] | undefined {
  const memo = new Map<string, number[] | undefined>();
  const gap = Math.ceil(options.safeGapSeconds * 1000);
  const tolerance = (options.synchronizationToleranceSeconds ?? 0.3) * 1000;
  function visit(first: number, previousEnd: number): number[] | undefined {
    if (first === words.length) return [0, 0, 0, 0, 0, 0];
    const key = `${first}/${previousEnd}`;
    if (memo.has(key)) return memo.get(key);
    let best: number[] | undefined;
    for (let after = first + 1; after <= words.length; after++) {
      const text = words.slice(first, after).map(([word]) => word).join(" ");
      // Tiny fixtures deliberately have one line; this is the independent
      // capacity rule, not the production line-layout implementation.
      if (text.length > options.maxCharactersPerLine) continue;
      const speechStart = words[first][1];
      const speechEnd = Math.max(...words.slice(first, after).map((word) => word[2]));
      for (let start = 0; start <= duration; start++) {
        if (start < previousEnd + gap || start >= speechEnd || start > speechStart + tolerance ||
          start < Math.min(speechStart - tolerance, first ? words[first - 1][2] : 0)) continue;
        for (let end = start + 1; end <= duration; end++) {
          if (end <= speechStart || end < speechEnd - tolerance ||
            end > Math.max(speechEnd + tolerance, after === words.length ? duration : words[after][1]) ||
            end - start < Math.ceil(options.minimumCueDurationSeconds * 1000) ||
            end - start > Math.floor(options.maximumCueDurationSeconds * 1000) ||
            text.length / (end / 1000 - start / 1000) > options.maxCharactersPerSecond) continue;
          const tail = visit(after, end);
          if (!tail) continue;
          const total = cost(words, { first, after, start, end }, options).map((value, i) => value + tail[i]);
          if (!best || compare(total, best) < 0) best = total;
        }
      }
    }
    memo.set(key, best);
    return best;
  }
  return visit(0, -gap);
}

describe("independent exhaustive caption quality", () => {
  it("agrees on feasibility and the whole preferred score for 768 tiny schedules", () => {
    let seed = 251;
    const next = (size: number) => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return (seed >>> 16) % size; };
    let feasible = 0;
    const mismatches: unknown[] = [];
    for (let example = 0; example < 768; example++) {
      const count = example % 3 === 0 ? 4 : 3;
      const starts = Array.from({ length: count }, () => next(15)).sort((a, b) => a - b);
      const vocabulary = ["a", "b,", "c.", "d!\"", "ee"];
      const words: Word[] = starts.map((start) => [vocabulary[next(vocabulary.length)], start, start + 1 + next(7)]);
      const options = example < 256 ? tiny : { ...tiny, preferredMinimumWords: 1 + next(6),
        preferredMinimumCueDurationSeconds: [0.002, 0.007, 0.012, 0.03][next(4)] };
      const expected = exhaustive(words, 26, options);
      const actual = formatCaptionCues([input(words, 26, example % 2 === 0)], options);
      if (expected) feasible++;
      if ((actual.status === "formatted") !== !!expected) { mismatches.push({ words, options, expected, actual }); continue; }
      if (actual.status !== "formatted") continue;
      let first = 0;
      const total = [0, 0, 0, 0, 0, 0];
      expect(actual.cues.map((cue) => cue.text).join(" ")).toBe(words.map(([text]) => text).join(" "));
      for (const cue of actual.cues) {
        const after = first + cue.text.split(" ").length;
        const start = Math.round(cue.startSeconds * 1000);
        const end = Math.round(cue.endSeconds * 1000);
        const speechEnd = Math.max(...words.slice(first, after).map((word) => word[2]));
        expect(start).toBeGreaterThanOrEqual(Math.max(0, Math.min(words[first][1] - 3, first ? words[first - 1][2] : 0)));
        expect(start).toBeLessThanOrEqual(words[first][1] + 3);
        expect(start).toBeLessThan(speechEnd);
        expect(end).toBeGreaterThan(words[first][1]);
        expect(end).toBeGreaterThanOrEqual(speechEnd - 3);
        expect(end).toBeLessThanOrEqual(Math.min(26, Math.max(speechEnd + 3, after === words.length ? 26 : words[after][1])));
        expect(end - start).toBeGreaterThanOrEqual(4);
        expect(end - start).toBeLessThanOrEqual(12);
        expect(cue.text.length).toBeLessThanOrEqual(6);
        expect(cue.text.length / (cue.endSeconds - cue.startSeconds)).toBeLessThanOrEqual(500);
        const previous = actual.cues[actual.cues.indexOf(cue) - 1];
        if (previous) expect(start - Math.round(previous.endSeconds * 1000)).toBeGreaterThanOrEqual(2);
        const local = cost(words, { first, after, start, end }, options);
        local.forEach((value, i) => total[i] += value);
        expect(cue.phraseIds).toEqual(example % 2 === 0 ? Array.from({ length: after - first }, (_, i) => `phrase-${first + i}`) : ["phrase-0"]);
        first = after;
      }
      if (compare(total, expected!) !== 0) mismatches.push({ words, options, expected, total, actual });
    }
    expect(feasible).toBeGreaterThan(50);
    expect(feasible).toBeLessThan(768);
    expect(mismatches).toEqual([]);
  });

  it("checks word deficit before clause preference using independently enumerated schedules", () => {
    const words: Word[] = [["a,", 0, 3], ["b", 6, 8], ["c", 8, 10], ["d", 10, 12], ["e", 12, 14], ["f", 14, 16], ["g", 16, 18]];
    const options = { ...tiny, maxCharactersPerLine: 11, maxCharactersPerSecond: 1000, maximumCueDurationSeconds: 0.026,
      preferredMinimumCueDurationSeconds: 0.004 };
    for (const preferredMinimumWords of [1, 5]) {
      const limits = { ...options, preferredMinimumWords };
      const actual = formatCaptionCues([input(words, 26)], limits);
      expect(actual.status).toBe("formatted");
      if (actual.status !== "formatted") return;
      let first = 0;
      const score = [0, 0, 0, 0, 0, 0];
      for (const cue of actual.cues) {
        const after = first + cue.text.split(" ").length;
        cost(words, { first, after, start: Math.round(cue.startSeconds * 1000), end: Math.round(cue.endSeconds * 1000) }, limits)
          .forEach((value, i) => score[i] += value);
        first = after;
      }
      expect(score).toEqual(exhaustive(words, 26, limits));
      if (preferredMinimumWords === 1) expect(actual.cues[0].text).toBe("a,");
      else expect(actual.cues.every((cue) => cue.text.split(" ").length >= 2)).toBe(true);
    }
  });

  it("retains exact quality selection on dense continuous speech at production limits", () => {
    const words: Word[] = Array.from({ length: 512 }, (_, i) => ["word", i * 300, i * 300 + 250]);
    const options = { maxCharactersPerLine: 42, maxLines: 2, maxCharactersPerSecond: 20,
      minimumCueDurationSeconds: 0.4, maximumCueDurationSeconds: 7, safeGapSeconds: 0.04 };
    const source = input(words, 153600, true);
    const before = structuredClone(source);
    const started = performance.now();
    const result = formatCaptionCues([source], options);
    const elapsed = performance.now() - started;
    expect(result.status).toBe("formatted");
    expect(source).toEqual(before);
    if (result.status !== "formatted") return;
    expect(result.cues.map((cue) => cue.text).join(" ")).toBe(words.map(([text]) => text).join(" "));
    expect(result.cues.every((cue) => cue.text.split(" ").length >= 5)).toBe(true);
    for (const [i, cue] of result.cues.entries()) {
      expect(cue.lines.length).toBeLessThanOrEqual(2);
      expect(cue.lines.every((line) => line.length <= 42)).toBe(true);
      expect(cue.text.length / (cue.endSeconds - cue.startSeconds)).toBeLessThanOrEqual(20);
      expect(cue.endSeconds - cue.startSeconds).toBeGreaterThanOrEqual(1);
      expect(cue.endSeconds - cue.startSeconds).toBeLessThanOrEqual(7);
      if (i) expect(Math.round(cue.startSeconds * 1000) - Math.round(result.cues[i - 1].endSeconds * 1000)).toBeGreaterThanOrEqual(40);
    }
    expect(elapsed).toBeLessThan(5000);
  });
});
