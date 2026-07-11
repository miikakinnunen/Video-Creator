/**
 * Verifies rich JSON, SRT, and VTT are serialized from one current cue list.
 * It does not persist files or register workspace artifacts.
 */
import { describe, expect, it } from "vitest";

import { generateSubtitleExportBundle, type FormattedCaptionCue } from "../../src/index.js";

const cues: readonly FormattedCaptionCue[] = [
  {
    cueId: "cue-hook-1",
    segmentId: "script-hook",
    phraseIds: ["phrase-hook-1"],
    index: 1,
    startSeconds: 0.1,
    endSeconds: 1.8,
    lines: ["Build first,"],
    text: "Build first,"
  },
  {
    cueId: "cue-hook-2",
    segmentId: "script-hook",
    phraseIds: ["phrase-hook-1"],
    index: 2,
    startSeconds: 1.9,
    endSeconds: 3.7,
    lines: ["then verify."],
    text: "then verify."
  }
];

describe("subtitle export bundle", () => {
  it("preserves cue identities, order, text, and times across rich JSON, SRT, and VTT", () => {
    const result = generateSubtitleExportBundle(cues, { totalAudioDurationSeconds: 4 });

    expect(result.status).toBe("generated");
    if (result.status !== "generated") return;
    const rich = JSON.parse(result.richJson) as { cues: typeof cues };
    expect(rich.cues.map((cue) => cue.cueId)).toEqual(["cue-hook-1", "cue-hook-2"]);
    expect(result.srt).toContain("1\n00:00:00,100 --> 00:00:01,800\nBuild first,");
    expect(result.srt).toContain("2\n00:00:01,900 --> 00:00:03,700\nthen verify.");
    expect(result.vtt).toContain("cue-hook-1\n00:00:00.100 --> 00:00:01.800\nBuild first,");
    expect(result.vtt).toContain("cue-hook-2\n00:00:01.900 --> 00:00:03.700\nthen verify.");
  });

  it("rejects a cue extending beyond final measured audio", () => {
    expect(generateSubtitleExportBundle(cues, { totalAudioDurationSeconds: 3.6 })).toEqual({
      status: "failed",
      issues: [{ code: "cue-outside-audio", cueId: "cue-hook-2", message: "Caption cue exceeds the final measured audio duration." }]
    });
  });
});
