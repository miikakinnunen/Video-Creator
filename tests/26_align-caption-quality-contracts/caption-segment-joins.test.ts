import { rm } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import type { CaptionFormatterOptions } from "../../src/narration/caption-formatter.js";
import type { SpeechTimingSegment } from "../../src/narration/index.js";
import { narrationCaptionFixture } from "./fixtures/narration-caption-fixture.js";

const defaultCaptionFormatterOptions: CaptionFormatterOptions = { maxCharactersPerLine: 42, maxLines: 2, maxCharactersPerSecond: 20, minimumCueDurationSeconds: .4, maximumCueDurationSeconds: 7, safeGapSeconds: .04 };

function segment(id: string, duration: number, spans: readonly [string, number, number][]): SpeechTimingSegment {
  return { segmentId: id, audioArtifactRef: `artifacts/narration/audio/${id}.wav`, inputAudioHash: "sha256:audio", durationSeconds: duration,
    phrases: spans.map(([text, startSeconds, endSeconds], index) => ({ phraseId: `${id}-${index}`, text, startSeconds, endSeconds,
      confidence: 1, provenance: "forced-aligned", words: [{ wordId: `${id}-word-${index}`, text, startSeconds, endSeconds, confidence: 1, provenance: "forced-aligned" }] })) };
}

async function check(segments: SpeechTimingSegment[], succeeds: boolean, options: CaptionFormatterOptions = defaultCaptionFormatterOptions) {
  const original = structuredClone(segments);
  const fixture = await narrationCaptionFixture(segments, options);
  try {
    const result = await fixture.service.generateSubtitleTiming(fixture.input);
    expect(result.status).toBe(succeeds ? "generated" : "blocked");
    expect(segments).toEqual(original);
    if (result.status !== "generated") return;
    expect(result.cues.map(cue => cue.text)).toEqual(segments.flatMap(s => s.phrases.map(p => p.text)));
    let offset = 0;
    for (const source of segments) {
      for (const cue of result.cues.filter(cue => cue.segmentId === source.segmentId)) {
        const speech = source.phrases.find(p => p.text === cue.text)!;
        expect(cue.startSeconds).toBeGreaterThanOrEqual(offset);
        expect(cue.endSeconds).toBeLessThanOrEqual(offset + source.durationSeconds);
        expect(cue.startSeconds).toBeLessThan(offset + speech.endSeconds);
        expect(cue.endSeconds).toBeGreaterThan(offset + speech.startSeconds);
        expect(cue.startSeconds).toBeLessThanOrEqual(offset + speech.startSeconds + (options.synchronizationToleranceSeconds ?? .3) + 1e-12);
        expect(cue.endSeconds).toBeGreaterThanOrEqual(offset + speech.endSeconds - (options.synchronizationToleranceSeconds ?? .3) - 1e-12);
        expect(cue.text.length / (cue.endSeconds - cue.startSeconds)).toBeLessThanOrEqual(20);
        expect(Math.round((cue.endSeconds - cue.startSeconds) * 1000)).toBeGreaterThanOrEqual(Math.ceil(options.minimumCueDurationSeconds * 1000));
      }
      offset += source.durationSeconds;
    }
    for (let i = 1; i < result.cues.length; i++) {
      expect(Math.round(result.cues[i].startSeconds * 1000) - Math.round(result.cues[i - 1].endSeconds * 1000)).toBeGreaterThanOrEqual(40);
    }
    return result.cues;
  } finally { await rm(fixture.root, { recursive: true, force: true }); }
}

describe("normal timing allocation across segment joins", () => {
  it("reserves a continuation through a later cue instead of adjusting only the join pair", async () => {
    await check([segment("first", .4, [["12345678", 0, .4]]), segment("second", .88, [["abcdefgh", 0, .4], ["ijklmnop", .4, .88]])], true);
  });
  it.each([
    [.44, .4], [.4, .44], [.42, .42]
  ])("uses previous/next/shared slack %s / %s", async (first, second) => {
    await check([segment("first", first, [["12345678", 0, first]]), segment("second", second, [["abcdefgh", 0, second]])], true);
  });
  it("rejects genuine no-slack joins", async () => {
    await check([segment("first", .4, [["12345678", 0, .4]]), segment("second", .4, [["abcdefgh", 0, .4]])], false);
  });
  it("does not shorten full-span speech beyond the configured synchronization window", async () => {
    await check([segment("first", 1, [["a", 0, 1]]), segment("second", 1, [["b", 0, 1]])], false,
      { ...defaultCaptionFormatterOptions, synchronizationToleranceSeconds: 0 });
  });
  it.each([.019, .020, .021])("respects both synchronization edges at tolerance %s", async tolerance => {
    await check([segment("first", 1, [["a", 0, 1]]), segment("second", 1, [["b", 0, 1]])], tolerance >= .02,
      { ...defaultCaptionFormatterOptions, synchronizationToleranceSeconds: tolerance });
  });
  it("preserves segment membership even when phrases share an ID", async () => {
    const segments = [segment("first", .44, [["a", 0, .44]]), segment("second", .44, [["b", 0, .44]])];
    const shared = segments.map(s => ({ ...s, phrases: s.phrases.map(p => ({ ...p, phraseId: "shared" })) }));
    await check(shared, true);
  });
  it("uses fractional offsets once and solves speed on the final global clock", async () => {
    const cues = await check([segment("first", .4406, [["12345678", 0, .4]]), segment("second", .9004, [["abcdefgh", .1, .5]])], true);
    expect(cues?.[1].startSeconds).toBeGreaterThanOrEqual(.441);
    expect(cues?.[1].endSeconds).toBeLessThanOrEqual(1.341);
  });
  it.each([.439, .440, .441])("observes exact final join capacity at %s seconds", async duration => {
    await check([segment("first", .4, [["12345678", 0, .4]]), segment("second", duration, [["abcdefgh", 0, duration]])], duration >= .44);
  });
});
