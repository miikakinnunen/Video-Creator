/** Bounded acoustic verification over immutable source frames. No file/model ownership. */
import type { ProductionTimelineNonSpeechInput } from "./timeline-allocation.js";
import type { ProductionTimelineCurrentInputs } from "./timeline-input-reader.js";
import type { ProductionTimelineIssue } from "./index.js";
import type { PacingBoundaryDecision } from "./scene-pacing-plan.js";
import {
  matchSceneSpeechBoundaries,
  type SceneSpeechBoundary,
} from "./scene-speech-boundaries.js";
import {
  resolveScenePacingPolicy,
  type ScenePacingPolicy,
  type ScenePacingPolicyOverride,
} from "./scene-pacing-policy.js";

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
  readonly inputs: ProductionTimelineCurrentInputs;
  readonly pcmReader: PacingPcmReader;
  readonly nonSpeech?: readonly ProductionTimelineNonSpeechInput[];
  readonly policy?: ScenePacingPolicyOverride;
}
export interface VerifiedSceneSilence extends SceneSpeechBoundary {
  readonly existingSilenceSeconds: number;
  readonly insertedFrameCount: number;
  readonly sampleRate: number;
  readonly channels: number;
  readonly quietEvidence: PacingBoundaryDecision["quietEvidence"];
}
export type PlanSceneSilenceResult =
  | {
      readonly status: "planned";
      readonly policy: ScenePacingPolicy;
      readonly policyHash: string;
      readonly boundaries: readonly VerifiedSceneSilence[];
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

export async function planSceneSilence(
  input: PlanSceneSilenceInput,
): Promise<PlanSceneSilenceResult> {
  const resolved = resolveScenePacingPolicy(input.policy);
  if (resolved.status === "blocked") return resolved;
  const matched = matchSceneSpeechBoundaries(input.inputs);
  if (matched.status === "blocked") return matched;
  const segments = input.inputs.narration.segments;
  const fail = (
    message: string,
    boundary?: SceneSpeechBoundary,
    segment = segments[0],
  ): PlanSceneSilenceResult => ({
    status: "blocked",
    issues: [
      {
        code: "unsafe-scene-boundary",
        sceneId:
          boundary?.outgoingSceneId ??
          input.inputs.editorial.storyboardScenes[0]?.sceneId,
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
  for (const boundary of matched.boundaries) {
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
          );
        }
        if (read.status === "unavailable")
          return fail(read.message, boundary, segment);
        if (read.samples.length !== (endFrame - frame) * segment.channels!)
          return fail(
            "Source PCM reader returned incomplete frames; verify media identity and format.",
            boundary,
            segment,
          );
        if (
          read.samples.some(
            (sample) =>
              !Number.isFinite(sample) ||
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
