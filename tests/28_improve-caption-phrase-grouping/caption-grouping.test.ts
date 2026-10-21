import { describe, expect, it } from "vitest";
import { formatCaptionCues, type CaptionFormatterOptions, type SpeechTimingSegment } from "../../src/index.js";

export const limits: CaptionFormatterOptions = {
  maxCharactersPerLine: 42, maxLines: 2, maxCharactersPerSecond: 20,
  minimumCueDurationSeconds: 0.4, maximumCueDurationSeconds: 7, safeGapSeconds: 0.04
};
export type Word = readonly [string, number, number];
export function segment(durationSeconds: number, phrases: readonly (readonly Word[])[]): SpeechTimingSegment {
  return { segmentId: "grouping", audioArtifactRef: "unchanged.wav", inputAudioHash: "sha256:unchanged", durationSeconds,
    phrases: phrases.map((words, index) => ({ phraseId: `phrase-${index}`, text: words.map(([text]) => text).join(" "),
      startSeconds: words[0][1], endSeconds: Math.max(...words.map((word) => word[2])), confidence: 1, provenance: "forced-aligned",
      words: words.map(([text, startSeconds, endSeconds], i) => ({ wordId: `word-${index}-${i}`, text, startSeconds, endSeconds,
        confidence: 1, provenance: "forced-aligned" })) })) };
}
function cues(input: SpeechTimingSegment, options = limits) {
  const before = structuredClone(input);
  const result = formatCaptionCues([input], options);
  expect(input).toEqual(before);
  expect(formatCaptionCues([input], options)).toEqual(result);
  expect(result.status).toBe("formatted");
  if (result.status !== "formatted") throw new Error(JSON.stringify(result));
  expect(result.cues.map((cue) => cue.text).join(" ")).toBe(input.phrases.map((phrase) => phrase.text).join(" "));
  for (const [index, cue] of result.cues.entries()) {
    expect(cue.lines.length).toBeLessThanOrEqual(options.maxLines);
    expect(cue.lines.every((line) => line.length <= options.maxCharactersPerLine)).toBe(true);
    expect(cue.endSeconds - cue.startSeconds).toBeGreaterThanOrEqual(options.minimumCueDurationSeconds - 1e-9);
    expect(cue.endSeconds - cue.startSeconds).toBeLessThanOrEqual(options.maximumCueDurationSeconds + 1e-9);
    expect(cue.text.length / (cue.endSeconds - cue.startSeconds)).toBeLessThanOrEqual(options.maxCharactersPerSecond);
    expect(cue.startSeconds).toBeGreaterThanOrEqual(0);
    expect(cue.endSeconds).toBeLessThanOrEqual(input.durationSeconds);
    if (index) expect(Math.round(cue.startSeconds * 1000) - Math.round(result.cues[index - 1].endSeconds * 1000)).toBeGreaterThanOrEqual(40);
  }
  return result.cues;
}

describe("preferred caption grouping", () => {
  const apparatus: Word[] = "Keep three parts of the apparatus in view,".split(" ").map((text, i) => [text, 21.04 + i * 0.3, 21.29 + i * 0.3]);
  it("keeps the reported eight-word apparatus passage together with comfortable dwell", () => {
    const result = cues(segment(26, [apparatus]));
    expect(result.map((cue) => cue.text)).toEqual(["Keep three parts of the apparatus in view,"]);
    expect(result[0].endSeconds - result[0].startSeconds).toBeGreaterThanOrEqual(1);
  });
  it("crosses continuous artificial phrase boundaries and preserves ordered contributing IDs", () => {
    const result = cues(segment(26, [apparatus.slice(0, 2), apparatus.slice(2, 4), apparatus.slice(4, 6), apparatus.slice(6)]));
    expect(result.map((cue) => cue.text)).toEqual(["Keep three parts of the apparatus in view,"]);
    expect(result[0].phraseIds).toEqual(["phrase-0", "phrase-1", "phrase-2", "phrase-3"]);
  });
  it("uses available dwell instead of a needless 0.4-second flash", () => {
    const result = cues(segment(2, [[["Yes.", 0.8, 0.9]]]));
    expect(result).toHaveLength(1);
    expect(result[0].endSeconds - result[0].startSeconds).toBeGreaterThanOrEqual(1);
  });
  it("respects short sentences and substantial pauses instead of merging to meet the word target", () => {
    for (const first of ["Yes.", "Yes"]) {
      const result = cues(segment(4, [[[first, 0, 0.5]], [["Keep", 1.1, 1.5], ["watching.", 1.5, 2.1]]]));
      expect(result.map((cue) => cue.text)).toEqual([first, "Keep watching."]);
    }
  });
  it("detects sentence punctuation before closing quotation and bracket characters", () => {
    const result = cues(segment(3, [[["Yes.\")", 0, 0.7], ["Keep", 0.7, 1.1], ["watching.", 1.1, 2]]]));
    expect(result.map((cue) => cue.text)).toEqual(["Yes.\")", "Keep watching."]);
  });
  it("accepts a forced-short segment tail without a preference-only failure", () => {
    const result = cues(segment(0.4, [[["Yes.", 0, 0.4]]]));
    expect(result.map((cue) => [cue.text, cue.startSeconds, cue.endSeconds])).toEqual([["Yes.", 0, 0.4]]);
  });
  it("preserves the feasible suffix when an attractive longer prefix cannot fit", () => {
    const result = cues(segment(1.4, [[["One,", 0, 0.7], ["two", 0.7, 1.1], ["three.", 1.1, 1.4]]]),
      { ...limits, maxCharactersPerLine: 6, maxLines: 1 });
    expect(result.map((cue) => cue.text)).toEqual(["One,", "two", "three."]);
  });
  it("validates optional preferences and treats an unattainable dwell target as soft", () => {
    const input = segment(0.4, [[["Yes.", 0, 0.4]]]);
    const preferences = (values: { preferredMinimumWords?: number; preferredMinimumCueDurationSeconds?: number }) => ({ ...limits, ...values });
    for (const value of [0, -1, 1.5, Infinity, NaN]) {
      expect(formatCaptionCues([input], preferences({ preferredMinimumWords: value })).status).toBe("failed");
    }
    for (const value of [0, -1, Infinity, NaN]) {
      expect(formatCaptionCues([input], preferences({ preferredMinimumCueDurationSeconds: value })).status).toBe("failed");
    }
    expect(formatCaptionCues([input], preferences({ preferredMinimumCueDurationSeconds: 10 })).status).toBe("formatted");
    expect(formatCaptionCues([input], preferences({ preferredMinimumWords: undefined, preferredMinimumCueDurationSeconds: undefined })))
      .toEqual(formatCaptionCues([input], limits));
  });
  it("honors custom dwell preferences without changing the hard duration floor", () => {
    const input = segment(2, [[["Yes.", 0.8, 0.9]]]);
    const options = { ...limits, preferredMinimumCueDurationSeconds: 1.5 };
    const result = cues(input, options);
    expect(result[0].endSeconds - result[0].startSeconds).toBeGreaterThanOrEqual(1.5);
  });
});
