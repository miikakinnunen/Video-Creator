import { readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { formatCaptionCues, type CaptionFormatterOptions, type CaptionFormattingIssue } from "../../src/narration/caption-formatter.js";
import type { SpeechTimingSegment } from "../../src/narration/index.js";
import { narrationCaptionFixture, timedSegment } from "./fixtures/narration-caption-fixture.js";

const limits = { maxCharactersPerLine: 42, maxLines: 2, maxCharactersPerSecond: 20,
  minimumCueDurationSeconds: .4, maximumCueDurationSeconds: 7, safeGapSeconds: .04 };
function single(text: string, durationSeconds: number, id = "script-hook"): SpeechTimingSegment {
  const base = timedSegment(text, durationSeconds, 0);
  return { ...base, segmentId: id, audioArtifactRef: `artifacts/narration/audio/${id}.wav`,
    phrases: [{ ...base.phrases[0], text, startSeconds: 0, endSeconds: durationSeconds,
      words: [{ wordId: `${id}-word`, text, startSeconds: 0, endSeconds: durationSeconds, confidence: 1, provenance: "forced-aligned" }] }] };
}
function failure(segments: SpeechTimingSegment[], options: CaptionFormatterOptions = limits): CaptionFormattingIssue {
  const result = formatCaptionCues(segments, options);
  expect(result.status).toBe("failed");
  if (result.status !== "failed") throw new Error("Expected constrained caption evidence");
  return result.issues[0];
}

describe("constrained caption failure evidence", () => {
  it("reports the blocked content's window and required duration, without counting later segments", () => {
    const issue = failure([single("One.", .2), single("Twenty characters!!!", 3, "script-context")]);
    expect(issue).toMatchObject({ code: "timing-limits-unsatisfied", segmentId: "script-hook",
      cueId: "cue-script-hook-1", measuredDurationSeconds: .2, requiredDurationSeconds: .4,
      message: expect.stringContaining('"One."') });
    expect(issue.remediation).toContain("upstream");
    expect(issue.remediation).toMatch(/unchanged.*retry|retry.*unchanged/i);
    expect(issue.remediation).not.toMatch(/^Regenerate speech timing/);
  });
  it("does not turn a safe-gap/synchronization conflict into an invented duration deficit", () => {
    const issue = failure([single("One.", 1), single("Two.", 1, "script-context")], { ...limits, synchronizationToleranceSeconds: 0 });
    expect(issue).toMatchObject({ segmentId: "script-context", message: expect.stringMatching(/synchronization.*safe gap|safe gap.*synchronization/i) });
    expect(issue.measuredDurationSeconds).toBeUndefined();
    expect(issue.requiredDurationSeconds).toBeUndefined();
    expect(issue.remediation).toMatch(/review/i);
  });
  it("keeps a layout blocker free of unrelated duration measurements", () => {
    const issue = failure([single("unbreakableword", 3)], { ...limits, maxCharactersPerLine: 5 });
    expect(issue).toMatchObject({ code: "word-too-long", message: expect.stringMatching(/line|layout/i), remediation: expect.stringContaining("upstream") });
    expect(issue.measuredDurationSeconds).toBeUndefined();
    expect(issue.requiredDurationSeconds).toBeUndefined();
  });
  it("measures the configured maximum duration against only the constrained word", () => {
    const issue = failure([single("abcdefghij", 3)], { ...limits, maxCharactersPerSecond: 1, maximumCueDurationSeconds: 2 });
    expect(issue).toMatchObject({ measuredDurationSeconds: 2, requiredDurationSeconds: 10, message: expect.stringContaining('"abcdefghij"') });
  });
  it("does not label an out-of-audio export as a readable-duration deficit", async () => {
    const fixture = await narrationCaptionFixture([timedSegment()]);
    try {
      expect((await fixture.service.generateSubtitleTiming(fixture.input)).status).toBe("generated");
      const path = join(fixture.projectPath, "artifacts/narration/subtitles.json");
      const rich = JSON.parse(await readFile(path, "utf8"));
      rich.cues[0].endSeconds = 4;
      await writeFile(path, JSON.stringify(rich));
      const result = await fixture.service.exportSubtitles(fixture.input);
      expect(result).toMatchObject({ status: "blocked", issues: [{ message: expect.stringMatching(/audio duration/i) }] });
      if (result.status !== "blocked") throw new Error("Expected export bound evidence");
      expect(result.issues[0].measuredDurationSeconds).toBeUndefined();
      expect(result.issues[0].requiredDurationSeconds).toBeUndefined();
      expect(result.issues[0].remediation).toMatch(/review/i);
    } finally { await rm(fixture.root, { recursive: true, force: true }); }
  });
  it("distinguishes missing word alignment from bounded allocation failure through the narration service", async () => {
    const missing = single("One.", 1);
    const segments = [{ ...missing, phrases: missing.phrases.map(phrase => ({ ...phrase, words: undefined })) }];
    const fixture = await narrationCaptionFixture(segments);
    try {
      const result = await fixture.service.generateSubtitleTiming(fixture.input);
      expect(result).toMatchObject({ status: "blocked", issues: [{ segmentId: "script-hook", message: expect.stringMatching(/word timing/i), remediation: expect.stringMatching(/word.*alignment/i) }] });
      if (result.status !== "blocked") throw new Error("Expected missing alignment evidence");
      expect(result.issues[0].measuredDurationSeconds).toBeUndefined();
      expect(result.issues[0].requiredDurationSeconds).toBeUndefined();
      const repeated = await fixture.restart().readReadiness(fixture.input);
      expect(repeated).toMatchObject({ status: "blocked", issues: result.issues });
    } finally { await rm(fixture.root, { recursive: true, force: true }); }
  });
});
