/**
 * Owns the public narration/subtitle data contract. It does not invoke TTS
 * providers, read project workspaces, persist files, or expose project-local
 * narration layout; service and runtime modules own those behaviors.
 */
import type { NumericSpeechIssueDetails } from "../shared/numeric-speech-issues.js";
import type { ApprovalStage } from "../approvals/index.js";
import type { ProviderId } from "../providers/provider-registry.js";
import type { PartitionFailureReason } from "./caption-correspondence-windows.js";

/** Current schema version for the project-local narration state bundle. */
export const narrationSchemaVersion = 2;

/** Segment generation states persisted for operator previews and readiness checks. */
export const narrationGenerationStatuses = ["pending", "generated", "failed", "stale"] as const;

/** Timing confidence values returned by TTS providers and subtitle timing. */
export const narrationTimingQualities = ["exact", "estimated"] as const;

/** Subtitle file formats exported from generated cue timing. */
export const subtitleExportFormats = ["srt", "vtt"] as const;

/** Current persisted production speech-timing schema version. */
export const speechTimingSchemaVersion = 1;

/** Evidence sources allowed for production speech phrase and word timing. */
export const speechTimingProvenances = ["provider-native", "transcribed", "forced-aligned", "estimated"] as const;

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
  "caption-timing-unsatisfied",
  "caption-correspondence-unresolved",
  "caption-storage-failed",
  "numeric-choice-stale",
  "numeric-pronunciation-required",
  "numeric-expression-unsupported",
  "numeric-semantic-conflict",
  "numeric-runtime-unavailable",
  "numeric-storage-failed",
  "numeric-preview-unavailable",
  "unsupported-schema-version",
  "malformed-field"
] as const;

/** Persisted generation state for one script segment. */
export type NarrationGenerationStatus = (typeof narrationGenerationStatuses)[number];

/** Timing confidence attached to generated audio and subtitle cues. */
export type NarrationTimingQuality = (typeof narrationTimingQualities)[number];

/** Supported subtitle export format. */
export type SubtitleExportFormat = (typeof subtitleExportFormats)[number];

/** Evidence source used to establish one speech time range. */
export type SpeechTimingProvenance = (typeof speechTimingProvenances)[number];

/** One word-level range within an aligned speech phrase. */
export interface SpeechTimingWord {
  /** Stable identity retained across serialization and caption formatting. */
  readonly wordId: string;
  /** Approved lexical content represented by this range. */
  readonly text: string;
  /** Inclusive word start in seconds relative to its segment audio. */
  readonly startSeconds: number;
  /** Exclusive word end in seconds relative to its segment audio. */
  readonly endSeconds: number;
  /** Normalized alignment confidence from zero through one. */
  readonly confidence: number;
  /** Evidence source used to establish this word range. */
  readonly provenance: SpeechTimingProvenance;
}

/** One phrase-level range produced from verified narration audio. */
export interface SpeechTimingPhrase {
  /** Stable identity used by formatted cues and the production timeline. */
  readonly phraseId: string;
  /** Approved lexical content represented by this range. */
  readonly text: string;
  /** Inclusive phrase start in seconds relative to its segment audio. */
  readonly startSeconds: number;
  /** Exclusive phrase end in seconds relative to its segment audio. */
  readonly endSeconds: number;
  /** Normalized alignment confidence from zero through one. */
  readonly confidence: number;
  /** Evidence source used to establish this phrase range. */
  readonly provenance: SpeechTimingProvenance;
  /** Optional word detail retained independently from caption line layout. */
  readonly words?: readonly SpeechTimingWord[];
}

/** Production speech timing bound to one independently verified audio file. */
export interface SpeechTimingSegment {
  /** Narration segment identity shared with approved script-derived state. */
  readonly segmentId: string;
  /** Portable verified-audio artifact reference used during alignment. */
  readonly audioArtifactRef: string;
  /** Content hash that makes superseded audio timing detectably stale. */
  readonly inputAudioHash: string;
  /** Independently measured audio duration that bounds every time range. */
  readonly durationSeconds: number;
  /** Ordered phrase timing produced for this segment. */
  readonly phrases: readonly SpeechTimingPhrase[];
}

/** Presentational caption cue derived from, but not replacing, speech timing. */
export interface FormattedCaptionCue {
  /** Stable cue identity shared by rich JSON, SRT, VTT, and timeline links. */
  readonly cueId: string;
  /** Narration segment whose timing bounds this cue. */
  readonly segmentId: string;
  /** Ordered source phrase identities represented by this cue. */
  readonly phraseIds: readonly string[];
  /** Effective-unit provenance when allocation consumes a validated v3 stream.
   * Span IDs refer to outer support only; they confer no internal word timing.
   */
  readonly unitIds?: readonly string[];
  readonly sourceWordIds?: readonly string[];
  readonly replacementSpanIds?: readonly string[];
  /** One-based global cue order used by subtitle serializers. */
  readonly index: number;
  /** Inclusive cue start in seconds relative to its segment audio. */
  readonly startSeconds: number;
  /** Exclusive cue end in seconds relative to its segment audio. */
  readonly endSeconds: number;
  /** Formatter-produced display lines retained for rich output. */
  readonly lines: readonly string[];
  /** Plain cue text shared by SRT and VTT output. */
  readonly text: string;
}

/** Portable alignment engine identity persisted without machine-local paths. */
export interface SpeechTimingEngineProvenance {
  /** Stable alignment or transcription engine identity. */
  readonly engine: string;
  /** Portable model identity. */
  readonly model: string;
  /** Pinned model revision used to make timing reproducible. */
  readonly modelRevision: string;
  /** Language code used by the alignment engine. */
  readonly language: string;
}

/** One auditable correction of intended caption wording, never measured timing. */
export interface SpeechTimingCorrection {
  readonly segmentId: string;
  readonly phraseId: string;
  readonly wordId: string;
  readonly observedText: string;
  readonly approvedText: string;
  readonly startSeconds: number;
  readonly endSeconds: number;
  readonly contextWordIds: readonly string[];
  /** Required by algorithm 2; absent in legacy algorithm-1 correction proof. */
  readonly basis?: "exact-spelling" | "reviewed-spelling" | "sentence-start" | "interior" | "sentence-end";
  /** Approved lexical token index, required by algorithm 2. */
  readonly approvedTokenIndex?: number;
  readonly inferredSentenceBreaks?: readonly CaptionSentenceBreak[];
}
/** Frozen schema-1 proof interpreted only by its original algorithm. */
export interface LegacySpeechTimingReconciliation {
  readonly schemaVersion: 1;
  readonly algorithmVersion: 1 | 2;
  readonly rawTimingHash: string;
  readonly approvedTextHash: string;
  readonly corrections: readonly SpeechTimingCorrection[];
}

/** Half-open indices into the exact approved section string and lexical stream.
 * Character offsets use JavaScript UTF-16 indices, before normalization.
 */
export interface ApprovedCaptionRange {
  readonly tokenStart: number;
  readonly tokenEnd: number;
  readonly characterStart: number;
  readonly characterEnd: number;
}

/** An exact original lexical anchor; never a corrected caption token. */
export interface CaptionSpanAnchor {
  readonly wordId: string;
  readonly phraseId: string;
  readonly approvedTokenIndex: number;
  readonly observedTokenIndex: number;
}

/** A script break placed between two original measurements. The character
 * index points to the sentence punctuation in the approved segment.
 */
export interface CaptionSentenceBreak {
  readonly approvedTokenIndex: number;
  readonly approvedCharacterIndex: number;
  readonly before: { readonly wordId: string; readonly phraseId: string; readonly endSeconds: number };
  readonly after: { readonly wordId: string; readonly phraseId: string; readonly startSeconds: number };
  readonly anchors: readonly CaptionSpanAnchor[];
}

/** Original unresolved passage. Candidate context describes raw evidence, not
 * accepted correction authority. Optional times are absent without support.
 */
export interface CaptionCorrespondenceConflict {
  readonly approvedRange: ApprovedCaptionRange;
  readonly approvedText: string;
  readonly observedText: string;
  readonly sourceWordIds: readonly string[];
  readonly sourcePhraseIds: readonly string[];
  readonly beforeAnchors: readonly CaptionSpanAnchor[];
  readonly afterAnchors: readonly CaptionSpanAnchor[];
  readonly startSeconds?: number;
  readonly endSeconds?: number;
  readonly reason: string;
  readonly sentenceBreakCandidate?: CaptionSentenceBreak;
}

/** Versioned policy identity is part of proof, not operator-tunable settings. */
export interface AnchoredCaptionSpanPolicy {
  /** Absent in historical v3 proofs: keep their original strict gap policy. */
  readonly missingArticleSupport?: "following-measured-word-v1";
  /** Records a substitution supported by a whole two-word measurement. */
  readonly bundledSubstitutionSupport?: "whole-measured-word-v1";
  /** Allows exact anchors beyond a verified numeric expression. */
  readonly numericAnchorContext?: "verified-expression-v1";
  /** Joins two short conflicts separated by an exact measured connector. */
  readonly nearbyConflictSupport?: "exact-connector-v1";
  /** Absent in earlier proofs, which retain their original punctuation checks. */
  readonly sentenceBreakSupport?: "original-measured-context-v1";
  /** Replays original sentence ownership and measured support for edge removals. */
  readonly sentenceEdgeRemovalSupport?: "original-measured-word-v1";
  /** Allows grouped pronunciation to use a hyphen split proved by the original phrase. */
  readonly groupedHyphenSupport?: "original-phrase-v1";
  readonly maxConflictTokens: 4;
  readonly maxSupportSeconds: 3;
  readonly minimumOriginalAnchors: 4;
  readonly anchorWindowTokens: 8;
}

/** Common source-clock support for an indivisible effective unit.
 * IDs refer to immutable raw measurements; unitId is not a measured word ID.
 */
export interface EffectiveCaptionUnitSupport {
  readonly unitId: string;
  readonly segmentId: string;
  readonly text: string;
  readonly approvedRange: ApprovedCaptionRange;
  readonly sourceWordIds: readonly string[];
  readonly sourcePhraseIds: readonly string[];
  readonly startSeconds: number;
  readonly endSeconds: number;
}

/** Original measured wording, reviewed numeric/compound bundles, or a validated
 * legacy one-to-one spelling correction. Bundles preserve original support.
 */
export interface EffectiveMeasuredCaptionUnit extends EffectiveCaptionUnitSupport {
  readonly kind: "measured-word";
  readonly basis: "original" | "reviewed-equivalence" | "legacy-correction";
}

/** A visible script passage with measured outer support and no measured internal
 * word timestamps. Its full decision is referenced by spanId in replacements.
 */
export interface EffectiveReplacementCaptionUnit extends EffectiveCaptionUnitSupport {
  readonly kind: "replacement-span";
  readonly spanId: string;
}

export type EffectiveCaptionUnit = EffectiveMeasuredCaptionUnit | EffectiveReplacementCaptionUnit;

/** Whole ordered effective section. Units cover approved lexical tokens once;
 * approved-only tokens require positive measured anchor-gap support.
 */
export interface EffectiveCaptionSegment {
  readonly segmentId: string;
  readonly durationSeconds: number;
  readonly units: readonly EffectiveCaptionUnit[];
}

/** Auditable replacement or removal; empty approvedText is an audit-only removal
 * and never creates a zero-duration visible unit. Sentence-edge proof requires
 * an original measured sentence envelope in addition to one-sided anchors.
 */
export interface AnchoredCaptionReplacement {
  readonly wordingAcceptanceId?: string;
  readonly equivalentNumberConfirmed?: true;
  readonly inferredSentenceBreaks?: readonly CaptionSentenceBreak[];
  /** Original join re-derived when replaying the source-bound listening decision. */
  readonly confirmedSentenceBreak?: CaptionSentenceBreak;
  readonly spanId: string;
  readonly segmentId: string;
  readonly approvedRange: ApprovedCaptionRange;
  readonly approvedText: string;
  readonly observedText: string;
  readonly sourceWordIds: readonly string[];
  readonly sourcePhraseIds: readonly string[];
  readonly beforeAnchors: readonly CaptionSpanAnchor[];
  readonly afterAnchors: readonly CaptionSpanAnchor[];
  readonly startSeconds: number;
  readonly endSeconds: number;
  readonly supportBasis: "measured-words" | "anchor-gap";
  readonly position: "interior" | "sentence-start" | "sentence-end";
  readonly sentenceEnvelope?: {
    readonly sourcePhraseIds: readonly string[];
    readonly startSeconds: number;
    readonly endSeconds: number;
  };
}

/** Schema-2 contract only: production and semantic proof validation are owned by
 * the v3 resolver. Serialization/hash functions do not establish acceptance.
 */
export interface AnchoredSpeechTimingReconciliation {
  readonly schemaVersion: 2;
  readonly algorithmVersion: 3;
  readonly rawTimingHash: string;
  readonly approvedTextHash: string;
  readonly policy: AnchoredCaptionSpanPolicy;
  /** Existing one-to-one decisions retained separately from replacement spans. */
  readonly corrections: readonly SpeechTimingCorrection[];
  readonly replacements: readonly AnchoredCaptionReplacement[];
  readonly effectiveSegments: readonly EffectiveCaptionSegment[];
  /** Present only when generation used bounded correspondence. Replay must independently derive the same seams. */
  readonly windowedCorrespondence?: {
    readonly schemaVersion: 1;
    readonly sections: readonly (import("./caption-correspondence-windows.js").CaptionWindowProof & {
      readonly segmentId: string;
      /** Hash of the exact source-bound wording decisions applied in this section. */
      readonly wordingReviewHash?: string;
    })[];
  };
}

/** Numeric successor retains original anchored support and records separately
 * validated reference authority. Historical algorithms are never reinterpreted. */
export interface NumericSpeechTimingReconciliation extends Omit<AnchoredSpeechTimingReconciliation, "schemaVersion" | "algorithmVersion"> {
  readonly schemaVersion: 3;
  readonly algorithmVersion: 4;
  readonly numericAuthority: import("../timeline/numeric-reference-authority.js").NumericReferenceAuthority;
}
export type SpeechTimingReconciliation = LegacySpeechTimingReconciliation | AnchoredSpeechTimingReconciliation | NumericSpeechTimingReconciliation;
/** Complete versioned production speech-timing document. */
export interface SpeechTimingFile {
  /** Explicit schema version for compatibility checks. */
  readonly schemaVersion: typeof speechTimingSchemaVersion;
  /** Project manifest identity owning this timing. */
  readonly projectId: string;
  /** Ordered timing records bound to current verified segment audio hashes. */
  readonly segments: readonly SpeechTimingSegment[];
  /** Optional script-bound correction provenance; segments retain raw recognition. */
  readonly reconciliation?: SpeechTimingReconciliation;
  /** Portable engine and model identity used to produce timing. */
  readonly provenance: SpeechTimingEngineProvenance;
  /** ISO timestamp when this document was first created. */
  readonly createdAt: string;
  /** ISO timestamp when this document was last updated. */
  readonly updatedAt: string;
}

/** Stable validation issue categories for persisted production timing. */
export type SpeechTimingValidationIssueCode =
  | "unsupported-schema-version"
  | "malformed-field"
  | "malformed-confidence"
  | "invalid-time-range"
  | "stale-audio";

/** Structured issue returned when timing cannot satisfy its public contract. */
export interface SpeechTimingValidationIssue {
  /** Machine-readable failure category. */
  readonly code: SpeechTimingValidationIssueCode;
  /** Dot-delimited field location when one field caused the issue. */
  readonly field?: string;
  /** Segment identity affected by stale or malformed timing. */
  readonly segmentId?: string;
  /** Safe diagnostic suitable for API and operator surfaces. */
  readonly message: string;
}

/** Runtime validation result for speech-timing-shaped input. */
export type SpeechTimingValidationResult =
  | { readonly valid: true; readonly timing: SpeechTimingFile; readonly issues: readonly [] }
  | { readonly valid: false; readonly issues: readonly SpeechTimingValidationIssue[] };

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

/** Inspection of intended caption wording on original source support; not proof
 * that the audio speaks the approved words or of internal word measurements.
 */
export interface CaptionReplacementDetail {
  readonly observedText: string;
  readonly approvedText: string;
  readonly startSeconds: number;
  readonly endSeconds: number;
  readonly sourceWordIds: readonly string[];
  readonly replacementSpanId?: string;
  readonly inferredSentenceBreaks?: readonly CaptionSentenceBreak[];
  readonly confirmedSentenceBreak?: CaptionSentenceBreak;
}

/** Structured warning surfaced without blocking narration/subtitle readiness by itself. */
export interface NarrationWarning {
  readonly replacement?: CaptionReplacementDetail;
  /** Machine-readable issue category for caller branching and UI grouping. */
  readonly code: NarrationValidationIssueCode | "script-word-reconciled";
  /** Human-readable diagnostic or recovery detail. */
  readonly message: string;
  /** Segment affected by this warning, when applicable. */
  readonly segmentId?: string;
  /** Provider that produced this warning, when applicable. */
  readonly providerId?: ProviderId;
}

/** Structured issue returned by validation, readiness, provider, and preflight operations. */
export interface NarrationValidationIssue extends NumericSpeechIssueDetails {
  /** Machine-readable issue category for caller branching and recovery. */
  readonly code: NarrationValidationIssueCode;
  readonly alignmentRecovery?: "reuse-current";
  /** Dot-delimited field path affected by malformed persisted state, when applicable. */
  readonly field?: string;
  /** Script segment affected by the issue, when applicable. */
  readonly segmentId?: string;
  /** First affected cue (or deterministic prospective cue when formatting failed). */
  readonly cueId?: string;
  /** Available display seconds: a proven upper bound for a named candidate, or the measured serialized cue duration. */
  readonly measuredDurationSeconds?: number;
  /** Minimum required display duration, in seconds, under effective readability limits. */
  readonly requiredDurationSeconds?: number;
  /** Multiple script segments affected by a readiness or preflight issue. */
  readonly segmentIds?: readonly string[];
  /** Provider affected by the issue, when applicable. */
  readonly providerId?: ProviderId;
  /** Human-readable diagnostic detail suitable for project inspection. */
  readonly message: string;
  readonly conflict?: CaptionCorrespondenceConflict;
  /** Indicates that the matcher could not verify a safe partition. */
  readonly partitionFailure?: PartitionFailureReason;
  readonly replacementSpanId?: string;
  readonly sourceStartSeconds?: number;
  readonly sourceEndSeconds?: number;
  /** Concrete operator recovery step for runtime/configuration issues. */
  readonly remediation?: string;
  /** Repository-relative setup document for runtime/configuration issues. */
  readonly setupDocument?: string;
}

/** Persisted narration state for one script segment. */
export interface NarrationSegmentState {
  /** Present only with exact audio-bound synthesis intent; legacy absence is not
   * backfilled or treated as an instruction to synthesize automatically. */
  readonly speechPlan?: import("./numeric-speech-current.js").NumericAudioSpeechPlan;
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
  readonly schemaVersion: typeof narrationSchemaVersion | 3;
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
  /** Durable failed caption attempt (formatting, correspondence or publication).
   * Retains the historical field name; cleared only by successful regeneration.
   */
  readonly captionFormattingIssues?: readonly NarrationValidationIssue[];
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
