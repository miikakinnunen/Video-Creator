/**
 * Owns reusable approval workflow fixture builders for tests. It does not
 * validate approvals, persist approval state, or encode service behavior;
 * production approval services remain the source of truth.
 */
import type {
  ApprovalArtifactMetadata,
  ApprovalHistoryEntry,
  ApprovalRecord,
  ApprovalStage,
  ApprovalStateFile,
  ApprovalValidationIssue,
  StageUnlockDecision,
  StaleApprovalWarning
} from "../../../src/approvals/index.js";

/** Stable timestamp used by approval fixtures for deterministic assertions. */
export const approvalFixtureNow = "2026-06-30T09:00:00.000Z";

/** Stable project ID used by approval workflow fixtures. */
export const approvalFixtureProjectId = "project-test";

/** Stable current research approval metadata used by approval fixtures. */
export const currentResearchApprovalMetadataFixture: ApprovalArtifactMetadata = {
  stage: "research_brief",
  artifactId: "research-brief",
  artifactVersion: 1,
  artifactHash: "sha256:research-v1"
};

/** Stable current script approval metadata used by approval fixtures. */
export const currentScriptApprovalMetadataFixture: ApprovalArtifactMetadata = {
  stage: "script",
  artifactId: "script",
  artifactVersion: 1,
  artifactHash: "sha256:script-v1"
};

/** Stable current storyboard approval metadata used by approval fixtures. */
export const currentStoryboardApprovalMetadataFixture: ApprovalArtifactMetadata = {
  stage: "storyboard",
  artifactId: "storyboard",
  artifactVersion: 1,
  artifactHash: "sha256:storyboard-v1"
};

/** Stable current render-package approval metadata used by approval fixtures. */
export const currentRenderPackageApprovalMetadataFixture: ApprovalArtifactMetadata = {
  stage: "render_package",
  artifactId: "render-package-manifest",
  artifactVersion: 1,
  artifactHash: "sha256:render-package-v1"
};

/** Current approval metadata fixtures keyed by approval stage. */
export const currentApprovalMetadataByStage: Record<ApprovalStage, ApprovalArtifactMetadata> = {
  research_brief: currentResearchApprovalMetadataFixture,
  script: currentScriptApprovalMetadataFixture,
  storyboard: currentStoryboardApprovalMetadataFixture,
  render_package: currentRenderPackageApprovalMetadataFixture
};

/** Creates current artifact metadata for a supported approval stage. */
export function createCurrentApprovalMetadataFixture(
  stage: ApprovalStage = "research_brief",
  overrides: Partial<ApprovalArtifactMetadata> = {}
): ApprovalArtifactMetadata {
  return {
    ...currentApprovalMetadataByStage[stage],
    ...overrides
  };
}

/** Creates an active approval record bound to current artifact metadata. */
export function createActiveApprovalFixture(
  stage: ApprovalStage = "research_brief",
  overrides: Partial<ApprovalRecord> = {}
): ApprovalRecord {
  const metadata = createCurrentApprovalMetadataFixture(stage);
  return {
    approvalId: `${stage}-approval-1`,
    ...metadata,
    approver: "editor@example.com",
    approvedAt: approvalFixtureNow,
    notes: `Approved ${stage}.`,
    ...overrides
  };
}

/** Creates stale approval metadata by advancing the current artifact version and hash. */
export function createStaleApprovalWarningFixture(
  stage: ApprovalStage = "research_brief",
  overrides: Partial<StaleApprovalWarning> = {}
): StaleApprovalWarning {
  const approved = createCurrentApprovalMetadataFixture(stage);
  return {
    stage,
    approved,
    current: {
      ...approved,
      artifactVersion: approved.artifactVersion + 1,
      artifactHash: `${approved.artifactHash}-changed`
    },
    recoveryDetail: `Review and approve the current ${stage} artifact before continuing.`,
    ...overrides
  };
}

/** Creates a history entry for an invalidated approval record. */
export function createInvalidatedApprovalHistoryFixture(
  stage: ApprovalStage = "research_brief",
  overrides: Partial<ApprovalHistoryEntry> = {}
): ApprovalHistoryEntry {
  return {
    historyId: `${stage}-history-1`,
    stage,
    status: "invalidated",
    record: createActiveApprovalFixture(stage),
    reason: "artifact-edited",
    recordedAt: approvalFixtureNow,
    detail: `The ${stage} artifact changed after approval.`,
    ...overrides
  };
}

/** Creates a persisted approval state bundle with one active approval by default. */
export function createApprovalStateFileFixture(overrides: Partial<ApprovalStateFile> = {}): ApprovalStateFile {
  const activeApproval = createActiveApprovalFixture("research_brief");
  return {
    schemaVersion: 1,
    projectId: approvalFixtureProjectId,
    activeApprovals: {
      research_brief: activeApproval
    },
    history: [],
    createdAt: approvalFixtureNow,
    updatedAt: approvalFixtureNow,
    ...overrides
  };
}

/** Creates a locked unlock decision fixture with a missing-approval issue by default. */
export function createLockedStageUnlockDecisionFixture(
  overrides: Partial<StageUnlockDecision> = {}
): StageUnlockDecision {
  const issue: ApprovalValidationIssue = {
    code: "missing-approval",
    stage: "research_brief",
    message: "Current research approval is required before script generation."
  };
  return {
    target: "script_generation",
    unlocked: false,
    requiredStages: ["research_brief"],
    blockingIssues: [issue],
    ...overrides
  };
}

/** Creates an unlocked stage decision fixture with no blocking issues. */
export function createUnlockedStageUnlockDecisionFixture(
  overrides: Partial<StageUnlockDecision> = {}
): StageUnlockDecision {
  return {
    target: "script_generation",
    unlocked: true,
    requiredStages: ["research_brief"],
    blockingIssues: [],
    ...overrides
  };
}
