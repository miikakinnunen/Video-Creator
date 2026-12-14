/**
 * Composes the shell-facing narration workflow from current domain snapshots.
 * It owns no storage, route wiring, mutation side effects, or clock access.
 */
import { isNumericSpeechIssueCode } from "../shared/numeric-speech-issues.js";
import type {
  ShellNarrationLastSuccessDto,
  ShellNarrationStageArtifactDto,
  ShellNarrationStageDto,
  ShellNarrationSegmentPreviewDto,
  ShellNarrationIssueDto,
  ShellNarrationWarningDto
} from "../shared/shell-contracts.js";

export interface ComposeNarrationStageInput {
  readonly projectId: string;
  readonly segments: readonly ShellNarrationSegmentPreviewDto[];
  readonly timing: ShellNarrationStageDto["timing"];
  readonly artifacts: readonly ShellNarrationStageArtifactDto[];
  readonly issues: readonly ShellNarrationIssueDto[];
  readonly warnings: readonly ShellNarrationWarningDto[];
  readonly pacing?: ShellNarrationStageDto["pacing"];
  readonly lastSuccess?: ShellNarrationLastSuccessDto;
  readonly lastExportedAt?: string;
  readonly numericSpeechPreparation?: ShellNarrationStageDto["numericSpeechPreparation"];
}

/** Derives one mutually consistent narration-stage view without side effects. */
export function composeNarrationStage(input: ComposeNarrationStageInput): ShellNarrationStageDto {
  const sourceIssues = [...input.issues, ...(input.pacing?.issues ?? [])];
  const hasIssue = (...codes: string[]) => sourceIssues.some(issue => codes.includes(issue.code));
  const hasProductionAudio =
    input.segments.length > 0 && input.segments.every(segment => segment.audioValidity === "verified")
    && !hasIssue("missing-audio", "missing-narration", "non-renderable-audio");
  const needsScriptRecovery = hasIssue("stale-script-approval", "missing-script-approval", "invalid-script-approval", "superseded-script-approval");
  const preparation = input.numericSpeechPreparation;
  const needsPreparation = !!preparation?.unresolved.length && (!hasProductionAudio || preparation.approval === "pending");
  const hasReviewedMismatch = sourceIssues.some(issue => issue.expectedSpokenText !== undefined);
  const hasCaptionFailure = hasReviewedMismatch || hasIssue("caption-timing-unsatisfied", "caption-correspondence-unresolved", "caption-storage-failed");
  const needsReviewedRegeneration = sourceIssues.some(issue => issue.synthesisRecovery === "regenerate-segment");
  const needsCurrentTiming = needsReviewedRegeneration || hasReviewedMismatch
    || hasIssue("numeric-choice-stale", "missing-timing", "missing-speech-timing", "stale-speech-timing");
  const timing = needsCurrentTiming && input.timing.status === "current"
    ? { ...input.timing, status: input.timing.cueCount > 0 ? "stale" as const : "missing" as const }
    : input.timing;
  const artifacts = input.artifacts.map(artifact => {
    const unavailableTimeline = artifact.kind === "production-timeline" && input.pacing !== undefined && input.pacing.status !== "current";
    return artifact.current && (needsCurrentTiming || unavailableTimeline) ? { ...artifact, current: false } : artifact;
  });
  const invalidations = artifacts.filter(artifact => !artifact.current && artifact.invalidatedAt !== undefined);
  const hasTiming = timing.status === "current" && timing.cueCount > 0;
  const currentKinds = new Set(artifacts.filter(artifact => artifact.current).map(artifact => artifact.kind));
  const hasExports = currentKinds.has("rich-captions") && currentKinds.has("subtitle-srt") && currentKinds.has("subtitle-vtt");
  const hasTimeline = currentKinds.has("production-timeline");
  const hasNumericFailure = sourceIssues.some(issue => isNumericSpeechIssueCode(issue.code)
    && issue.synthesisRecovery === undefined && issue.expectedSpokenText === undefined);
  let recommendedNextAction: ShellNarrationStageDto["recommendedNextAction"];
  if (needsPreparation) recommendedNextAction = "review-numeric-speech";
  else if (needsScriptRecovery) recommendedNextAction = "generate-audio";
  else if (hasNumericFailure) recommendedNextAction = "review-numeric-speech";
  else if (needsReviewedRegeneration) recommendedNextAction = "generate-audio";
  else if (!hasProductionAudio) recommendedNextAction = "generate-audio";
  else if (hasCaptionFailure) recommendedNextAction = "review-caption-failure";
  else if (!hasTiming) recommendedNextAction = "generate-timing";
  else if (!hasExports) recommendedNextAction = "export-subtitles";
  else if (input.pacing?.status === "blocked") recommendedNextAction = "review-pacing-failure";
  else if (!hasTimeline) recommendedNextAction = "generate-timeline";
  else recommendedNextAction = input.pacing ? "prepare-package" : "ready-for-render";

  const stageReady = recommendedNextAction === "prepare-package" || recommendedNextAction === "ready-for-render";
  const hardBlocker = needsScriptRecovery || !hasProductionAudio || needsPreparation || hasNumericFailure || hasCaptionFailure || recommendedNextAction === "review-pacing-failure";
  const stale = input.pacing?.status === "stale" || timing.status === "stale" || invalidations.length > 0;
  const readinessStatus = stageReady ? (input.warnings.length > 0 ? "warning" : "ready") : (!hardBlocker && stale ? "stale" : "blocked");
  const reviewAvailable = stageReady || recommendedNextAction === "generate-timeline";
  const pacing = input.pacing && {
    policy: input.pacing.policy,
    status: input.pacing.status,
    issues: input.pacing.issues,
    ...(reviewAvailable && input.pacing.reviewTransitions ? { reviewTransitions: input.pacing.reviewTransitions } : {}),
    ...(stageReady && input.pacing.boundaryOutcomes ? { boundaryOutcomes: input.pacing.boundaryOutcomes } : {})
  };

  return {
    projectId: input.projectId,
    ...(preparation === undefined ? {} : { numericSpeechPreparation: preparation }),
    ...(pacing ? { pacing } : {}),
    segments: input.segments,
    totalMeasuredDurationSeconds: input.segments.reduce(
      (total, segment) => total + (segment.audioValidity === "verified" ? segment.durationSeconds ?? 0 : 0),
      0
    ),
    timing,
    artifacts,
    invalidations,
    issues: input.issues,
    warnings: input.warnings,
    readiness: {
      status: readinessStatus,
      issues: input.issues,
      warnings: input.warnings,
      audioArtifactRefs: input.segments.flatMap((segment) =>
        segment.audioValidity === "verified" && segment.audioArtifactRef !== undefined ? [segment.audioArtifactRef] : []
      ),
      subtitleExportRefs: artifacts.flatMap((artifact) =>
        artifact.current && (artifact.kind === "subtitle-srt" || artifact.kind === "subtitle-vtt") && artifact.artifactRef !== undefined
          ? [artifact.artifactRef]
          : []
      )
    },
    ...(input.lastSuccess === undefined ? {} : { lastSuccess: input.lastSuccess }),
    ...(input.lastExportedAt === undefined ? {} : { lastExportedAt: input.lastExportedAt }),
    recommendedNextAction
  };
}
