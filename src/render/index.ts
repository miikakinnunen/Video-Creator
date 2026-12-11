/**
 * Owns the public storyboard renderer data contract. It does not validate
 * storyboard artifacts, inspect project files, execute HyperFrames, or mutate
 * workspace manifests; service and runtime modules own those behaviors.
 */
import type { ApprovalRecord } from "../approvals/index.js";
import type { ArtifactApprovalMetadata, StoryboardScene } from "../artifacts/index.js";
import type { AssetWarning, UsageCheckResult } from "../assets/index.js";
import type {
  RenderPackageExecutionInput,
  RenderPackageInspectedMember,
  RenderPackagePreview,
  RenderPackageRenderSettings,
  RenderPackageStoryboardApprovalIdentity,
  RenderPackageTimelineIdentity,
  RenderPackageWarning
} from "../render-package/index.js";
import type {
  ProductionTimelineCoverageSummary,
  ProductionTimelineFile,
  ProductionTimelineIssue
} from "../timeline/index.js";

/** Stable capability name exposed by the renderer service and diagnostics. */
export const storyboardRendererCapability = "storyboard-renderer-output";

/** Workflow stage updated while local render attempts are running and completed. */
export const renderStageId = "render";

/** Workflow stage that owns discoverable publish-candidate output artifacts. */
export const renderOutputStageId = "outputs";

/** Stable artifact ID for the current promoted render video. */
export const renderVideoArtifactId = "render-video-current";

/** Stable artifact ID for the SRT subtitle output associated with a render. */
export const renderSrtSubtitleArtifactId = "render-subtitles-srt";

/** Stable artifact ID for the VTT subtitle output associated with a render. */
export const renderVttSubtitleArtifactId = "render-subtitles-vtt";

/** Current schema version for renderer-owned persisted attempt metadata. */
export const renderSchemaVersion = 1;

/** Render attempt lifecycle states returned to command, backend, and UI callers. */
export const renderAttemptStatuses = [
  "none",
  "queued",
  "preparing",
  "rendering",
  "inspecting",
  "promoting",
  "succeeded",
  "failed",
  "cancelled",
  "blocked"
] as const;

/** Non-terminal durable states that prevent a second attempt for one project. */
export const renderActiveAttemptStatuses = ["queued", "preparing", "rendering", "inspecting", "promoting"] as const;

/** Terminal durable states after which an exact-package retry may be created. */
export const renderTerminalAttemptStatuses = ["succeeded", "failed", "cancelled"] as const;

/** Render stage names used in status reads and later attempt logs. */
export const renderStageNames = [
  "preflight",
  "preparing",
  "composition",
  "rendering",
  "hyperframes",
  "inspecting",
  "ffmpeg",
  "promoting",
  "promotion"
] as const;

/** Operator actions attached to durable failure and interruption evidence. */
export const renderRecoveryActions = ["retry-exact-package", "inspect-attempt-logs"] as const;

/** Preflight issue severities used to decide whether render start is allowed. */
export const renderIssueSeverities = ["blocking", "warning"] as const;

/** Machine-readable render issue codes shared by service, command, backend, and UI callers. */
export const renderIssueCodes = [
  "inspection-timeout",
  "inspection-check-failed",
  "inspection-cancelled",
  "inspection-busy",
  "malformed-storyboard",
  "missing-timing",
  "overlapping-timing",
  "missing-production-timeline",
  "stale-production-timeline",
  "malformed-production-timeline",
  "missing-visual-materialization",
  "stale-visual-materialization",
  "invalid-visual-materialization",
  "unsupported-visual",
  "missing-media-reference",
  "missing-storyboard-approval",
  "stale-storyboard-approval",
  "invalid-storyboard-approval",
  "superseded-storyboard-approval",
  "missing-render-package",
  "stale-render-package",
  "invalid-render-package",
  "missing-render-package-member",
  "changed-render-package-member",
  "unsafe-render-package-member",
  "stale-render-package-upstream",
  "missing-render-package-approval",
  "stale-render-package-approval",
  "invalidated-render-package-approval",
  "superseded-render-package-approval",
  "missing-asset",
  "invalid-asset-reference",
  "rights-warning",
  "missing-narration",
  "missing-subtitle",
  "tool-unavailable",
  "browser-unavailable",
  "ffmpeg-unavailable",
  "ffprobe-unavailable",
  "insufficient-disk-space",
  "composition-failed",
  "hyperframes-render-failed",
  "output-integrity-failed",
  "corrupt-render-attempt",
  "render-attempt-interrupted"
] as const;

/** Tool availability states surfaced in render preflight metadata. */
export const renderToolAvailabilityStatuses = ["available", "unavailable", "unknown"] as const;

/** Output discovery states returned without exposing internal renderer layout. */
export const renderOutputDiscoveryStatuses = ["available", "no-outputs-yet"] as const;

/** Render attempt lifecycle state. */
export type RenderAttemptStatus = (typeof renderAttemptStatuses)[number];

/** State that owns an active project render lease. */
export type RenderActiveAttemptStatus = (typeof renderActiveAttemptStatuses)[number];

/** Durable terminal state for a completed attempt. */
export type RenderTerminalAttemptStatus = (typeof renderTerminalAttemptStatuses)[number];

/** Render stage name attached to status and log entries. */
export type RenderStageName = (typeof renderStageNames)[number];

/** Recovery action safe for command, backend, and frontend callers. */
export type RenderRecoveryAction = (typeof renderRecoveryActions)[number];

/** Severity for render preflight and attempt issues. */
export type RenderIssueSeverity = (typeof renderIssueSeverities)[number];

/** Machine-readable render issue category. */
export type RenderIssueCode = (typeof renderIssueCodes)[number];

/** Availability state for local tools required by renderer preflight. */
export type RenderToolAvailabilityStatus = (typeof renderToolAvailabilityStatuses)[number];

/** Output discovery state. */
export type RenderOutputDiscoveryStatus = (typeof renderOutputDiscoveryStatuses)[number];

/** Input used by renderer operations that target one project. */
export interface RenderProjectInput {
  /** Stable project identifier to operate on. */
  readonly projectId: string;
}

/** Current storyboard artifact data and approval metadata for render validation. */
export interface RenderStoryboardRead {
  /** Ordered storyboard scenes from the active artifact bundle. */
  readonly scenes: readonly StoryboardScene[];
  /** Current storyboard artifact version and hash metadata. */
  readonly metadata: ArtifactApprovalMetadata;
}

/** Result returned by the injected storyboard artifact reader. */
export type ReadRenderStoryboardResult =
  | {
      /** Discriminant indicating the active storyboard was read. */
      readonly status: "read";
      /** Active storyboard scenes and current metadata. */
      readonly storyboard: RenderStoryboardRead;
    }
  | {
      /** Discriminant indicating no usable active storyboard is available. */
      readonly status: "unavailable";
      /** Safe reason that storyboard state cannot be consumed. */
      readonly reason: "not-found" | "invalid" | "missing-version";
      /** Structured renderer issues explaining the unavailable storyboard, when known. */
      readonly issues?: readonly RenderIssue[];
    };

/** Result returned by the injected storyboard approval reader. */
export type ReadStoryboardApprovalResult =
  | {
      /** Discriminant indicating current storyboard approval is available. */
      readonly status: "current";
      /** Approval record bound to the current storyboard artifact metadata. */
      readonly approval: ApprovalRecord;
    }
  | {
      /** Discriminant indicating no storyboard approval has been recorded. */
      readonly status: "missing";
      /** Approval stage that is missing. */
      readonly stage: "storyboard";
    }
  | {
      /** Discriminant indicating approval exists but cannot unlock rendering. */
      readonly status: "stale" | "invalidated" | "superseded";
      /** Approval stage that is non-current. */
      readonly stage: "storyboard";
      /** Existing approval record, when available. */
      readonly approval?: ApprovalRecord;
    };

/** Result returned by the injected asset usage reader. */
export type ReadRenderAssetUsageResult =
  | {
      /** Discriminant indicating required asset usage was checked. */
      readonly status: "checked";
      /** Blocking issues and warning metadata from the asset boundary. */
      readonly result: UsageCheckResult;
    }
  | {
      /** Discriminant indicating asset state cannot currently be consumed. */
      readonly status: "unavailable";
      /** Safe reason that asset usage state is unavailable. */
      readonly reason: "not-found" | "invalid";
      /** Structured renderer issues explaining unavailable asset state, when known. */
      readonly issues?: readonly RenderIssue[];
    };

/** Result returned by the injected project-level asset warning reader. */
export type ReadRenderAssetWarningsResult =
  | {
      /** Discriminant indicating warnings were read. */
      readonly status: "read";
      /** Non-blocking warning records from the asset boundary. */
      readonly warnings: readonly AssetWarning[];
    }
  | {
      /** Discriminant indicating warnings could not be read. */
      readonly status: "unavailable";
      /** Safe reason that warning state is unavailable. */
      readonly reason: "not-found" | "invalid";
    };

/** Result returned by the injected narration/subtitle readiness reader. */
/** Availability metadata for one local renderer tool or subsystem. */
export interface RenderToolAvailability {
  /** Stable tool identifier used by preflight and remediation displays. */
  readonly tool: "hyperframes" | "hyperframes-browser" | "ffmpeg" | "ffprobe" | "disk";
  /** Availability state detected by the injected checker. */
  readonly status: RenderToolAvailabilityStatus;
  /** Optional detected version or provider detail. */
  readonly version?: string;
  /** Exact executable or inspected storage path selected by production adapters. */
  readonly resolvedPath?: string;
  /** Available storage measured for disk checks, in bytes. */
  readonly availableBytes?: number;
  /** Minimum storage required by the configured disk check, in bytes. */
  readonly requiredBytes?: number;
  /** Human-readable remediation or diagnostic detail. */
  readonly message?: string;
}

/** Result returned by an injected tool availability checker. */
export type RenderToolCheckResult =
  | {
      /** Discriminant indicating the tool or subsystem is available. */
      readonly status: "available";
      /** Availability metadata to include in preflight. */
      readonly availability: RenderToolAvailability;
    }
  | {
      /** Discriminant indicating the tool or subsystem blocks rendering. */
      readonly status: "unavailable";
      /** Availability metadata to include in preflight. */
      readonly availability: RenderToolAvailability;
      /** Blocking renderer issue to surface to callers. */
      readonly issue: RenderIssue;
    };

/** Structured render issue returned by validation, preflight, and attempts. */
export interface RenderIssue {
  /** Safe constant operation name; never exception text or a filesystem path. */
  readonly check?: string;
  readonly recovery?: "retry-readiness-check";
  readonly elapsedMs?: number;
  readonly budgetMs?: number;
  /** Machine-readable issue category for caller branching and UI grouping. */
  readonly code: RenderIssueCode;
  /** Whether this issue blocks render start or is only advisory. */
  readonly severity: RenderIssueSeverity;
  /** Human-readable diagnostic or recovery detail. */
  readonly message: string;
  /** Storyboard scene affected by this issue, when applicable. */
  readonly sceneId?: string;
  /** Narration/script segments affected by this issue, when applicable. */
  readonly segmentIds?: readonly string[];
  /** Asset affected by this issue, when applicable. */
  readonly assetId?: string;
  /** Structured visual requirement affected by this issue, when applicable. */
  readonly requirementId?: string;
  /** Composition declaration affected by this issue, when applicable. */
  readonly declarationId?: string;
  /** Expected content or declaration hash for an identity failure. */
  readonly expectedHash?: string;
  /** Observed content or declaration hash for an identity failure. */
  readonly actualHash?: string;
  /** Dot-delimited field path affected by malformed input, when applicable. */
  readonly field?: string;
  /** Canonical timeline artifact affected by this issue, when available. */
  readonly timelineArtifactRef?: string;
  /** Canonical timeline version affected by this issue, when available. */
  readonly timelineVersion?: number;
  /** Canonical timeline hash affected by this issue, when available. */
  readonly timelineHash?: string;
  /** Narration audio affected by this issue, when available. */
  readonly audioArtifactRef?: string;
  /** Caption cue affected by this issue, when available. */
  readonly cueId?: string;
  /** Canonical timeline span affected by this issue, when available. */
  readonly spanId?: string;
  /** Expected duration from timeline validation, when available. */
  readonly expectedDurationSeconds?: number;
  /** Actual duration from timeline validation, when available. */
  readonly actualDurationSeconds?: number;
  /** Allowed duration tolerance, when available. */
  readonly toleranceSeconds?: number;
  /** Tool or subsystem affected by an environment issue, when applicable. */
  readonly tool?: RenderToolAvailability["tool"];
  /** Package member affected by validation, when applicable. */
  readonly memberPath?: string;
  /** Bound upstream package input affected by freshness, when applicable. */
  readonly upstream?: string;
  /** Expected package/member/upstream identity, when applicable. */
  readonly expectedIdentity?: string;
  /** Current package/member/upstream identity, when applicable. */
  readonly actualIdentity?: string;
}

/** Summary of a valid storyboard timeline used by preflight and status reads. */
export interface RenderTimelineSummary {
  /** Active canonical timeline artifact reference. */
  readonly artifactRef: string;
  /** Active canonical timeline version. */
  readonly version: number;
  /** Active canonical timeline meaningful-content hash. */
  readonly hash: string;
  /** Number of storyboard scenes accepted into the timeline. */
  readonly sceneCount: number;
  readonly scriptSectionCount: number;
  readonly narrationSegmentCount: number;
  readonly audioArtifactCount: number;
  readonly captionCueCount: number;
  readonly spokenDurationSeconds: number;
  readonly nonSpeechDurationSeconds: number;
  /** Total timeline duration in seconds. */
  readonly durationSeconds: number;
  readonly toleranceSeconds: number;
  /** Required asset IDs referenced by accepted scenes. */
  readonly requiredAssetIds: readonly string[];
}

/** Successful timeline validation result. */
export interface RenderTimelineValidResult {
  /** Discriminant indicating the storyboard timeline is render-ready. */
  readonly status: "valid";
  /** Timeline summary safe for callers that should not inspect artifact files. */
  readonly summary: RenderTimelineSummary;
  /** Canonical timeline accepted as the renderer clock authority. */
  readonly timeline: ProductionTimelineFile;
  /** Ordered scenes accepted for later composition planning. */
  readonly scenes: readonly StoryboardScene[];
}

/** Failed timeline validation result. */
export interface RenderTimelineInvalidResult {
  /** Discriminant indicating the storyboard timeline cannot be rendered. */
  readonly status: "invalid";
  /** Structured validation issues. */
  readonly issues: readonly RenderIssue[];
}

/** Result returned by storyboard timeline validation. */
export type RenderTimelineValidationResult = RenderTimelineValidResult | RenderTimelineInvalidResult;

/** Timeline issue shape accepted by renderer diagnostic mapping. */
export type RenderProductionTimelineIssue = ProductionTimelineIssue;

/** Coverage shape retained by renderer summaries. */
export type RenderProductionTimelineCoverage = ProductionTimelineCoverageSummary;

/** Portable identity of one fulfilled visual requirement accepted by renderer preflight. */
export type RenderMaterializationEntryIdentity =
  | {
      readonly kind: "registered-asset";
      readonly sceneId: string;
      readonly requirementId: string;
      readonly assetId: string;
      readonly contentHash: string;
    }
  | {
      readonly kind: "composition-generated";
      readonly sceneId: string;
      readonly requirementId: string;
      readonly declarationId: string;
      readonly declarationHash: string;
    };

/** Current visual-materialization identity exposed without persistence layout details. */
export interface RenderMaterializationSummary {
  readonly artifactRef: string;
  readonly version: number;
  readonly hash: string;
  readonly entries: readonly RenderMaterializationEntryIdentity[];
}

/** Prepared composition item kind used by deterministic HyperFrames generation. */
export type RenderPlanItemKind = "intro" | "segment" | "media" | "generated-visual" | "subtitle" | "outro";

/** One deterministic item in the future HyperFrames composition plan. */
export interface RenderPlanItem {
  /** Stable plan item category. */
  readonly kind: RenderPlanItemKind;
  /** Stable storyboard scene ID associated with the item, when applicable. */
  readonly sceneId?: string;
  /** Item start time in seconds from the beginning of the video. */
  readonly startSeconds: number;
  /** Item end time in seconds from the beginning of the video. */
  readonly endSeconds: number;
  /** Exact structured visual requirement represented by this layer. */
  readonly requirementId?: string;
  /** Source labels available to deterministic lower-third generation. */
  readonly sourceLabels?: readonly string[];
  /** Attribution references retained for later package inspection. */
  readonly attributionRefs?: readonly string[];
  /** Required asset ID used by a media item. */
  readonly assetId?: string;
  /** Exact frozen content identity used by a media item. */
  readonly contentHash?: string;
  /** Exact local composition declaration used by a generated-visual item. */
  readonly declarationId?: string;
  /** Hash of the exact composition declaration used by a generated-visual item. */
  readonly declarationHash?: string;
  /** Text rendered by title cards, segment cards, subtitles, or outro cards. */
  readonly text?: string;
  /** Canonical caption cue identities covered by a subtitle item. */
  readonly cueIds?: readonly string[];
}

/** Deterministic render plan consumed by later workspace-generation tasks. */
export interface RenderCompositionPlan {
  /** Timeline summary the plan was built from. */
  readonly summary: RenderTimelineSummary;
  /** Ordered plan items to materialize as HyperFrames composition files. */
  readonly items: readonly RenderPlanItem[];
}

/** Result returned when preparing a deterministic composition plan. */
export type RenderCompositionPlanResult =
  | {
      /** Discriminant indicating a composition plan was created. */
      readonly status: "planned";
      /** Deterministic plan for later HyperFrames workspace generation. */
      readonly plan: RenderCompositionPlan;
    }
  | {
      /** Discriminant indicating planning was blocked by timeline validation. */
      readonly status: "blocked";
      /** Blocking validation issues that prevented planning. */
      readonly issues: readonly RenderIssue[];
    };

/** Approved immutable package identity and execution contract returned by preflight. */
export interface RenderPackagePreflightSummary extends RenderPackageExecutionInput {
  /** Human-review evidence frozen into the active package. */
  readonly previews: readonly RenderPackagePreview[];
  /** Package warnings retained alongside normalized renderer warnings. */
  readonly packageWarnings: readonly RenderPackageWarning[];
}

/** Render preflight result returned before render start mutates attempt state. */
export interface RenderPreflightResult {
  /** Whether rendering may start. */
  readonly status: "ready" | "blocked";
  /** Valid timeline summary, when timeline validation succeeds. */
  readonly timeline?: RenderTimelineSummary;
  /** Exact approved package execution contract, when package gating succeeds. */
  readonly renderPackage?: RenderPackagePreflightSummary;
  /** Required asset IDs resolved from the accepted timeline. */
  readonly requiredAssetIds: readonly string[];
  /** Current structured visual fulfillment identity, when readiness succeeds. */
  readonly materialization?: RenderMaterializationSummary;
  /** Subtitle artifact references required by burned-in subtitle rendering. */
  readonly subtitleArtifactRefs: readonly string[];
  /** Blocking issues that prevent render start. */
  readonly blockingIssues: readonly RenderIssue[];
  /** Non-blocking warnings that should be displayed without legal judgment language. */
  readonly warnings: readonly RenderIssue[];
  /** Local tool and environment availability metadata. */
  readonly tools: readonly RenderToolAvailability[];
}

/** Metadata for a render attempt without exposing internal file layout. */
export interface RenderAttemptSummary {
  /** Stable attempt identifier. */
  readonly attemptId: string;
  /** Current attempt lifecycle state. */
  readonly status: RenderAttemptStatus;
  /** ISO timestamp when the attempt was durably enqueued. */
  readonly queuedAt?: string;
  /** Current stage, when an attempt has started. */
  readonly stage?: RenderStageName;
  /** Last durable stage retained after terminal failure or interruption. */
  readonly lastStage?: RenderStageName;
  /** ISO timestamp when the attempt started, when known. */
  readonly startedAt?: string;
  /** ISO timestamp when the attempt completed, when known. */
  readonly completedAt?: string;
  /** Exact approved package evidence captured before command execution. */
  readonly renderPackage?: RenderAttemptPackageMetadata;
  /** Runtime ownership evidence used to reconcile interrupted work safely. */
  readonly runtimeOwner?: RenderRuntimeOwnerEvidence;
  /** Media integrity evidence recorded before successful promotion. */
  readonly inspection?: RenderOutputInspectionMetadata;
  /** Typed operator guidance retained for failed or interrupted attempts. */
  readonly recovery?: RenderRecoveryEvidence;
  /** Blocking issues durably associated with this attempt. */
  readonly blockingIssues?: readonly RenderIssue[];
  /** Non-blocking warnings durably associated with this attempt. */
  readonly warnings?: readonly RenderIssue[];
  /** Successful output evidence retained with this attempt for restart discovery. */
  readonly successfulOutputs?: readonly RenderOutputSummary[];
}

/** Lease identity recorded while one local runtime owns an active attempt. */
export interface RenderRuntimeOwnerEvidence {
  readonly ownerId: string;
  readonly processId?: number;
  readonly claimedAt: string;
  readonly leaseUpdatedAt: string;
}

/** Layout-free recovery guidance for one durable attempt. */
export interface RenderRecoveryEvidence {
  readonly action: RenderRecoveryAction;
  readonly message: string;
  readonly packageId?: string;
  readonly packageVersion?: number;
  readonly packageHash?: string;
}

/** One audio, video, subtitle, or data stream reported by FFprobe. */
export interface RenderOutputStreamMetadata {
  readonly index: number;
  readonly type: "video" | "audio" | "subtitle" | "data" | "unknown";
  readonly codecName?: string;
  readonly durationSeconds?: number;
}

/** Durable minimum-integrity evidence for a temporary render output. */
export interface RenderOutputInspectionMetadata {
  readonly sizeBytes: number;
  readonly measuredDurationSeconds: number;
  readonly expectedDurationSeconds: number;
  readonly toleranceSeconds: number;
  readonly streams: readonly RenderOutputStreamMetadata[];
}

/** Immutable package and member-validation evidence attached to one attempt. */
export interface RenderAttemptPackageMetadata {
  readonly packageId: string;
  readonly packageVersion: number;
  readonly packageHash: string;
  readonly approvalId: string;
  readonly entrypoint: string;
  readonly renderSettings: RenderPackageRenderSettings;
  /** Canonical upstream identities retained for downstream quality revalidation. */
  readonly timelineIdentity?: RenderPackageTimelineIdentity;
  readonly storyboardIdentity?: RenderPackageStoryboardApprovalIdentity;
  readonly memberValidation: {
    readonly status: "valid";
    readonly members: readonly RenderAttemptMemberMetadata[];
  };
}

/** Validated package member evidence with private resolved paths removed. */
export type RenderAttemptMemberMetadata = Pick<RenderPackageInspectedMember, "path" | "byteSize" | "contentHash">;

/** Result returned when starting a render attempt. */
export type StartRenderResult =
  | {
      /** Discriminant indicating a new attempt was created or execution began. */
      readonly status: "started";
      /** Attempt metadata safe for callers. */
      readonly attempt: RenderAttemptSummary;
      /** Warnings carried forward from preflight. */
      readonly warnings: readonly RenderIssue[];
    }
  | {
      /** Discriminant indicating another non-terminal attempt already owns the project. */
      readonly status: "active-attempt";
      /** Existing attempt returned without launching another encoder. */
      readonly attempt: RenderAttemptSummary;
      /** Warnings retained from the active attempt or current preflight. */
      readonly warnings: readonly RenderIssue[];
    }
  | {
      /** Discriminant indicating render start was blocked before mutation. */
      readonly status: "blocked";
      /** Blocking preflight issues. */
      readonly issues: readonly RenderIssue[];
      /** Non-blocking warnings present alongside blocking issues. */
      readonly warnings: readonly RenderIssue[];
    };

/** Result returned when reading render status. */
export interface RenderStatusResult {
  /** Explicit no-attempt state or current/last attempt status. */
  readonly status: RenderAttemptStatus;
  /** Current or last attempt metadata, absent before any attempt exists. */
  readonly attempt?: RenderAttemptSummary;
  /** Blocking issues associated with current preflight or failed attempt. */
  readonly blockingIssues: readonly RenderIssue[];
  /** Non-blocking warnings associated with current preflight or attempt. */
  readonly warnings: readonly RenderIssue[];
  /** Current successful output references, when available. */
  readonly outputs: readonly RenderOutputSummary[];
}

/** Lifecycle and recovery evidence for frequent observation of one durable attempt. */
export type RenderAttemptObservation = Pick<RenderAttemptSummary,
  "attemptId" | "status" | "stage" | "lastStage" | "queuedAt" | "startedAt" | "completedAt" |
  "recovery" | "blockingIssues" | "warnings">;

/** A blocked current read carries recovery information without asserting an attempt lifecycle. */
export type RenderAttemptObservationResult = RenderProjectInput & (
  | { readonly status: "available"; readonly attempt: RenderAttemptObservation }
  | { readonly status: "none" }
  | { readonly status: "blocked"; readonly issue: RenderIssue; readonly attemptId?: string }
);

/** One renderer log line safe for callers without internal path knowledge. */
export interface RenderLogEntry {
  /** ISO timestamp when the log entry was recorded. */
  readonly timestamp: string;
  /** Render stage that produced the log entry. */
  readonly stage: RenderStageName;
  /** Log stream or severity. */
  readonly level: "info" | "warning" | "error";
  /** Human-readable log message. */
  readonly message: string;
}

/** Result returned when reading render logs. */
export interface RenderLogsResult {
  /** Explicit log read state for missing-attempt and attempt-backed logs. */
  readonly status: "no-render-attempt" | "available";
  /** Attempt whose logs were read, when available. */
  readonly attemptId?: string;
  /** Preserved log entries in chronological order. */
  readonly entries: readonly RenderLogEntry[];
}

/** Discoverable successful render output without internal layout details. */
export interface RenderOutputSummary {
  /** Stable workspace artifact ID for the video output. */
  readonly artifactId: string;
  /** Project-relative artifact reference safe for workspace callers. */
  readonly artifactRef: string;
  /** Stable byte identity present on outputs promoted by current runtimes. */
  readonly outputHash?: string;
  readonly sizeBytes?: number;
  /** ISO timestamp when the output was rendered. */
  readonly renderedAt: string;
  /** Source storyboard version used for this output. */
  readonly sourceStoryboardVersion: number;
  /** Source storyboard content hash used for this output. */
  readonly sourceStoryboardHash: string;
  /** Subtitle artifacts registered with this output. */
  readonly subtitleArtifactRefs: readonly string[];
  /** Owning durable attempt and evidence, populated by public discovery. */
  readonly attemptId?: string;
  readonly renderPackage?: RenderAttemptPackageMetadata;
  readonly upstream?: RenderOutputUpstreamEvidence;
  readonly inspection?: RenderOutputInspectionMetadata;
  readonly candidateClassification?: "technical-render" | "review-candidate" | "publish-candidate";
  readonly qualityAssessment?: RenderOutputQualityAssessmentEvidence;
}

export interface RenderOutputUpstreamEvidence {
  readonly storyboard: {
    readonly artifactId: string;
    readonly artifactVersion: number;
    readonly artifactHash: string;
  };
  readonly productionTimeline: {
    readonly artifactId?: string;
    readonly artifactVersion?: number;
    readonly artifactHash?: string;
    readonly durationMs: number;
  };
}

export interface RenderOutputQualityAssessmentEvidence {
  readonly currency: "not-assessed" | "current" | "stale";
  readonly candidateClassification: "technical-render" | "review-candidate" | "publish-candidate";
  readonly reportId?: string;
  readonly reportHash?: string;
  readonly decisionId?: string;
  readonly staleReasons?: readonly string[];
}

/** Optional downstream adapter; discovery defaults safely to not-assessed. */
export interface RenderOutputQualityEvidenceReader {
  readForOutput(input: {
    readonly projectId: string;
    readonly attemptId: string;
    readonly outputHash: string;
  }): Promise<RenderOutputQualityAssessmentEvidence>;
}

/** Result returned when discovering successful outputs. */
export interface RenderOutputDiscoveryResult {
  /** Discovery state for frontend no-output and output-present displays. */
  readonly status: RenderOutputDiscoveryStatus;
  /** Successful outputs in current-first order. */
  readonly outputs: readonly RenderOutputSummary[];
  /** Last failed or in-progress attempt summary, when relevant to retry history. */
  readonly latestAttempt?: RenderAttemptSummary;
}
