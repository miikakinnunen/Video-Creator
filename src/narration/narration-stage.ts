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
}

/** Derives one mutually consistent narration-stage view without side effects. */
export function composeNarrationStage(input: ComposeNarrationStageInput): ShellNarrationStageDto {
  const invalidations = input.artifacts.filter((artifact) => !artifact.current && artifact.invalidatedAt !== undefined);
  const hasProductionAudio =
    input.segments.length > 0 && input.segments.every((segment) => segment.audioValidity === "verified");
  const hasStaleScript = input.issues.some(issue => issue.code === "stale-script-approval");
  const hasCaptionFailure = input.issues.some((issue) => ["caption-timing-unsatisfied", "caption-correspondence-unresolved", "caption-storage-failed"].includes(issue.code));
  const hasTiming = input.timing.status === "current" && input.timing.cueCount > 0;
  const currentKinds = new Set(input.artifacts.filter((artifact) => artifact.current).map((artifact) => artifact.kind));
  const hasExports = currentKinds.has("rich-captions") && currentKinds.has("subtitle-srt") && currentKinds.has("subtitle-vtt");
  const hasTimeline = currentKinds.has("production-timeline");
  const hasPacingFailure = input.pacing?.status === "blocked" && input.pacing.issues.some(issue =>
    ["unsafe-scene-boundary", "pacing-caption-formatting-failed", "pacing-tool-unavailable", "pacing-media-invalid", "pacing-storage-failed"].includes(issue.code));
  const hasNumericFailure = [...input.issues, ...input.pacing?.issues ?? []].some(i => isNumericSpeechIssueCode(i.code));
  const recommendedNextAction = hasNumericFailure
    ? "review-numeric-speech"
    : hasStaleScript || !hasProductionAudio
    ? "generate-audio"
    : hasCaptionFailure
      ? "review-caption-failure"
      : !hasTiming
        ? "generate-timing"
        : !hasExports
          ? "export-subtitles"
          : hasPacingFailure
            ? "review-pacing-failure"
          : !hasTimeline
            ? "generate-timeline"
            : input.pacing ? "prepare-package" : "ready-for-render";
  const readinessStatus = hasNumericFailure || hasStaleScript || hasCaptionFailure || hasPacingFailure
    ? "blocked"
    : hasTimeline
      ? input.warnings.length > 0 ? "warning" : "ready"
      : input.pacing?.status === "stale" || input.timing.status === "stale" || invalidations.length > 0
        ? "stale"
        : "blocked";

  return {
    projectId: input.projectId,
    ...(input.pacing ? { pacing: input.pacing } : {}),
    segments: input.segments,
    totalMeasuredDurationSeconds: input.segments.reduce(
      (total, segment) => total + (segment.audioValidity === "verified" ? segment.durationSeconds ?? 0 : 0),
      0
    ),
    timing: input.timing,
    artifacts: input.artifacts,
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
      subtitleExportRefs: input.artifacts.flatMap((artifact) =>
        artifact.current && (artifact.kind === "subtitle-srt" || artifact.kind === "subtitle-vtt") && artifact.artifactRef !== undefined
          ? [artifact.artifactRef]
          : []
      )
    },
    ...(input.lastSuccess === undefined ? {} : { lastSuccess: input.lastSuccess }),
    recommendedNextAction
  };
}
