import { isNumericSpeechIssueCode, numericSpeechRecovery } from "../shared/numeric-speech-issues.js";
import type { ScenePacingPolicy } from "../timeline/scene-pacing-policy.js";
import type { ProductionTimelineFile, ProductionTimelineIssue } from "../timeline/index.js";
import { defaultCaptionFormatterOptions } from "./caption-policy.js";
import { traceDiagnostic } from "../diagnostics/read-inspection.js";
/**
 * Owns the public narration/subtitle service boundary. It coordinates script
 * approval reads, provider execution, project-local narration persistence,
 * artifact registration, and readiness reads, but it does not own approval
 * workflow state, script artifact persistence, or provider selection storage.
 */
import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { isDeepStrictEqual } from "node:util";
import { containedProjectFile, readContainedProjectFile } from "../filesystem/contained-project-files.js";
import { numericNarrationAuthorityIssues, type NumericSpeechCurrentReader, type NumericSpeechCurrentSnapshot } from "./numeric-speech-current.js";
import { composeNumericSpeechPlan } from "./numeric-speech-plan.js";
import type { NumericSpeechService } from "./numeric-speech-service.js";
import { NUMERIC_SPEECH_POLICY } from "../shared/numeric-speech.js";
import { activateNarration, inspectNarrationWithoutRecovery, recoverNarrationActivation, readCommittedNarrationDocument, type NarrationActivation } from "./narration-activation.js";
import { writeProjectDocument } from "../filesystem/project-document-write.js";
import { canonicalIdentity } from "../visual-materialization/scene-image-authority.js";
import { createProjectVisualMutationCoordinator } from "../visual-materialization/project-visual-mutation-coordinator.js";
import { readCaptionWordingAcceptances, saveCaptionWordingAcceptance } from "./caption-wording-acceptance.js";
import { createFfprobeMediaInspector, createFfprobeMediaProbe, type NarrationMediaInspector } from "./media-inspector.js";

import type { ApprovalRecord } from "../approvals/index.js";
import type { ArtifactApprovalMetadata, ScriptArtifact, ScriptSection } from "../artifacts/index.js";
import type { ProviderId } from "../providers/provider-registry.js";
import type { WorkspaceService } from "../workspace/workspace-service.js";
import type { CaptionWordingDecision, ShellNarrationStageDto } from "../shared/shell-contracts.js";
import { composeNarrationStage } from "./narration-stage.js";
import { formatCaptionCues, type CaptionFormatterOptions } from "./caption-formatter.js";
import { hashSpeechTiming, validateSpeechTiming } from "./speech-timing.js";
import { captionWarningPreviewId, readCaptionConflictPreviews, readCaptionWarningClip, type CaptionWarningAudioResult } from "./caption-warning-audio.js";
import { markSourceCaptionPublication, publicationIssue, readSourceCaptionPublicationIssues, writeSourceCaptionMember } from "./source-caption-publication.js";
import { productionCaptionReadability } from "../shared/caption-readability.js";
import { createMockTtsProvider, type TtsProviderAdapter, type TtsProviderSegmentResult } from "./mock-tts-provider.js";
import { hashNarrationState, serializeNarrationState, validateNarrationState } from "./narration-state.js";
import type { ProductionSpeechTimingService, ProductionSpeechTimingIssue } from "./production-speech-timing-service.js";
import { generateSubtitleExportBundle, type SubtitleExportBundleIssue } from "./subtitle-export-bundle.js";
import { generateSubtitleCues, serializeSrt, serializeVtt } from "./subtitle-export.js";
import type {
  NarrationReadinessResult,
  NarrationScriptApprovalMetadata,
  NarrationSegmentPreview,
  NarrationSegmentState,
  NarrationStateFile,
  NarrationValidationIssue,
  NarrationWarning,
  FormattedCaptionCue,
  SpeechTimingSegment,
  SubtitleCue,
  SubtitleExportRecord
} from "./index.js";
import { narrationSchemaVersion } from "./index.js";
import type { NarrationRuntimeIssue } from "./production-provider-factory.js";

/** Stable capability name exposed by the narration service. */
export const narrationCapability = "narration-subtitle-pipeline";

/** Project-relative path for the active persisted narration state bundle. */
export const narrationActivePath = "artifacts/narration/active.json";

/** Project-relative directory for generated narration audio artifacts. */
export const narrationAudioDirectory = "artifacts/narration/audio";

/** Project-relative path for SRT subtitle exports. */
export const narrationSrtExportPath = "artifacts/narration/subtitles.srt";

/** Project-relative path for VTT subtitle exports. */
export const narrationVttExportPath = "artifacts/narration/subtitles.vtt";

/** Project-relative path for current production speech timing. */
export const narrationSpeechTimingPath = "artifacts/narration/speech-timing.json";

/** Project-relative path for rich formatted caption cues. */
export const narrationRichCaptionPath = "artifacts/narration/subtitles.json";

/** Project-relative directory for previous valid narration state versions. */
export const narrationVersionsDirectory = "artifacts/narration/versions";

/** Stable workspace artifact ID used for the active narration state bundle. */
export const narrationStateArtifactId = "narration-state";

/** Stable workflow stage ID owned by narration/subtitle preparation. */
export const narrationStageId = "narration_subtitles";

/** Boundary that reads the active approved script without exposing artifact file layout. */
export interface NarrationScriptReader {
  /**
   * Reads the active script artifact and current metadata for narration generation.
   *
   * @param input - Project identity to inspect.
   * @returns Script and metadata, unavailable state, or invalid script state.
   */
  readApprovedScript(input: NarrationProjectInput): Promise<ReadApprovedScriptResult>;
}

/** Boundary that reads script approval state without coupling to approval file layout. */
export interface NarrationApprovalReader {
  /**
   * Reads current script approval freshness for narration generation.
   *
   * @param input - Project identity to inspect.
   * @returns Current or recovery-oriented script approval state.
   */
  readScriptApproval(input: NarrationProjectInput): Promise<ReadScriptApprovalResult>;
}

/** Boundary that resolves the selected TTS provider ID. */
export interface NarrationProviderSelection {
  /**
   * Loads the selected TTS provider for narration generation.
   *
   * @returns Provider ID selected for the tts stage.
   */
  loadTtsProviderId(): Promise<ProviderId>;
}

/** Boundary that constructs TTS provider adapters. */
export interface NarrationProviderFactory {
  /**
   * Creates a provider adapter for the selected provider.
   *
   * @param providerId - Selected TTS provider identifier.
   * @returns Provider adapter or unavailable result.
   */
  create(providerId: ProviderId): Promise<TtsProviderAdapter | ProviderUnavailableResult>;
}

/** Dependencies injected into the narration service for deterministic operation. */
export interface NarrationSubtitleServiceDependencies {
  /** Independent probe of staged provider output; defaults to production FFprobe. */
  readonly mediaInspector?: NarrationMediaInspector;
  readonly numericSpeechReader?: NumericSpeechCurrentReader;
  readonly numericSpeechPreparationReader?: Pick<NumericSpeechService, "readNumericSpeechPreparation">;
  /** Supplies stable version identifiers. */
  readonly createId: () => string;
  /** Supplies ISO timestamps for persisted narration state. */
  readonly now: () => string;
  /** Workspace boundary that owns project loading, artifact registration, and stage updates. */
  readonly workspace: Pick<WorkspaceService, "capability"> & Partial<WorkspaceService>;
  /** Script boundary used to read approved script sections and metadata. */
  readonly scriptReader: NarrationScriptReader;
  /** Approval boundary used to ensure narration is generated only from current script approval. */
  readonly approvalReader: NarrationApprovalReader;
  /** Provider selection boundary for the tts stage. */
  readonly providerSelection: NarrationProviderSelection;
  /** Provider adapter factory for selected TTS provider IDs. */
  readonly providerFactory: NarrationProviderFactory;
  /** Optional production alignment/timing orchestration used by real startup. */
  readonly productionTiming?: ProductionSpeechTimingService;
  /** Explicit caption readability limits paired with production timing. */
  readonly captionFormatterOptions?: CaptionFormatterOptions;
  /** Optional canonical timeline readiness used by the unified stage model. */
  readonly pacingPolicy?: ScenePacingPolicy;
  readonly timelineReadiness?: { readiness(input: NarrationProjectInput): Promise<{ readonly status: string; readonly timeline?: ProductionTimelineFile; readonly issues?: readonly ProductionTimelineIssue[] }> };
}

/** Input used by narration operations that target one project. */
export interface NarrationProjectInput {
  /** Stable project identifier to operate on. */
  readonly projectId: string;
}

/** Input accepted for full-project narration generation. */
export type GenerateNarrationInput = NarrationProjectInput;
/** Source-caption refresh can explicitly reuse cached verified alignment. */
export interface GenerateSubtitleTimingInput extends NarrationProjectInput {
  readonly alignmentMode?: "generate" | "reuse-current";
}

/** Input accepted for single-segment generation or regeneration. */
export interface GenerateNarrationSegmentInput extends NarrationProjectInput {
  /** Stable script segment identifier to generate. */
  readonly segmentId: string;
}

/** Current script read successfully for narration generation. */
export interface ReadApprovedScriptSuccess {
  /** Discriminant indicating script state was read. */
  readonly status: "read";
  /** Active script artifact containing ordered script sections. */
  readonly script: ScriptArtifact;
  /** Current script artifact version/hash metadata. */
  readonly metadata: ArtifactApprovalMetadata;
}

/** Script state could not be supplied to narration. */
export interface ReadApprovedScriptUnavailable {
  /** Discriminant indicating the script cannot currently be read. */
  readonly status: "unavailable";
  /** Safe diagnostic reason. */
  readonly reason: "not-found" | "invalid";
  /** Structured issues explaining invalid script state, when available. */
  readonly issues?: readonly NarrationValidationIssue[];
}

/** Result returned by the injected script reader. */
export type ReadApprovedScriptResult = ReadApprovedScriptSuccess | ReadApprovedScriptUnavailable;

/** Current script approval read successfully. */
export interface ReadCurrentScriptApprovalResult {
  /** Discriminant indicating current approval is available. */
  readonly status: "current";
  /** Current script approval record. */
  readonly approval: ApprovalRecord;
}

/** Non-current script approval states that block narration generation. */
export type ReadScriptApprovalResult =
  | ReadCurrentScriptApprovalResult
  | {
      /** Discriminant indicating no approval has been recorded. */
      readonly status: "missing";
      /** Approval stage that is missing. */
      readonly stage: "script";
    }
  | {
      /** Discriminant indicating approval no longer matches current script metadata. */
      readonly status: "stale" | "invalidated" | "superseded";
      /** Approval stage that is non-current. */
      readonly stage: "script";
      /** Existing approval record, when available. */
      readonly approval?: ApprovalRecord;
    };

/** Provider unavailable result returned by the provider factory boundary. */
export interface ProviderUnavailableResult {
  /** Discriminant indicating provider adapter construction failed. */
  readonly status: "unavailable";
  /** Selected provider that could not be constructed. */
  readonly providerId: ProviderId;
  /** Safe remediation message for callers. */
  readonly message: string;
  /** Actionable production runtime issues, when construction failed validation. */
  readonly issues?: readonly NarrationRuntimeIssue[];
}

/** Result returned after full-project narration generation. */
export type GenerateNarrationResult =
  | {
      /** Discriminant indicating narration state was generated and persisted. */
      readonly status: "generated";
      /** Persisted active narration state. */
      readonly state: NarrationStateFile;
    }
  | {
      /** Discriminant indicating generation was blocked before mutation. */
      readonly status: "blocked";
      /** Structured recovery issues. */
      readonly issues: readonly NarrationValidationIssue[];
    };

/** Result returned when reading segment preview state. */
export type ReadNarrationPreviewResult =
  | {
      /** Discriminant indicating preview state is available. */
      readonly status: "ready";
      /** Segment preview rows in approved script order. */
      readonly segments: readonly NarrationSegmentPreview[];
      /** State-level warnings. */
      readonly warnings: readonly NarrationWarning[];
    }
  | {
      /** Discriminant indicating preview state is not available. */
      readonly status: "blocked";
      /** Structured recovery issues. */
      readonly issues: readonly NarrationValidationIssue[];
    };

/** Result returned after subtitle timing generation. */
export type GenerateSubtitleTimingResult =
  | {
      /** Discriminant indicating cues were generated and persisted. */
      readonly status: "generated";
      /** Generated subtitle cues. */
      readonly cues: readonly SubtitleCue[];
      readonly warnings?: readonly NarrationWarning[];
    }
  | {
      /** Discriminant indicating timing generation was blocked. */
      readonly status: "blocked";
      /** Structured recovery issues. */
      readonly issues: readonly NarrationValidationIssue[];
    };

/** Result returned after subtitle export. */
export type ExportSubtitlesResult =
  | {
      /** Discriminant indicating subtitle files were written and registered. */
      readonly status: "exported";
      /** Export records for written subtitle files. */
      readonly exports: readonly SubtitleExportRecord[];
    }
  | {
      /** Discriminant indicating export was blocked. */
      readonly status: "blocked";
      /** Structured recovery issues. */
      readonly issues: readonly NarrationValidationIssue[];
    };

/** Result returned by render preflight checks. */
export interface NarrationRenderPreflightResult {
  /** Whether narration/subtitle inputs are ready for future render composition. */
  readonly status: "ready" | "blocked";
  /** Blocking narration/subtitle preflight issues. */
  readonly issues: readonly NarrationValidationIssue[];
}

/** Public narration/subtitle service interface. */
export interface NarrationSubtitleService {
  /** Capability name exposed for diagnostics and integration smoke tests. */
  readonly capability: typeof narrationCapability;
  /** Injected dependency bundle retained for deterministic tests and adapters. */
  readonly dependencies: NarrationSubtitleServiceDependencies;
  /**
   * Generates narration for every approved script segment.
   *
   * @param input - Project identity to generate narration for.
   * @returns Generated state or structured recovery issues.
   */
  generateNarration(input: GenerateNarrationInput): Promise<GenerateNarrationResult>;
  /**
   * Generates or regenerates one approved script segment.
   *
   * @param input - Project and segment identity to generate.
   * @returns Generated state or structured recovery issues.
   */
  generateSegment(input: GenerateNarrationSegmentInput): Promise<GenerateNarrationResult>;
  /**
   * Reads segment preview rows without exposing narration file layout.
   *
   * @param input - Project identity to inspect.
   * @returns Preview rows or structured recovery issues.
   */
  readPreview(input: NarrationProjectInput): Promise<ReadNarrationPreviewResult>;
  readCaptionWarningAudio(input: NarrationProjectInput & { previewId: string; signal?: AbortSignal }): Promise<CaptionWarningAudioResult>;
  acceptCaptionWording(input: NarrationProjectInput & { previewId: string; decision?: CaptionWordingDecision }): Promise<
    { readonly status: "accepted" } | { readonly status: "stale" | "unavailable"; readonly message: string }>;
  /** Reads the unified current narration workflow model. */
  readStage(input: NarrationProjectInput): Promise<ShellNarrationStageDto>;
  /**
   * Reads narration/subtitle readiness for downstream stages.
   *
   * @param input - Project identity to inspect.
   * @returns Ready, blocked, stale, or warning readiness state.
   */
  readReadiness(input: NarrationProjectInput): Promise<NarrationReadinessResult>;
  /**
   * Generates subtitle timing from current narration durations.
   *
   * @param input - Project identity to generate timing for.
   * @returns Generated cues or structured recovery issues.
   */
  generateSubtitleTiming(input: GenerateSubtitleTimingInput): Promise<GenerateSubtitleTimingResult>;
  /**
   * Exports generated subtitle cues to SRT and VTT artifacts.
   *
   * @param input - Project identity to export subtitles for.
   * @returns Export records or structured recovery issues.
   */
  exportSubtitles(input: NarrationProjectInput): Promise<ExportSubtitlesResult>;
  /**
   * Reads narration/subtitle render preflight blockers.
   *
   * @param input - Project identity to inspect.
   * @returns Ready result or blocking preflight issues.
   */
  readRenderPreflight(input: NarrationProjectInput): Promise<NarrationRenderPreflightResult>;
}

/** Creates a narration/subtitle service with injected boundaries. */
export function createNarrationSubtitleService(
  dependencies: NarrationSubtitleServiceDependencies
): NarrationSubtitleService {
  return {
    capability: narrationCapability,
    dependencies,
    async generateNarration(input) {
      return generateNarration(dependencies, input);
    },
    async generateSegment(input) {
      return generateNarration(dependencies, input, input.segmentId);
    },
    async readPreview(input) {
      return readPreview(dependencies, input);
    },
    readCaptionWarningAudio(input) {
      return inspectNarrationWithoutRecovery(() => readCaptionWarningAudio(dependencies, input));
    },
    acceptCaptionWording(input) {
      return acceptCaptionWording(dependencies, input);
    },
    async readStage(input) {
      return readStage(dependencies, input);
    },
    async readReadiness(input) {
      return readReadiness(dependencies, input);
    },
    async generateSubtitleTiming(input) {
      return generateSubtitleTiming(dependencies, input);
    },
    async exportSubtitles(input) {
      return exportSubtitles(dependencies, input);
    },
    async readRenderPreflight(input) {
      const readiness = await readReadiness(dependencies, input);
      return {
        status: readiness.status === "ready" || readiness.status === "warning" ? "ready" : "blocked",
        issues: readiness.issues
      };
    }
  };
}

async function readStage(
  dependencies: NarrationSubtitleServiceDependencies,
  input: NarrationProjectInput
): Promise<ShellNarrationStageDto> {
  const [preview, readiness, timelineReadiness, preparation] = await Promise.all([
    traceDiagnostic("narration.stage.preview", () => readPreview(dependencies, input)),
    traceDiagnostic("narration.stage.subtitle-readiness", () => readReadiness(dependencies, input)),
    traceDiagnostic("narration.stage.timeline-readiness", async () => dependencies.timelineReadiness?.readiness(input)),
    traceDiagnostic("narration.stage.numeric-preparation", async () => dependencies.numericSpeechPreparationReader?.readNumericSpeechPreparation(input))
  ]);
  const workspace = await ensureNarrationWorkspace(dependencies, input, false);
  const state = workspace.status === "ready" ? await readActiveState(workspace.projectPath, input.projectId) : undefined;
  const conflictPreviews = workspace.status === "ready" && state && readiness.issues.some(issue => issue.conflict)
    ? await readCaptionConflictPreviews(workspace.projectPath, state) : [];
  const checkedPreviews = await Promise.all(conflictPreviews.map(async preview => {
    if (!preview.sentenceBreakReview) return preview;
    const audio = await readCaptionWarningAudio(dependencies, { ...input, previewId: preview.previewId });
    return audio.status === "ready" ? preview : undefined;
  }));
  const savedWording = workspace.status === "ready" && checkedPreviews.some(preview => preview?.wordingReviewKind || preview?.sentenceBreakReview)
    ? await readCaptionWordingAcceptances(workspace.projectPath).catch(() => undefined) : undefined;
  const pendingScript = preview.status === "blocked" && workspace.status === "ready" && !state
    && (await dependencies.approvalReader.readScriptApproval(input)).status === "current"
    ? await dependencies.scriptReader.readApprovedScript(input) : undefined;
  const segments = preview.status === "ready"
    ? preview.segments.map((segment) => ({
        ...segment,
        audioValidity:
          segment.audioArtifactRef === undefined
            ? "missing" as const
            : segment.issues?.some((issue) => issue.code === "legacy-metadata-audio") === true
              ? "legacy" as const
              : segment.issues?.some((issue) => issue.code === "mock-audio-not-renderable") === true
                ? "mock" as const
                : "verified" as const
      }))
    : pendingScript?.status === "read" ? pendingScript.script.sections.map(scriptSectionToNarrationSegment)
      .map(segment => ({ ...segmentToPreview(segment), audioValidity: "missing" as const })) : [];
  const exports = state?.exports ?? [];
  const mapped = timelineReadiness?.status === "ready" ? timelineReadiness.timeline?.pacing?.productionCaptions : undefined;
  const pacingIssues = dependencies.pacingPolicy ? timelineReadiness?.issues ?? [] : [];
  const plan = timelineReadiness?.timeline?.pacing;
  const boundaryOutcomes = plan?.schemaVersion === 5 ? plan.boundaries.map(({ recovery }) => {
    const { bindingHash, outgoing, incoming } = recovery.binding;
    const base = { boundaryId: recovery.boundaryId, bindingHash, outgoing, incoming, targetSilenceSeconds: recovery.targetSilenceSeconds };
    if (recovery.outcome === "pause-omitted") {
      return { ...base, outcome: recovery.outcome, reason: recovery.reason, addedSilenceSeconds: 0 as const };
    }
    const insertionSegmentId = recovery.evidence.decision.candidate.insertion.segmentId;
    const source = recovery.binding.sources.find(({ segmentId }) => segmentId === insertionSegmentId)!;
    return { ...base, outcome: recovery.outcome, naturalSilenceSeconds: recovery.existingSilenceSeconds,
      addedSilenceSeconds: recovery.insertedFrames / source.sampleRate };
  }) : [];
  const reviewTransitions = boundaryOutcomes.flatMap(({ boundaryId, bindingHash, outgoing, incoming, ...outcome }) =>
    outcome.outcome === "operator-reviewed" || (outcome.outcome === "pause-omitted" && outcome.reason === "review-unconfirmed")
      ? [{ boundaryId, bindingHash, outgoing, incoming }] : []);
  const pacing = dependencies.pacingPolicy ? {
    policy: dependencies.pacingPolicy,
    status: timelineReadiness?.status === "ready" ? "current" as const : timelineReadiness?.status === "stale" ? "stale" as const : pacingIssues.some(i => i.code !== "missing-timeline") ? "blocked" as const : "missing" as const,
    issues: pacingIssues,
    ...(reviewTransitions.length > 0 ? { reviewTransitions } : {}),
    ...(timelineReadiness?.status === "ready" && boundaryOutcomes.length > 0 ? { boundaryOutcomes } : {})
  } : undefined;
  const artifacts = [
    { kind: "speech-timing" as const, current: (state?.cues.length ?? 0) > 0 },
    { kind: "rich-captions" as const, current: (state?.cues.length ?? 0) > 0, ...(mapped ? { artifactRef: mapped.richJsonArtifactRef } : {}) },
    ...(["srt", "vtt"] as const).map((format) => {
      const record = exports.find((candidate) => candidate.format === format);
      return { kind: `subtitle-${format}` as const, current: record !== undefined, ...(record === undefined ? {} : { artifactRef: mapped ? format === "srt" ? mapped.srtArtifactRef : mapped.vttArtifactRef : record.artifactRef }) };
    }),
    { kind: "production-timeline" as const, current: timelineReadiness?.status === "ready" && !state?.captionFormattingIssues?.length }
  ];
  return composeNarrationStage({
    projectId: input.projectId,
    ...(preparation?.status === "ready" ? { numericSpeechPreparation: {
      revision: preparation.revision, approval: preparation.snapshot.approval, unresolved: preparation.unresolved
    } } : {}),
    segments,
    timing: { status: (state?.cues.length ?? 0) > 0 ? "current" : "missing", cueCount: state?.cues.length ?? 0 },
    artifacts,
    lastExportedAt: exports.map(({ generatedAt }) => generatedAt).sort().at(-1),
    issues: [...readiness.issues.map(issue => {
      const preview = checkedPreviews.find(row => row?.segmentId === issue.segmentId && row && isDeepStrictEqual(row.conflict, issue.conflict));
      const wordingReviewKind = preview?.sentenceBreakReview ? "wording-and-sentence-break" as const : preview?.wordingReviewKind;
      return preview ? { ...issue, audioPreviewId: preview.previewId,
        ...(preview.conflictPassages ? { conflictPassages: preview.conflictPassages } : {}),
        ...(preview.sentenceBreakReview ? { sentenceBreakReview: preview.sentenceBreakReview } : {}),
        ...(wordingReviewKind && savedWording ? {
          wordingReview: savedWording.some(row => row.acceptanceId === preview.previewId &&
            (!preview.sentenceBreakReview || row.decision === wordingReviewKind && isDeepStrictEqual(row.conflict, preview.conflict)))
            ? "accepted" as const : "available" as const,
          wordingReviewKind
        } : {}) } : issue;
    }), ...pacingIssues],
    ...(pacing ? { pacing } : {}),
    warnings: readiness.warnings.map(warning => {
      const previewId = state && captionWarningPreviewId(state, warning);
      return previewId ? { ...warning, audioPreviewId: previewId } : warning;
    })
  });
}

async function currentCaptionConflict(dependencies: NarrationSubtitleServiceDependencies,
  input: NarrationProjectInput & { previewId: string }, projectPath: string) {
  const approval = await dependencies.approvalReader.readScriptApproval(input);
  const active = await readActiveState(projectPath, input.projectId);
  if (!active || approval.status !== "current" || approval.approval.approvalId !== active.scriptApproval.approvalId ||
      approval.approval.artifactVersion !== active.scriptApproval.artifactVersion ||
      approval.approval.artifactHash !== active.scriptApproval.artifactHash) return;
  const preview = (await readCaptionConflictPreviews(projectPath, active)).find(row => row.previewId === input.previewId);
  if (preview) return { preview, scriptApprovalId: active.scriptApproval.approvalId,
    segment: active.segments.find(row => row.segmentId === preview.segmentId) };
}

const captionWordingMutations = createProjectVisualMutationCoordinator();
async function acceptCaptionWording(dependencies: NarrationSubtitleServiceDependencies,
  input: Parameters<NarrationSubtitleService["acceptCaptionWording"]>[0]): ReturnType<NarrationSubtitleService["acceptCaptionWording"]> {
  const stale = { status: "stale" as const, message: "This caption mismatch can no longer be accepted. Refresh Narration & Subtitles." };
  try {
    const project = await dependencies.workspace.loadProject?.(input);
    if (project?.status !== "loaded") return stale;
    const { projectPath } = project.snapshot;
    const result = await captionWordingMutations.run({ projectPath }, async () => {
      async function eligibleReview() {
        const current = await currentCaptionConflict(dependencies, input, projectPath);
        const preview = current?.preview;
        if (input.decision ? preview?.sentenceBreakReview : preview?.wordingReviewKind && !preview.sentenceBreakReview) return current;
      }
      if (!await eligibleReview()) return stale;
      const audio = await inspectNarrationWithoutRecovery(() => readCaptionWarningAudio(dependencies, input));
      if (audio.status !== "ready") return { status: audio.status, message: audio.message };
      const latest = await eligibleReview();
      if (!latest) return stale;
      const { preview, scriptApprovalId } = latest;
      const binding = {
        acceptanceId: preview.previewId, projectId: input.projectId, scriptApprovalId,
        rawTimingHash: preview.rawTimingHash, segmentId: preview.segmentId,
        conflict: preview.conflict, acceptedAt: dependencies.now()
      };
      await saveCaptionWordingAcceptance(projectPath, input.decision
        ? { ...binding, decision: input.decision, audioHash: preview.audioHash } : binding);
      return { status: "accepted" as const };
    });
    return result.status === "completed" ? result.value : { status: "unavailable", message: result.message };
  } catch {
    return { status: "unavailable", message: "Could not save this caption review. Check project storage and try again." };
  }
}

async function readCaptionWarningAudio(
  dependencies: NarrationSubtitleServiceDependencies,
  input: NarrationProjectInput & { previewId: string; signal?: AbortSignal }
): Promise<CaptionWarningAudioResult> {
  const stale = { status: "stale" as const, message: "This caption diagnostic is out of date. Reload Narration & Subtitles before listening." };
  const unavailable = { status: "unavailable" as const, message: "The original narration clip is unavailable. Check that the recorded WAV is present, then try again." };
  try {
    const project = await dependencies.workspace.loadProject?.(input);
    if (project?.status !== "loaded") return unavailable;
    const { projectPath, manifest } = project.snapshot;
    const state = await readActiveState(projectPath, input.projectId);
    if (!state) return stale;
    if (state.captionFormattingIssues?.length) {
      const currentPreview = () => currentCaptionConflict(dependencies, input, projectPath);
      const current = await currentPreview();
      if (!current) return stale;
      const { preview, segment } = current;
      const registered = manifest.artifacts[`narration-audio-${preview.segmentId}`];
      if (segment?.media?.kind !== "verified-audio" || registered?.type !== "narration-audio" ||
          registered.stageId !== narrationStageId || registered.path !== segment.media.artifactRef) return unavailable;
      const bytes = await readCaptionWarningClip({ projectPath, artifactRef: registered.path, audioHash: preview.audioHash,
        range: preview.range, signal: input.signal });
      const latest = bytes && await currentPreview();
      input.signal?.throwIfAborted();
      return bytes && latest ? { status: "ready", bytes } : stale;
    }
    const warning = state.warnings.find(row => captionWarningPreviewId(state, row) === input.previewId);
    const range = warning?.replacement;
    if (!warning || !range) return stale;
    const segment = state.segments.find(row => row.segmentId === warning.segmentId);
    if (segment?.media?.kind !== "verified-audio") return unavailable;
    const registered = manifest.artifacts[`narration-audio-${segment.segmentId}`];
    if (registered?.type !== "narration-audio" || registered.stageId !== narrationStageId || registered.path !== segment.media.artifactRef) return unavailable;

    const timingBytes = await readContainedProjectFile(projectPath, narrationSpeechTimingPath);
    const timing = validateSpeechTiming(timingBytes && JSON.parse(timingBytes.toString("utf8")));
    if (!timing.valid || timing.timing.projectId !== input.projectId) return stale;
    const measured = timing.timing.segments.find(row => row.segmentId === segment.segmentId);
    const proof = timing.timing.reconciliation;
    const sameRange = (row: typeof range & { segmentId: string }) => row.segmentId === segment.segmentId
      && row.startSeconds === range.startSeconds && row.endSeconds === range.endSeconds
      && row.approvedText === range.approvedText && row.observedText === range.observedText
      && JSON.stringify(row.sourceWordIds) === JSON.stringify(range.sourceWordIds);
    const recorded = range.replacementSpanId
      ? proof && "replacements" in proof && proof.replacements.some(row => row.spanId === range.replacementSpanId && sameRange(row))
      : proof?.corrections.some(row => sameRange({ ...row, sourceWordIds: [row.wordId] }));
    if (!recorded || measured?.audioArtifactRef !== registered.path) return stale;

    const bytes = await readCaptionWarningClip({ projectPath, artifactRef: registered.path, audioHash: measured.inputAudioHash, range, signal: input.signal });
    const latest = await readActiveState(projectPath, input.projectId);
    const latestTiming = await readContainedProjectFile(projectPath, narrationSpeechTimingPath);
    input.signal?.throwIfAborted();
    return bytes && latest && !latest.captionFormattingIssues?.length
      && latest.warnings.some(row => captionWarningPreviewId(latest, row) === input.previewId) && timingBytes && latestTiming?.equals(timingBytes)
      ? { status: "ready", bytes } : stale;
  } catch { return unavailable; }
}

/**
 * Creates the default provider factory for built-in provider adapters.
 *
 * @returns Factory that supports deterministic development mock metadata.
 */
export function createDefaultNarrationProviderFactory(): NarrationProviderFactory {
  return {
    async create(providerId) {
      if (providerId === "mock-tts") {
        return createMockTtsProvider();
      }
      return {
        status: "unavailable",
        providerId,
        message: `Provider ${providerId} is not available for local narration generation.`
      };
    }
  };
}

async function generateNarration(
  dependencies: NarrationSubtitleServiceDependencies,
  input: GenerateNarrationInput,
  onlySegmentId?: string
): Promise<GenerateNarrationResult> {
  const workspace = await ensureNarrationWorkspace(dependencies, input);
  if (workspace.status !== "ready") return { status: "blocked", issues: [workspace.issue] };
  return activateNarration({ ...workspace, projectId: input.projectId }, activation =>
    generateNarrationInTransaction(dependencies, input, activation, onlySegmentId));
}

function prepareSynthesisPlans(segments: readonly NarrationSegmentState[], script: ReadApprovedScriptSuccess,
  approval: ReadCurrentScriptApprovalResult, snapshot?: NumericSpeechCurrentSnapshot) {
  if (snapshot && snapshot.policy !== NUMERIC_SPEECH_POLICY) return { status: "blocked" as const, issues: [{ code: "numeric-choice-stale" as const,
    message: "Numeric speech policy is unsupported. Reload current pronunciation choices before generation." }] };
  const plans = segments.map(segment => composeNumericSpeechPlan({
    segmentId: segment.segmentId, displayText: segment.text,
    scriptApproval: { stage: "script", artifactId: script.metadata.artifactId,
      artifactVersion: script.metadata.artifactVersion, artifactHash: script.metadata.artifactHash,
      approvalId: approval.approval.approvalId, approvedAt: approval.approval.approvedAt },
    documentRevision: snapshot?.documentRevision ?? 0,
    choices: snapshot?.newSynthesisChoices?.[segment.segmentId]
  }));
  const issues = plans.flatMap(result => result.status === "blocked" ? result.issues : []);
  return issues.length ? { status: "blocked" as const, issues } : { status: "ready" as const, plans };
}

async function generateNarrationInTransaction(
  dependencies: NarrationSubtitleServiceDependencies,
  input: GenerateNarrationInput,
  activation: NarrationActivation,
  onlySegmentId?: string
): Promise<GenerateNarrationResult> {
  const workspace = await ensureNarrationWorkspace(dependencies, input);
  if (workspace.status !== "ready") {
    return {
      status: "blocked",
      issues: [workspace.issue]
    };
  }

  const approval = await dependencies.approvalReader.readScriptApproval(input);
  if (approval.status !== "current") {
    return {
      status: "blocked",
      issues: [approvalToIssue(approval)]
    };
  }

  const script = await dependencies.scriptReader.readApprovedScript(input);
  if (script.status !== "read") {
    return {
      status: "blocked",
      issues: script.issues ?? [
        {
          code: "missing-script-approval",
          message: "Current script artifact is required before narration generation."
        }
      ]
    };
  }

  const existing = await readActiveState(workspace.projectPath, input.projectId);
  const requestedSegments = script.script.sections.map(scriptSectionToNarrationSegment);
  const selectedSegments =
    onlySegmentId === undefined
      ? requestedSegments
      : requestedSegments.filter((segment) => segment.segmentId === onlySegmentId);
  if (onlySegmentId !== undefined && selectedSegments.length === 0) {
    return {
      status: "blocked",
      issues: [{ code: "unknown-segment", segmentId: onlySegmentId,
        message: `Segment ${onlySegmentId} is not part of the current approved script.` }]
    };
  }

  const numeric = await dependencies.numericSpeechReader?.readCurrent(input);
  if (numeric?.status === "blocked") return numeric;
  // Resolve the entire requested set before any provider can write audio. Only
  // new-synthesis intent is consumed here; retrospective choices describe audio.
  const preflight = prepareSynthesisPlans(selectedSegments, script, approval, numeric?.snapshot);
  if (preflight.status === "blocked") return preflight;
  const { plans } = preflight;
  const spokenTextBySegment = new Map(plans.flatMap(result => result.status === "resolved"
    ? [[result.plan.segmentId, result.plan.spokenText] as const] : []));

  const providerId = await dependencies.providerSelection.loadTtsProviderId();
  const sourceIdentity = canonicalIdentity({ script, approval, numeric, providerId });
  activation.setSourceRecheck(async () => canonicalIdentity({
    script: await dependencies.scriptReader.readApprovedScript(input),
    approval: await dependencies.approvalReader.readScriptApproval(input),
    numeric: await dependencies.numericSpeechReader?.readCurrent(input),
    providerId: await dependencies.providerSelection.loadTtsProviderId()
  }) === sourceIdentity);
  const providerCandidate = await dependencies.providerFactory.create(providerId);
  if ("status" in providerCandidate && providerCandidate.status === "unavailable") {
    return {
      status: "blocked",
      issues:
        providerCandidate.issues?.map((issue) => ({
          code: issue.code,
          providerId,
          message: issue.message,
          remediation: issue.remediation,
          setupDocument: issue.setupDocument
        })) ??
        [
          {
            code: "provider-not-configured",
            providerId,
            message: providerCandidate.message
          }
        ]
    };
  }
  const provider = providerCandidate as TtsProviderAdapter;

  const generatedSegments = new Map(existing?.segments.map((segment) => [segment.segmentId, segment]));
  for (const segment of selectedSegments) {
    let providerResult: TtsProviderSegmentResult;
    try {
      providerResult = await provider.generateSegment({
        projectPath: activation.stagingPath,
        segmentId: segment.segmentId,
        order: segment.order,
        text: spokenTextBySegment.get(segment.segmentId)!
      });
    } catch (error) {
      return {
        status: "blocked",
        issues: [
          {
            code: "provider-generation-failed",
            providerId,
            segmentId: segment.segmentId,
            message: error instanceof Error ? error.message : "TTS provider failed during narration generation."
          }
        ]
      };
    }
    if (providerResult.status === "failed") {
      return {
        status: "blocked",
        issues: [
          {
            code: "provider-generation-failed",
            providerId: providerResult.providerId,
            segmentId: segment.segmentId,
            message: providerResult.message
          }
        ]
      };
    }

    if (providerResult.providerId !== providerId || providerResult.providerMetadata && providerResult.providerMetadata.id !== providerId)
      return { status: "blocked", issues: [{ code: "numeric-choice-stale", segmentId: segment.segmentId,
        message: "Provider result does not match the selected synthesis provider. Explicitly regenerate with verified provider provenance." }] };
    const plan = plans.find(result => result.status === "resolved" && result.plan.segmentId === segment.segmentId);
    if (plan?.status !== "resolved") throw new Error("Missing preflight speech plan.");
    if ((providerId === "kokoro-local" || plan.plan.schemaVersion === 3) && providerResult.media?.kind !== "verified-audio")
      return { status: "blocked", issues: [{ code: "numeric-choice-stale", segmentId: segment.segmentId,
        message: "Production synthesis requires independently verified audio before speech-plan activation. Restore the provider and regenerate." }] };
    await containedProjectFile(activation.stagingPath, providerResult.audioArtifactRef, true);
    await persistAudioMetadataIfMissing(activation.stagingPath, segment, providerResult);
    const stagedPath = await containedProjectFile(activation.stagingPath, providerResult.audioArtifactRef);
    const bytes = await readFile(stagedPath);
    const inputAudioHash = `sha256:${createHash("sha256").update(bytes).digest("hex")}`;
    let speechPlan: NarrationSegmentState["speechPlan"];
    let audioArtifactRef = providerResult.audioArtifactRef;
    if (providerResult.media?.kind === "verified-audio") {
      const inspected = await (dependencies.mediaInspector ?? createFfprobeMediaInspector({ probe: createFfprobeMediaProbe() }))
        .inspect({ filePath: stagedPath, allowedRoot: activation.stagingPath });
      if (inspected.status === "rejected") return { status: "blocked", issues: [{ code: "numeric-runtime-unavailable", segmentId: segment.segmentId,
        message: inspected.issue.message, remediation: "Restore readable provider WAV output and FFprobe setup, then explicitly regenerate narration.",
        setupDocument: "docs/narration-runtime.md" }] };
      // FFprobe serializes seconds to six decimals. Accept that representation
      // loss only when both values still own exactly the same native samples.
      const sameDuration = (duration: number) => Number.isFinite(duration)
        && Math.abs(duration - inspected.media.durationSeconds) <= .0000005 + 1e-12
        && Math.round(duration * inspected.media.sampleRate) === Math.round(inspected.media.durationSeconds * inspected.media.sampleRate);
      if (!providerResult.providerMetadata
        || providerResult.media.artifactRef !== providerResult.audioArtifactRef
        || canonicalIdentity({ ...providerResult.media, kind: undefined, artifactRef: undefined, durationSeconds: undefined }) !== canonicalIdentity({ ...inspected.media, kind: undefined, artifactRef: undefined, durationSeconds: undefined })
        || !sameDuration(providerResult.durationSeconds) || !sameDuration(providerResult.media.durationSeconds)
        || !bytes.equals(await readFile(stagedPath)))
        return { status: "blocked", issues: [{ code: "numeric-choice-stale", segmentId: segment.segmentId,
          message: "Provider audio/provenance does not match independent media inspection. Restore the selected provider and FFprobe setup, then explicitly regenerate." }] };
      audioArtifactRef = `${narrationAudioDirectory}/${segment.segmentId}.${inputAudioHash.slice(7)}.wav`;
      try {
        const existingAudio = await readFile(await containedProjectFile(workspace.projectPath, audioArtifactRef));
        if (!existingAudio.equals(bytes)) return { status: "blocked", issues: [{ code: "numeric-storage-failed", segmentId: segment.segmentId,
          message: "Existing content-addressed audio has divergent bytes. Preserve and inspect that file before explicit regeneration." }] };
      } catch (error) { if (!isNodeError(error) || error.code !== "ENOENT") throw error; }
      speechPlan = { schemaVersion: plan.plan.schemaVersion, plan: plan.plan, providerRequestText: spokenTextBySegment.get(segment.segmentId)!,
        inputAudioHash, providerMetadata: { ...providerResult.providerMetadata } };
    }
    await writeProjectDocument(await containedProjectFile(workspace.projectPath, audioArtifactRef, true), bytes);
    generatedSegments.set(segment.segmentId, {
      ...segment,
      status: "generated",
      providerId: providerResult.providerId,
      providerMetadata: providerResult.providerMetadata,
      audioArtifactRef,
      durationSeconds: providerResult.durationSeconds,
      timingQuality: providerResult.timingQuality,
      generatedAt: dependencies.now(),
      warnings: providerResult.warnings,
      media: providerResult.media ? { ...providerResult.media, artifactRef: audioArtifactRef } : undefined,
      ...(speechPlan ? { speechPlan } : {}),
      ...(providerResult.media?.kind === "mock-metadata"
        ? { recovery: { action: "regenerate-production-audio" as const, issueCode: "mock-audio-not-renderable" as const } }
        : {})
    });
  }

  const draft = buildState({
    dependencies,
    input,
    approval: approval.approval,
    scriptMetadata: script.metadata,
    segments: requestedSegments.map((segment) => generatedSegments.get(segment.segmentId) ?? segment),
    previous: existing
  });
  // Retained legacy segments have no invented synthesis provenance. A mixed
  // regeneration stays legacy-readable until every verified segment is bound.
  const versioned: NarrationStateFile = { ...draft, schemaVersion: draft.segments.every(s => s.media?.kind !== "verified-audio" || s.speechPlan) ? 3 : narrationSchemaVersion };
  const state: NarrationStateFile = { ...versioned,
    ...(versioned.version ? { version: { ...versioned.version, hash: hashNarrationState(versioned) } } : {}) };
  const validation = validateNarrationState(state, {
    previousValidVersion: existing?.version
  });
  if (!validation.valid) {
    return {
      status: "blocked",
      issues: validation.issues
    };
  }

  const persisted = await persistStateAndManifest(dependencies, workspace.projectPath, validation.state, existing);
  if (persisted.status === "blocked") {
    return persisted;
  }
  return {
    status: "generated",
    state: validation.state
  };
}

async function generateSubtitleTiming(
  dependencies: NarrationSubtitleServiceDependencies,
  input: GenerateSubtitleTimingInput
): Promise<GenerateSubtitleTimingResult> {
  const workspace = await ensureNarrationWorkspace(dependencies, input);
  if (workspace.status !== "ready") {
    return {
      status: "blocked",
      issues: [workspace.issue]
    };
  }
  const state = await readActiveState(workspace.projectPath, input.projectId);
  if (state === undefined) {
    return {
      status: "blocked",
      issues: [
        {
          code: "missing-audio",
          message: "Subtitle timing requires generated audio for every required segment."
        }
      ]
    };
  }
  const missingAudio = state.segments.filter(
    (segment) => segment.audioArtifactRef === undefined || segment.durationSeconds === undefined
  );
  if (missingAudio.length > 0) {
    return {
      status: "blocked",
      issues: [
        {
          code: "missing-audio",
          message: "Subtitle timing requires generated audio for every required segment.",
          segmentIds: missingAudio.map((segment) => segment.segmentId)
        }
      ]
    };
  }

  const metadataOnly = state.segments.filter(isMetadataOnlySegment);
  if (metadataOnly.length > 0) {
    return {
      status: "blocked",
      issues: metadataOnlyIssues(metadataOnly)
    };
  }

  if (dependencies.productionTiming !== undefined) {
    try {
    let script: ReadApprovedScriptResult | undefined;
    let approval: ReadScriptApprovalResult | undefined;
    if (input.alignmentMode === "reuse-current") {
      script = await dependencies.scriptReader.readApprovedScript(input);
      approval = await dependencies.approvalReader.readScriptApproval(input);
      if (approval.status !== "current" || script.status !== "read" || isStateStaleForScript(state, script.metadata))
        return { status: "blocked", issues: [{ code: "stale-script-approval", message: "Restore current approved script narration before refreshing source captions." }] };
    }
    const generated = await dependencies.productionTiming.generate(input);
    if (generated.status === "blocked") {
      if (generated.issues.some(issue => isNumericSpeechIssueCode(issue.code) || issue.code === "caption-correspondence-unresolved" || issue.code === "caption-storage-failed"))
        return recordCaptionFailure(dependencies, workspace.projectPath, state, generated.issues.map(issue => ({ ...productionTimingIssueToNarrationIssue(issue),
          ...(issue.segmentId ? { segmentId: issue.segmentId } : {}),
          remediation: issue.remediation ?? (isNumericSpeechIssueCode(issue.code) ? numericSpeechRecovery(issue.code) : issue.code === "caption-storage-failed" ? "Restore writable narration storage, then refresh cached alignment." : "Review the original passage and listen to the affected section; retry timing for bad recognition or regenerate that section when actual speech is wrong.") })));
      return { status: "blocked", issues: generated.issues.map(productionTimingIssueToNarrationIssue) };
    }
    const enforceBindings = input.alignmentMode === "reuse-current" || generated.timing.reconciliation !== undefined;
    if (enforceBindings && script === undefined) {
      script = await dependencies.scriptReader.readApprovedScript(input);
      approval = await dependencies.approvalReader.readScriptApproval(input);
    }
    if (enforceBindings && (approval?.status !== "current" || script?.status !== "read" || isStateStaleForScript(state, script.metadata)))
      return { status: "blocked", issues: [{ code: "stale-script-approval", message: "Restore current approved script narration before refreshing reconciled captions." }] };
    await markSourceCaptionPublication(workspace.projectPath, state, "pending", hashSpeechTiming(generated.timing));
    const options = { ...(dependencies.captionFormatterOptions ?? defaultCaptionFormatterOptions),
      maxCharactersPerSecond: Math.min(dependencies.captionFormatterOptions?.maxCharactersPerSecond ?? productionCaptionReadability.maxCharactersPerSecond,
        productionCaptionReadability.maxCharactersPerSecond) };
    const formatted = formatCaptionCues(generated.effectiveCaptionSegments ?? generated.effectiveSegments ?? generated.timing.segments, options);
    if (formatted.status === "failed") {
      return recordCaptionFailure(dependencies, workspace.projectPath, state, formatted.issues.map((issue) => ({
        ...issue, code: "caption-timing-unsatisfied" as const,
        remediation: issue.remediation ?? "Correct caption options or regenerate speech timing upstream before retrying."
      })));
    }
    const globalCues = globalizeFormattedCues(formatted.cues, generated.timing.segments);
    const gapViolation = globalCues.find((cue, index) => index > 0 &&
      Math.round(cue.startSeconds * 1000) - Math.round(globalCues[index - 1].endSeconds * 1000) < Math.ceil(options.safeGapSeconds * 1000));
    if (gapViolation !== undefined) {
      return recordCaptionFailure(dependencies, workspace.projectPath, state, [{ code: "caption-timing-unsatisfied",
        cueId: gapViolation.cueId, segmentId: gapViolation.segmentId,
        message: "Caption segment boundary cannot preserve the configured safe gap within measured speech and audio bounds.",
        remediation: "Review the segment-join synchronization and safe gap constraints upstream. An unchanged timing retry may repeat this failure." }]);
    }
    const bundle = generateSubtitleExportBundle(globalCues, {
      totalAudioDurationSeconds: generated.timing.segments.reduce((sum, segment) => sum + segment.durationSeconds, 0)
    });
    if (bundle.status === "failed") {
      return recordCaptionFailure(dependencies, workspace.projectPath, state, captionExportIssues(bundle.issues, globalCues));
    }
    if (enforceBindings) {
      const current = await dependencies.productionTiming.readiness(input);
      const currentScript = await dependencies.scriptReader.readApprovedScript(input);
      const currentApproval = await dependencies.approvalReader.readScriptApproval(input);
      if (current.status !== "ready" || hashSpeechTiming(current.timing) !== hashSpeechTiming(generated.timing)
        || script?.status !== "read" || approval?.status !== "current"
        || currentScript.status !== "read" || currentScript.metadata.artifactHash !== script.metadata.artifactHash
        || currentApproval.status !== "current" || currentApproval.approval.approvalId !== approval.approval.approvalId)
        return { status: "blocked", issues: [{ code: "stale-script-approval", message: "Source audio, timing or approval changed during caption refresh. Refresh current source captions and retry." }] };
    }
    const snapshot = await preserveCaptionHistory(workspace.projectPath, state);
    if (snapshot.status === "blocked") return snapshot;
    const richJson = generated.timing.reconciliation ? `${JSON.stringify({ ...JSON.parse(bundle.richJson), reconciliation: generated.timing.reconciliation }, null, 2)}\n` : bundle.richJson;
    await writeSourceCaptionMember(
      join(workspace.projectPath, narrationRichCaptionPath),
      richJson
    );
    const cues: SubtitleCue[] = globalCues.map(({ cueId, segmentId, index, startSeconds, endSeconds, text }) => ({
      cueId,
      segmentId,
      index,
      startSeconds,
      endSeconds,
      text
    }));
    const proof = generated.timing.reconciliation;
    const replacements = [
      ...(proof?.corrections ?? []).map(c => ({ segmentId: c.segmentId, observedText: c.observedText,
        approvedText: c.approvedText, startSeconds: c.startSeconds, endSeconds: c.endSeconds, sourceWordIds: [c.wordId],
        ...(c.inferredSentenceBreaks ? { inferredSentenceBreaks: c.inferredSentenceBreaks } : {}) })),
      ...(proof && "replacements" in proof ? proof.replacements
        .filter(r => proof.schemaVersion === 2 || r.inferredSentenceBreaks || r.confirmedSentenceBreak)
        .map(r => ({ segmentId: r.segmentId, observedText: r.observedText, approvedText: r.approvedText,
          startSeconds: r.startSeconds, endSeconds: r.endSeconds, sourceWordIds: r.sourceWordIds, replacementSpanId: r.spanId,
          ...(r.inferredSentenceBreaks ? { inferredSentenceBreaks: r.inferredSentenceBreaks } : {}),
          ...(r.confirmedSentenceBreak ? { confirmedSentenceBreak: r.confirmedSentenceBreak } : {}) })) : [])
    ];
    const updated = buildStateFromExisting(dependencies, state, { cues, exports: [], captionFormattingIssues: [],
      warnings: [...state.warnings.filter(w => w.code !== "script-word-reconciled"),
        ...replacements.map(({ segmentId, ...replacement }) => ({ code: "script-word-reconciled" as const, segmentId, replacement,
          message: "confirmedSentenceBreak" in replacement
            ? `Confirmed caption wording “${replacement.approvedText}” and sentence break using the original excerpt.`
            : `Intended caption corrected “${replacement.observedText}” to “${replacement.approvedText}” at ${replacement.startSeconds}s; listening review is required to confirm the spoken audio.` }))]
    });
    const persisted = await persistStateAndManifest(dependencies, workspace.projectPath, updated, state);
    if (persisted.status === "blocked") return persisted;
    if (dependencies.workspace.registerArtifact !== undefined) {
      await dependencies.workspace.registerArtifact({
        projectId: input.projectId,
        stageId: narrationStageId,
        artifactId: "narration-speech-timing",
        path: narrationSpeechTimingPath,
        type: "speech-timing"
      });
      await dependencies.workspace.registerArtifact({
        projectId: input.projectId,
        stageId: narrationStageId,
        artifactId: "narration-subtitles-rich",
        path: narrationRichCaptionPath,
        type: "subtitle-rich-json"
      });
    }
    if (enforceBindings) {
      const live = await dependencies.productionTiming.readiness(input);
      const liveScript = await dependencies.scriptReader.readApprovedScript(input);
      const liveApproval = await dependencies.approvalReader.readScriptApproval(input);
      if (live.status !== "ready" || hashSpeechTiming(live.timing) !== hashSpeechTiming(generated.timing)
        || script?.status !== "read" || liveScript.status !== "read" || liveScript.metadata.artifactHash !== script.metadata.artifactHash
        || approval?.status !== "current" || liveApproval.status !== "current" || liveApproval.approval.approvalId !== approval.approval.approvalId)
        return recordCaptionFailure(dependencies, workspace.projectPath, updated, [{ ...publicationIssue(updated),
          message: "Source audio, approved script or timing changed during caption publication; refresh the current source alignment and retry." }]);
    }
    await markSourceCaptionPublication(workspace.projectPath, updated, "complete", hashSpeechTiming(generated.timing));
    return { status: "generated", cues, warnings: updated.warnings };
    } catch {
      const issues = [publicationIssue(state)];
      try { return await recordCaptionFailure(dependencies, workspace.projectPath, state, issues); }
      catch { return { status: "blocked", issues }; }
    }
  }

  const cues = generateSubtitleCues(state.segments);
  const updated = buildStateFromExisting(dependencies, state, {
    cues,
    exports: []
  });
  const persisted = await persistStateAndManifest(dependencies, workspace.projectPath, updated, state);
  if (persisted.status === "blocked") {
    return persisted;
  }
  return {
    status: "generated",
    cues
  };
}

async function exportSubtitles(
  dependencies: NarrationSubtitleServiceDependencies,
  input: NarrationProjectInput
): Promise<ExportSubtitlesResult> {
  const workspace = await ensureNarrationWorkspace(dependencies, input);
  if (workspace.status !== "ready") {
    return {
      status: "blocked",
      issues: [workspace.issue]
    };
  }
  const state = await readActiveState(workspace.projectPath, input.projectId);
  if (state?.segments.some(segment => segment.speechPlan && segment.speechPlan.schemaVersion >= 2)) {
    return activateNarration({ ...workspace, projectId: input.projectId }, async () => {
      // Re-read under the same activation lease as pronunciation saves and
      // synthesis so a checked recording stays current through registration.
      const current = await readActiveState(workspace.projectPath, input.projectId);
      const readiness = await readReadiness(dependencies, input);
      const issues = readiness.issues.filter(issue => issue.code !== "missing-export");
      if (issues.length) return { status: "blocked", issues };
      return exportSubtitleState(dependencies, input, workspace.projectPath, current);
    });
  }
  return exportSubtitleState(dependencies, input, workspace.projectPath, state);
}

async function exportSubtitleState(
  dependencies: NarrationSubtitleServiceDependencies,
  input: NarrationProjectInput,
  projectPath: string,
  state: NarrationStateFile | undefined,
): Promise<ExportSubtitlesResult> {
  if (state?.captionFormattingIssues?.length) return { status: "blocked", issues: state.captionFormattingIssues };
  if (state === undefined || state.cues.length === 0) {
    return {
      status: "blocked",
      issues: [
        {
          code: "missing-timing",
          message: "Subtitle export requires generated subtitle timing."
        }
      ]
    };
  }

  let srt = serializeSrt(state.cues);
  let vtt = serializeVtt(state.cues);
  if (dependencies.productionTiming !== undefined) {
    const rich = JSON.parse(await readFile(join(projectPath, narrationRichCaptionPath), "utf8")) as {
      cues: readonly FormattedCaptionCue[];
      reconciliation?: import("./index.js").SpeechTimingReconciliation;
    };
    const bundle = generateSubtitleExportBundle(rich.cues, {
      totalAudioDurationSeconds: state.segments.reduce((sum, segment) => sum + (segment.durationSeconds ?? 0), 0)
    });
    if (bundle.status === "failed") {
      const issues = captionExportIssues(bundle.issues, rich.cues);
      if (state.segments.some(segment => segment.speechPlan && segment.speechPlan.schemaVersion >= 2)) return { status: "blocked", issues };
      return recordCaptionFailure(dependencies, projectPath, state, issues);
    }
    const snapshot = await preserveCaptionHistory(projectPath, state);
    if (snapshot.status === "blocked") return snapshot;
    srt = bundle.srt;
    vtt = bundle.vtt;
    await writeProjectDocument(join(projectPath, narrationRichCaptionPath), rich.reconciliation ? `${JSON.stringify({ ...JSON.parse(bundle.richJson), reconciliation: rich.reconciliation }, null, 2)}\n` : bundle.richJson);
  }
  await writeProjectDocument(join(projectPath, narrationSrtExportPath), srt);
  await writeProjectDocument(join(projectPath, narrationVttExportPath), vtt);
  const exports: readonly SubtitleExportRecord[] = [
    {
      format: "srt",
      artifactId: "narration-subtitles-srt",
      artifactRef: narrationSrtExportPath,
      generatedAt: dependencies.now(),
      cueCount: state.cues.length
    },
    {
      format: "vtt",
      artifactId: "narration-subtitles-vtt",
      artifactRef: narrationVttExportPath,
      generatedAt: dependencies.now(),
      cueCount: state.cues.length
    }
  ];
  const updated = buildStateFromExisting(dependencies, state, {
    exports
  });
  const persisted = await persistStateAndManifest(dependencies, projectPath, updated, state);
  if (persisted.status === "blocked") {
    return persisted;
  }

  if (dependencies.workspace.registerArtifact !== undefined) {
    for (const exportRecord of exports) {
      const registered = await dependencies.workspace.registerArtifact({
        projectId: input.projectId,
        stageId: narrationStageId,
        artifactId: exportRecord.artifactId,
        path: exportRecord.artifactRef,
        type: `subtitle-${exportRecord.format}`
      });
      if (registered.status !== "registered")
        return { status: "blocked", issues: [{ code: "caption-storage-failed", message: "Subtitle export registration failed. Restore writable project storage, then retry export." }] };
    }
  }
  return {
    status: "exported",
    exports
  };
}

async function readPreview(
  dependencies: NarrationSubtitleServiceDependencies,
  input: NarrationProjectInput
): Promise<ReadNarrationPreviewResult> {
  const workspace = await ensureNarrationWorkspace(dependencies, input, false);
  if (workspace.status !== "ready") {
    return {
      status: "blocked",
      issues: [workspace.issue]
    };
  }
  const state = await readActiveState(workspace.projectPath, input.projectId);
  if (state === undefined) {
    return {
      status: "blocked",
      issues: [
        {
          code: "missing-audio",
          message: "Narration has not been generated for this project."
        }
      ]
    };
  }

  return {
    status: "ready",
    segments: state.segments.map(segmentToPreview),
    warnings: state.warnings
  };
}

async function readReadiness(
  dependencies: NarrationSubtitleServiceDependencies,
  input: NarrationProjectInput
): Promise<NarrationReadinessResult> {
  const workspace = await ensureNarrationWorkspace(dependencies, input, false);
  if (workspace.status !== "ready") {
    return blockedReadiness([workspace.issue]);
  }
  const state = await readActiveState(workspace.projectPath, input.projectId);
  const script = await dependencies.scriptReader.readApprovedScript(input);
  if (state && script.status === "read" && isStateStaleForScript(state, script.metadata)) {
    return {
      status: "stale",
      issues: [
        {
          code: "stale-script-approval",
          message: "Narration was generated for a different script approval.",
          segmentIds: state.segments.map((segment) => segment.segmentId)
        }
      ],
      warnings: state.warnings,
      audioArtifactRefs: state.segments.flatMap((segment) => (segment.audioArtifactRef === undefined ? [] : [segment.audioArtifactRef])),
      subtitleExportRefs: state.exports.map((exportRecord) => exportRecord.artifactRef)
    };
  }

  try {
    const needsInitialAudio = !state || state.segments.some(segment => segment.audioArtifactRef === undefined);
    const preflightApproval = needsInitialAudio && script.status === "read" ? await dependencies.approvalReader.readScriptApproval(input) : undefined;
    if (!state && preflightApproval?.status !== "current") return blockedReadiness([{ code: "missing-audio",
      message: "Narration has not been generated for this project." }]);
    const numeric = await dependencies.numericSpeechReader?.readCurrent(input);
    if (numeric?.status === "blocked") return blockedReadiness(numeric.issues, state);
    if (script.status === "read" && preflightApproval?.status === "current") {
      const recorded = new Set(state?.segments.filter(segment => segment.audioArtifactRef !== undefined).map(segment => segment.segmentId));
      const missing = script.script.sections.map(scriptSectionToNarrationSegment).filter(segment => !recorded.has(segment.segmentId));
      const preflight = prepareSynthesisPlans(missing, script, preflightApproval, numeric?.snapshot);
      if (preflight.status === "blocked") return blockedReadiness(preflight.issues, state);
    }
    if (!state) return blockedReadiness([{ code: "missing-audio", message: "Narration has not been generated for this project." }]);
    const audioHashes: Record<string, string> = {};
    for (const segment of state.segments.filter(s => s.speechPlan)) {
      try {
        const path = await containedProjectFile(workspace.projectPath, segment.audioArtifactRef ?? "");
        const hash = createHash("sha256");
        for await (const bytes of createReadStream(path)) hash.update(bytes);
        audioHashes[segment.segmentId] = `sha256:${hash.digest("hex")}`;
      } catch { audioHashes[segment.segmentId] = "unavailable"; }
    }
    const numericIssues = numericNarrationAuthorityIssues(state, numeric?.status === "ready" ? numeric.snapshot : undefined, audioHashes);
    if (numericIssues.length) return { ...blockedReadiness(numericIssues, state), status: "stale", subtitleExportRefs: [] };
  } catch {
    return blockedReadiness([{ code: "numeric-runtime-unavailable", message: "Current numeric speech authority could not be read. Restore readable narration pronunciation state and retry." }], state);
  }

  if (dependencies.productionTiming && state.segments.every(s => s.media?.kind === "verified-audio")) {
    const source = await dependencies.productionTiming.readiness(input);
    if (source.status === "stale") return { ...blockedReadiness(source.issues.map(productionTimingIssueToNarrationIssue), state), status: "stale", subtitleExportRefs: [] };
    if (source.status === "blocked" && (state.cues.length || source.issues.some(i => isNumericSpeechIssueCode(i.code)))) return { ...blockedReadiness(source.issues.map(productionTimingIssueToNarrationIssue), state), subtitleExportRefs: [] };
    if (source.status === "ready" && state.cues.length && source.timing.reconciliation) {
      try {
        const rich = JSON.parse(await readFile(join(workspace.projectPath, narrationRichCaptionPath), "utf8"));
        if (hashSpeechTiming({ ...source.timing, reconciliation: rich.reconciliation }) !== hashSpeechTiming(source.timing))
          return { ...blockedReadiness([{ ...publicationIssue(state), message: "Source captions and current speech timing have different correction identities; refresh captions from existing alignment." }], state), subtitleExportRefs: [] };
      } catch { return { ...blockedReadiness([publicationIssue(state)], state), subtitleExportRefs: [] }; }
    }
  }
  if (state.captionFormattingIssues?.length) return { ...blockedReadiness(state.captionFormattingIssues, state), subtitleExportRefs: [] };
  const publicationIssues = await readSourceCaptionPublicationIssues(workspace.projectPath, state);
  if (publicationIssues.length) return { ...blockedReadiness(publicationIssues, state), subtitleExportRefs: [] };

  const missingAudio = state.segments.filter((segment) => segment.audioArtifactRef === undefined);
  if (missingAudio.length > 0) {
    return blockedReadiness(
      [
        {
          code: "missing-audio",
          message: "Narration audio is missing for required script segments.",
          segmentIds: missingAudio.map((segment) => segment.segmentId)
        }
      ],
      state
    );
  }


  const metadataOnly = state.segments.filter(isMetadataOnlySegment);
  if (metadataOnly.length > 0) {
    return blockedReadiness(metadataOnlyIssues(metadataOnly), state, false);
  }

  const missingTiming = state.cues.length === 0;
  if (missingTiming) {
    return blockedReadiness(
      [
        {
          code: "missing-timing",
          message: "Subtitle timing is missing for required narration segments.",
          segmentIds: state.segments.map((segment) => segment.segmentId)
        }
      ],
      state
    );
  }

  const exportedFormats = new Set(state.exports.map((exportRecord) => exportRecord.format));
  if (!exportedFormats.has("srt") || !exportedFormats.has("vtt")) {
    return blockedReadiness(
      [
        {
          code: "missing-export",
          message: "Subtitle exports are missing for burned-in subtitle readiness."
        }
      ],
      state
    );
  }

  return {
    status: state.warnings.length > 0 ? "warning" : "ready",
    issues: [],
    warnings: state.warnings,
    audioArtifactRefs: state.segments.flatMap((segment) => (segment.audioArtifactRef === undefined ? [] : [segment.audioArtifactRef])),
    subtitleExportRefs: state.exports.map((exportRecord) => exportRecord.artifactRef)
  };
}

function buildStateFromExisting(
  dependencies: NarrationSubtitleServiceDependencies,
  previous: NarrationStateFile,
  overrides: Partial<Pick<NarrationStateFile, "cues" | "exports" | "captionFormattingIssues" | "warnings">>
): NarrationStateFile {
  const timestamp = dependencies.now();
  const draft: NarrationStateFile = {
    ...previous,
    ...overrides,
    version: undefined,
    versionHistory: previous.version === undefined ? previous.versionHistory : [previous.version, ...previous.versionHistory],
    updatedAt: timestamp
  };
  return {
    ...draft,
    version: {
      version: (previous.version?.version ?? 0) + 1,
      hash: hashNarrationState(draft),
      createdAt: timestamp,
      updatedAt: timestamp,
      artifactRef: narrationActivePath,
      active: true
    }
  };
}

function buildState(input: {
  readonly dependencies: NarrationSubtitleServiceDependencies;
  readonly input: NarrationProjectInput;
  readonly approval: ApprovalRecord;
  readonly scriptMetadata: ArtifactApprovalMetadata;
  readonly segments: readonly NarrationSegmentState[];
  readonly previous?: NarrationStateFile;
}): NarrationStateFile {
  const timestamp = input.dependencies.now();
  const draft: NarrationStateFile = {
    schemaVersion: narrationSchemaVersion,
    projectId: input.input.projectId,
    scriptApproval: {
      stage: "script",
      artifactId: input.scriptMetadata.artifactId,
      artifactVersion: input.scriptMetadata.artifactVersion,
      artifactHash: input.scriptMetadata.artifactHash,
      approvalId: input.approval.approvalId,
      approvedAt: input.approval.approvedAt
    },
    segments: input.segments,
    // Any audio generation changes the downstream timing authority. Historical
    // files remain on disk, but no cue/export remains active across that hash boundary.
    cues: [],
    exports: [],
    warnings: input.segments.flatMap((segment) => segment.warnings),
    versionHistory: input.previous?.version === undefined ? [] : [input.previous.version, ...input.previous.versionHistory],
    createdAt: input.previous?.createdAt ?? timestamp,
    updatedAt: timestamp
  };
  const versionNumber = (input.previous?.version?.version ?? 0) + 1;
  return {
    ...draft,
    version: {
      version: versionNumber,
      hash: hashNarrationState(draft),
      createdAt: timestamp,
      updatedAt: timestamp,
      artifactRef: narrationActivePath,
      active: true
    }
  };
}

async function ensureNarrationWorkspace(
  dependencies: NarrationSubtitleServiceDependencies,
  input: NarrationProjectInput,
  createDirectories = true
): Promise<
  | {
      readonly status: "ready";
      readonly projectPath: string;
    }
  | {
      readonly status: "blocked";
      readonly issue: NarrationValidationIssue;
    }
> {
  if (dependencies.workspace.loadProject === undefined) {
    return {
      status: "blocked",
      issue: {
        code: "malformed-field",
        message: "workspace.loadProject dependency is required for narration operations."
      }
    };
  }

  const loaded = await dependencies.workspace.loadProject(input);
  if (loaded.status !== "loaded") {
    return {
      status: "blocked",
      issue: {
        code: "malformed-field",
        message: `Project ${input.projectId} was not found.`
      }
    };
  }

  const recovery = await recoverNarrationActivation({ projectPath: loaded.snapshot.projectPath, projectId: input.projectId });
  if (recovery) return { status: "blocked", issue: recovery.issues[0] };

  if (createDirectories) {
    await mkdir(join(loaded.snapshot.projectPath, narrationVersionsDirectory), { recursive: true });
    await mkdir(join(loaded.snapshot.projectPath, narrationAudioDirectory), { recursive: true });
  }

  return {
    status: "ready",
    projectPath: loaded.snapshot.projectPath
  };
}

function scriptSectionToNarrationSegment(section: ScriptSection, index: number): NarrationSegmentState {
  return {
    segmentId: `script-${section.kind.replaceAll("_", "-")}`,
    sourceKind: section.kind,
    order: index + 1,
    text: section.text.length > 0 ? section.text : section.absenceReason ?? "",
    status: "pending",
    warnings: []
  };
}

function segmentToPreview(segment: NarrationSegmentState): NarrationSegmentPreview {
  return {
    segmentId: segment.segmentId,
    sourceLabel: segment.sourceKind,
    textPreview: segment.text.slice(0, 120),
    status: segment.status,
    providerId: segment.providerId,
    audioArtifactRef: segment.audioArtifactRef,
    durationSeconds: segment.durationSeconds,
    timingQuality: segment.timingQuality,
    warnings: segment.warnings,
    ...(segment.audioArtifactRef === undefined
      ? {
          issues: [
            {
              code: "missing-audio",
              segmentId: segment.segmentId,
              message: "Narration audio is missing for this segment."
            }
          ]
        }
      : isMetadataOnlySegment(segment)
        ? { issues: metadataOnlyIssues([segment]) }
        : {})
  };
}

async function persistAudioMetadataIfMissing(
  projectPath: string,
  segment: NarrationSegmentState,
  result: Extract<TtsProviderSegmentResult, { readonly status: "generated" }>
): Promise<void> {
  const absolutePath = join(projectPath, result.audioArtifactRef);
  const payload = {
    providerId: result.providerId,
    segmentId: segment.segmentId,
    order: segment.order,
    text: segment.text,
    durationSeconds: result.durationSeconds,
    timingQuality: result.timingQuality
  };
  await mkdir(dirname(absolutePath), { recursive: true });
  try {
    await access(absolutePath);
    return;
  } catch {
    // Providers that return metadata-only results rely on this fallback file.
  }
  await writeFile(absolutePath, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
}

async function persistStateAndManifest(
  dependencies: NarrationSubtitleServiceDependencies,
  projectPath: string,
  state: NarrationStateFile,
  previous?: NarrationStateFile
): Promise<{ readonly status: "persisted" } | { readonly status: "blocked"; readonly issues: readonly NarrationValidationIssue[] }> {
  const activePath = join(projectPath, narrationActivePath);
  try {
    if (previous !== undefined) {
      const history = await containedProjectFile(projectPath, `${narrationVersionsDirectory}/v${previous.version?.version ?? 1}/active.json`, true);
      try { await access(history); }
      catch (error) {
        if (!isNodeError(error) || error.code !== "ENOENT") throw error;
        await writeProjectDocument(history, serializeNarrationState(previous));
      }
      const snapshot = await preserveCaptionHistory(projectPath, previous);
      if (snapshot.status === "blocked") return snapshot;
    }
    await mkdir(dirname(activePath), { recursive: true });
    await writeProjectDocument(activePath, serializeNarrationState(state));

    const supersededExportIds = previous?.exports
      .filter((record) => !state.exports.some((current) => current.artifactId === record.artifactId))
      .map((record) => record.artifactId) ?? [];
    if (state.captionFormattingIssues?.length && previous?.cues.length) supersededExportIds.push("narration-subtitles-rich");
    if (supersededExportIds.length > 0 && dependencies.workspace.unregisterArtifacts !== undefined) {
      const unregistered = await dependencies.workspace.unregisterArtifacts({ projectId: state.projectId, artifactIds: supersededExportIds });
      if (unregistered.status !== "unregistered") throw new Error("Narration export registrations could not be superseded.");
    }

    if (dependencies.workspace.registerArtifact !== undefined) {
      const registered = await dependencies.workspace.registerArtifact({
        projectId: state.projectId,
        stageId: narrationStageId,
        artifactId: narrationStateArtifactId,
        path: narrationActivePath,
        type: "narration-state"
      });
      if (registered.status !== "registered") throw new Error("Narration state registration failed.");
      for (const segment of state.segments) {
        if (segment.audioArtifactRef !== undefined) {
          const registered = await dependencies.workspace.registerArtifact({
            projectId: state.projectId,
            stageId: narrationStageId,
            artifactId: `narration-audio-${segment.segmentId}`,
            path: segment.audioArtifactRef,
            type: "narration-audio"
          });
          if (registered.status !== "registered") throw new Error("Narration audio registration failed.");
        }
      }
    }

    if (dependencies.workspace.updateStageStatus !== undefined) {
      const updated = await dependencies.workspace.updateStageStatus({
        projectId: state.projectId,
        stageId: narrationStageId,
        status: "completed"
      });
      if (updated.status !== "updated") throw new Error("Narration stage update failed.");
    }
    return { status: "persisted" };
  } catch (error) {
    if (previous !== undefined) {
      await writeProjectDocument(activePath, serializeNarrationState(previous));
    }
    return {
      status: "blocked",
      issues: [
        {
          code: "malformed-field",
          message: error instanceof Error ? error.message : "Narration workspace registration failed."
        }
      ]
    };
  }
}

/** Retains complete successful export bytes before mutation; existing snapshots are immutable. */
async function preserveCaptionHistory(projectPath: string, state: NarrationStateFile): Promise<
  { readonly status: "preserved" } | { readonly status: "blocked"; readonly issues: readonly NarrationValidationIssue[] }
> {
  if (state.version === undefined || state.exports.length === 0 || state.captionFormattingIssues?.length) return { status: "preserved" };
  try {
    const archive = join(projectPath, narrationVersionsDirectory, `v${state.version.version}`);
    await mkdir(archive, { recursive: true });
    const files = [
      { name: "active.json", content: serializeNarrationState(state) },
      ...await Promise.all([narrationRichCaptionPath, narrationSrtExportPath, narrationVttExportPath].map(async (path) => {
        try { return { name: path.split("/").at(-1)!, content: await readFile(join(projectPath, path), "utf8") }; }
        catch (error) { if (isNodeError(error) && error.code === "ENOENT") return undefined; throw error; }
      }))
    ];
    for (const file of files) {
      if (file === undefined) continue;
      try { await writeFile(join(archive, file.name), file.content, { encoding: "utf8", flag: "wx" }); }
      catch (error) { if (!isNodeError(error) || error.code !== "EEXIST") throw error; }
    }
    return { status: "preserved" };
  } catch {
    return { status: "blocked", issues: [{ code: "malformed-field", message: "Could not preserve prior caption exports. Check the narration versions directory before retrying.",
      remediation: "Restore write access to artifacts/narration/versions before regenerating captions." }] };
  }
}

async function recordCaptionFailure(
  dependencies: NarrationSubtitleServiceDependencies, projectPath: string, state: NarrationStateFile,
  issues: readonly NarrationValidationIssue[]
): Promise<{ readonly status: "blocked"; readonly issues: readonly NarrationValidationIssue[] }> {
  // The barrier remains if state/manifest publication itself fails. A subsequent
  // successful refresh replaces it; reads never clear incomplete publication.
  try { await markSourceCaptionPublication(projectPath, state, "failed", "unpublished", issues); } catch { /* State failure evidence is the second durable barrier. */ }
  const updated = buildStateFromExisting(dependencies, state, { cues: [], exports: [], captionFormattingIssues: issues });
  const persisted = await persistStateAndManifest(dependencies, projectPath, updated, state);
  return persisted.status === "blocked" ? persisted : { status: "blocked", issues };
}

function captionExportIssues(issues: readonly SubtitleExportBundleIssue[], cues: readonly FormattedCaptionCue[]): readonly NarrationValidationIssue[] {
  return issues.map((issue) => {
    const cue = cues.find((candidate) => candidate.cueId === issue.cueId)!;
    return { code: "caption-timing-unsatisfied", cueId: issue.cueId, segmentId: cue.segmentId,
      ...(issue.code === "timing-limits-unsatisfied" ? {
        measuredDurationSeconds: Math.max(0, Math.round(cue.endSeconds * 1000) / 1000 - Math.round(cue.startSeconds * 1000) / 1000),
        requiredDurationSeconds: cue.text.length / productionCaptionReadability.maxCharactersPerSecond
      } : {}),
      message: issue.message, remediation: "Review the exported cue and its source timing; correct the upstream constraint before retrying. Preserve narration and audio bounds. An unchanged retry may repeat this failure." };
  });
}

async function readActiveState(projectPath: string, projectId: string): Promise<NarrationStateFile | undefined> {
  try {
    const raw = (await readCommittedNarrationDocument({ projectPath, projectId }))?.toString("utf8");
    if (raw === undefined) return undefined;
    const parsed = JSON.parse(raw) as unknown;
    const validation = validateNarrationState(parsed);
    return validation.valid ? validation.state : undefined;
  } catch (error) {
    if (isNodeError(error) && error.code === "ENOENT") {
      return undefined;
    }
    throw error;
  }
}

function approvalToIssue(approval: Exclude<ReadScriptApprovalResult, ReadCurrentScriptApprovalResult>): NarrationValidationIssue {
  if (approval.status === "missing") {
    return {
      code: "missing-script-approval",
      message: "Current script approval is required before narration generation."
    };
  }
  if (approval.status === "stale") {
    return {
      code: "stale-script-approval",
      message: "Current script approval is required before narration generation."
    };
  }
  if (approval.status === "invalidated") {
    return {
      code: "invalid-script-approval",
      message: "Script approval was invalidated before narration generation."
    };
  }
  return {
    code: "superseded-script-approval",
    message: "Script approval was superseded before narration generation."
  };
}

function isStateStaleForScript(state: NarrationStateFile, metadata: ArtifactApprovalMetadata): boolean {
  return (
    state.scriptApproval.artifactId !== metadata.artifactId ||
    state.scriptApproval.artifactVersion !== metadata.artifactVersion ||
    state.scriptApproval.artifactHash !== metadata.artifactHash
  );
}

function blockedReadiness(
  issues: readonly NarrationValidationIssue[],
  state?: NarrationStateFile,
  includeAudio = true
): NarrationReadinessResult {
  return {
    status: "blocked",
    issues,
    warnings: state?.warnings ?? [],
    audioArtifactRefs:
      includeAudio && state !== undefined
        ? state.segments.flatMap((segment) => (segment.audioArtifactRef === undefined ? [] : [segment.audioArtifactRef]))
        : [],
    subtitleExportRefs: state?.exports.map((exportRecord) => exportRecord.artifactRef) ?? []
  };
}

function isMetadataOnlySegment(segment: NarrationSegmentState): boolean {
  return segment.providerId === "mock-tts" || segment.providerId === "local-tts";
}

function metadataOnlyIssues(segments: readonly NarrationSegmentState[]): readonly NarrationValidationIssue[] {
  return ["mock-tts", "local-tts"].flatMap((providerId) => {
    const affected = segments.filter((segment) => segment.providerId === providerId);
    if (affected.length === 0) {
      return [];
    }
    return [
      {
        code: providerId === "local-tts" ? "legacy-metadata-audio" as const : "mock-audio-not-renderable" as const,
        providerId,
        segmentIds: affected.map((segment) => segment.segmentId),
        message:
          providerId === "local-tts"
            ? "Legacy narration metadata is inspectable but requires production audio regeneration."
            : "Mock narration metadata is non-renderable and requires production audio generation."
      }
    ];
  });
}



/** Allocation already reserved joins and checked readability on this clock. */
function globalizeFormattedCues(
  cues: readonly FormattedCaptionCue[],
  segments: readonly SpeechTimingSegment[]
): readonly FormattedCaptionCue[] {
  const offsets = new Map<string, number>();
  let cursor = 0;
  for (const segment of segments) {
    offsets.set(segment.segmentId, cursor);
    cursor += segment.durationSeconds;
  }
  return cues.map((cue) => {
    const offset = offsets.get(cue.segmentId) ?? 0;
    return {
      ...cue,
      startSeconds: Number((cue.startSeconds + offset).toFixed(3)),
      endSeconds: Number((cue.endSeconds + offset).toFixed(3))
    };
  });
}

function productionTimingIssueToNarrationIssue(issue: ProductionSpeechTimingIssue): NarrationValidationIssue {
  const supportedCode = isNumericSpeechIssueCode(issue.code) ? issue.code : [
    "missing-audio",
    "mock-audio-not-renderable",
    "legacy-metadata-audio",
    "missing-timing",
    "unsupported-schema-version",
    "malformed-field",
    "caption-correspondence-unresolved",
    "caption-storage-failed"
  ].includes(issue.code)
    ? issue.code as NarrationValidationIssue["code"]
    : "malformed-field";
  return {
    ...issue,
    code: supportedCode,
    ...(isNumericSpeechIssueCode(issue.code) ? { remediation: issue.remediation ?? numericSpeechRecovery(issue.code) } : {})
  };
}

function isNodeError(error: unknown): error is NodeJS.ErrnoException {
  return error instanceof Error && "code" in error;
}
