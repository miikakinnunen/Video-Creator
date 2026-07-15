/**
 * Verifies the public approval workflow data contract and deterministic
 * fixtures. These tests protect the shape later services, command entrypoints,
 * frontend callers, and render gates consume without owning persistence.
 */
import { describe, expect, it } from "vitest";

import {
  approvalInvalidationReasons,
  approvalReadStatuses,
  approvalStages,
  approvalValidationIssueCodes,
  unlockTargets
} from "../../src/approvals/index.js";
import type {
  ApprovalHistoryEntry,
  ApprovalRecord,
  ApprovalStage,
  ApprovalValidationIssue,
  RegenerateApprovalRequest,
  StageUnlockDecision,
  StaleApprovalWarning
} from "../../src/approvals/index.js";
import {
  approvalFixtureProjectId,
  createActiveApprovalFixture,
  createApprovalStateFileFixture,
  createCurrentApprovalMetadataFixture,
  createInvalidatedApprovalHistoryFixture,
  createLockedStageUnlockDecisionFixture,
  createStaleApprovalWarningFixture,
  createUnlockedStageUnlockDecisionFixture
} from "./fixtures/approval-fixtures.js";

describe("approval model foundation", () => {
  it("exports approval workflow constants and public record shapes", () => {
    const stage: ApprovalStage = "research_brief";
    const record: ApprovalRecord = {
      approvalId: "approval-1",
      stage,
      artifactId: "research-brief",
      artifactVersion: 1,
      artifactHash: "sha256:research-v1",
      approver: "editor@example.com",
      approvedAt: "2026-06-30T09:00:00.000Z",
      notes: "Approved for script generation."
    };
    const issue: ApprovalValidationIssue = {
      code: "stale-artifact-version",
      stage,
      field: "artifactVersion",
      message: "Approval artifact version must match the current artifact version."
    };
    const historyEntry: ApprovalHistoryEntry = {
      historyId: "history-1",
      stage,
      status: "superseded",
      record,
      reason: "regenerate-requested",
      recordedAt: "2026-06-30T09:05:00.000Z",
      detail: "Research will be regenerated."
    };
    const warning: StaleApprovalWarning = {
      stage,
      approved: {
        stage,
        artifactId: record.artifactId,
        artifactVersion: record.artifactVersion,
        artifactHash: record.artifactHash
      },
      current: {
        stage,
        artifactId: record.artifactId,
        artifactVersion: 2,
        artifactHash: "sha256:research-v2"
      },
      recoveryDetail: "Review and approve the current research brief before generating a script."
    };
    const regenerate: RegenerateApprovalRequest = {
      stage,
      requestedBy: "editor@example.com",
      requestedAt: "2026-06-30T09:10:00.000Z",
      reason: "regenerate-requested",
      notes: "Need a tighter source summary."
    };
    const unlock: StageUnlockDecision = {
      target: "script_generation",
      unlocked: false,
      requiredStages: ["research_brief"],
      blockingIssues: [issue]
    };

    expect(approvalStages).toEqual(["research_brief", "script", "storyboard", "render_package"]);
    expect(approvalReadStatuses).toEqual(["current", "missing", "stale", "invalidated", "superseded"]);
    expect(unlockTargets).toEqual([
      "script_generation",
      "storyboard_planning",
      "storyboard_review",
      "narration_generation",
      "subtitle_generation",
      "render_package_preparation",
      "render_preparation"
    ]);
    expect(approvalInvalidationReasons).toEqual([
      "artifact-edited",
      "upstream-artifact-edited",
      "regenerate-requested",
      "manual-invalidation"
    ]);
    expect(approvalValidationIssueCodes).toEqual([
      "unsupported-approval-stage",
      "missing-required-field",
      "metadata-unavailable",
      "blocked-artifact-readiness",
      "stale-artifact-readiness",
      "stale-artifact-version",
      "mismatched-artifact-hash",
      "missing-approval",
      "stale-approval",
      "invalidated-approval",
      "superseded-approval"
    ]);
    expect(historyEntry.record).toEqual(record);
    expect(warning.current.artifactVersion).toBe(2);
    expect(regenerate.reason).toBe("regenerate-requested");
    expect(unlock.blockingIssues).toEqual([issue]);
  });

  it("provides deterministic approval fixtures for current, stale, invalidated, and unlock states", () => {
    const currentMetadata = createCurrentApprovalMetadataFixture("script");
    const activeApproval = createActiveApprovalFixture("script");
    const staleWarning = createStaleApprovalWarningFixture("script");
    const invalidated = createInvalidatedApprovalHistoryFixture("script");
    const stateFile = createApprovalStateFileFixture({
      activeApprovals: {
        script: activeApproval
      },
      history: [invalidated]
    });
    const locked = createLockedStageUnlockDecisionFixture();
    const unlocked = createUnlockedStageUnlockDecisionFixture();

    expect(currentMetadata).toEqual({
      stage: "script",
      artifactId: "script",
      artifactVersion: 1,
      artifactHash: "sha256:script-v1"
    });
    expect(activeApproval.approvalId).toBe("script-approval-1");
    expect(staleWarning.current.artifactVersion).toBe(2);
    expect(invalidated.status).toBe("invalidated");
    expect(stateFile.projectId).toBe(approvalFixtureProjectId);
    expect(stateFile.activeApprovals.script).toEqual(activeApproval);
    expect(locked.unlocked).toBe(false);
    expect(locked.blockingIssues[0].code).toBe("missing-approval");
    expect(unlocked.unlocked).toBe(true);
    expect(unlocked.blockingIssues).toEqual([]);
  });
});
