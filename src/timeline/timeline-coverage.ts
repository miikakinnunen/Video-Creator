/**
 * Owns semantic coverage, freshness, ordering, and duration validation for a
 * structurally valid production timeline against current layout-free inputs.
 * It does not read storage, allocate spans, persist artifacts, or mutate state.
 */
import type { ProductionTimelineCurrentInputs } from "./timeline-input-reader.js";
import type {
  ProductionTimelineFile,
  ProductionTimelineIssue,
  ProductionTimelineSpokenSpan,
  ProductionTimelineValidationResult
} from "./index.js";
import { validateProductionTimeline } from "./timeline-state.js";
import { validatePacingCoverage } from "./pacing-validation.js";
import type { ScenePacingPolicy } from "./scene-pacing-policy.js";

export interface ValidateProductionTimelineCoverageOptions {
  /** Omit only for legacy callers/history; normal production passes its resolved policy. */
  readonly pacingPolicy?: ScenePacingPolicy;
}

/** Validates exact input bindings and synchronized span/media/cue coverage. */
export function validateProductionTimelineCoverage(
  timeline: ProductionTimelineFile,
  current: ProductionTimelineCurrentInputs,
  options: ValidateProductionTimelineCoverageOptions = {}
): ProductionTimelineValidationResult {
  const structural = validateProductionTimeline(timeline);
  if (!structural.valid) return structural;
  const issues: ProductionTimelineIssue[] = [];
  const tolerance = timeline.coverage.toleranceSeconds;

  compareIdentity(timeline.inputs.scriptApproval, current.editorial.scriptApproval, "inputs.scriptApproval", issues);
  compareIdentity(timeline.inputs.storyboardApproval, current.editorial.storyboardApproval, "inputs.storyboardApproval", issues);
  compareIdentity(timeline.inputs.narration, current.narration.identity, "inputs.narration", issues);
  compareIdentity(timeline.inputs.speechTiming, current.speechTiming.identity, "inputs.speechTiming", issues);
  if (!timeline.pacing) compareIdentity(timeline.inputs.captions, current.captions.identity, "inputs.captions", issues);
  issues.push(...validatePacingCoverage(timeline, current, options.pacingPolicy));

  timeline.spans.forEach((span, index) => {
    const previous = timeline.spans[index - 1];
    if (index === 0 && span.startSeconds > tolerance) {
      issues.push({ code: "unexplained-gap", spanId: span.spanId, actualDurationSeconds: span.startSeconds, toleranceSeconds: tolerance, message: "timeline must begin at zero or explain the leading gap" });
    }
    if (previous === undefined) return;
    if (span.startSeconds < previous.endSeconds - tolerance) {
      issues.push({ code: "overlapping-spans", spanId: span.spanId, field: `spans.${index}`, message: "timeline spans overlap" });
    } else if (span.startSeconds > previous.endSeconds + tolerance) {
      issues.push({
        code: "unexplained-gap",
        spanId: span.spanId,
        field: `spans.${index}`,
        expectedDurationSeconds: previous.endSeconds,
        actualDurationSeconds: span.startSeconds,
        toleranceSeconds: tolerance,
        message: "timeline gap must be represented by an explicit pause or transition span"
      });
    }
  });

  const spoken = timeline.spans.filter((span): span is ProductionTimelineSpokenSpan => span.kind === "spoken");
  validateSceneSectionCoverage(spoken, current, issues, timeline.pacing);
  validateAudioCoverage(spoken, current, tolerance, issues);
  if (!timeline.pacing) validateCaptionCoverage(spoken, current, issues);
  validateTimingAudioBindings(current, issues);
  validateDurations(timeline, current, spoken, tolerance, issues);

  return issues.length === 0 ? { valid: true, timeline, issues: [] } : { valid: false, issues };
}

function compareIdentity<T extends object>(
  stored: T,
  current: T,
  path: string,
  issues: ProductionTimelineIssue[]
): void {
  const storedRecord = stored as Record<string, unknown>;
  const currentRecord = current as Record<string, unknown>;
  for (const key of Object.keys(currentRecord).sort()) {
    if (storedRecord[key] === currentRecord[key]) continue;
    issues.push({
      code: "input-hash-mismatch",
      field: `${path}.${key}`,
      message: `${path}.${key} no longer matches the current input identity`
    });
  }
}

function validateSceneSectionCoverage(
  spans: readonly ProductionTimelineSpokenSpan[],
  current: ProductionTimelineCurrentInputs,
  issues: ProductionTimelineIssue[],
  pacing?: ProductionTimelineFile["pacing"]
): void {
  const spokenSections = new Set(current.editorial.scriptSections.filter((section) => section.text.trim().length > 0).map((section) => section.kind));
  const expectedPairs = current.editorial.storyboardScenes.flatMap((scene) =>
    scene.scriptSectionIds.filter((sectionId) => spokenSections.has(sectionId)).map((sectionId) => `${scene.sceneId}\u0000${sectionId}`)
  );
  const actualCounts = new Map<string, number>();
  for (const span of spans) {
    const key = `${span.sceneId}\u0000${span.scriptSectionId}`;
    actualCounts.set(key, (actualCounts.get(key) ?? 0) + 1);
  }
  // With a visual-only switch, one native range can carry speech for multiple
  // scenes. The independently validated caption map identifies that speech.
  if (pacing?.schemaVersion === 5 && pacing.boundaries.some(b => b.recovery.outcome === "pause-omitted")) {
    const omissions = pacing.boundaries.filter(b => b.recovery.outcome === "pause-omitted");
    for (const cue of pacing.captionMappings) {
      const span = spans.find(s => s.segmentId === cue.segmentId && s.cueIds.includes(cue.cueId)
        && s.startSeconds <= cue.startSeconds + 1e-7 && s.endSeconds >= cue.endSeconds - 1e-7);
      if (!span || !omissions.some(b => b.visualSwitchSeconds > span.startSeconds && b.visualSwitchSeconds < span.endSeconds)) continue;
      const key = `${cue.sceneId}\u0000${span.scriptSectionId}`;
      actualCounts.set(key, (actualCounts.get(key) ?? 0) + 1);
    }
  }
  for (const pair of expectedPairs) {
    const [sceneId, scriptSectionId] = pair.split("\u0000");
    if (pacing ? (actualCounts.get(pair) ?? 0) >= 1 : actualCounts.get(pair) === 1) continue;
    issues.push({
      code: "incomplete-scene-coverage",
      sceneId,
      scriptSectionId: scriptSectionId as ProductionTimelineSpokenSpan["scriptSectionId"],
      message: pacing ? "each linked scene/script-section pair must retain source coverage" : "each linked scene/script-section pair must have exactly one spoken span"
    });
  }
  for (const sectionId of spokenSections) {
    if (spans.some((span) => span.scriptSectionId === sectionId)) continue;
    issues.push({ code: "incomplete-script-coverage", scriptSectionId: sectionId, message: "every spoken script section must appear in the timeline" });
  }
}

function validateAudioCoverage(
  spans: readonly ProductionTimelineSpokenSpan[],
  current: ProductionTimelineCurrentInputs,
  tolerance: number,
  issues: ProductionTimelineIssue[]
): void {
  for (const segment of current.narration.segments) {
    const segmentSpans = spans.filter((span) => span.segmentId === segment.segmentId);
    const covered = segmentSpans.reduce((sum, span) => sum + span.endSeconds - span.startSeconds, 0);
    if (Math.abs(covered - segment.durationSeconds) > tolerance) {
      issues.push({
        code: "incomplete-audio-coverage",
        segmentId: segment.segmentId,
        expectedDurationSeconds: segment.durationSeconds,
        actualDurationSeconds: covered,
        toleranceSeconds: tolerance,
        message: "spoken spans must cover each measured narration segment duration"
      });
    }
    for (const span of segmentSpans) {
      if (span.audioArtifactRef !== segment.audioArtifactRef || span.inputAudioHash !== segment.inputAudioHash) {
        issues.push({ code: "input-hash-mismatch", segmentId: segment.segmentId, spanId: span.spanId, field: "spans.audio", message: "spoken span audio identity is stale" });
      }
    }
  }
}

function validateCaptionCoverage(
  spans: readonly ProductionTimelineSpokenSpan[],
  current: ProductionTimelineCurrentInputs,
  issues: ProductionTimelineIssue[]
): void {
  const counts = new Map<string, number>();
  for (const cueId of spans.flatMap((span) => span.cueIds)) counts.set(cueId, (counts.get(cueId) ?? 0) + 1);
  for (const cue of current.captions.cues) {
    if (counts.get(cue.cueId) === 1) continue;
    issues.push({ code: "incomplete-caption-coverage", cueId: cue.cueId, segmentId: cue.segmentId, message: "every current caption cue must be linked exactly once" });
  }
}

function validateTimingAudioBindings(current: ProductionTimelineCurrentInputs, issues: ProductionTimelineIssue[]): void {
  const narrationBySegment = new Map(current.narration.segments.map((segment) => [segment.segmentId, segment]));
  for (const timing of current.speechTiming.segments) {
    const narration = narrationBySegment.get(timing.segmentId);
    if (narration === undefined || (timing.inputAudioHash !== undefined && timing.inputAudioHash !== narration.inputAudioHash)) {
      issues.push({ code: "input-hash-mismatch", segmentId: timing.segmentId, field: "speechTiming.inputAudioHash", message: "speech timing is not bound to current verified audio" });
    }
  }
}

function validateDurations(
  timeline: ProductionTimelineFile,
  current: ProductionTimelineCurrentInputs,
  spoken: readonly ProductionTimelineSpokenSpan[],
  tolerance: number,
  issues: ProductionTimelineIssue[]
): void {
  const spokenDuration = spoken.reduce((sum, span) => sum + span.endSeconds - span.startSeconds, 0);
  const nonSpeechDuration = timeline.spans.filter((span) => span.kind !== "spoken").reduce((sum, span) => sum + span.endSeconds - span.startSeconds, 0);
  const measuredAudioDuration = current.narration.segments.reduce((sum, segment) => sum + segment.durationSeconds, 0);
  const finalEnd = timeline.spans.at(-1)?.endSeconds ?? 0;
  const comparisons = [
    [timeline.coverage.spokenDurationSeconds, spokenDuration, "coverage.spokenDurationSeconds"],
    [timeline.coverage.nonSpeechDurationSeconds, nonSpeechDuration, "coverage.nonSpeechDurationSeconds"],
    [timeline.coverage.totalDurationSeconds, finalEnd, "coverage.totalDurationSeconds"],
    [measuredAudioDuration + nonSpeechDuration, finalEnd, "spans.finalEnd"]
  ] as const;
  for (const [expected, actual, field] of comparisons) {
    if (Math.abs(expected - actual) <= tolerance) continue;
    issues.push({
      code: "duration-mismatch",
      field,
      expectedDurationSeconds: expected,
      actualDurationSeconds: actual,
      toleranceSeconds: tolerance,
      message: "timeline duration values disagree beyond tolerance"
    });
  }
}
