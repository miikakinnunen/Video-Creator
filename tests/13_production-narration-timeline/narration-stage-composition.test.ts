import { describe, expect, it } from "vitest";

import { composeNarrationStage } from "../../src/narration/narration-stage.js";
import type { ShellNarrationStageArtifactDto } from "../../src/shared/shell-contracts.js";

const artifacts = (currentKinds: readonly ShellNarrationStageArtifactDto["kind"][]): ShellNarrationStageArtifactDto[] =>
  (["speech-timing", "rich-captions", "subtitle-srt", "subtitle-vtt", "production-timeline"] as const).map((kind) => ({
    kind,
    current: currentKinds.includes(kind),
    ...(currentKinds.includes(kind) ? { artifactRef: `artifacts/${kind}` } : {})
  }));

function input(overrides: Record<string, unknown> = {}) {
  return {
    projectId: "project-stage",
    segments: [
      {
        segmentId: "hook",
        sourceLabel: "hook",
        textPreview: "A hook.",
        status: "generated" as const,
        audioValidity: "verified" as const,
        audioArtifactRef: "artifacts/audio/hook.wav",
        durationSeconds: 2.5,
        timingQuality: "exact" as const,
        warnings: []
      }
    ],
    timing: { status: "missing" as const, cueCount: 0 },
    artifacts: artifacts([]),
    issues: [],
    warnings: [],
    ...overrides
  };
}

describe("narration stage composition", () => {
  it.each([
    ["missing audio", input({ segments: [{ ...input().segments[0], status: "pending", audioValidity: "missing", durationSeconds: undefined }] }), "generate-audio"],
    ["legacy media", input({ segments: [{ ...input().segments[0], audioValidity: "legacy" }] }), "generate-audio"],
    ["verified audio", input(), "generate-timing"],
    ["current timing", input({ timing: { status: "current", quality: "exact", cueCount: 2 }, artifacts: artifacts(["speech-timing", "rich-captions"]) }), "export-subtitles"],
    ["current exports", input({ timing: { status: "current", quality: "exact", cueCount: 2 }, artifacts: artifacts(["speech-timing", "rich-captions", "subtitle-srt", "subtitle-vtt"]) }), "generate-timeline"],
    ["current timeline", input({ timing: { status: "current", quality: "exact", cueCount: 2 }, artifacts: artifacts(["speech-timing", "rich-captions", "subtitle-srt", "subtitle-vtt", "production-timeline"]) }), "ready-for-render"]
  ])("recommends the next action for %s", (_label, snapshot, expected) => {
    expect(composeNarrationStage(snapshot).recommendedNextAction).toBe(expected);
  });

  it.each([false, true])("requires fresh narration for a stale script even with current media and timeline=%s", hasTimeline => {
    const issue = { code: "stale-script-approval", message: "Narration was generated for a different script approval.", segmentIds: ["hook"] };
    const stage = composeNarrationStage(input({
      timing: { status: "current", cueCount: 2 },
      artifacts: artifacts(["speech-timing", "rich-captions", "subtitle-srt", "subtitle-vtt", ...(hasTimeline ? ["production-timeline" as const] : [])]),
      issues: [issue]
    }));

    expect(stage.recommendedNextAction).toBe("generate-audio");
    expect(stage.readiness.status).toBe("blocked");
    expect(stage.issues).toEqual([issue]);
    expect(stage.segments[0]?.audioValidity).toBe("verified");
    expect(stage.timing.status).toBe("current");
  });

  it("summarizes measured duration, invalidations, readiness, and last success", () => {
    const stage = composeNarrationStage(input({
      timing: { status: "stale", quality: "exact", cueCount: 2 },
      artifacts: [
        ...artifacts([]),
        { kind: "subtitle-srt", current: false, invalidatedAt: "2026-07-12T09:00:00.000Z", reason: "timing-regenerated" }
      ],
      lastSuccess: { action: "generate-timing", completedAt: "2026-07-12T09:00:00.000Z" }
    }));

    expect(stage.totalMeasuredDurationSeconds).toBe(2.5);
    expect(stage.invalidations).toEqual(expect.arrayContaining([expect.objectContaining({ kind: "subtitle-srt", reason: "timing-regenerated" })]));
    expect(stage.readiness.status).toBe("stale");
    expect(stage.lastSuccess?.action).toBe("generate-timing");
  });
});
