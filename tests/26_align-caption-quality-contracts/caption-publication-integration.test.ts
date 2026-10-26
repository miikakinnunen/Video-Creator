import { readFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { FormattedCaptionCue } from "../../src/narration/index.js";
import { defaultPublishCandidateQualityPolicy } from "../../src/quality/policy.js";
import { createStructuredCaptionQualityAnalyzer } from "../../src/quality/structured-caption-quality-analyzer.js";
import type { QualityAssessment, QualityPackageEvidence } from "../../src/quality/index.js";
import { createCurrentQualityPackageEvidenceFixture } from "../18_surface-production-workflow-and-quality/fixtures/quality-fixtures.js";
import { narrationCaptionFixture, timedSegment } from "./fixtures/narration-caption-fixture.js";

function visibleIntervals(text: string): number[][] {
  return [...text.matchAll(/(\d\d):(\d\d):(\d\d)[,.](\d{3}) --> (\d\d):(\d\d):(\d\d)[,.](\d{3})/g)]
    .map((match) => [1, 5].map((offset) => Number(match[offset]) * 3600 + Number(match[offset + 1]) * 60 + Number(match[offset + 2]) + Number(match[offset + 3]) / 1000));
}

describe("normal caption exports to publication quality", () => {
  it.each(["next", "previous", "both"])("uses %s cue display slack for a safe gap between full-span contiguous speech segments", async (slack) => {
    const make = (id: string, duration: number) => {
      const base = timedSegment("Twenty characters!!!", duration, 0);
      return { ...base, segmentId: id, audioArtifactRef: `artifacts/narration/audio/${id}.wav`,
        phrases: [{ ...base.phrases[0], endSeconds: duration, words: base.phrases[0].words!.map((word, index, words) => ({ ...word,
          startSeconds: index * duration / words.length, endSeconds: (index + 1) * duration / words.length })) }] };
    };
    const firstDuration = slack === "next" ? 1 : slack === "both" ? 1.02 : 2;
    const secondDuration = slack === "previous" ? 1 : slack === "both" ? 1.02 : 2;
    const fixture = await narrationCaptionFixture([make("script-hook", firstDuration), make("script-context", secondDuration)]);
    try {
      const generated = await fixture.service.generateSubtitleTiming(fixture.input);
      expect(generated.status).toBe("generated");
      if (generated.status !== "generated") throw new Error(JSON.stringify(generated.issues));
      expect(generated.cues).toHaveLength(2);
      const [first, second] = generated.cues;
      expect(Math.round(second.startSeconds * 1000) - Math.round(first.endSeconds * 1000)).toBeGreaterThanOrEqual(40);
      expect(first.startSeconds).toBeGreaterThanOrEqual(0);
      expect(first.endSeconds).toBeLessThanOrEqual(firstDuration);
      expect(second.startSeconds).toBeGreaterThanOrEqual(firstDuration);
      expect(second.endSeconds).toBeLessThanOrEqual(firstDuration + secondDuration);
      for (const cue of generated.cues) expect(cue.text.length / (cue.endSeconds - cue.startSeconds)).toBeLessThanOrEqual(20);
      expect((await fixture.service.exportSubtitles(fixture.input)).status).toBe("exported");
      expect((await fixture.service.readReadiness(fixture.input)).status).toBe("ready");
    } finally { await rm(fixture.root, { recursive: true, force: true }); }
  });

  it("returns a durable linked failure when a segment boundary has no safe-gap slack", async () => {
    const segments = [timedSegment("A", 0.4),
      { ...timedSegment("Twenty characters!!!", 1, 0), segmentId: "script-context", audioArtifactRef: "artifacts/narration/audio/script-context.wav" }];
    const fixture = await narrationCaptionFixture(segments);
    try {
      expect(await fixture.service.generateSubtitleTiming(fixture.input)).toMatchObject({ status: "blocked", issues: [{
        code: "caption-timing-unsatisfied", cueId: expect.any(String), segmentId: "script-context",
        message: expect.stringContaining("safe gap"), remediation: expect.any(String)
      }] });
      expect((await fixture.restart().readReadiness(fixture.input)).status).toBe("blocked");
    } finally { await rm(fixture.root, { recursive: true, force: true }); }
  });

  it("allocates real spare milliseconds after global offsets and keeps all export formats analyzer-compatible", async () => {
    const text = "Careful punctuation, keeps every 😀 sentence clear and readable.";
    const segments = [timedSegment("A", 0.402),
      { ...timedSegment(), segmentId: "script-context", audioArtifactRef: "artifacts/narration/audio/script-context.wav" },
      { ...timedSegment(text, 7), segmentId: "script-main-points", audioArtifactRef: "artifacts/narration/audio/script-main-points.wav" }];
    const fixture = await narrationCaptionFixture(segments);
    try {
      const generated = await fixture.service.generateSubtitleTiming(fixture.input);
      expect(generated.status, JSON.stringify(generated)).toBe("generated");
      if (generated.status !== "generated") throw new Error(JSON.stringify(generated.issues));
      expect((await fixture.service.exportSubtitles(fixture.input)).status).toBe("exported");
      expect((await fixture.service.readReadiness(fixture.input)).status).toBe("ready");
      const directory = join(fixture.projectPath, "artifacts/narration");
      const rich: { cues: FormattedCaptionCue[] } = JSON.parse(await readFile(join(directory, "subtitles.json"), "utf8"));
      const srt = await readFile(join(directory, "subtitles.srt"), "utf8");
      const vtt = await readFile(join(directory, "subtitles.vtt"), "utf8");
      const intervals = rich.cues.map((cue) => [cue.startSeconds, cue.endSeconds]);
      expect(visibleIntervals(srt)).toEqual(intervals);
      expect(visibleIntervals(vtt)).toEqual(intervals);
      expect(rich.cues.map((cue) => cue.text).join(" ")).toBe(segments.map((segment) => segment.phrases[0].text).join(" "));
      expect(rich.cues.some((cue) => cue.lines.length === 2)).toBe(true);
      for (const [index, cue] of rich.cues.entries()) {
        expect(cue.lines.length).toBeLessThanOrEqual(2);
        expect(cue.lines.every((line) => line.length <= 42)).toBe(true);
        expect(srt).toContain(cue.lines.join("\n"));
        expect(vtt).toContain(cue.lines.join("\n"));
        if (index > 0) expect(Math.round(cue.startSeconds * 1000) - Math.round(rich.cues[index - 1].endSeconds * 1000)).toBeGreaterThanOrEqual(40);
      }
      expect(rich.cues[1].startSeconds).toBeGreaterThanOrEqual(0.402);
      expect(rich.cues[1].endSeconds).toBeLessThanOrEqual(3.402);
      const assessment: QualityAssessment = { schemaVersion: 1, projectId: fixture.input.projectId,
        assessmentId: "caption-publication", status: "running", input: createCurrentQualityPackageEvidenceFixture() as unknown as QualityPackageEvidence,
        policyId: defaultPublishCandidateQualityPolicy.policyId, queuedAt: "2026-10-15T00:00:00.000Z", issues: [] };
      const analyzer = createStructuredCaptionQualityAnalyzer({ inputReader: { read: async () => ({ status: "available", value: {
        cues: rich.cues.map((cue) => ({ ...cue, captionId: "captions", sceneId: "scene" })),
        captionRegions: [{ regionId: "region", captionId: "captions", bounds: { x: 0.1, y: 0.75, width: 0.8, height: 0.15 } }]
      } }) } });
      expect(await analyzer.analyze({ assessment, policy: defaultPublishCandidateQualityPolicy })).toMatchObject({
        status: "completed", measurements: [{ status: "passed", value: { coverageRatio: 1 } }], findings: []
      });
    } finally { await rm(fixture.root, { recursive: true, force: true }); }
  });
});
