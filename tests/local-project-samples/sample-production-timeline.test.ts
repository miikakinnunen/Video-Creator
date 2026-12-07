import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { validateProductionTimeline } from "../../src/timeline/timeline-state.js";

const sampleRoot = join(process.cwd(), "Projects/path-of-exile-2-return-of-the-ancients-content");

describe("Path of Exile sample production clock", () => {
  it("keeps timing, formatted captions, manifest registrations, and final timeline duration synchronized", async () => {
    const [narration, timing, richCaptions, srt, vtt, timeline, manifest] = await Promise.all([
      readJson("artifacts/narration/active.json"),
      readJson("artifacts/narration/speech-timing.json"),
      readJson("artifacts/narration/subtitles.json"),
      readFile(join(sampleRoot, "artifacts/narration/subtitles.srt"), "utf8"),
      readFile(join(sampleRoot, "artifacts/narration/subtitles.vtt"), "utf8"),
      readJson("artifacts/production-timeline/active.json"),
      readJson("project.json")
    ]);

    expect(timing.schemaVersion).toBe(1);
    expect(timing.segments).toHaveLength(6);
    expect(timing.segments.map((segment: { segmentId: string }) => segment.segmentId)).toEqual(
      narration.segments.map((segment: { segmentId: string }) => segment.segmentId)
    );
    for (const segment of timing.segments) {
      const audio = narration.segments.find(
        (candidate: { segmentId: string }) => candidate.segmentId === segment.segmentId
      );
      expect(segment.inputAudioHash).toMatch(/^sha256:[a-f0-9]{64}$/u);
      expect(segment.durationSeconds).toBe(audio.media.durationSeconds);
      expect(segment.phrases.length).toBeGreaterThan(0);
      expect(segment.phrases.every(
        (phrase: { words?: unknown[] }) => Array.isArray(phrase.words) && phrase.words.length > 0
      )).toBe(true);
    }

    expect(richCaptions.schemaVersion).toBe(1);
    expect(richCaptions.cues.length).toBeGreaterThan(6);
    expect(new Set(richCaptions.cues.map((cue: { cueId: string }) => cue.cueId)).size).toBe(richCaptions.cues.length);
    expect(srt.match(/ --> /gu)).toHaveLength(richCaptions.cues.length);
    expect(vtt.match(/ --> /gu)).toHaveLength(richCaptions.cues.length);

    const validation = validateProductionTimeline(timeline);
    expect(validation).toEqual(expect.objectContaining({ valid: true, issues: [] }));
    const finalSceneEnd = timeline.spans.at(-1).endSeconds;
    const measuredAudioDuration = narration.segments.reduce(
      (sum: number, segment: { media: { durationSeconds: number } }) => sum + segment.media.durationSeconds,
      0
    );
    const explicitNonSpeechDuration = timeline.spans
      .filter((span: { kind: string }) => span.kind !== "spoken")
      .reduce(
        (sum: number, span: { startSeconds: number; endSeconds: number }) => sum + span.endSeconds - span.startSeconds,
        0
      );
    const tolerance = timeline.coverage.toleranceSeconds;

    expect(Math.abs(finalSceneEnd - timeline.coverage.totalDurationSeconds)).toBeLessThanOrEqual(tolerance);
    expect(Math.abs(finalSceneEnd - measuredAudioDuration - explicitNonSpeechDuration)).toBeLessThanOrEqual(tolerance);
    expect(new Set(timeline.spans.flatMap((span: { cueIds?: string[] }) => span.cueIds ?? []))).toEqual(
      new Set(richCaptions.cues.map((cue: { cueId: string }) => cue.cueId))
    );

    for (const path of [
      "artifacts/narration/speech-timing.json",
      "artifacts/narration/subtitles.json",
      "artifacts/narration/subtitles.srt",
      "artifacts/narration/subtitles.vtt",
      "artifacts/production-timeline/active.json"
    ]) {
      expect(Object.values(manifest.artifacts).some(
        (artifact: unknown) => (artifact as { path?: string }).path === path
      )).toBe(true);
    }
  });
});

async function readJson(path: string): Promise<any> {
  return JSON.parse(await readFile(join(sampleRoot, path), "utf8"));
}
