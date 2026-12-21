/**
 * Shared route contracts for the local frontend/backend shell.
 * This module owns stable DTO and request-body shapes used across backend
 * routes, frontend client code, and smoke tests; it does not read project
 * files, validate persisted artifacts, or call domain services directly.
 */
import type { NumericSpeechIssueDetails } from "./numeric-speech-issues.js";
import type { BoundaryDiagnostic, BoundaryPauseOmissionReason, BoundaryWordOwner } from "./acoustic-boundary-contracts.js";
import type { AgentHandoffTaskStatusValue } from "../agent-handoff/index.js";
import type { CreateAgentHandoffTaskInput } from "../agent-handoff/agent-skill-handoff-service.js";
import type { ApprovalReadStatus, ApprovalStage, UnlockTarget } from "../approvals/index.js";
import type { GeneratedSelection } from "./generated-result-contracts.js";
import type { ArtifactKind, ArtifactReadinessStatus, EditableFieldKind, ReviewFlag, ScriptSection, SuppliedImageVisualRequirement } from "../artifacts/index.js";
import type { ApprovalStatus, AssetIntendedUsage, AssetType, RightsStatus } from "../assets/index.js";
import type {
  CaptionCorrespondenceConflict,
  CaptionReplacementDetail,
  NarrationGenerationStatus,
  NarrationReadinessStatus,
  NarrationTimingQuality,
  NarrationValidationIssue,
  SubtitleCue,
  SubtitleExportRecord
} from "../narration/index.js";
import type { GenerateNarrationResult, NarrationRenderPreflightResult } from "../narration/narration-subtitle-service.js";
import type { ProviderId, ProviderStage } from "../providers/provider-registry.js";
import type {
  RenderAttemptObservationResult,
  RenderLogsResult,
  RenderOutputDiscoveryResult,
  RenderPreflightResult,
  RenderStatusResult,
  StartRenderResult
} from "../render/index.js";
import type { ManifestInvalidReason, ManifestRecoveryOption, ProjectSource, StageStatus } from "../schemas/manifest.js";
import type { AcceptQualityFrameBaselineInput, SubmitQualityReviewDecisionInput } from "../quality/index.js";
import type {
  ProductionPackageHandoffCollection,
  ProductionPackageHandoffSelection,
  ProductionWorkflowReadModel
} from "../production-workflow/production-workflow-service.js";
import type { CreateProductionPackageRequestResult } from "../production-workflow/production-workflow-service.js";
import type {
  SourceArtifactKind,
  SourceCaptureStatus,
  SourceReadinessApproval,
  SourceRecoveryAction
} from "../sources/index.js";

/** Workflow stages rendered as dashboard tabs and addressed by shell routes. */
export const shellStageIds = [
  "sources",
  "research_brief",
  "script",
  "storyboard",
  "narration_subtitles",
  "render",
  "outputs"
] as const;

/** Stages whose active artifacts are managed by the artifact service. */
export const reviewableArtifactStageIds = ["research_brief", "script", "storyboard"] as const;

/** Implemented media stage backed by narration/subtitle routes. */
export const narrationStageIds = ["narration_subtitles"] as const;

/** Ordered operator actions returned by the unified narration-stage model. */
export const narrationRecommendedNextActions = [
  "generate-audio",
  "generate-timing",
  "review-caption-failure",
  "review-numeric-speech",
  "export-subtitles",
  "generate-timeline",
  "ready-for-render",
  "review-pacing-failure",
  "prepare-package"
] as const;

/** Mutation kinds retained in narration action outcomes and success metadata. */
export const narrationActionKinds = [
  "generate-audio",
  "regenerate-segment",
  "generate-timing",
  "export-subtitles",
  "generate-timeline"
] as const;

/** Render stage backed by renderer preflight, start, status, and log routes. */
export const renderStageIds = ["render"] as const;

/** Outputs stage backed by renderer output discovery routes. */
export const outputStageIds = ["outputs"] as const;

/** Future media stages represented by explicit unavailable/readiness placeholders. */
export const placeholderStageIds = ["render", "outputs"] as const;

/** Readiness state for shell-only placeholders that reserve future route shapes. */
export const placeholderReadinessStatuses = [
  "not-implemented",
  "waiting-on-approved-artifact",
  "preflight-unavailable",
  "no-outputs-yet"
] as const;

/** Typed recovery categories surfaced by backend routes instead of raw errors. */
export const shellRecoveryKinds = [
  "external-change",
  "stale-stage",
  "validation-failure",
  "corrupted-metadata",
  "not-found"
] as const;

/** Recovery choices supported by local shell recovery routes. */
export const shellRecoveryChoiceKinds = [
  "reload-project",
  "use-latest",
  "discard-local-state",
  "import-backup",
  "create-repaired-copy",
  "continue-with-warning"
] as const;

/** Stable dashboard stage identifier used by backend routes and frontend tabs. */
export type ShellStageId = (typeof shellStageIds)[number];

/** Artifact-backed dashboard stage identifier. */
export type ReviewableArtifactStageId = (typeof reviewableArtifactStageIds)[number];

/** Route-backed narration/subtitle dashboard stage identifier. */
export type NarrationStageId = (typeof narrationStageIds)[number];
export type NarrationRecommendedNextAction = (typeof narrationRecommendedNextActions)[number];
export type NarrationActionKind = (typeof narrationActionKinds)[number];

/** Route-backed render dashboard stage identifier. */
export type RenderStageId = (typeof renderStageIds)[number];

/** Route-backed outputs dashboard stage identifier. */
export type OutputStageId = (typeof outputStageIds)[number];

/** Placeholder dashboard stage identifier for future media pipeline surfaces. */
export type PlaceholderStageId = (typeof placeholderStageIds)[number];

/** Placeholder readiness state returned when a media pipeline is out of scope. */
export type PlaceholderReadinessStatus = (typeof placeholderReadinessStatuses)[number];

/** Shell recovery response category. */
export type ShellRecoveryKind = (typeof shellRecoveryKinds)[number];

/** Recovery choice accepted by shell recovery routes. */
export type ShellRecoveryChoiceKind = (typeof shellRecoveryChoiceKinds)[number];

/** Project browser row returned by the local backend. */
export interface ShellProjectSummaryDto {
  /** Stable project ID from the workspace manifest. */
  readonly projectId: string;
  /** Folder name under the configured workspace root. */
  readonly folderName: string;
  /** Human-facing title shown in the project browser. */
  readonly title: string;
  /** Source intent that created the project. */
  readonly source: ProjectSource;
  /** Last manifest update timestamp for sorting and freshness display. */
  readonly updatedAt: string;
  /** Earliest stage requiring operator work, derived from current domain evidence. */
  readonly lastValidStage: ShellStageId | null;
  /** Compact status map for dashboard stage badges. */
  readonly stages: readonly ShellStageBadgeDto[];
}

/** Invalid project row with guided recovery options. */
export interface ShellInvalidProjectDto {
  /** Folder name under the workspace root. */
  readonly folderName: string;
  /** Machine-readable reason the project could not load. */
  readonly reason: ManifestInvalidReason;
  /** Workspace-level recovery options safe to show to the operator. */
  readonly recoveryOptions: readonly ManifestRecoveryOption[];
}

/** Project list response for the first-screen project browser. */
export interface ShellProjectListDto {
  /** Loadable projects discovered by the workspace service. */
  readonly projects: readonly ShellProjectSummaryDto[];
  /** Invalid project folders that should be shown as recoverable rows. */
  readonly invalidProjects: readonly ShellInvalidProjectDto[];
}

/** Manifest metadata; no field claims validated workflow progress. */
export interface ShellDiscoveredProjectDto {
  readonly projectId: string;
  readonly folderName: string;
  readonly title: string;
  readonly source: ProjectSource;
  readonly updatedAt: string;
  readonly workflowStatus: "pending";
}

/** Lightweight workspace discovery, separate from authoritative summaries. */
export interface ShellProjectDiscoveryDto {
  readonly projects: readonly ShellDiscoveredProjectDto[];
  readonly invalidProjects: readonly ShellInvalidProjectDto[];
}

/** Validated manifest metadata for entering a workspace before workflow inspection. */
export interface ShellProjectWorkspaceDto {
  readonly projectId: string;
  readonly title: string;
  readonly updatedAt: string;
  readonly workflowStatus: "pending";
}

/** Minimal per-stage status used by project rows and tab badges. */
export interface ShellStageBadgeDto {
  /** Dashboard stage represented by the badge. */
  readonly stageId: ShellStageId;
  /** Persisted workspace stage status, or ready when no state exists yet. */
  readonly status: StageStatus | "unavailable";
  /** Optional issue text from the workspace manifest or shell placeholder. */
  readonly issueMessage?: string;
}

/** Provider configuration summary safe for frontend display. */
export interface ShellProviderSummaryDto {
  /** Provider selection keyed by provider workflow stage. */
  readonly selections: Partial<Record<ProviderStage, ProviderId>>;
  /** Per-provider configuration health without secret values. */
  readonly providers: readonly ShellProviderStatusDto[];
}

/** One selected provider and its configuration health. */
export interface ShellProviderStatusDto {
  /** Provider workflow stage such as discovery or tts. */
  readonly stage: ProviderStage;
  /** Selected provider ID. */
  readonly providerId: ProviderId;
  /** Whether every required setting is present. */
  readonly configured: boolean;
  /** Required setting names and whether they are present. */
  readonly requiredSettings: readonly ShellProviderSettingDto[];
  /** Safe validation messages for missing configuration. */
  readonly issues: readonly ShellValidationIssueDto[];
}

/** One provider setting status with secret values intentionally omitted. */
export interface ShellProviderSettingDto {
  /** Required setting name. */
  readonly settingName: string;
  /** Whether the setting exists in a supported source. */
  readonly present: boolean;
  /** Whether the setting value is secret and must not be returned. */
  readonly secret: boolean;
}

/** Source card rendered in the Sources tab. */
export interface ShellSourceSummaryDto {
  /** Stable source identity from the source collection. */
  readonly sourceId: string;
  /** Original source URL. */
  readonly url: string;
  /** Best available source title. */
  readonly title?: string;
  /** Current capture/recovery lifecycle status. */
  readonly status: SourceCaptureStatus;
  /** Available issue cards for the source. */
  readonly issues: readonly ShellSourceIssueDto[];
}

/** Source origin rendered by the Sources tab without inspecting persisted files. */
export type ShellSourceOriginDto =
  | {
      /** Source was supplied manually by an operator or trusted caller. */
      readonly kind: "manual";
    }
  | {
      /** Source was discovered by a configured provider. */
      readonly kind: "provider";
      /** Provider that produced the candidate source. */
      readonly providerId: string;
      /** Query sent to the provider when this source was found. */
      readonly query: string;
    };

/** Source artifact summary rendered in a source row. */
export interface ShellSourceArtifactDto {
  /** Artifact category associated with this source. */
  readonly kind: SourceArtifactKind;
  /** Project-relative artifact path. */
  readonly path: string;
  /** Content hash recorded when the source artifact was created. */
  readonly hash: string;
  /** Timestamp when the artifact reference was created. */
  readonly createdAt: string;
}

/** Source row returned by the route-backed source workflow read model. */
export interface ShellSourceWorkflowRowDto extends ShellSourceSummaryDto {
  /** Manual or provider origin retained for operator display. */
  readonly origin: ShellSourceOriginDto;
  /** Resolved URL after fetch redirects, when known. */
  readonly resolvedUrl?: string;
  /** Publisher or site name, when known. */
  readonly publisher?: string;
  /** Timestamp when the page was fetched, when known. */
  readonly fetchedAt?: string;
  /** Artifacts captured or manually attached for this source. */
  readonly artifacts: readonly ShellSourceArtifactDto[];
}

/** Source issue card with route-backed operator actions. */
export interface ShellSourceIssueDto {
  /** Machine-readable issue code. */
  readonly code: SourceCaptureStatus;
  /** Human-readable issue detail. */
  readonly message: string;
  /** Actions allowed by the source state. */
  readonly actions: readonly SourceRecoveryAction[];
  /** Timestamp when the issue was recorded. */
  readonly recordedAt: string;
}

/** Readiness counts and IDs needed by the Sources tab controls. */
export interface ShellSourceReadinessDto {
  /** Number of sources ready for downstream use. */
  readonly readyCount: number;
  /** Number of active sources still needing capture or review. */
  readonly pendingCount: number;
  /** Number of failed or warning source states needing operator action. */
  readonly issueCount: number;
  /** Source IDs ready for downstream use. */
  readonly readySourceIds: readonly string[];
  /** Source IDs that still count as active source inputs. */
  readonly activeSourceIds: readonly string[];
  /** Issue buckets keyed by source lifecycle or issue code. */
  readonly issueBuckets: Partial<Record<SourceCaptureStatus, readonly string[]>>;
}

/** Complete source workflow state rendered by the local shell Sources tab. */
export type ShellSourceWorkflowReadModelDto =
  | {
      /** Discriminant indicating source workflow state is available. */
      readonly status: "ready";
      /** Project whose source workflow was read. */
      readonly projectId: string;
      /** Readiness counts, IDs, and issue buckets. */
      readonly readiness: ShellSourceReadinessDto;
      /** Approval freshness for the current source collection. */
      readonly approval: SourceReadinessApproval;
      /** Source rows in stable display order. */
      readonly sources: readonly ShellSourceWorkflowRowDto[];
      /** Provider, collection, or workflow issues not tied to one row. */
      readonly issues: readonly ShellSourceIssueDto[];
    }
  | {
      /** Discriminant indicating the source workflow dependency is unavailable. */
      readonly status: "unavailable";
      /** Machine-readable unavailable category for frontend branching. */
      readonly code: "source-workflow-unavailable";
      /** Human-readable recovery detail safe for the operator. */
      readonly message: string;
    };

/** Asset summary for read/upload route responses. */
export interface ShellAssetSummaryDto {
  /** Stable asset identity in the asset registry. */
  readonly assetId: string;
  /** Asset kind such as image, audio, video, or document. */
  readonly type: AssetType;
  /** Human-facing asset label. */
  readonly title: string;
  /** Rights status that controls downstream usage. */
  readonly rightsStatus: RightsStatus;
  /** Approval status for asset usage. */
  readonly approvalStatus: ApprovalStatus;
  /** Project-local or external asset reference. */
  readonly reference: string;
}

/** Artifact summary for research/script/storyboard tabs. */
export interface ShellArtifactSummaryDto {
  /** Stage-relevant review concerns, including retained resolution history. */
  readonly reviewFlags?: readonly ShellReviewFlagDto[];
  /** Artifact-backed dashboard stage. */
  readonly stageId: ReviewableArtifactStageId;
  /** Domain artifact kind represented by the stage. */
  readonly artifactKind: Extract<ArtifactKind, "research_brief" | "script" | "storyboard">;
  /** Stable artifact identifier when active content exists. */
  readonly artifactId?: string;
  /** Active artifact-set version used for approval freshness. */
  readonly artifactVersion?: number;
  /** Stage-specific artifact hash used for approval freshness. */
  readonly artifactHash?: string;
  /** Current artifact readiness state from the artifact service. */
  readonly readiness: ArtifactReadinessStatus;
  /** Editable field summaries exposed for inline edit controls. */
  readonly editableFields: readonly ShellEditableFieldDto[];
  /** Validation issues that block or qualify active content. */
  readonly validationIssues: readonly ShellValidationIssueDto[];
}

/** Review concern identity and audit metadata exposed by editorial tabs. */
export interface ShellReviewFlagDto extends ReviewFlag {}

/** Notes are required to record an explicit, versioned review decision. */
export interface ResolveReviewFlagRequestBody { readonly notes: string; }

/** Successful resolution includes authoritative review and workflow evidence. */
export interface ResolveReviewFlagResponseDto {
  readonly status: "resolved";
  readonly flagId: string;
  readonly artifactVersion: number;
  readonly artifacts: readonly ShellArtifactSummaryDto[];
  readonly approvals: readonly ShellApprovalSummaryDto[];
  readonly dashboard: ShellDashboardDto;
}

/** Editable artifact field exposed to the frontend without leaking file structure. */
export interface ShellEditableFieldDto {
  /** Stable field path accepted by artifact edit routes. */
  readonly path: string;
  /** Editable domain field kind. */
  readonly kind: EditableFieldKind;
  /** Current field value rendered in inline editors. */
  readonly value: string;
  /** Human-facing label for the editor. */
  readonly label: string;
  readonly linkedNarration?: {
    readonly sceneId: string;
    readonly expectedVersion: LinkedNarrationEditRequestBody["expectedVersion"];
    readonly sections: readonly Pick<ScriptSection, "kind" | "text">[];
  };
}

/** Approval summary used by review and regeneration controls. */
export interface ShellApprovalSummaryDto {
  /** Approval stage represented by the summary. */
  readonly stage: ApprovalStage;
  /** Current approval freshness state. */
  readonly status: ApprovalReadStatus;
  /** Current storyboard approval used for explicitly confirming a new image result. */
  readonly approvalId?: string;
  /** Artifact identity bound to a verified current approval. */
  readonly artifactVersion?: number;
  readonly artifactHash?: string;
  /** Whether approval can be submitted for the current artifact state. */
  readonly canApprove: boolean;
  /** Whether regeneration can be requested for this stage. */
  readonly canRequestRegeneration: boolean;
  /** Downstream unlock target affected by this approval, when known. */
  readonly unlockTarget?: UnlockTarget;
  /** Blocking issues safe to show near approval controls. */
  readonly issues: readonly ShellValidationIssueDto[];
}

/** Handoff summary shown when regeneration or import work is pending. */
export interface ShellHandoffSummaryDto {
  /** Agent handoff task ID, when one exists. */
  readonly taskId?: string;
  /** Current handoff task status. */
  readonly status: AgentHandoffTaskStatusValue | "missing";
  /** Operator-facing next step for pending or failed handoff work. */
  readonly nextAction?: string;
}

export type ShellRecoverySection = "review-flags" | "source-approval" | "editorial-approval";

/** Navigation target backed by current evidence for a stage readiness blocker. */
export interface ShellRecoveryDestinationDto {
  readonly ownerStageId: ShellStageId;
  readonly section?: ShellRecoverySection;
}

/** Stage readiness summary for tabs and dashboard refreshes. */
export interface ShellStageReadinessDto {
  /** Current preparation on the Narration card can remain available while generation awaits approval. */
  readonly numericSpeechPreparation?: ShellNumericSpeechPreparationDto;
  /** Exact-output quality work, separate from technical encoder completion. */
  readonly quality?: import("../production-workflow/quality-output-presentation.js").QualityOutputPresentation;
  /** Dashboard stage represented by this readiness response. */
  readonly stageId: ShellStageId;
  /** Domain-derived stage status, or unavailable when service evidence could not be read. */
  readonly status: StageStatus | "unavailable";
  /** Whether the frontend should enable primary actions for this stage. */
  readonly actionable: boolean;
  /** Human-readable readiness summary. */
  readonly summary: string;
  /** Blocking or warning issues that explain the state. */
  readonly issues: readonly ShellValidationIssueDto[];
  /** Ordered recovery destinations for supported blockers with an established owner. */
  readonly recoveryDestinations?: readonly ShellRecoveryDestinationDto[];
}

/** One canonical projection supplies badges, guidance, and a compatible resume target. */
export interface ShellWorkflowProjectionDto {
  /** Retains the legacy field name; this is the next operator stage, not the deepest completed stage. */
  readonly lastValidStage: ShellStageId;
  readonly stages: readonly ShellStageBadgeDto[];
  readonly readiness: readonly ShellStageReadinessDto[];
}

/** Placeholder state for future render and output stages. */
export interface ShellPlaceholderDto {
  /** Placeholder stage whose route shape is reserved. */
  readonly stageId: PlaceholderStageId;
  /** Explicit unavailable/readiness state for this future pipeline. */
  readonly readiness: PlaceholderReadinessStatus;
  /** Human-readable state summary for the tab. */
  readonly summary: string;
  /** Upstream stage that must be approved before this placeholder changes, if any. */
  readonly waitingOnStage?: ReviewableArtifactStageId;
}

/** Explicit decision for the combined review. An omitted decision denotes an existing wording or number review. */
export type CaptionWordingDecision = "wording-and-sentence-break";

export interface CaptionConflictPassage {
  readonly before: string;
  readonly difference: string;
  readonly after: string;
}

/** Narration/subtitle issue DTO safe for backend, frontend, and CLI display. */
export interface ShellNarrationIssueDto extends NumericSpeechIssueDetails {
  /** Opaque binding for the original audio behind a current caption conflict. */
  readonly audioPreviewId?: string;
  readonly wordingReview?: "available" | "accepted";
  readonly wordingReviewKind?: "wording" | "equivalent-number" | CaptionWordingDecision;
  readonly conflictPassages?: {
    readonly recognized: CaptionConflictPassage;
    readonly approved: CaptionConflictPassage;
  };
  /** Passages covered by the verified excerpt for a combined wording and break review. */
  readonly sentenceBreakReview?: {
    readonly observedPassage: string;
    readonly approvedPassage: string;
  };
  /** The timing reader verified the cache for this migration. The action revalidates it on use. */
  readonly alignmentRecovery?: "reuse-current";
  readonly boundaryId?: string;
  readonly boundarySceneIds?: readonly [outgoing: string, incoming: string];
  readonly boundaryDiagnostic?: BoundaryDiagnostic;
  readonly conflict?: CaptionCorrespondenceConflict;
  readonly partitionFailure?: NarrationValidationIssue["partitionFailure"];
  readonly replacementSpanId?: string;
  readonly sourceStartSeconds?: number;
  readonly sourceEndSeconds?: number;
  /** Machine-readable narration/subtitle issue code. */
  readonly code: string;
  /** Human-readable recovery or diagnostic detail. */
  readonly message: string;
  /** Dot-delimited field path affected by malformed persisted state, when applicable. */
  readonly field?: string;
  /** Segment affected by a single-segment issue, when applicable. */
  readonly segmentId?: string;
  readonly sceneId?: string;
  readonly scriptSectionId?: string;
  /** Cue-level failure; optional seconds describe its candidate window or final serialized interval. */
  readonly cueId?: string;
  readonly spanId?: string;
  readonly measuredDurationSeconds?: number;
  readonly requiredDurationSeconds?: number;
  readonly remediation?: string;
  /** Segments affected by readiness, timing, or preflight issues. */
  readonly segmentIds?: readonly string[];
  /** Provider affected by a generation issue or warning. */
  readonly providerId?: ProviderId;
}

/** Narration/subtitle warning DTO surfaced without blocking readiness by itself. */
export interface ShellNarrationWarningDto {
  readonly replacement?: CaptionReplacementDetail;
  /** Opaque binding for the original audio behind a current caption warning. */
  readonly audioPreviewId?: string;
  /** Machine-readable warning category. */
  readonly code: string;
  /** Human-readable warning detail. */
  readonly message: string;
  /** Segment affected by this warning, when applicable. */
  readonly segmentId?: string;
  /** Provider that produced this warning, when applicable. */
  readonly providerId?: ProviderId;
}

/** One narration segment preview row rendered by the shell UI. */
export interface ShellNarrationSegmentPreviewDto {
  /** Stable script segment identifier. */
  readonly segmentId: string;
  /** Human-readable source label such as a script section kind. */
  readonly sourceLabel: string;
  /** Short script text preview for operator inspection. */
  readonly textPreview: string;
  /** Current generation lifecycle state. */
  readonly status: NarrationGenerationStatus;
  /** Provider selected for generated or attempted audio. */
  readonly providerId?: ProviderId;
  /** Project-relative generated audio reference, when present. */
  readonly audioArtifactRef?: string;
  /** Renderability classification for current segment media. */
  readonly audioValidity?: "verified" | "mock" | "legacy" | "missing";
  /** Duration in seconds used for subtitle timing, when present. */
  readonly durationSeconds?: number;
  /** Timing confidence for duration metadata, when present. */
  readonly timingQuality?: NarrationTimingQuality;
  /** Segment-level blocking issues. */
  readonly issues?: readonly ShellNarrationIssueDto[];
  /** Segment-level warnings. */
  readonly warnings: readonly ShellNarrationWarningDto[];
}

/** One active or invalidated narration-stage artifact reference. */
export interface ShellNarrationStageArtifactDto {
  readonly kind: "speech-timing" | "rich-captions" | "subtitle-srt" | "subtitle-vtt" | "production-timeline";
  readonly artifactRef?: string;
  readonly current: boolean;
  readonly invalidatedAt?: string;
  readonly reason?: string;
}

/** Last successful narration mutation retained across stage refreshes. */
export interface ShellNarrationLastSuccessDto {
  readonly action: NarrationActionKind;
  readonly completedAt: string;
  readonly segmentId?: string;
  readonly measuredDurationSeconds?: number;
}

/** Source-bound transition reference for the explicit listening review operation. */
export interface ShellBoundaryReviewTransition {
  readonly boundaryId: string;
  readonly bindingHash: string;
  readonly outgoing: BoundaryWordOwner;
  readonly incoming: BoundaryWordOwner;
}

/** Current production pacing measurements for display. Omission carries no verified natural silence. */
export type ShellNarrationBoundaryOutcome = ShellBoundaryReviewTransition & { readonly targetSilenceSeconds: number } & (
  | { readonly outcome: "pause-omitted"; readonly reason: BoundaryPauseOmissionReason; readonly addedSilenceSeconds: 0 }
  | { readonly outcome: "automatic" | "operator-reviewed"; readonly naturalSilenceSeconds: number; readonly addedSilenceSeconds: number });

/** Complete current narration workflow state returned after reads and mutations. */
/** Review readiness for the active script. The preparation endpoint supplies the writable snapshot. */
export interface ShellNumericSpeechPreparationDto {
  readonly revision: number;
  readonly approval: import("../narration/numeric-speech-service.js").NumericSpeechPreparationSnapshot["approval"];
  readonly unresolved: import("../narration/numeric-speech-service.js").NumericSpeechPreparationState["unresolved"];
}

export interface ShellNarrationStageDto {
  readonly numericSpeechPreparation?: ShellNumericSpeechPreparationDto;
  readonly pacing?: {
    readonly policy: import("../timeline/scene-pacing-policy.js").ScenePacingPolicy;
    readonly status: "missing" | "current" | "stale" | "blocked";
    readonly issues: readonly ShellNarrationIssueDto[];
    /** Open explicitly to verify current candidates and read listening history. */
    readonly reviewTransitions?: readonly ShellBoundaryReviewTransition[];
    readonly boundaryOutcomes?: readonly ShellNarrationBoundaryOutcome[];
  };
  readonly projectId: string;
  readonly segments: readonly ShellNarrationSegmentPreviewDto[];
  readonly totalMeasuredDurationSeconds: number;
  readonly timing: {
    readonly status: "missing" | "current" | "stale";
    readonly quality?: NarrationTimingQuality;
    readonly cueCount: number;
  };
  readonly artifacts: readonly ShellNarrationStageArtifactDto[];
  readonly invalidations: readonly ShellNarrationStageArtifactDto[];
  readonly issues: readonly ShellNarrationIssueDto[];
  readonly warnings: readonly ShellNarrationWarningDto[];
  readonly readiness: ShellNarrationReadinessDto;
  readonly lastSuccess?: ShellNarrationLastSuccessDto;
  /** Recorded source subtitle export, independent of current pacing and package readiness. */
  readonly lastExportedAt?: string;
  readonly recommendedNextAction: NarrationRecommendedNextAction;
}

/** Successful narration mutation details paired with refreshed stage state. */
export interface ShellNarrationActionOutcomeDto {
  readonly action: NarrationActionKind;
  readonly status: "succeeded";
  readonly completedAt: string;
  readonly changedSegmentIds: readonly string[];
  readonly invalidated: readonly ShellNarrationStageArtifactDto[];
}

export type ShellNarrationMutationResponseDto =
  | { readonly status: "succeeded"; readonly outcome: ShellNarrationActionOutcomeDto; readonly stage: ShellNarrationStageDto }
  | { readonly status: "blocked"; readonly issues: readonly ShellNarrationIssueDto[]; readonly stage: ShellNarrationStageDto };

/** Preview response for the route-backed Narration/Subtitles tab. */
export type ShellNarrationPreviewDto =
  | {
      /** Discriminant indicating preview rows are available. */
      readonly status: "ready";
      /** Segment preview rows in approved script order. */
      readonly segments: readonly ShellNarrationSegmentPreviewDto[];
      /** State-level non-blocking warnings. */
      readonly warnings: readonly ShellNarrationWarningDto[];
      /** Unified workflow state supplied by the production narration route. */
      readonly stage?: ShellNarrationStageDto;
    }
  | {
      /** Discriminant indicating preview is blocked before rows can be shown. */
      readonly status: "blocked";
      /** Recovery issues safe for operator display. */
      readonly issues: readonly ShellNarrationIssueDto[];
      /** Unified workflow state supplied even when preview rows are blocked. */
      readonly stage?: ShellNarrationStageDto;
    };

/** Request body for single-segment narration generation and regeneration. */
export interface GenerateNarrationSegmentRequestBody {
  /** Stable script segment identifier to generate. */
  readonly segmentId: string;
}

/** Route response for full-project or single-segment narration generation. */
export type ShellGenerateNarrationResponseDto = GenerateNarrationResult | ShellNarrationMutationResponseDto;

/** Optional request body for the existing subtitle timing mutation. */
export interface GenerateSubtitleTimingRequestBody {
  /** Omitted or generate invokes alignment; reuse-current explicitly refreshes captions from cached alignment. */
  readonly alignmentMode?: "generate" | "reuse-current";
}

/** Route response for subtitle timing generation. */
export type ShellSubtitleTimingResponseDto =
  | {
      /** Discriminant indicating subtitle timing was generated. */
      readonly status: "generated";
      /** Generated subtitle cues in playback order. */
      readonly cues: readonly SubtitleCue[];
    }
  | {
      /** Discriminant indicating timing generation was blocked. */
      readonly status: "blocked";
      /** Recovery issues safe for operator display. */
      readonly issues: readonly ShellNarrationIssueDto[];
    }
  | ShellNarrationMutationResponseDto;

/** Route response for subtitle export generation. */
export type ShellSubtitleExportResponseDto =
  | {
      /** Discriminant indicating subtitle files were written. */
      readonly status: "exported";
      /** Registered subtitle export records. */
      readonly exports: readonly SubtitleExportRecord[];
    }
  | {
      /** Discriminant indicating export was blocked. */
      readonly status: "blocked";
      /** Recovery issues safe for operator display. */
      readonly issues: readonly ShellNarrationIssueDto[];
    }
  | ShellNarrationMutationResponseDto;

/** Route response for burned-in subtitle readiness reads. */
export interface ShellNarrationReadinessDto {
  /** Overall readiness state for narration/subtitle consumers. */
  readonly status: NarrationReadinessStatus;
  /** Blocking, stale, or warning issues. */
  readonly issues: readonly ShellNarrationIssueDto[];
  /** Non-blocking provider or timing warnings. */
  readonly warnings: readonly ShellNarrationWarningDto[];
  /** Current audio artifact references available to future render stages. */
  readonly audioArtifactRefs: readonly string[];
  /** Current subtitle export references available to future render stages. */
  readonly subtitleExportRefs: readonly string[];
  /** Unified workflow state supplied by the production narration route. */
  readonly stage?: ShellNarrationStageDto;
}

/** Route response for final-render narration/subtitle preflight reads. */
export type ShellNarrationRenderPreflightDto = NarrationRenderPreflightResult;

/** Route response for renderer preflight reads. */
export type ShellRenderPreflightDto = RenderPreflightResult;

/** Route response for render start mutations. */
export type ShellStartRenderResponseDto = StartRenderResult;

/** Route response for renderer status reads. */
export type ShellRenderStatusDto = RenderStatusResult;

/** Project-scoped observation response from the narrow renderer route. */
export type ShellRenderAttemptObservationDto =
  | RenderAttemptObservationResult
  | (ShellRendererUnavailableDto & { readonly projectId: string });

/** Route response for renderer log reads. */
export type ShellRenderLogsDto = RenderLogsResult;

/** Route response for renderer output discovery reads. */
export type ShellRenderOutputDiscoveryDto = RenderOutputDiscoveryResult;

/** Typed unavailable response returned when renderer routes are not configured. */
export interface ShellRendererUnavailableDto {
  /** Discriminant indicating the renderer dependency or method is unavailable. */
  readonly status: "unavailable";
  /** Machine-readable unavailable category for frontend branching. */
  readonly code: "renderer-unavailable";
  /** Human-readable recovery detail safe for the operator. */
  readonly message: string;
}

/** Failure code for one independently loaded render-stage resource. */
export type ShellRenderSubreadUnavailableCode = "renderer-unavailable" | "render-subread-failed" |
  "inspection-timeout" | "inspection-busy" | "inspection-cancelled" | "inspection-check-failed";

/**
 * Independent resource state returned by the aggregate render-stage route.
 * Domain status remains inside `data`; `state` describes read availability.
 */
export type ShellRenderStageResourceDto<T> =
  | { readonly state: "available"; readonly data: T }
  | { readonly state: "blocked"; readonly data: T }
  | { readonly state: "empty"; readonly data: T }
  | {
      readonly state: "unavailable";
      readonly code: ShellRenderSubreadUnavailableCode;
      readonly message: string;
      readonly check?: string;
      readonly elapsedMs?: number;
      readonly budgetMs?: number;
      readonly recovery?: "retry-readiness-check";
    };

/** Aggregate stage-data payload loaded independently by Render and Outputs tabs. */
export interface ShellRenderStageDataDto {
  /** Render preflight availability and readiness state. */
  readonly preflight: ShellRenderStageResourceDto<ShellRenderPreflightDto>;
  /** Current/latest attempt state, or an explicit empty state. */
  readonly attempt: ShellRenderStageResourceDto<ShellRenderStatusDto>;
  /** Preserved chronological logs, or an explicit empty state. */
  readonly logs: ShellRenderStageResourceDto<ShellRenderLogsDto>;
  /** Previous/current successful outputs, or an explicit empty state. */
  readonly outputs: ShellRenderStageResourceDto<ShellRenderOutputDiscoveryDto>;
}

/** Stage-data payload loaded by the Outputs tab. */
export interface ShellOutputsStageDataDto {
  /** Discoverable render outputs or typed unavailable response. */
  readonly discovery: ShellRenderOutputDiscoveryDto | ShellRendererUnavailableDto;
}

/** Route-backed stage-data payloads consumed by the frontend shell. */
export type ShellStageDataDto =
  | ShellRenderStageDataDto
  | ShellOutputsStageDataDto
  | ShellNarrationPreviewDto
  | ShellWorkflowSummariesDto
  | unknown;

/** Typed recovery response returned instead of failing silently. */
export interface ShellRecoveryDto {
  /** Recovery category. */
  readonly kind: ShellRecoveryKind;
  /** Human-readable detail safe for the operator. */
  readonly message: string;
  /** Recovery choices supported for the current state. */
  readonly choices: readonly ShellRecoveryChoiceKind[];
  /** Stage affected by the recovery condition, when known. */
  readonly stageId?: ShellStageId;
}

/** Generic validation or readiness issue used across route responses. */
export interface ShellValidationIssueDto extends NumericSpeechIssueDetails {
  readonly segmentId?: string;
  readonly sceneId?: string;
  readonly scriptSectionId?: string;
  /** Machine-readable issue code from a domain service or shell adapter. */
  readonly code: string;
  /** Human-readable detail safe for frontend display. */
  readonly message: string;
  /** Optional field path affected by the issue. */
  readonly field?: string;
}

/** Selected project dashboard response returned after opening a project. */
export interface ShellDashboardDto {
  /** Project browser summary for the selected project. */
  readonly project: ShellProjectSummaryDto;
  /** Stage the frontend should open first. */
  readonly selectedStage: ShellStageId;
  /** Provider status rendered in the dashboard header. */
  readonly providers: ShellProviderSummaryDto;
  /** Stage readiness summaries keyed by tab stage. */
  readonly readiness: readonly ShellStageReadinessDto[];
  /** Absolute project folder for external editorial authoring after source approval. */
  readonly editorialHandoff?: { readonly projectPath: string };
  /** Optional recovery banner state. */
  readonly recovery?: ShellRecoveryDto;
}

/** Combined workflow summaries consumed by dashboard routes. */
export interface ShellWorkflowSummariesDto {
  /** Provider status rendered in dashboard and tab headers. */
  readonly providers: ShellProviderSummaryDto;
  /** Stage readiness cards for currently implemented route-backed tabs. */
  readonly readiness: readonly ShellStageReadinessDto[];
  /** Approval control state for reviewable artifact stages. */
  readonly approvals: readonly ShellApprovalSummaryDto[];
  /** Agent handoff state for regeneration/import work. */
  readonly handoffs: readonly ShellHandoffSummaryDto[];
}

/** Request body for creating a new local project from the browser. */
export interface CreateShellProjectRequestBody {
  /** Source intent used by the workspace service to create the project. */
  readonly source: ProjectSource;
}

/** Request body for selecting an already discovered project. */
export interface SelectShellProjectRequestBody {
  /** Stable project identity selected by the operator. */
  readonly projectId: string;
}

/** Request body for stage resume requests. */
export interface ResumeShellStageRequestBody {
  /** Stage the operator wants to resume, or omitted to use last valid stage. */
  readonly stageId?: ShellStageId;
}

/** Request body for a source retry or remove action. */
export interface SourceActionRequestBody {
  /** Stable source identity to mutate. */
  readonly sourceId: string;
}

/** Request body for automatic source discovery. */
export interface DiscoverSourcesRequestBody {
  /** Optional query override; omitted means use the project source value. */
  readonly query?: string;
}

/** Request body for manual source URL intake. */
export interface AddManualSourceUrlRequestBody {
  /** Manual URL supplied by the operator. */
  readonly url: string;
}

/** Request body for pending source capture. */
export interface CaptureSourcesRequestBody {
  /** Optional source IDs to capture; omitted means capture every pending source. */
  readonly sourceIds?: readonly string[];
}

/** Request body for approving the current source set. */
export interface ApproveSourceReadinessRequestBody {
  /** Human or local actor approving the source set. */
  readonly approver: string;
}

/** Operation response for source discovery. */
export interface DiscoverSourcesResponseDto {
  /** Domain operation result returned by the source service. */
  readonly result: unknown;
  /** Fresh source workflow state after the operation attempt. */
  readonly workflow: ShellSourceWorkflowReadModelDto;
}

/** Operation response for manual URL intake. */
export interface AddManualSourceUrlResponseDto {
  /** Domain operation result returned by the source service. */
  readonly result: unknown;
  /** Fresh source workflow state after the operation attempt. */
  readonly workflow: ShellSourceWorkflowReadModelDto;
}

/** Operation response for pending source capture. */
export interface CaptureSourcesResponseDto {
  /** Domain operation result returned by the source service. */
  readonly result: unknown;
  /** Fresh source workflow state after the operation attempt. */
  readonly workflow: ShellSourceWorkflowReadModelDto;
}

/** Operation response for source readiness approval. */
export interface ApproveSourceReadinessResponseDto {
  /** Domain operation result returned by the source service. */
  readonly result: unknown;
  /** Fresh source workflow state after the operation attempt. */
  readonly workflow: ShellSourceWorkflowReadModelDto;
}

/** Request body for pasted source text recovery. */
export interface PasteSourceTextRequestBody extends SourceActionRequestBody {
  /** Replacement readable text supplied by the operator. */
  readonly text: string;
}

/** Request body for manually supplied screenshot metadata. */
export interface UploadSourceScreenshotRequestBody extends SourceActionRequestBody {
  /** Browser-uploaded filename for diagnostics and later display. */
  readonly filename: string;
  /** MIME type supplied for the uploaded screenshot. */
  readonly contentType: string;
  /** Byte length declared by the frontend upload control. */
  readonly sizeBytes: number;
}

/** Request body for continue-with-warning source recovery choices. */
export interface ContinueSourceWithWarningRequestBody extends SourceActionRequestBody {
  /** Recovery action recorded for the issue. */
  readonly action: Extract<SourceRecoveryAction, "continue-without-source">;
  /** Optional operator note explaining why the warning was accepted. */
  readonly note?: string;
}

/** Request body for asset upload metadata before file storage is implemented. */
export interface UploadAssetMetadataRequestBody {
  /** Asset kind being registered. */
  readonly type: AssetType;
  /** Human-facing asset label. */
  readonly title: string;
  /** Original filename or external asset reference. */
  readonly reference: string;
  /** Verified SHA-256 identity of the already-frozen project file. */
  readonly contentHash: string;
  /** Verified frozen file size in bytes. */
  readonly byteSize: number;
  /** Supported image or video MIME type when known. */
  readonly mediaType?: string;
  /** Scene requirements this asset is intended to fulfill. */
  readonly intendedUsages: readonly AssetIntendedUsage[];
  /** Rights status asserted by the operator. */
  readonly rightsStatus: RightsStatus;
  /** Optional attribution text retained for review surfaces. */
  readonly attribution?: string;
}

/** Request body for importing a complete artifact bundle. */
export interface ImportArtifactRequestBody {
  /** Import source shown to validation and diagnostics. */
  readonly source: "handoff" | "manual-json";
  /** Raw JSON-compatible artifact payload supplied by the caller. */
  readonly artifactSet: unknown;
  /** Optional handoff task ID associated with the import. */
  readonly taskId?: string;
}

/** Request body for inline artifact field edits. */
export type EditArtifactRequestBody = {
  /** Artifact-backed stage being edited. */
  readonly stageId: ReviewableArtifactStageId;
  /** Editable field path accepted by the artifact service. */
  readonly path: string;
  /** Editable field kind. */
  readonly kind: EditableFieldKind;
  /** Replacement field value. */
  readonly value: string;
} | {
  readonly stageId: "storyboard";
  readonly path: string;
  readonly kind: "storyboard_scene_visual_requirement";
  readonly value: SuppliedImageVisualRequirement;
  /** Exact loaded bundle identity, distinct from stage-specific approval hashes. */
  readonly expectedVersion: { readonly version: number; readonly hash: string };
} | LinkedNarrationEditRequestBody;

export interface LinkedNarrationEditRequestBody {
  readonly stageId: "storyboard";
  readonly kind: "linked_scene_narration";
  readonly path: string;
  readonly expectedVersion: { readonly version: number; readonly hash: string };
  readonly value: {
    readonly narration: string;
    readonly sections: readonly Pick<ScriptSection, "kind" | "text">[];
  };
}

/** Request body for editing a review note attached to a stage. */
export interface EditStageNoteRequestBody {
  /** Artifact-backed stage whose note is edited. */
  readonly stageId: ReviewableArtifactStageId;
  /** Replacement note text. */
  readonly note: string;
}

/** Request body for approving a reviewable artifact stage. */
export interface ApproveStageRequestBody {
  /** Approval stage to record. */
  readonly stage: ApprovalStage;
  /** Active artifact-set version being approved. */
  readonly artifactVersion: number;
  /** Active artifact-set hash being approved. */
  readonly artifactHash: string;
  /** Human or local actor approving the current artifact. */
  readonly approver: string;
  /** Optional approval note retained for auditability. */
  readonly notes?: string;
  /** Explicit image review, accepted only for storyboard approval. */
  readonly generatedSelection?: GeneratedSelection;
}

/** Request body for asking an agent handoff to regenerate a stage. */
export interface RequestRegenerationBody {
  /** Stage whose artifact should be regenerated. */
  readonly stage: ApprovalStage;
  /** Human or local actor requesting regeneration. */
  readonly requestedBy: string;
  /** Optional request note sent to the handoff workflow. */
  readonly notes?: string;
}

/** Request body for guided recovery routes. */
export interface ChooseRecoveryRequestBody {
  /** Recovery category the operator is resolving. */
  readonly kind: ShellRecoveryKind;
  /** Explicit recovery choice selected by the operator. */
  readonly choice: ShellRecoveryChoiceKind;
  /** Stage affected by the recovery choice, when applicable. */
  readonly stageId?: ShellStageId;
  /** Optional backup path used when importing workspace metadata. */
  readonly backupPath?: string;
}

/** Aggregate production workflow response consumed by Render and Outputs. */
export type ShellProductionWorkflowDto = ProductionWorkflowReadModel;
export type ShellProductionPackageReadinessDto = import("../production-workflow/production-workflow-service.js").ProductionPackageReadinessReadModel;

/** Render-package handoff choices exposed by the aggregate shell route. */
export type ShellProductionPackageHandoffCollectionDto = ProductionPackageHandoffCollection;

/** Explicit, recommended, or absent handoff selection exposed to navigation state. */
export type ShellProductionPackageHandoffSelectionDto = ProductionPackageHandoffSelection;

/** Exact render-package request body; project identity comes from the route. */
export interface CreateProductionPackageRequestBody {
  readonly request: CreateAgentHandoffTaskInput["request"] & { readonly taskKind: "render-package" };
}

/** Includes HTTP-success preparation blockers/conflicts; callers must inspect status. */
export type ShellCreateProductionPackageRequestResponseDto = CreateProductionPackageRequestResult | ShellProductionWorkflowUnavailableDto;

export interface ImportProductionPackageRequestBody {
  readonly taskId: string;
  readonly outputRefs: readonly string[];
}

export interface ApproveProductionPackageRequestBody {
  readonly packageVersion: number;
  readonly packageHash: string;
  readonly approver: string;
  readonly notes?: string;
}

export interface StartProductionAssessmentRequestBody {
  readonly outputHash: string;
}

export type AcceptProductionBaselineRequestBody = Omit<AcceptQualityFrameBaselineInput, "projectId">;
export type SubmitProductionReviewRequestBody = SubmitQualityReviewDecisionInput extends infer Input
  ? Input extends { readonly projectId: string }
    ? Omit<Input, "projectId">
    : never
  : never;

export interface ShellProductionWorkflowUnavailableDto {
  readonly status: "unavailable";
  readonly code: "production-workflow-unavailable" | "representative-sample-unavailable";
  readonly message: string;
}
