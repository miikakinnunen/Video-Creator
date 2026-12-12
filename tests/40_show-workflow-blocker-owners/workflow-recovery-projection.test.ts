import { describe, expect, it } from "vitest";
import { projectShellWorkflow, type ShellWorkflowProjectionInput } from "../../src/backend/index.js";
import type { ReviewFlag } from "../../src/artifacts/index.js";
import type { ShellNarrationStageDto, ShellStageId } from "../../src/shared/index.js";
import { defaultScenePacingPolicy } from "../../src/timeline/scene-pacing-policy.js";
import { createReviewFlagFixture } from "../06_research-script-storyboard-artifacts/fixtures/artifact-fixtures.js";

function evidence(flags: readonly ReviewFlag[] = [], stale = false): ShellWorkflowProjectionInput {
  return {
    project: {
      projectId: "project-one", projectPath: "/workspace/one", folderName: "one", title: "Transit funding",
      source: { kind: "topic", value: "Transit funding" }, updatedAt: "2026-12-12T10:00:00Z", stageState: {}
    },
    sources: { state: "available", value: { status: "ready", readiness: {
      ready: ["source-1"], partial: [], failed: [], skipped: [], removed: [], duplicate: [],
      lowQuality: [], paywalled: [], blocked: [], activeSourceIds: ["source-1"], issueBuckets: {},
      approval: stale
        ? { status: "stale", approvedHash: "old", currentHash: "new" }
        : { status: "approved", collectionHash: "new", approver: "operator", approvedAt: "2026-12-12T10:00:00Z" }
    } } },
    artifacts: { state: "available", value: {
      status: flags.length > 0 ? "blocked" : "ready",
      unresolvedBlockingFlags: flags,
      issues: flags.map((flag) => ({ code: "invalid-review-flag", artifactKind: flag.artifactKind, message: flag.message }))
    } },
    approvals: {
      research_brief: { state: "available", value: { status: "missing", stage: "research_brief" } },
      script: { state: "available", value: { status: "missing", stage: "script" } },
      storyboard: { state: "available", value: { status: "missing", stage: "storyboard" } }
    },
    narration: { state: "empty", message: "No narration." },
    production: { state: "empty", message: "No production workflow." }
  };
}

function stage(projection: ReturnType<typeof projectShellWorkflow>, stageId: ShellStageId) {
  return projection.readiness.find((card) => card.stageId === stageId);
}

describe("editorial and Sources recovery projection", () => {
  it("reports all affected approval owners in workflow order and deduplicates their destinations", () => {
    const result = projectShellWorkflow(evidence([
      createReviewFlagFixture({ flagId: "storyboard-flag", artifactKind: "storyboard" }),
      createReviewFlagFixture({ flagId: "script-flag-1" }),
      createReviewFlagFixture({ flagId: "script-flag-2", message: "Verify the closing claim." })
    ]));
    const reviewDestinations = [
      { ownerStageId: "script", section: "review-flags" },
      { ownerStageId: "storyboard", section: "review-flags" }
    ];
    for (const stageId of ["research_brief", "script", "storyboard"] as const) {
      expect(stage(result, stageId)).toMatchObject({ status: "blocked", actionable: false, recoveryDestinations: reviewDestinations });
    }
    expect(stage(result, "research_brief")?.issues).toContainEqual(expect.objectContaining({ code: "blocked-artifact-readiness" }));
    expect(stage(result, "script")?.issues).toContainEqual(expect.objectContaining({ message: "Verify the closing claim." }));
    expect(result.lastValidStage).toBe("research_brief");
  });

  it("adds Sources recovery to every stale editorial card and clears it after reapproval", () => {
    const flags = [createReviewFlagFixture()];
    const stale = projectShellWorkflow(evidence(flags, true));
    const sourceDestination = { ownerStageId: "sources", section: "source-approval" };
    for (const stageId of ["sources", "research_brief", "script", "storyboard"] as const) {
      expect(stage(stale, stageId)).toMatchObject({ status: "stale", recoveryDestinations: expect.arrayContaining([sourceDestination]) });
    }
    expect(stale.lastValidStage).toBe("sources");
    const reapproved = projectShellWorkflow(evidence(flags));
    expect(reapproved.readiness.flatMap((card) => card.recoveryDestinations ?? [])).not.toContainEqual(sourceDestination);
    expect(stage(reapproved, "script")?.recoveryDestinations).toEqual([{ ownerStageId: "script", section: "review-flags" }]);
  });

  it("keeps generic issues and flags without a supported stage available as diagnostics", () => {
    const unknown = evidence([createReviewFlagFixture({ artifactKind: "source_claims_map" })]);
    const result = projectShellWorkflow(unknown);
    expect(stage(result, "script")).toMatchObject({ status: "blocked", actionable: false });
    expect(stage(result, "script")?.issues).toContainEqual(expect.objectContaining({ code: "blocked-artifact-readiness" }));
    expect(result.readiness.every((card) => card.recoveryDestinations === undefined)).toBe(true);

    const generic = projectShellWorkflow({ ...unknown, artifacts: { state: "available", value: {
      status: "blocked", unresolvedBlockingFlags: [], issues: [{ code: "invalid-review-flag", artifactKind: "script", message: "Flag metadata is invalid." }]
    } } });
    expect(stage(generic, "script")?.issues).toContainEqual(expect.objectContaining({ message: "Flag metadata is invalid." }));
    expect(generic.readiness.every((card) => card.recoveryDestinations === undefined)).toBe(true);
  });
});

function narration(overrides: Partial<ShellNarrationStageDto>): ShellWorkflowProjectionInput["narration"] {
  return { state: "available", value: {
    projectId: "project-one", segments: [], totalMeasuredDurationSeconds: 0, timing: { status: "missing", cueCount: 0 },
    artifacts: [], invalidations: [], issues: [], warnings: [],
    readiness: { status: "blocked", issues: [], warnings: [], audioArtifactRefs: [], subtitleExportRefs: [] },
    recommendedNextAction: "generate-audio", ...overrides
  } };
}

describe("Narration approval recovery projection", () => {
  it.each(["missing-script-approval", "stale-script-approval", "invalid-script-approval", "superseded-script-approval"] as const)(
    "directs %s during generation to Script approval", (code) => {
      const result = projectShellWorkflow({ ...evidence(), narration: narration({ issues: [{ code, message: "Review Script approval." }] }) });
      expect(stage(result, "narration_subtitles")).toMatchObject({
        status: "blocked", actionable: false, issues: [{ code, message: "Review Script approval." }],
        recoveryDestinations: [{ ownerStageId: "script", section: "editorial-approval" }]
      });
    });

  it.each(["missing-storyboard-approval", "stale-storyboard-approval"] as const)(
    "directs %s during pacing recovery to Storyboard approval", (code) => {
      const result = projectShellWorkflow({ ...evidence(), narration: narration({
        recommendedNextAction: "review-pacing-failure",
        pacing: { policy: defaultScenePacingPolicy, status: "blocked", issues: [{ code, message: "Review Storyboard approval." }] }
      }) });
      expect(stage(result, "narration_subtitles")?.recoveryDestinations).toEqual([{ ownerStageId: "storyboard", section: "editorial-approval" }]);
    });

  it("omits ownership when approval or narration evidence is unavailable or unrelated to the active recovery", () => {
    const available = evidence();
    const unavailable = { state: "unavailable", code: "dependency-unavailable", message: "Read failed." } as const;
    const storyboardIssue = { code: "stale-storyboard-approval", message: "Review storyboard evidence." };
    const scriptIssue = { code: "stale-script-approval", message: "Narration predates the current Script approval." };
    const currentScript = { state: "available", value: { status: "current", approval: {
      stage: "script", artifactId: "script", artifactHash: "sha256:script", artifactVersion: 1,
      approvalId: "approval-script", approver: "operator", approvedAt: "2026-12-12T10:00:00Z"
    } } } as const;
    for (const input of [
      { ...available, narration: unavailable },
      { ...available, narration: { state: "blocked", issues: [scriptIssue] } as const },
      { ...available, narration: narration({ issues: [{ code: "provider-not-configured", message: "Configure a provider." }] }) },
      { ...available, narration: narration({ issues: [storyboardIssue] }) },
      { ...available, approvals: { ...available.approvals, script: unavailable }, narration: narration({ issues: [scriptIssue] }) },
      { ...available, approvals: { ...available.approvals, script: currentScript }, narration: narration({ issues: [scriptIssue] }) }
    ]) {
      expect(stage(projectShellWorkflow(input), "narration_subtitles")?.recoveryDestinations).toBeUndefined();
    }
  });
});
