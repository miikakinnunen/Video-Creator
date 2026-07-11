/**
 * Owns the public narration/subtitle data contract. It does not invoke TTS
 * providers, read project workspaces, persist files, or expose project-local
 * narration layout; service and runtime modules own those behaviors.
 */
import type { ApprovalStage } from "../approvals/index.js";
import type { ProviderId } from "../providers/provider-registry.js";

/** Current schema version for the project-local narration state bundle. */
export const narrationSchemaVersion = 2;

/** Segment generation states persisted for operator previews and readiness checks. */
export const narrationGenerationStatuses = ["pending", "generated", "failed", "stale"] as const;

/** Timing confidence values returned by TTS providers and subtitle timing. */
export const narrationTimingQualities = ["exact", "estimated"] as const;

/** Subtitle file formats exported from generated cue timing. */
export const subtitleExportFormats = ["srt", "vtt"] as const;

/** Readiness states consumed by shell UI and future render preflight callers. */
export const narrationReadinessStatuses = ["ready", "blocked", "stale", "warning"] as const;

/** Machine-readable narration/subtitle issue codes for services, UI, and render preflight. */
export const narrationValidationIssueCodes = [
  "missing-script-approval",
  "stale-script-approval",
  "invalid-script-approval",
  "superseded-script-approval",
  "provider-not-configured",
  "narration-python-missing",
  "narration-package-missing",
  "kokoro-model-missing",
  "kokoro-voices-missing",
  "kokoro-voice-missing",
  "alignment-model-missing",
  "language-tooling-missing",
  "ffprobe-missing",
  "runtime-verification-failed",
  "provider-generation-failed",
  "unknown-segment",
  "mock-audio-not-renderable",
  "legacy-metadata-audio",
  "missing-audio",
  "missing-timing",
  "missing-export",
  "unsupported-schema-version",
  "malformed-field"
] as const;

/** Persisted generation state for one script segment. */
export type NarrationGenerationStatus = (typeof narrationGenerationStatuses)[number];

/** Timing confidence attached to generated audio and subtitle cues. */
export type NarrationTimingQuality = (typeof narrationTimingQualities)[number];

/** Supported subtitle export format. */
export type SubtitleExportFormat = (typeof subtitleExportFormats)[number];

/** Overall narration/subtitle readiness value. */
export type NarrationReadinessStatus = (typeof narrationReadinessStatuses)[number];

/** Machine-readable narration validation or recovery issue category. */
export type NarrationValidationIssueCode = (typeof narrationValidationIssueCodes)[number];

/** Version metadata for one active or previous-valid narration bundle. */
export interface NarrationStateVersion {
  /** Monotonic narration state version for active persistence. */
  readonly version: number;
  /** Deterministic content hash for meaningful narration and subtitle state. */
  readonly hash: string;
  /** ISO timestamp when this version was created. */
  readonly createdAt: string;
  /** ISO timestamp when this version was last updated. */
  readonly updatedAt: string;
  /** Project-relative path to the persisted narration state bundle. */
  readonly artifactRef: string;
  /** Whether this version is the currently active readable version. */
  readonly active: boolean;
}

/** Script approval metadata that generated narration state is bound to. */
export interface NarrationScriptApprovalMetadata {
  /** Approval stage; narration requires the script stage specifically. */
  readonly stage: Extract<ApprovalStage, "script">;
  /** Stable script artifact identifier from the artifact model. */
  readonly artifactId: string;
  /** Active script artifact version approved for generation. */
  readonly artifactVersion: number;
  /** Deterministic script content hash approved for generation. */
  readonly artifactHash: string;
  /** Approval record identifier that unlocked narration generation. */
  readonly approvalId: string;
  /** ISO timestamp when the script approval was recorded. */
  readonly approvedAt: string;
}

/** Structured warning surfaced without blocking narration/subtitle readiness by itself. */
export interface NarrationWarning {
  /** Machine-readable issue category for caller branching and UI grouping. */
  readonly code: NarrationValidationIssueCode;
  /** Human-readable diagnostic or recovery detail. */
  readonly message: string;
  /** Segment affected by this warning, when applicable. */
  readonly segmentId?: string;
  /** Provider that produced this warning, when applicable. */
  readonly providerId?: ProviderId;
}

/** Structured issue returned by validation, readiness, provider, and preflight operations. */
export interface NarrationValidationIssue {
  /** Machine-readable issue category for caller branching and recovery. */
  readonly code: NarrationValidationIssueCode;
  /** Dot-delimited field path affected by malformed persisted state, when applicable. */
  readonly field?: string;
  /** Script segment affected by the issue, when applicable. */
  readonly segmentId?: string;
  /** Multiple script segments affected by a readiness or preflight issue. */
  readonly segmentIds?: readonly string[];
  /** Provider affected by the issue, when applicable. */
  readonly providerId?: ProviderId;
  /** Human-readable diagnostic detail suitable for project inspection. */
  readonly message: string;
  /** Concrete operator recovery step for runtime/configuration issues. */
  readonly remediation?: string;
  /** Repository-relative setup document for runtime/configuration issues. */
  readonly setupDocument?: string;
}

/** Persisted narration state for one script segment. */
export interface NarrationSegmentState {
  /** Stable segment identifier derived from script section identity and order. */
  readonly segmentId: string;
  /** Source script section kind or other source label used for preview grouping. */
  readonly sourceKind: string;
  /** One-based segment order used for generation and subtitle timing. */
  readonly order: number;
  /** Approved script text used to generate this segment. */
  readonly text: string;
  /** Current generation lifecycle state for this segment. */
  readonly status: NarrationGenerationStatus;
  /** Provider selected for this segment generation attempt. */
  readonly providerId?: ProviderId;
  /** Versioned portable provider provenance for generated segment state. */
  readonly providerMetadata?: NarrationProviderMetadata;
  /** Project-relative artifact reference to generated audio metadata or media. */
  readonly audioArtifactRef?: string;
  /** Duration in seconds returned by the provider and consumed by subtitle timing. */
  readonly durationSeconds?: number;
  /** Timing confidence for the generated duration. */
  readonly timingQuality?: NarrationTimingQuality;
  /** ISO timestamp when this segment was last generated. */
  readonly generatedAt?: string;
  /** Non-blocking warnings attached to this segment. */
  readonly warnings: readonly NarrationWarning[];
  /** Explicit media class and properties used by production readiness. */
  readonly media?: NarrationSegmentMedia;
  /** Guided recovery retained for mock or legacy metadata-only state. */
  readonly recovery?: NarrationSegmentRecovery;
}

/** Versioned portable provider provenance persisted without machine paths. */
export interface NarrationProviderMetadata {
  /** Provider metadata schema version. */
  readonly schemaVersion: 1;
  /** Stable provider identity. */
  readonly id: ProviderId;
  /** Installed provider version, when known. */
  readonly version?: string;
  /** Portable model identity, when applicable. */
  readonly model?: string;
  /** Voice identity, when applicable. */
  readonly voice?: string;
  /** Speech-rate multiplier, when applicable. */
  readonly speed?: number;
}

/** Explicit persisted media class for a narration segment. */
export type NarrationSegmentMedia =
  | {
      /** Verified playable media discriminant. */
      readonly kind: "verified-audio";
      /** Project-relative playable media reference. */
      readonly artifactRef: string;
      /** Independently measured duration. */
      readonly durationSeconds: number;
      /** Verified container name. */
      readonly container: string;
      /** Verified codec name. */
      readonly codec: string;
      /** Verified sample rate. */
      readonly sampleRate: number;
      /** Verified channel count. */
      readonly channels: number;
      /** Verified file byte size. */
      readonly byteSize: number;
    }
  | {
      /** Metadata-only media discriminant. */
      readonly kind: "mock-metadata" | "legacy-metadata-audio";
      /** Preserved project-relative metadata artifact reference. */
      readonly artifactRef: string;
      /** Historical estimated duration retained for inspection only. */
      readonly durationSeconds?: number;
    };

/** Guided recovery for non-renderable narration media. */
export interface NarrationSegmentRecovery {
  /** Stable operator action required to restore production readiness. */
  readonly action: "regenerate-production-audio";
  /** Specific issue explaining why regeneration is required. */
  readonly issueCode: Extract<NarrationValidationIssueCode, "mock-audio-not-renderable" | "legacy-metadata-audio">;
}

/** Preview row returned to callers without requiring project-local file paths. */
export interface NarrationSegmentPreview {
  /** Stable segment identifier derived from script section identity and order. */
  readonly segmentId: string;
  /** Human-readable source label such as a script section kind. */
  readonly sourceLabel: string;
  /** Short text preview for UI and CLI output. */
  readonly textPreview: string;
  /** Current generation lifecycle state for this segment. */
  readonly status: NarrationGenerationStatus;
  /** Provider selected for generated or attempted audio. */
  readonly providerId?: ProviderId;
  /** Project-relative artifact reference for generated audio, when present. */
  readonly audioArtifactRef?: string;
  /** Duration in seconds available for subtitle timing, when present. */
  readonly durationSeconds?: number;
  /** Timing confidence for duration metadata, when present. */
  readonly timingQuality?: NarrationTimingQuality;
  /** Issues currently blocking this segment preview from being complete. */
  readonly issues?: readonly NarrationValidationIssue[];
  /** Non-blocking warnings attached to this segment. */
  readonly warnings: readonly NarrationWarning[];
}

/** One subtitle cue derived from generated narration timing. */
export interface SubtitleCue {
  /** Stable cue identifier tied to a script segment. */
  readonly cueId: string;
  /** Narration segment that owns this cue. */
  readonly segmentId: string;
  /** One-based cue order in exported subtitle files. */
  readonly index: number;
  /** Cue start time in seconds from narration start. */
  readonly startSeconds: number;
  /** Cue end time in seconds from narration start. */
  readonly endSeconds: number;
  /** Subtitle text shown for this cue. */
  readonly text: string;
}

/** Persisted subtitle export artifact metadata. */
export interface SubtitleExportRecord {
  /** Subtitle file format represented by this export. */
  readonly format: SubtitleExportFormat;
  /** Stable workspace artifact identifier for this export. */
  readonly artifactId: string;
  /** Project-relative subtitle artifact path. */
  readonly artifactRef: string;
  /** ISO timestamp when the export file was generated. */
  readonly generatedAt: string;
  /** Number of cues included in the export. */
  readonly cueCount: number;
}

/** Complete project-local narration/subtitle state persisted atomically. */
export interface NarrationStateFile {
  /** Explicit bundle schema version for migration and compatibility checks. */
  readonly schemaVersion: typeof narrationSchemaVersion;
  /** Project manifest identifier this narration state belongs to. */
  readonly projectId: string;
  /** Current script approval metadata used to generate the state. */
  readonly scriptApproval: NarrationScriptApprovalMetadata;
  /** Segment-level narration state in script order. */
  readonly segments: readonly NarrationSegmentState[];
  /** Subtitle cues generated from current narration durations. */
  readonly cues: readonly SubtitleCue[];
  /** Subtitle export records generated from current cues. */
  readonly exports: readonly SubtitleExportRecord[];
  /** Non-blocking warnings that apply to the full narration state. */
  readonly warnings: readonly NarrationWarning[];
  /** Active version metadata, when the bundle has been persisted. */
  readonly version?: NarrationStateVersion;
  /** Previous valid versions retained for inspection and recovery. */
  readonly versionHistory: readonly NarrationStateVersion[];
  /** ISO timestamp when this narration state was created. */
  readonly createdAt: string;
  /** ISO timestamp when this narration state was last updated. */
  readonly updatedAt: string;
}

/** Successful runtime validation result for persisted narration state. */
export interface NarrationStateValidationSuccess {
  /** Discriminant indicating the narration state is safe to make active. */
  readonly valid: true;
  /** Validated complete narration state. */
  readonly state: NarrationStateFile;
  /** Empty issue list retained for consistent caller rendering. */
  readonly issues: readonly [];
}

/** Failed runtime validation result for persisted narration state. */
export interface NarrationStateValidationFailure {
  /** Discriminant indicating the narration state must not become active. */
  readonly valid: false;
  /** Machine-readable validation issues. */
  readonly issues: readonly NarrationValidationIssue[];
  /** Latest previous valid version metadata, when available for preservation. */
  readonly previousValidVersion?: NarrationStateVersion;
}

/** Runtime validation result for narration-state-shaped values. */
export type NarrationStateValidationResult = NarrationStateValidationSuccess | NarrationStateValidationFailure;

/** Result returned when checking narration/subtitle readiness for downstream stages. */
export interface NarrationReadinessResult {
  /** Overall readiness state for narration/subtitle consumers. */
  readonly status: NarrationReadinessStatus;
  /** Blocking, stale, or warning issues that explain the readiness state. */
  readonly issues: readonly NarrationValidationIssue[];
  /** Non-blocking provider or timing warnings. */
  readonly warnings: readonly NarrationWarning[];
  /** Current audio artifact references available to future render stages. */
  readonly audioArtifactRefs: readonly string[];
  /** Current subtitle export references available to future render stages. */
  readonly subtitleExportRefs: readonly string[];
}

/** Final-render preflight issue shape for narration/subtitle blockers. */
export type NarrationRenderPreflightIssue = NarrationValidationIssue;
