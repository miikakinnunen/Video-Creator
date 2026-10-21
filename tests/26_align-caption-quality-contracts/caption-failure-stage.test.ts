import { describe, expect, it } from "vitest";
import { projectShellWorkflow } from "../../src/backend/workflow-projection.js";
import { composeNarrationStage, type ComposeNarrationStageInput } from "../../src/narration/narration-stage.js";

export function stageInput(overrides: Partial<ComposeNarrationStageInput> = {}): ComposeNarrationStageInput {
  return { projectId: "project-1", segments: [{ segmentId: "hook", sourceLabel: "Hook", textPreview: "One.",
    status: "generated", audioValidity: "verified", audioArtifactRef: "artifacts/narration/audio/hook.wav", durationSeconds: 2, warnings: [] }],
    timing: { status: "missing", cueCount: 0 }, artifacts: [], issues: [], warnings: [], ...overrides };
}
const failure = { code: "caption-timing-unsatisfied", message: "Caption synchronization cannot fit.", segmentId: "hook", cueId: "cue-hook-1" };
describe("caption failure stage guidance", () => {
  it("reviews durable caption failure before missing cues or historical ready artifacts", () => {
    const stage = composeNarrationStage(stageInput({ issues: [failure],
      artifacts: [{ kind: "production-timeline", current: true }],
      lastSuccess: { action: "regenerate-segment", completedAt: "2026-10-21T08:00:00Z", segmentId: "hook" } }));
    expect(stage.recommendedNextAction).toBe("review-caption-failure");
    expect(stage.readiness.status).toBe("blocked");
    expect(stage.lastSuccess?.action).toBe("regenerate-segment");
  });
  it.each(["missing", "stale"] as const)("retains timing generation for %s alignment without a caption blocker", status => {
    expect(composeNarrationStage(stageInput({ timing: { status, cueCount: 0 },
      issues: [{ code: "missing-speech-timing", message: "Generate current alignment." }] })).recommendedNextAction).toBe("generate-timing");
  });
  it("requires production audio before offering a caption retry", () => {
    expect(composeNarrationStage(stageInput({ segments: [], issues: [failure] })).recommendedNextAction).toBe("generate-audio");
  });
});

it("projects actionable review guidance instead of a raw action identifier", () => {
  const unavailable = { state: "unavailable", code: "not-configured", message: "Not used in this stage test." } as const;
  const stage = composeNarrationStage(stageInput({ issues: [failure] }));
  const projection = projectShellWorkflow({
    project: { projectId: "project-1", folderName: "project-one", projectPath: "/tmp/project-one", title: "Project One",
      source: { kind: "topic", value: "Captions" }, updatedAt: "2026-10-21T08:00:00Z", stageState: {} },
    sources: unavailable, artifacts: unavailable,
    approvals: { research_brief: unavailable, script: unavailable, storyboard: unavailable },
    narration: { state: "available", value: stage }, production: unavailable
  });
  expect(projection.readiness.find(card => card.stageId === "narration_subtitles")).toMatchObject({
    status: "blocked", summary: "Review caption failure details before retrying subtitle timing.", issues: [failure]
  });
});
