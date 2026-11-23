/**
 * Owns the public canonical production-timeline data contract. It does not
 * read upstream artifacts, allocate spans, persist files, register manifests,
 * or wire runtime commands; dedicated timeline modules own those behaviors.
 */
import { numericSpeechIssueCodes } from "../shared/numeric-speech-issues.js";
import type { NumericSpeechIssueDetails } from "../shared/numeric-speech-issues.js";
import type { ScriptSectionKind } from "../artifacts/index.js";
import type { ScenePacingPlan } from "./scene-pacing-plan.js";

/** Current persisted production-timeline schema version. */
export const productionTimelineSchemaVersion = 1;

/** Stable capability name exposed by production-timeline services. */
export const productionTimelineCapability = "production-timeline";

/** Project-relative path of the active canonical timeline. */
export const productionTimelineActivePath = "artifacts/production-timeline/active.json";

/** Project-relative directory retaining prior valid timeline versions. */
export const productionTimelineVersionsDirectory = "artifacts/production-timeline/versions";

/** Project-relative directory retaining rejected timeline candidates. */
export const productionTimelineFailedAttemptsDirectory = "artifacts/production-timeline/failed-attempts";

/** Project-relative marker describing why active timeline authority was removed. */
export const productionTimelineStalePath = "artifacts/production-timeline/stale.json";

/** Stable workspace manifest identity for the active timeline. */
export const productionTimelineArtifactId = "production-timeline";

/** Stable workspace manifest type for the active timeline. */
export const productionTimelineArtifactType = "production-timeline";

/** Span discriminants supported by the canonical clock. */
export const productionTimelineSpanKinds = ["spoken", "pause", "transition"] as const;

/** Readiness values returned to commands, renderer preflight, and operator surfaces. */
export const productionTimelineReadinessStatuses = ["ready", "blocked", "stale"] as const;

/** Stable issue codes shared by timeline validation, readiness, and recovery. */
export const productionTimelineIssueCodes = [
  ...numericSpeechIssueCodes,
  "pacing-publication-failed",
  "pacing-caption-formatting-failed",
  "pacing-media-invalid",
  "pacing-tool-unavailable",
  "pacing-storage-failed",
  "invalid-pacing-policy",
  "pacing-regeneration-required",
  "stale-pacing-policy",
  "invalid-pacing-plan",
  "unsafe-scene-boundary",
  "unsupported-schema-version",
  "malformed-field",
  "missing-script-approval",
  "stale-script-approval",
  "missing-storyboard-approval",
  "stale-storyboard-approval",
  "missing-timeline",
  "ambiguous-storyboard-linkage",
  "missing-narration",
  "non-renderable-audio",
  "missing-speech-timing",
  "stale-speech-timing",
  "missing-caption-cues",
  "stale-caption-cues",
  "input-hash-mismatch",
  "invalid-span-order",
  "overlapping-spans",
  "unexplained-gap",
  "incomplete-scene-coverage",
  "incomplete-script-coverage",
  "incomplete-audio-coverage",
  "incomplete-caption-coverage",
  "duration-mismatch",
  "persistence-failed"
] as const;

export type ProductionTimelineSpanKind = (typeof productionTimelineSpanKinds)[number];
export type ProductionTimelineReadinessStatus = (typeof productionTimelineReadinessStatuses)[number];
export type ProductionTimelineIssueCode = (typeof productionTimelineIssueCodes)[number];

/** Exact approved editorial artifact identity consumed by timeline generation. */
export interface ProductionTimelineApprovalIdentity {
  readonly stage: "script" | "storyboard";
  readonly artifactId: string;
  readonly artifactVersion: number;
  readonly artifactHash: string;
  readonly approvalId: string;
  readonly approvedAt: string;
}

/** Exact versioned upstream artifact identity consumed by timeline generation. */
export interface ProductionTimelineArtifactIdentity {
  readonly artifactId: string;
  readonly artifactRef: string;
  readonly schemaVersion: number;
  readonly version: number;
  readonly hash: string;
}

/** Caption export and cue-set identities consumed by timeline generation. */
export interface ProductionTimelineCaptionIdentity {
  readonly richJsonArtifactRef: string;
  readonly srtArtifactRef: string;
  readonly vttArtifactRef: string;
  readonly cueSetHash: string;
  /** Optional source-export byte set binding; absent on legacy and production cue identities. */
  readonly sourceExportHash?: string;
}

/** Complete exact-input binding retained by every generated timeline. */
export interface ProductionTimelineInputIdentities {
  readonly scriptApproval: ProductionTimelineApprovalIdentity & { readonly stage: "script" };
  readonly storyboardApproval: ProductionTimelineApprovalIdentity & { readonly stage: "storyboard" };
  readonly narration: ProductionTimelineArtifactIdentity;
  readonly speechTiming: ProductionTimelineArtifactIdentity;
  readonly captions: ProductionTimelineCaptionIdentity;
}

/** Fields shared by every canonical timeline span. */
export interface ProductionTimelineSpanBase {
  readonly spanId: string;
  readonly startSeconds: number;
  readonly endSeconds: number;
}

/** Measured narration interval allocated to one storyboard scene and script section. */
export interface ProductionTimelineSpokenSpan extends ProductionTimelineSpanBase {
  readonly kind: "spoken";
  readonly sceneId: string;
  readonly scriptSectionId: ScriptSectionKind;
  readonly segmentId: string;
  readonly audioArtifactRef: string;
  readonly inputAudioHash: string;
  readonly cueIds: readonly string[];
}

/** Explicit silence retained separately from measured spoken duration. */
export interface ProductionTimelinePauseSpan extends ProductionTimelineSpanBase {
  readonly kind: "pause";
  readonly reason: string;
  readonly afterSceneId?: string;
  readonly beforeSceneId?: string;
}

/** Explicit visual transition retained separately from measured spoken duration. */
export interface ProductionTimelineTransitionSpan extends ProductionTimelineSpanBase {
  readonly kind: "transition";
  readonly transitionId: string;
  readonly fromSceneId?: string;
  readonly toSceneId?: string;
}

/** One canonical spoken or explicit non-speech interval. */
export type ProductionTimelineSpan =
  | ProductionTimelineSpokenSpan
  | ProductionTimelinePauseSpan
  | ProductionTimelineTransitionSpan;

/** Coverage and duration summary shared by readiness and renderer consumers. */
export interface ProductionTimelineCoverageSummary {
  readonly sceneCount: number;
  readonly scriptSectionCount: number;
  readonly narrationSegmentCount: number;
  readonly audioArtifactCount: number;
  readonly captionCueCount: number;
  readonly spokenDurationSeconds: number;
  readonly nonSpeechDurationSeconds: number;
  readonly totalDurationSeconds: number;
  readonly toleranceSeconds: number;
}

/** Version metadata for one active or previous-valid timeline artifact. */
export interface ProductionTimelineVersion {
  readonly version: number;
  readonly hash: string;
  readonly artifactRef: string;
  readonly active: boolean;
  readonly createdAt: string;
  readonly updatedAt: string;
}

/** Complete schema-versioned canonical production timeline. */
export interface ProductionTimelineFile {
  readonly schemaVersion: typeof productionTimelineSchemaVersion;
  readonly projectId: string;
  readonly inputs: ProductionTimelineInputIdentities;
  /** Versioned extension; absent on legacy timelines, preserved without mutation on read. */
  readonly pacing?: ScenePacingPlan;
  readonly spans: readonly ProductionTimelineSpan[];
  readonly coverage: ProductionTimelineCoverageSummary;
  readonly version?: ProductionTimelineVersion;
  readonly versionHistory: readonly ProductionTimelineVersion[];
  readonly createdAt: string;
  readonly updatedAt: string;
}

/** Structured timeline validation, readiness, or recovery issue. */
export interface ProductionTimelineIssue extends NumericSpeechIssueDetails {
  readonly boundaryId?: string;
  readonly boundarySceneIds?: readonly [outgoing: string, incoming: string];
  /** Exact acoustic cause and native ownership; diagnostic data grants no cut authority. */
  readonly boundaryDiagnostic?: import("../shared/acoustic-boundary-contracts.js").BoundaryDiagnostic;
  readonly code: ProductionTimelineIssueCode;
  readonly message: string;
  readonly field?: string;
  readonly sceneId?: string;
  readonly scriptSectionId?: ScriptSectionKind;
  readonly segmentId?: string;
  readonly audioArtifactRef?: string;
  readonly cueId?: string;
  readonly spanId?: string;
  readonly expectedDurationSeconds?: number;
  readonly actualDurationSeconds?: number;
  readonly toleranceSeconds?: number;
}

/** Runtime validation result for production-timeline-shaped input. */
export type ProductionTimelineValidationResult =
  | { readonly valid: true; readonly timeline: ProductionTimelineFile; readonly issues: readonly [] }
  | { readonly valid: false; readonly issues: readonly ProductionTimelineIssue[]; readonly previousValidVersion?: ProductionTimelineVersion };

/** Current timeline readiness returned without exposing project file layout. */
export type ProductionTimelineReadinessResult =
  | {
      readonly status: "ready";
      readonly timeline: ProductionTimelineFile;
      readonly artifactRef: typeof productionTimelineActivePath;
      readonly summary: ProductionTimelineCoverageSummary;
      readonly issues: readonly [];
    }
  | {
      readonly status: "blocked";
      readonly issues: readonly ProductionTimelineIssue[];
      readonly previousValidVersion?: ProductionTimelineVersion;
    }
  | {
      readonly status: "stale";
      readonly timeline: ProductionTimelineFile;
      readonly issues: readonly ProductionTimelineIssue[];
    };
