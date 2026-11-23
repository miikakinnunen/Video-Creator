/** Builds the canonical clock. Materialization and publication are separate owners. */
import {
  planSceneSilence,
  type PlanSceneSilenceInput,
  type VerifiedSceneSilence,
} from "./scene-silence-planner.js";
import type { ProductionTimelineIssue } from "./index.js";
import { hashNumericProductionAuthority } from "./numeric-reference-authority.js";
import { hashScenePacingPolicy } from "./scene-pacing-policy.js";
import { automaticRecovery } from "./recovery-pacing.js";
import { resolveNumericReferenceAuthority } from "./numeric-reference-authority.js";
import type { LegacyScenePacingPlan } from "./scene-pacing-plan.js";
import type { RecoveryPacingBoundary } from "./review-aware-pacing-contract.js";
import type {
  ScenePacingPlan,
  PacingSourceRange,
  PacingInsertedSilence,
  PacingEditorialInterval,
} from "./scene-pacing-plan.js";

export type PlanScenePacingResult =
  | {
      readonly status: "planned";
      readonly plan: ScenePacingPlan;
      readonly totalDurationSeconds: number;
    }
  | {
      readonly status: "blocked";
      readonly issues: readonly ProductionTimelineIssue[];
    };

/** Resolve source times only through canonical ranges. A split's end belongs to
 * the outgoing range; its start belongs to the incoming range after insertion.
 * Out-of-source/unknown/nonfinite values have no mapping. No millisecond rounding.
 */
export function mapPacingSourceTime(
  plan: Pick<ScenePacingPlan, "sourceRanges">,
  input: {
    readonly segmentId: string;
    readonly sourceSeconds: number;
    readonly edge: "start" | "end";
  },
): number | undefined {
  if (!Number.isFinite(input.sourceSeconds) || input.sourceSeconds < 0)
    return undefined;
  const ranges = plan.sourceRanges.filter(
    (r) => r.segmentId === input.segmentId,
  );
  const ordered = input.edge === "end" ? ranges : [...ranges].reverse();
  const range = ordered.find(
    (r) =>
      input.sourceSeconds * r.sampleRate >= r.sourceStartFrame - 1e-7 &&
      input.sourceSeconds * r.sampleRate <= r.sourceEndFrame + 1e-7,
  );
  return range
    ? range.productionStartSeconds +
        input.sourceSeconds -
        range.sourceStartFrame / range.sampleRate
    : undefined;
}

/** Deterministic sample-preserving plan from ORIGINAL inputs every time. New
 * non-speech time is the only duration added. Empty derived media/caption fields are
 * deliberately not a ready successor; tasks 3.1–3.4 own those bytes and activation.
 */
export function planScenePacing(input: PlanSceneSilenceInput & { readonly recovery: import("./recovery-pacing.js").RecoveryPacingContext }): Promise<PlanScenePacingResult>;
export function planScenePacing(input: PlanSceneSilenceInput & { readonly recovery?: undefined }): Promise<
  Exclude<PlanScenePacingResult, { status: "planned" }> | { status: "planned"; plan: LegacyScenePacingPlan; totalDurationSeconds: number }>;
export function planScenePacing(input: PlanSceneSilenceInput): Promise<PlanScenePacingResult>;
export async function planScenePacing(
  input: PlanSceneSilenceInput,
): Promise<PlanScenePacingResult> {
  const editorial = input.nonSpeech ?? [];
  const sceneIds = new Set(
    input.inputs.editorial.storyboardScenes.map((s) => s.sceneId),
  );
  const ids = new Set<string>();
  for (const span of editorial) {
    if (
      !Number.isFinite(span.durationSeconds) ||
      span.durationSeconds <= 0 ||
      !span.spanId ||
      ids.has(span.spanId) ||
      /^(source-range-|scene-silence-)/.test(span.spanId)
    )
      return {
        status: "blocked",
        issues: [
          {
            code: "invalid-span-order",
            spanId: span.spanId,
            message:
              "Editorial intervals need finite positive durations and unique nonreserved span IDs.",
          },
        ],
      };
    if (span.afterSceneId !== undefined && !sceneIds.has(span.afterSceneId))
      return {
        status: "blocked",
        issues: [
          {
            code: "ambiguous-storyboard-linkage",
            sceneId: span.afterSceneId,
            spanId: span.spanId,
            message: "Editorial interval references an unknown scene.",
          },
        ],
      };
    ids.add(span.spanId);
  }
  if (input.recovery) {
    if (!input.inputs.speechTiming.reconciliation || !input.inputs.speechTiming.originalEvidence)
      return { status: "blocked", issues: [{ code: "stale-speech-timing", field: "speechTiming.reconciliation",
        message: "Refresh captions from existing alignment, export subtitles and explicitly regenerate current production timing." }] };
    const reference = resolveNumericReferenceAuthority(input.inputs);
    if (reference.status !== "resolved") return { status: "blocked", issues: reference.issues };
  }
  const verified = await planSceneSilence(input);
  if (verified.status === "blocked") return verified;
  const sourceRanges: PacingSourceRange[] = [];
  const editorialIntervals: PacingEditorialInterval[] = [];
  const insertedSilences: PacingInsertedSilence[] = [];
  const silenceByBoundary = new Map<number, string>();
  let cursor = 0;
  const appendEditorial = (spans: typeof editorial) => {
    for (const span of spans) {
      const startSeconds = cursor;
      cursor += span.durationSeconds;
      editorialIntervals.push({
        ...span,
        afterRangeId: sourceRanges.at(-1)!.rangeId,
        startSeconds,
        endSeconds: cursor,
      });
    }
  };
  for (const segment of input.inputs.narration.segments) {
    const sampleRate = segment.sampleRate!;
    const channels = segment.channels!;
    const endFrame = Math.round(segment.durationSeconds * sampleRate);
    const splits = verified.boundaries
      .flatMap((boundary, index) => boundary.quietEvidence && boundary.quietEvidence.segmentId === segment.segmentId ? [{ boundary, index }] : []);
    let sourceStartFrame = 0;
    const append = (sourceEndFrame: number) => {
      if (sourceEndFrame === sourceStartFrame) return;
      const productionStartSeconds = cursor;
      cursor += (sourceEndFrame - sourceStartFrame) / sampleRate;
      sourceRanges.push({
        rangeId: `source-range-${sourceRanges.length + 1}`,
        segmentId: segment.segmentId,
        sourceAudioArtifactRef: segment.audioArtifactRef,
        sourceAudioHash: segment.inputAudioHash,
        sampleRate,
        channels,
        sourceStartFrame,
        sourceEndFrame,
        productionStartSeconds,
        productionEndSeconds: cursor,
      });
      sourceStartFrame = sourceEndFrame;
    };
    for (const { boundary: split, index } of splits) {
      append(split.quietEvidence.insertionFrame);
      appendEditorial(
        editorial.filter((s) => s.afterSceneId === split.outgoingSceneId),
      );
      if (split.insertedFrameCount > 0) {
        const silenceId = `scene-silence-${index + 1}`;
        const startSeconds = cursor;
        cursor += split.insertedFrameCount / sampleRate;
        insertedSilences.push({
          silenceId,
          afterRangeId: sourceRanges.at(-1)!.rangeId,
          sampleRate,
          channels,
          frameCount: split.insertedFrameCount,
          startSeconds,
          endSeconds: cursor,
        });
        silenceByBoundary.set(index, silenceId);
      }
    }
    append(endFrame);
  }
  const orderedScenes = [...input.inputs.editorial.storyboardScenes].sort(
    (a, b) => a.order - b.order,
  );
  appendEditorial(
    editorial.filter(
      (s) =>
        s.afterSceneId === undefined ||
        s.afterSceneId === orderedScenes.at(-1)?.sceneId,
    ),
  );
  const source = input.inputs;
  const draft: LegacyScenePacingPlan = {
    schemaVersion: verified.policy.algorithmVersion as 1 | 2 | 3,
    ...(verified.policy.algorithmVersion === 3 ? { numericAuthorityHash: hashNumericProductionAuthority(source) } : {}),
    ...(verified.acousticEvidence ? { acousticEvidence: verified.acousticEvidence } : {}),
    policy: verified.policy,
    policyHash: verified.policyHash,
    sourceInputs: structuredClone({
      scriptApproval: source.editorial.scriptApproval,
      storyboardApproval: source.editorial.storyboardApproval,
      narration: source.narration.identity,
      speechTiming: source.speechTiming.identity,
      captions: source.captions.identity,
    }),
    sourceRanges,
    ...(editorialIntervals.length ? { editorialIntervals } : {}),
    insertedSilences,
    boundaries: [],
    sceneVisibility: [],
    captionMappings: [],
  };
  const clocks = verified.boundaries.map((boundary) => {
    const productionSpeechEndSeconds = mapPacingSourceTime(draft, {
      segmentId: boundary.outgoingSegmentId,
      sourceSeconds: boundary.derivedSourceSpeechEndSeconds ?? boundary.sourceSpeechEndSeconds,
      edge: "end",
    })!;
    const productionNextSpeechSeconds = mapPacingSourceTime(draft, {
      segmentId: boundary.incomingSegmentId,
      sourceSeconds: boundary.derivedSourceNextSpeechSeconds ?? boundary.sourceNextSpeechSeconds,
      edge: "start",
    })!;
    const gap = productionNextSpeechSeconds - productionSpeechEndSeconds;
    return {
      productionSpeechEndSeconds,
      productionNextSpeechSeconds,
      visualSwitchSeconds: boundary.quietEvidence
        ? productionNextSpeechSeconds - Math.min(verified.policy.sceneVisualLeadInSeconds, gap / 2)
        : (productionSpeechEndSeconds + productionNextSpeechSeconds) / 2,
    };
  });
  const scenes = [...source.editorial.storyboardScenes].sort(
    (a, b) => a.order - b.order,
  );
  const sceneVisibility = scenes.map((scene, index) => ({
    sceneId: scene.sceneId,
    startSeconds: index === 0 ? 0 : clocks[index - 1].visualSwitchSeconds,
    endSeconds: clocks[index]?.visualSwitchSeconds ?? cursor,
  }));
  if (sceneVisibility.some(scene => !(scene.endSeconds > scene.startSeconds)))
    return { status: "blocked", issues: [{ code: "invalid-span-order", message: "Mapped scene visibility must remain positive and ordered." }] };
  if (input.recovery) {
    const recoveryBoundaries = verified.boundaries.map((boundary, index): RecoveryPacingBoundary => {
      if (!boundary.quietEvidence) return { ...boundary, ...clocks[index] };
      const { insertedFrameCount: _frames, sampleRate: _rate, channels: _channels, recovery,
        acousticDecision: _decision, quietEvidence: _quiet, existingSilenceSeconds: _natural,
        derivedSourceSpeechEndSeconds: _end, derivedSourceNextSpeechSeconds: _start, ...semantic } = boundary;
      const insertedSilenceId = silenceByBoundary.get(index);
      return { ...semantic, ...clocks[index], ...(insertedSilenceId ? { insertedSilenceId } : {}),
        recovery: recovery ?? automaticRecovery(input, boundary, verified.acousticEvidence) };
    });
    const { acousticEvidence: _measurements, ...base } = draft;
    const policy = { ...verified.policy, algorithmVersion: 5 as const };
    const consumesReview = recoveryBoundaries.some(b => b.recovery.outcome === "operator-reviewed");
    return { status: "planned", totalDurationSeconds: cursor, plan: { ...base, schemaVersion: 5, acceptancePolicy: "boundary-recovery-v2",
      policy, policyHash: hashScenePacingPolicy(policy), numericAuthorityHash: hashNumericProductionAuthority(source),
      boundaries: recoveryBoundaries, sceneVisibility,
      ...(consumesReview ? { reviewAuthority: { revision: input.recovery.review.document!.revision,
        documentBytesHash: input.recovery.review.documentBytesHash! } } : {}) } };
  }
  const boundaries = (verified.boundaries as readonly VerifiedSceneSilence[]).map((boundary, index) => {
    const { insertedFrameCount: _frames, sampleRate: _rate, channels: _channels, ...decision } = boundary;
    const insertedSilenceId = silenceByBoundary.get(index);
    return { ...decision, ...clocks[index], ...(insertedSilenceId ? { insertedSilenceId } : {}) };
  });
  return {
    status: "planned",
    plan: { ...draft, boundaries, sceneVisibility },
    totalDurationSeconds: cursor,
  };
}
