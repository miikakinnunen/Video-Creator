import { rm } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import { formatCaptionCues, type CaptionFormatterOptions } from "../../src/narration/caption-formatter.js";
import { generateSubtitleExportBundle } from "../../src/narration/subtitle-export-bundle.js";
import { narrationCaptionFixture, timedSegment } from "./fixtures/narration-caption-fixture.js";

export const options: CaptionFormatterOptions = { maxCharactersPerLine: 42, maxLines: 2,
  maxCharactersPerSecond: 20, minimumCueDurationSeconds: 0.4, maximumCueDurationSeconds: 7, safeGapSeconds: 0.04 };

describe("publication-compatible allocation", () => {
  it("borrows available preceding silence instead of clipping required reading time", () => {
    const result = formatCaptionCues([timedSegment("Twenty characters!!!", 1.2, 0.8)], options);
    expect(result.status).toBe("formatted");
    if (result.status !== "formatted") return;
    expect(result.cues[0].startSeconds).toBeLessThan(0.8);
    expect(result.cues[0].text.length / (result.cues[0].endSeconds - result.cues[0].startSeconds)).toBeLessThanOrEqual(20);
  });

  it("rejects genuinely impossible clipped duration instead of emitting a fast cue", () => {
    expect(formatCaptionCues([timedSegment("Twenty characters!!!", 0.5)], options).status).toBe("failed");
  });

  it("uses alternate word splits when the preferred punctuation split cannot fit", () => {
    const base = timedSegment("One, two three four.", 2);
    const segment = { ...base, phrases: [{ ...base.phrases[0], endSeconds: 1.5,
      words: base.phrases[0].words!.map((word, index) => ({ ...word,
        startSeconds: [0.1, 0.2, 0.8, 1.4][index], endSeconds: [0.2, 0.3, 0.9, 1.5][index] })) }] };
    const first = formatCaptionCues([segment], { ...options, maxCharactersPerLine: 10, maxLines: 1 });
    expect(first.status).toBe("formatted");
    expect(formatCaptionCues([segment], { ...options, maxCharactersPerLine: 10, maxLines: 1 })).toEqual(first);
    if (first.status !== "formatted") return;
    expect(first.cues.map((cue) => cue.text).join(" ")).toBe(segment.phrases[0].text);
    for (const [index, cue] of first.cues.entries()) {
      expect(cue.text.length / (cue.endSeconds - cue.startSeconds)).toBeLessThanOrEqual(20);
      if (index > 0) expect(Math.round(cue.startSeconds * 1000) - Math.round(first.cues[index - 1].endSeconds * 1000)).toBeGreaterThanOrEqual(40);
    }
  });

  it("validates reading speed on the rounded export interval", () => {
    const cue = { cueId: "edge", segmentId: "script-hook", phraseIds: ["phrase-hook"], index: 1,
      startSeconds: 0.00049, endSeconds: 0.37051, text: "1234567", lines: ["1234567"] };
    const result = generateSubtitleExportBundle([cue], { totalAudioDurationSeconds: 1 });
    expect(result.status).toBe("generated");
    if (result.status !== "generated") return;
    const rich = JSON.parse(result.richJson).cues[0];
    expect(rich.startSeconds).toBe(0);
    expect(rich.endSeconds).toBe(0.371);
    expect(generateSubtitleExportBundle([{ ...cue, startSeconds: 0.00051, endSeconds: 0.35051 }], { totalAudioDurationSeconds: 1 }).status).toBe("generated");
    expect(generateSubtitleExportBundle([{ ...cue, startSeconds: 0.00051, endSeconds: 0.35049 }], { totalAudioDurationSeconds: 1 }).status).toBe("failed");
  });

  it("rejects nonfinite and invalid custom limits without emitting cues", () => {
    for (const invalid of [{ maxCharactersPerSecond: 0 }, { maxLines: 0 }, { safeGapSeconds: -1 }, { maximumCueDurationSeconds: NaN }]) {
      expect(formatCaptionCues([timedSegment()], { ...options, ...invalid }).status).toBe("failed");
    }
  });

  it("prevents faster custom production options from escaping publication policy", async () => {
    const fixture = await narrationCaptionFixture([timedSegment()], { ...options, maxCharactersPerSecond: 40 });
    try {
      const result = await fixture.service.generateSubtitleTiming(fixture.input);
      expect(result.status).toBe("generated");
      if (result.status !== "generated") return;
      for (const cue of result.cues) expect(cue.text.length / (cue.endSeconds - cue.startSeconds)).toBeLessThanOrEqual(20);
    } finally { await rm(fixture.root, { recursive: true, force: true }); }
  });

  it("checks the final global millisecond intervals before registering generated cues", async () => {
    const first = timedSegment("A", 0.402);
    const second = { ...timedSegment(), segmentId: "script-context", audioArtifactRef: "artifacts/narration/audio/script-context.wav" };
    const fixture = await narrationCaptionFixture([first, second]);
    try {
      const result = await fixture.service.generateSubtitleTiming(fixture.input);
      if (result.status === "generated") {
        for (const cue of result.cues) expect(cue.text.length / (cue.endSeconds - cue.startSeconds)).toBeLessThanOrEqual(20);
      } else expect(result.issues.length).toBeGreaterThan(0);
    } finally { await rm(fixture.root, { recursive: true, force: true }); }
  });
});
