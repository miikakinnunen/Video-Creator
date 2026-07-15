/**
 * Owns the public approval workflow data contract. It does not persist
 * approval files, mutate workspace manifests, read artifact state, or decide
 * editorial quality; service modules own those behaviors.
 */

/** Approval stages that bind human decisions to current workflow artifacts. */
export const approvalStages = ["research_brief", "script", "storyboard", "render_package"] as const;

/** Read states returned when callers inspect approval freshness. */
export const approvalReadStatuses = ["current", "missing", "stale", "invalidated", "superseded"] as const;

/** Downstream workflow targets whose availability depends on current approvals. */
export const unlockTargets = [
  "script_generation",
  "storyboard_planning",
  "storyboard_review",
  "narration_generation",
  "subtitle_generation",
  "render_package_preparation",
  "render_preparation"
] as const;

/** Reasons recorded when approval state is intentionally invalidated or superseded. */
export const approvalInvalidationReasons = [
  "artifact-edited",
  "upstream-artifact-edited",
  "regenerate-requested",
  "manual-invalidation"
] as const;

/** Machine-readable approval validation issue codes for services and commands. */
export const approvalValidationIssueCodes = [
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
] as const;

/** Supported human approval stage. */
export type ApprovalStage = (typeof approvalStages)[number];

/** Freshness or lifecycle state returned by approval reads. */
export type ApprovalReadStatus = (typeof approvalReadStatuses)[number];

/** Downstream workflow target evaluated by unlock decisions. */
export type UnlockTarget = (typeof unlockTargets)[number];

/** Reason an approval was invalidated or superseded. */
export type ApprovalInvalidationReason = (typeof approvalInvalidationReasons)[number];

/** Machine-readable approval validation issue category. */
export type ApprovalValidationIssueCode = (typeof approvalValidationIssueCodes)[number];

/** Artifact metadata snapshot that an approval is bound to. */
export interface ApprovalArtifactMetadata {
  /** Approval stage that owns this metadata snapshot. */
  readonly stage: ApprovalStage;
  /** Stable artifact identifier from the artifact model. */
  readonly artifactId: string;
  /** Active artifact version number at approval time. */
  readonly artifactVersion: number;
  /** Deterministic active artifact content hash at approval time. */
  readonly artifactHash: string;
}

/** Active approval record stored for one approval stage. */
export interface ApprovalRecord extends ApprovalArtifactMetadata {
  /** Stable approval identifier for history and manifest references. */
  readonly approvalId: string;
  /** Human or system actor that made the approval decision. */
  readonly approver: string;
  /** ISO timestamp when the approval decision was recorded. */
  readonly approvedAt: string;
  /** Optional reviewer note retained for auditability. */
  readonly notes?: string;
}

/** Machine-readable issue returned when approval input or state is not usable. */
export interface ApprovalValidationIssue {
  /** Issue category for caller branching and recovery messaging. */
  readonly code: ApprovalValidationIssueCode;
  /** Approval stage affected by the issue, when known. */
  readonly stage?: ApprovalStage;
  /** Field path affected by the issue, when applicable. */
  readonly field?: string;
  /** Human-readable diagnostic detail suitable for project inspection. */
  readonly message: string;
}

/** Append-only audit entry for invalidated or superseded approval records. */
export interface ApprovalHistoryEntry {
  /** Stable history entry identifier. */
  readonly historyId: string;
  /** Approval stage whose record changed lifecycle state. */
  readonly stage: ApprovalStage;
  /** Non-current lifecycle state captured in history. */
  readonly status: Exclude<ApprovalReadStatus, "current" | "missing" | "stale">;
  /** Approval record that was invalidated or superseded. */
  readonly record: ApprovalRecord;
  /** Reason the record stopped unlocking downstream work. */
  readonly reason: ApprovalInvalidationReason;
  /** ISO timestamp when this history entry was recorded. */
  readonly recordedAt: string;
  /** Optional human-readable diagnostic detail for recovery surfaces. */
  readonly detail?: string;
}

/** Persisted approval state bundle for one project. */
export interface ApprovalStateFile {
  /** Explicit schema version for migration and compatibility checks. */
  readonly schemaVersion: 1;
  /** Project manifest identifier this approval state belongs to. */
  readonly projectId: string;
  /** Current approval records keyed by supported approval stage. */
  readonly activeApprovals: Partial<Record<ApprovalStage, ApprovalRecord>>;
  /** Append-only invalidated and superseded approval history. */
  readonly history: readonly ApprovalHistoryEntry[];
  /** ISO timestamp when this approval state was created. */
  readonly createdAt: string;
  /** ISO timestamp when this approval state was last updated. */
  readonly updatedAt: string;
}

/** Warning returned when a stored approval no longer matches current metadata. */
export interface StaleApprovalWarning {
  /** Approval stage whose stored approval is stale. */
  readonly stage: ApprovalStage;
  /** Metadata that was originally approved. */
  readonly approved: ApprovalArtifactMetadata;
  /** Current artifact metadata that no longer matches the approval. */
  readonly current: ApprovalArtifactMetadata;
  /** Human-readable recovery detail suitable for UI or CLI output. */
  readonly recoveryDetail: string;
}

/** Input for explicit approval invalidation after artifact changes. */
export interface InvalidateApprovalInput {
  /** Stage whose approval should be invalidated. */
  readonly stage: ApprovalStage;
  /** Reason to preserve in approval diagnostics and history. */
  readonly reason: ApprovalInvalidationReason;
  /** Actor or service that requested invalidation. */
  readonly invalidatedBy: string;
  /** ISO timestamp when invalidation was requested. */
  readonly invalidatedAt: string;
  /** Optional human-readable diagnostic detail. */
  readonly detail?: string;
}

/** Input for recording a regenerate request that supersedes approvals. */
export interface RegenerateApprovalRequest {
  /** Stage that should be regenerated. */
  readonly stage: ApprovalStage;
  /** Actor or service requesting regeneration. */
  readonly requestedBy: string;
  /** ISO timestamp when regeneration was requested. */
  readonly requestedAt: string;
  /** Reason recorded for affected approval history entries. */
  readonly reason: ApprovalInvalidationReason;
  /** Optional human-readable request note. */
  readonly notes?: string;
}

/** Read-only decision describing whether a downstream workflow target is unlocked. */
export interface StageUnlockDecision {
  /** Downstream target being evaluated. */
  readonly target: UnlockTarget;
  /** Whether all required approvals and readiness checks currently pass. */
  readonly unlocked: boolean;
  /** Approval stages required before this target may proceed. */
  readonly requiredStages: readonly ApprovalStage[];
  /** Structured blocking reasons when the target is locked. */
  readonly blockingIssues: readonly ApprovalValidationIssue[];
}
