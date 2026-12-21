/** Bounded acoustic verification over immutable source frames. No file/model ownership. */
import type { ProductionTimelineNonSpeechInput } from "./timeline-allocation.js";
import type { ProductionTimelineCurrentInputs } from "./timeline-input-reader.js";
import type { ProductionTimelineIssue } from "./index.js";
import type { PacingBoundaryDecision } from "./scene-pacing-plan.js";
import { automaticRecovery, omittedRecovery, resolveReviewedSilence } from "./recovery-pacing.js";
import { boundaryFailureDisposition } from "./boundary-contract-validation.js";
import { boundaryReviewId } from "./boundary-preview-reader.js";
import {
  matchSceneSpeechBoundaries,
  matchSourceSpeechBoundaries,
  type SceneSpeechBoundary,
} from "./scene-speech-boundaries.js";
import type { PreparedNumericReference } from "./numeric-reference-authority.js";
import {
  resolveScenePacingPolicy,
  hashScenePacingPolicy,
  type ScenePacingPolicy,
  type ScenePacingPolicyOverride,
} from "./scene-pacing-policy.js";
import { resolveSceneAcousticBoundary, sceneSpeechEdgeBindingHash, validateDerivedSpeechOrder,
  type SceneSpeechEdgeEvidence, type SceneSpeechEdgeProvider, type NativeQuietRun, type NativeQuietPoint,
} from "./scene-acoustic-boundaries.js";

function describeBoundary(boundary: SceneSpeechBoundary) {
  return { boundaryId: boundaryReviewId(boundary),
    boundarySceneIds: [boundary.outgoingSceneId, boundary.incomingSceneId] as const };
}

/** Reader must bind the requested original hash/format and return interleaved,
 * full-scale-normalized PCM; no resampling, trimming or channel downmixing.
 * Task 3.1 owns the real media adapter and tool/storage failures.
 */
export interface PacingPcmReader {
  readFrames(input: {
    readonly segmentId: string;
    readonly audioArtifactRef: string;
    readonly inputAudioHash: string;
    readonly sampleRate: number;
    readonly channels: number;
    readonly startFrame: number;
    readonly endFrame: number;
  }): Promise<
    | { readonly status: "read"; readonly samples: Float32Array }
    | { readonly status: "unavailable"; readonly message: string }
  >;
}
export interface PlanSceneSilenceInput {
  readonly recovery?: import("./recovery-pacing.js").RecoveryPacingContext;
  readonly inputs: ProductionTimelineCurrentInputs;
  readonly pcmReader: PacingPcmReader;
  readonly nonSpeech?: readonly ProductionTimelineNonSpeechInput[];
  readonly policy?: ScenePacingPolicyOverride;
  /** Independent provider is injected; real registration/caching belongs to task 6.0d. */
  readonly speechEdgeProvider?: SceneSpeechEdgeProvider;
  readonly signal?: AbortSignal;
}
export interface VerifiedSceneSilence extends SceneSpeechBoundary {
  readonly recovery?: Exclude<import("../shared/acoustic-boundary-contracts.js").BoundaryRecoveryOutcome, { outcome: "pause-omitted" }>;
  readonly derivedSourceSpeechEndSeconds?: number;
  readonly derivedSourceNextSpeechSeconds?: number;
  readonly acousticDecision?: PacingBoundaryDecision["acousticDecision"];
  readonly existingSilenceSeconds: number;
  readonly insertedFrameCount: number;
  readonly sampleRate: number;
  readonly channels: number;
  readonly quietEvidence: PacingBoundaryDecision["quietEvidence"];
}
interface OmittedSceneSilence extends SceneSpeechBoundary {
  readonly recovery: Extract<import("../shared/acoustic-boundary-contracts.js").BoundaryRecoveryOutcome, { outcome: "pause-omitted" }>;
  readonly quietEvidence?: never;
  readonly derivedSourceSpeechEndSeconds?: never;
  readonly derivedSourceNextSpeechSeconds?: never;
}

export type PlanSceneSilenceResult<Boundary = VerifiedSceneSilence> =
  | {
      readonly status: "planned";
      readonly policy: ScenePacingPolicy;
      readonly policyHash: string;
      readonly boundaries: readonly Boundary[];
      readonly acousticEvidence?: SceneSpeechEdgeEvidence;
    }
  | {
      readonly status: "blocked";
      readonly issues: readonly ProductionTimelineIssue[];
    };

// Fixed algorithm-v1 detector: every channel <= -60 dBFS peak, >=20 ms usable
// quiet around the insertion, and >=10 ms protection from aligned word edges.
// Inspect only the proposed inter-speech gap, in <=4096-frame buffers. Require
// the ENTIRE gap quiet, including cross-file tails/heads, before counting it.
// Conflicting sound is blocked rather than trimmed or treated as extra silence.
const maximumAbsoluteAmplitude = 0.001;
const minimumQuietSeconds = 0.02;
const wordGuardSeconds = 0.01;
const maximumReadFrames = 4096;

export async function planAlignedSceneSilence(
  input: PlanSceneSilenceInput,
  onlyBoundary?: SceneSpeechBoundary,
  prepared?: PreparedNumericReference,
): Promise<PlanSceneSilenceResult> {
  const resolved = resolveScenePacingPolicy(input.policy);
  if (resolved.status === "blocked") return resolved;
  const matched = matchSourceSpeechBoundaries(input.inputs, prepared);
  if (matched.status === "blocked") return matched;
  const segments = input.inputs.narration.segments;
  const fail = (
    message: string,
    boundary?: SceneSpeechBoundary,
    segment = segments[0],
    invalidMedia = false,
  ): PlanSceneSilenceResult => ({
    status: "blocked",
    issues: [
      {
        code: input.recovery && invalidMedia ? "pacing-media-invalid" : "unsafe-scene-boundary",
        ...(boundary && describeBoundary(boundary)),
        sceneId: boundary?.outgoingSceneId ?? input.inputs.editorial.storyboardScenes
          .find(scene => scene.scriptSectionIds.includes(segment?.scriptSectionId))?.sceneId,
        scriptSectionId: segment?.scriptSectionId,
        segmentId: segment?.segmentId,
        message: `${message} Review source audio/storyboard or regenerate verified source alignment before pacing.`,
      },
    ],
  });
  const offsets = new Map<string, number>();
  let duration = 0;
  for (const segment of segments) {
    const { sampleRate, channels } = segment;
    if (
      !sampleRate ||
      !channels ||
      !Number.isSafeInteger(sampleRate) ||
      sampleRate <= 0 ||
      !Number.isSafeInteger(channels) ||
      channels <= 0 ||
      !Number.isSafeInteger(Math.round(segment.durationSeconds * sampleRate)) ||
      Math.abs(
        Math.round(segment.durationSeconds * sampleRate) / sampleRate -
          segment.durationSeconds,
      ) > 1e-7
    )
      return fail(
        "Verified sample rate, channels and sample-exact source duration are required.",
        undefined,
        segment,
      );
    offsets.set(segment.segmentId, duration);
    duration += segment.durationSeconds;
  }
  const boundaries: VerifiedSceneSilence[] = [];
  for (const boundary of onlyBoundary ? [onlyBoundary] : matched.boundaries) {
    const outgoingIndex = segments.findIndex(
      (s) => s.segmentId === boundary.outgoingSegmentId,
    );
    const incomingIndex = segments.findIndex(
      (s) => s.segmentId === boundary.incomingSegmentId,
    );
    const outgoing = segments[outgoingIndex];
    const speechEnd =
      offsets.get(boundary.outgoingSegmentId)! +
      boundary.sourceSpeechEndSeconds;
    const speechStart =
      offsets.get(boundary.incomingSegmentId)! +
      boundary.sourceNextSpeechSeconds;
    const gap = speechStart - speechEnd;
    if (gap < minimumQuietSeconds + 2 * wordGuardSeconds - 1e-7)
      return fail(
        "Aligned speech leaves insufficient guarded quiet for a safe insertion.",
        boundary,
        outgoing,
      );
    const midpoint = (speechEnd + speechStart) / 2;
    // Deterministic midpoint; a file-edge tie belongs to the outgoing file.
    const chosen = segments
      .slice(outgoingIndex, incomingIndex + 1)
      .find(
        (s) => midpoint <= offsets.get(s.segmentId)! + s.durationSeconds + 1e-7,
      )!;
    const sampleRate = chosen.sampleRate!;
    const channels = chosen.channels!;
    const insertionFrame = Math.round(
      (midpoint - offsets.get(chosen.segmentId)!) * sampleRate,
    );
    const insertionTime =
      offsets.get(chosen.segmentId)! + insertionFrame / sampleRate;
    const minimumQuietFrames = Math.ceil(minimumQuietSeconds * sampleRate);
    const wordGuardFrames = Math.ceil(wordGuardSeconds * sampleRate);
    const halfRun = Math.ceil(minimumQuietFrames / 2) / sampleRate;
    if (
      insertionTime - halfRun <
        speechEnd + wordGuardFrames / sampleRate - 1e-7 ||
      insertionTime + halfRun >
        speechStart - wordGuardFrames / sampleRate + 1e-7
    )
      return fail(
        "No sample-exact insertion satisfies word guards and the minimum quiet run.",
        boundary,
        chosen,
      );
    for (let i = outgoingIndex; i <= incomingIndex; i++) {
      const segment = segments[i];
      const rate = segment.sampleRate!;
      const start =
        i === outgoingIndex
          ? Math.floor(boundary.sourceSpeechEndSeconds * rate + 1e-7)
          : 0;
      const end =
        i === incomingIndex
          ? Math.ceil(boundary.sourceNextSpeechSeconds * rate - 1e-7)
          : Math.round(segment.durationSeconds * rate);
      for (let frame = start; frame < end; frame += maximumReadFrames) {
        input.signal?.throwIfAborted();
        const endFrame = Math.min(frame + maximumReadFrames, end);
        let read: Awaited<ReturnType<PacingPcmReader["readFrames"]>>;
        try {
          read = await input.pcmReader.readFrames({
            segmentId: segment.segmentId,
            audioArtifactRef: segment.audioArtifactRef,
            inputAudioHash: segment.inputAudioHash,
            sampleRate: rate,
            channels: segment.channels!,
            startFrame: frame,
            endFrame,
          });
        } catch {
          return fail(
            "Source PCM inspection failed; verify media access and the PCM adapter setup.",
            boundary,
            segment,
            true,
          );
        }
        if (read.status === "unavailable")
          return fail(read.message, boundary, segment, true);
        if (read.samples.length !== (endFrame - frame) * segment.channels! || read.samples.some(sample => !Number.isFinite(sample)))
          return fail(
            "Source PCM reader returned incomplete frames; verify media identity and format.",
            boundary,
            segment,
            true,
          );
        if (
          read.samples.some(
            (sample) =>
              Math.abs(sample) > maximumAbsoluteAmplitude,
          )
        )
          return fail(
            "Acoustic evidence conflicts with aligned silence; a quiet phoneme or sound may occupy this gap.",
            boundary,
            segment,
          );
      }
    }
    boundaries.push({
      ...boundary,
      existingSilenceSeconds: gap,
      insertedFrameCount: Math.max(
        0,
        Math.ceil(
          Math.max(
            0,
            resolved.policy.scenePauseSeconds -
              gap -
              (input.nonSpeech ?? [])
                .filter((s) => s.afterSceneId === boundary.outgoingSceneId)
                .reduce((sum, s) => sum + s.durationSeconds, 0),
          ) *
            sampleRate -
            1e-7,
        ),
      ),
      sampleRate,
      channels,
      quietEvidence: {
        maximumAbsoluteAmplitude,
        minimumQuietFrames,
        wordGuardFrames,
        segmentId: chosen.segmentId,
        insertionFrame,
      },
    });
  }
  return {
    status: "planned",
    policy: resolved.policy,
    policyHash: resolved.hash,
    boundaries,
  };
}

/** Try the original full-gap proof first. Refinement never bypasses invalid
 * semantics/formats and requires both independent ownership and native quiet. */
export function planSceneSilence(input: PlanSceneSilenceInput & { recovery?: undefined }): Promise<PlanSceneSilenceResult>;
export function planSceneSilence(input: PlanSceneSilenceInput): Promise<PlanSceneSilenceResult<VerifiedSceneSilence | OmittedSceneSilence>>;
export async function planSceneSilence(input: PlanSceneSilenceInput): Promise<PlanSceneSilenceResult<VerifiedSceneSilence | OmittedSceneSilence>> {
  const strict = await planAlignedSceneSilence(input);
  if (strict.status === "planned") return strict.policy.algorithmVersion >= 2
    ? { ...strict, boundaries: strict.boundaries.map(b => ({ ...b, acousticDecision: { method: "aligned-quiet" as const } })) } : strict;
  if (!input.speechEdgeProvider) return strict;
  if (input.recovery && strict.issues.some(issue => issue.code === "pacing-media-invalid")) return strict;
  const matched = matchSceneSpeechBoundaries(input.inputs);
  if (matched.status === "blocked") return matched;
  const segments = input.inputs.narration.segments;
  if (segments.some(s => !Number.isSafeInteger(s.sampleRate) || !s.sampleRate || s.sampleRate <= 0
    || !Number.isSafeInteger(s.channels) || !s.channels || s.channels <= 0
    || !Number.isSafeInteger(Math.round(s.durationSeconds * s.sampleRate))
    || Math.abs(Math.round(s.durationSeconds * s.sampleRate) / s.sampleRate - s.durationSeconds) > 1e-7)) return strict;
  const resolved = resolveScenePacingPolicy(input.policy);
  if (resolved.status === "blocked") return resolved;
  const fail = (message: string, boundary?: SceneSpeechBoundary): PlanSceneSilenceResult => ({ status: "blocked", issues: [{
    code: "unsafe-scene-boundary", ...(boundary && { ...describeBoundary(boundary), sceneId: boundary.outgoingSceneId,
      segmentId: boundary.outgoingSegmentId, scriptSectionId: segments.find(s => s.segmentId === boundary.outgoingSegmentId)?.scriptSectionId }),
    message: `${message} Review verified source audio and independent acoustic alignment before regenerating the timeline.`,
  }] });
  let response: Awaited<ReturnType<SceneSpeechEdgeProvider["verify"]>> | undefined;
  if (!input.recovery) {
    try { response = await input.speechEdgeProvider.verify({ inputs: input.inputs, boundaries: matched.boundaries,
      bindingHash: sceneSpeechEdgeBindingHash(input.inputs, matched.boundaries), signal: input.signal }); }
    catch { return fail("Independent acoustic verification failed."); }
    if (response.status === "blocked") return response;
    if (resolved.policy.algorithmVersion === 3 && response.evidence.schemaVersion !== 2)
      return fail("Current pacing requires numeric-bound acoustic evidence; explicitly regenerate legacy evidence.");
  }
  const boundaries: (VerifiedSceneSilence | OmittedSceneSilence)[] = [];
  for (const boundary of matched.boundaries) {
    const aligned = await planAlignedSceneSilence(input, boundary);
    if (aligned.status === "planned") {
      boundaries.push({ ...aligned.boundaries[0], acousticDecision: { method: "aligned-quiet" as const } });
      continue;
    }
    if (input.recovery && aligned.issues.some(issue => issue.code === "pacing-media-invalid")) return aligned;
    const evidenceBoundaries = input.recovery ? [boundary] : matched.boundaries;
    let measured = response;
    if (!measured) {
      try { measured = await input.speechEdgeProvider.verify({ inputs: input.inputs, boundaries: evidenceBoundaries,
        bindingHash: sceneSpeechEdgeBindingHash(input.inputs, evidenceBoundaries), signal: input.signal }); }
      catch { return fail("Independent acoustic verification failed.", boundary); }
    }
    if (measured.status === "blocked") return { ...measured, issues: measured.issues.map(issue => ({ ...issue, ...describeBoundary(boundary) })) };
    if (input.recovery && measured.evidence.schemaVersion !== 2) return fail("Current recovery requires numeric-bound acoustic observations.", boundary);
    const inspected = await inspectBoundaryQuiet(input, boundary);
    if (inspected.status === "blocked") return fail(inspected.message, boundary);
    const refined = resolveSceneAcousticBoundary({ inputs: input.inputs, boundary, boundaries: evidenceBoundaries,
      evidence: measured.evidence, quietRuns: inspected.runs });
    if (refined.status === "blocked") {
      const boundaryContext = describeBoundary(boundary);
      if (!input.recovery || !refined.issues.length || refined.issues.some(issue =>
        !issue.boundaryDiagnostic || boundaryFailureDisposition(issue.boundaryDiagnostic.code) === "hard-prerequisite"))
        return { ...refined, issues: refined.issues.map(issue => ({ ...issue, ...boundaryContext })) };
      const reviewed = await resolveReviewedSilence(input, boundary);
      if (reviewed.status === "blocked") return { ...reviewed, issues: reviewed.issues.map(issue => ({ ...issue, ...boundaryContext,
        boundaryDiagnostic: issue.boundaryDiagnostic ?? refined.issues[0]?.boundaryDiagnostic })) };
      if (reviewed.status === "reviewed") {
        boundaries.push(reviewed.boundary);
        continue;
      }
      const intervals = input.nonSpeech?.filter(span => span.afterSceneId === boundary.outgoingSceneId) ?? [];
      if (intervals.length) return { status: "blocked", issues: intervals.map(span => ({
        code: "invalid-span-order", ...boundaryContext, spanId: span.spanId, sceneId: boundary.outgoingSceneId,
        segmentId: boundary.outgoingSegmentId, boundaryDiagnostic: refined.issues[0].boundaryDiagnostic,
        message: `Editorial interval ${span.spanId} needs a verified insertion between ${boundary.outgoingSceneId} and ${boundary.incomingSceneId}. Remove or move the interval, or confirm an eligible listening preview, then regenerate the timeline.`,
      })) };
      const reason = reviewed.reason === "no-quiet-interval"
        && refined.issues.some(issue => issue.boundaryDiagnostic?.code === "incoming-quiet-too-far")
        ? "incoming-quiet-too-far" : reviewed.reason;
      boundaries.push({ ...boundary, recovery: omittedRecovery(input, boundary, reason) });
      continue;
    }
    const offsets = new Map<string, number>();
    let cursor = 0;
    for (const s of segments) { offsets.set(s.segmentId, cursor); cursor += s.durationSeconds; }
    const gap = offsets.get(boundary.incomingSegmentId)! + refined.derivedSourceNextSpeechSeconds
      - offsets.get(boundary.outgoingSegmentId)! - refined.derivedSourceSpeechEndSeconds;
    const editorial = (input.nonSpeech ?? []).filter(s => s.afterSceneId === boundary.outgoingSceneId).reduce((n, s) => n + s.durationSeconds, 0);
    const verified: VerifiedSceneSilence = { ...boundary, derivedSourceSpeechEndSeconds: refined.derivedSourceSpeechEndSeconds,
      derivedSourceNextSpeechSeconds: refined.derivedSourceNextSpeechSeconds, acousticDecision: refined.decision,
      existingSilenceSeconds: gap, insertedFrameCount: Math.max(0, Math.ceil((resolved.policy.scenePauseSeconds - gap - editorial) * refined.sampleRate - 1e-7)),
      sampleRate: refined.sampleRate, channels: refined.channels,
      quietEvidence: { maximumAbsoluteAmplitude, minimumQuietFrames: Math.ceil(.02 * refined.sampleRate),
        wordGuardFrames: Math.ceil(wordGuardSeconds * refined.sampleRate), segmentId: refined.insertion.segmentId,
        insertionFrame: refined.insertion.frame } };
    boundaries.push(input.recovery ? { ...verified, recovery: automaticRecovery(input, verified, measured.evidence) } : verified);
  }
  if (!validateDerivedSpeechOrder(input.inputs, boundaries)) return fail("Combined refinements reverse word timing or reuse a source gap.");
  return { status: "planned", policy: resolved.policy, policyHash: hashScenePacingPolicy(resolved.policy), boundaries, ...(response?.status === "verified" ? { acousticEvidence: response.evidence } : {}) };
}

/** Stream native frames in bounded buffers; a truncated quiet run is not an edge. */
export async function inspectBoundaryQuiet(input: PlanSceneSilenceInput, b: SceneSpeechBoundary): Promise<
  | { readonly status: "inspected"; readonly runs: readonly NativeQuietRun[] }
  | { readonly status: "blocked"; readonly message: string }
> {
  const segments = input.inputs.narration.segments;
  const first = segments.findIndex(s => s.segmentId === b.outgoingSegmentId);
  const last = segments.findIndex(s => s.segmentId === b.incomingSegmentId);
  const outWord = input.inputs.speechTiming.segments.find(s => s.segmentId === b.outgoingSegmentId)?.phrases?.flatMap(p => p.words ?? []).find(w => w.wordId === b.outgoingWordId);
  const inWord = input.inputs.speechTiming.segments.find(s => s.segmentId === b.incomingSegmentId)?.phrases?.flatMap(p => p.words ?? []).find(w => w.wordId === b.incomingWordId);
  if (!outWord || !inWord) return { status: "blocked", message: "Refinement requires complete measured boundary word identities." };
  const runs: NativeQuietRun[] = [];
  let open: NativeQuietPoint | undefined;
  let incomplete = false;
  let visited = false;
  let endPoint: NativeQuietPoint | undefined;
  try {
    for (let i = first; i <= last; i++) {
      const s = segments[i], rate = s.sampleRate!, channels = s.channels!;
      const start = i === first ? Math.max(0, Math.floor(Math.max(outWord.startSeconds, b.sourceSpeechEndSeconds - .75) * rate)) : 0;
      const end = i === last ? Math.min(Math.round(s.durationSeconds * rate), Math.ceil(Math.min(inWord.endSeconds, b.sourceNextSpeechSeconds + .75) * rate)) : Math.round(s.durationSeconds * rate);
      for (let frame = start; frame < end; frame += maximumReadFrames) {
        input.signal?.throwIfAborted();
        const endFrame = Math.min(frame + maximumReadFrames, end);
        const read = await input.pcmReader.readFrames({ segmentId: s.segmentId, audioArtifactRef: s.audioArtifactRef,
          inputAudioHash: s.inputAudioHash, sampleRate: rate, channels, startFrame: frame, endFrame });
        if (read.status === "unavailable") return { status: "blocked", message: read.message };
        if (read.samples.length !== (endFrame - frame) * channels || read.samples.some(v => !Number.isFinite(v)))
          return { status: "blocked", message: "Source PCM inspection returned incomplete or invalid native frames." };
        for (let f = frame; f < endFrame; f++) {
          const point = { segmentId: s.segmentId, frame: f };
          let quiet = true;
          for (let c = 0; c < channels; c++) if (Math.abs(read.samples[(f - frame) * channels + c]) > maximumAbsoluteAmplitude) quiet = false;
          if (quiet && !open) { open = point; incomplete = !visited; }
          if (!quiet && open) { runs.push({ start: open, end: point, incomplete }); open = undefined; }
          visited = true;
          endPoint = { segmentId: s.segmentId, frame: f + 1 };
        }
      }
    }
  } catch { return { status: "blocked", message: "Source PCM inspection failed; verify media/tool access." }; }
  if (open && endPoint) runs.push({ start: open, end: endPoint, incomplete: true });
  return { status: "inspected", runs };
}
