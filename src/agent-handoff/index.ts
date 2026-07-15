import type {
  RenderPackageIdentity,
  RenderPackageIssueCode,
  RenderPackageUpstreamIdentities
} from "../render-package/index.js";

/**
 * Owns the public agent skill handoff data contract. It does not persist
 * files, invoke AI tools, validate artifact schemas, or mutate workspace
 * manifests; service and artifact modules own those behaviors.
 */

/** Current schema version for project-local agent handoff artifacts. */
export const agentHandoffSchemaVersion = 1;

/** Downstream task families supported by the handoff contract. */
export const agentHandoffTaskKinds = ["research-brief", "script", "storyboard", "source-claims-map", "render-package"] as const;

/** AI skill targets that can receive a project-local handoff request. */
export const agentHandoffTargetSkills = ["codex", "claude"] as const;

/** Per-task lifecycle states stored independently from imported results. */
export const agentHandoffTaskStatuses = ["pending", "running", "failed", "recovery-required", "imported"] as const;

/** Output artifact categories accepted by the handoff import contract. */
export const agentHandoffOutputTypes = ["structured-json", "markdown-companion"] as const;

/** Machine-readable validation issue codes exposed to callers and recovery flows. */
export const agentHandoffValidationIssueCodes = [
  "unsupported-task-kind",
  "unsupported-target-skill",
  "invalid-project-artifact-reference",
  "unsupported-output-type",
  "missing-output",
  "invalid-json",
  "unsupported-output",
  "output-mismatch",
  "companion-missing",
  "schema-validation-error"
] as const;

/** Request-contract diagnostics unique to manifest-owned render packages. */
export const agentHandoffRenderPackageContractIssueCodes = [
  "render-package-manifest-required",
  "render-package-manifest-mismatch",
  "render-package-output-incompatible",
  "render-package-input-unsafe"
] as const;

/** Recovery choices callers may record after failed or warning handoff states. */
export const agentHandoffRecoveryChoiceKinds = [
  "reimport",
  "retry-rerun",
  "manual-edit",
  "continue-with-warning"
] as const;

/** Supported downstream task family. */
export type AgentHandoffTaskKind = (typeof agentHandoffTaskKinds)[number];

/** Supported AI skill target. */
export type AgentHandoffTargetSkill = (typeof agentHandoffTargetSkills)[number];

/** Persisted task lifecycle state. */
export type AgentHandoffTaskStatusValue = (typeof agentHandoffTaskStatuses)[number];

/** Supported expected or imported output category. */
export type AgentHandoffOutputType = (typeof agentHandoffOutputTypes)[number];

/** Render-package request-contract issue code. */
export type AgentHandoffRenderPackageContractIssueCode =
  (typeof agentHandoffRenderPackageContractIssueCodes)[number];

/** Machine-readable validation issue code, including delegated package issues. */
export type AgentHandoffValidationIssueCode =
  | (typeof agentHandoffValidationIssueCodes)[number]
  | AgentHandoffRenderPackageContractIssueCode
  | RenderPackageIssueCode;

/** Recovery choice value recorded for failed or warning task states. */
export type AgentHandoffRecoveryChoiceKind = (typeof agentHandoffRecoveryChoiceKinds)[number];

/** Project artifact the skill needs as input context. */
export interface AgentHandoffExpectedInput {
  /** Stable input declaration identifier inside the request. */
  readonly inputId: string;
  /** Workspace manifest artifact identifier expected to exist. */
  readonly artifactId: string;
  /** Project-relative artifact path supplied to the target skill. */
  readonly path: string;
  /** Domain artifact type from the workspace manifest or caller. */
  readonly type: string;
}

/** Structured JSON output expected from a target skill. */
export interface AgentHandoffStructuredJsonOutput {
  /** Stable output declaration identifier inside the request. */
  readonly outputId: string;
  /** Discriminant for JSON outputs that can be parsed and schema-checked. */
  readonly type: "structured-json";
  /** Project-relative path where the output should be imported from or stored. */
  readonly path: string;
  /** Schema identifier used by shallow or injected validators. */
  readonly schemaId: string;
}

/** Markdown companion output expected from a target skill. */
export interface AgentHandoffMarkdownCompanionOutput {
  /** Stable output declaration identifier inside the request. */
  readonly outputId: string;
  /** Discriminant for Markdown companion artifacts. */
  readonly type: "markdown-companion";
  /** Project-relative path where the companion should be imported from or stored. */
  readonly path: string;
}

/** Output declaration accepted in a handoff request. */
export type AgentHandoffExpectedOutput =
  | AgentHandoffStructuredJsonOutput
  | AgentHandoffMarkdownCompanionOutput;

/** Persisted project-local request file for one agent handoff task. */
export interface AgentHandoffRequest {
  /** Explicit schema version for migration and compatibility checks. */
  readonly schemaVersion: typeof agentHandoffSchemaVersion;
  /** Stable task identifier used in project-local handoff paths. */
  readonly taskId: string;
  /** Supported downstream task family. */
  readonly taskKind: AgentHandoffTaskKind;
  /** AI skill target expected to perform the task. */
  readonly targetSkill: AgentHandoffTargetSkill;
  /** Input artifacts the skill should read. */
  readonly expectedInputs: readonly AgentHandoffExpectedInput[];
  /** Output artifacts the skill must produce. */
  readonly expectedOutputs: readonly AgentHandoffExpectedOutput[];
  /** Workspace manifest artifact IDs this request depends on. */
  readonly projectArtifacts: readonly string[];
  /** Optional human-readable task instructions persisted for reruns. */
  readonly instructions?: string;
  /** ISO timestamp when the request was created. */
  readonly createdAt: string;
  /** ISO timestamp when the request was last updated. */
  readonly updatedAt: string;
  /** Project-relative path to the independent status file. */
  readonly statusRef: string;
}

/** Field-level validation issue recorded for requests, imports, and recovery. */
export interface AgentHandoffValidationIssue {
  /** Machine-readable issue category for callers and recovery flows. */
  readonly code: AgentHandoffValidationIssueCode;
  /** Output declaration affected by the issue, when applicable. */
  readonly outputId?: string;
  /** Request or artifact field affected by the issue, when applicable. */
  readonly field?: string;
  /** Exact package member affected by a delegated package validation issue. */
  readonly memberPath?: string;
  /** Exact upstream capability affected by a delegated freshness issue. */
  readonly upstream?: keyof RenderPackageUpstreamIdentities;
  /** Expected bound or member identity used for recovery diagnostics. */
  readonly expectedIdentity?: string;
  /** Current observed identity used for recovery diagnostics. */
  readonly actualIdentity?: string;
  /** Human-readable diagnostic detail suitable for project inspection. */
  readonly message: string;
}

/** Validation state attached to status, result, or failed import records. */
export type AgentHandoffValidationState =
  | {
      /** Discriminant indicating the handoff artifact set is valid. */
      readonly status: "valid";
      /** Empty issue list retained for consistent caller rendering. */
      readonly issues: readonly [];
    }
  | {
      /** Discriminant indicating validation failed. */
      readonly status: "invalid";
      /** Machine-readable validation issues. */
      readonly issues: readonly AgentHandoffValidationIssue[];
    }
  | {
      /** Discriminant indicating callers chose to continue despite warnings. */
      readonly status: "warning";
      /** Warning issues retained for downstream risk visibility. */
      readonly issues: readonly AgentHandoffValidationIssue[];
    };

/** Persisted independent status file for one handoff task. */
export interface AgentHandoffStatus {
  /** Explicit schema version for migration and compatibility checks. */
  readonly schemaVersion: typeof agentHandoffSchemaVersion;
  /** Stable task identifier this status belongs to. */
  readonly taskId: string;
  /** Supported downstream task family. */
  readonly taskKind: AgentHandoffTaskKind;
  /** AI skill target expected to perform the task. */
  readonly targetSkill: AgentHandoffTargetSkill;
  /** Current task lifecycle state. */
  readonly status: AgentHandoffTaskStatusValue;
  /** ISO timestamp when the task was created. */
  readonly createdAt: string;
  /** ISO timestamp when the status was last updated. */
  readonly updatedAt: string;
  /** Latest validation state from request, import, or recovery handling. */
  readonly validation?: AgentHandoffValidationState;
  /** Recovery choice most recently recorded for this task, when present. */
  readonly recovery?: AgentHandoffRecoveryChoice;
  /** Project-relative reference to the latest result file, when present. */
  readonly latestResultRef?: string;
}

/** Imported output reference stored after successful validation. */
export interface AgentHandoffImportedOutput {
  /** Output declaration identifier this imported artifact satisfies. */
  readonly outputId: string;
  /** Supported imported output category. */
  readonly type: AgentHandoffOutputType;
  /** Project-relative path to the imported artifact. */
  readonly path: string;
  /** Stable content hash captured at import time. */
  readonly hash: string;
  /** Schema identifier for structured JSON outputs. */
  readonly schemaId?: string;
}

/** Version metadata for one imported result set. */
export interface AgentHandoffResultVersion {
  /** Monotonic result version for this task. */
  readonly version: number;
  /** ISO timestamp when this version was imported. */
  readonly importedAt: string;
  /** Project-relative reference to the versioned result file. */
  readonly resultRef: string;
  /** Whether this version is the active readable result. */
  readonly active: boolean;
}

/** Activated package identity published with a successful package handoff. */
export interface AgentHandoffRenderPackageResult {
  /** Structured output declaration that supplied the canonical manifest. */
  readonly manifestOutputId: string;
  /** Exact active identity returned by the package lifecycle boundary. */
  readonly identity: RenderPackageIdentity;
}

/** Persisted result file for one handoff task. */
export interface AgentHandoffResult {
  /** Explicit schema version for migration and compatibility checks. */
  readonly schemaVersion: typeof agentHandoffSchemaVersion;
  /** Stable task identifier this result belongs to. */
  readonly taskId: string;
  /** Supported downstream task family. */
  readonly taskKind: AgentHandoffTaskKind;
  /** AI skill target that produced the result. */
  readonly targetSkill: AgentHandoffTargetSkill;
  /** Result read state for callers. */
  readonly status: "missing" | "failed" | "recovery-required" | "imported";
  /** Imported structured JSON artifact references. */
  readonly structuredOutputs: readonly AgentHandoffImportedOutput[];
  /** Imported Markdown companion artifact references. */
  readonly markdownCompanions: readonly AgentHandoffImportedOutput[];
  /** Active result version metadata. */
  readonly version?: AgentHandoffResultVersion;
  /** Result version history retained for inspection and recovery. */
  readonly versionHistory: readonly AgentHandoffResultVersion[];
  /** Latest validation state for this result. */
  readonly validation: AgentHandoffValidationState;
  /** ISO timestamp when the active result was imported, when present. */
  readonly importedAt?: string;
  /** Previous valid result reference retained when a later import fails. */
  readonly previousValidResultRef?: string;
  /** Activated identity present only for successful render-package imports. */
  readonly renderPackage?: AgentHandoffRenderPackageResult;
}

/** Rerun guidance generated from a task request and latest validation state. */
export interface AgentHandoffRerunInstruction {
  /** Stable task identifier to rerun. */
  readonly taskId: string;
  /** Supported downstream task family. */
  readonly taskKind: AgentHandoffTaskKind;
  /** AI skill target to rerun. */
  readonly targetSkill: AgentHandoffTargetSkill;
  /** Project-relative request file reference the skill should read. */
  readonly requestRef: string;
  /** Structured JSON outputs expected from the rerun. */
  readonly expectedStructuredJsonOutputs: readonly AgentHandoffStructuredJsonOutput[];
  /** Markdown companion outputs expected from the rerun. */
  readonly expectedMarkdownCompanions: readonly AgentHandoffMarkdownCompanionOutput[];
  /** Workspace manifest artifact IDs needed as project context. */
  readonly projectArtifacts: readonly string[];
  /** Human-readable concise rerun instruction text. */
  readonly instructionText: string;
  /** Latest validation state that caused or informed the rerun, when present. */
  readonly validation?: AgentHandoffValidationState;
}

/** Recovery choice record persisted after a failed or warning handoff state. */
export interface AgentHandoffRecoveryChoice {
  /** Machine-readable recovery choice selected by a caller or operator. */
  readonly choice: AgentHandoffRecoveryChoiceKind;
  /** ISO timestamp when the recovery choice was recorded. */
  readonly recordedAt: string;
  /** Optional operator note preserved for audit and UI display. */
  readonly operatorNote?: string;
  /** Output IDs affected by this recovery choice. */
  readonly affectedOutputIds: readonly string[];
  /** Warning validation state retained when continuing despite risk. */
  readonly warningState?: AgentHandoffValidationState;
}
