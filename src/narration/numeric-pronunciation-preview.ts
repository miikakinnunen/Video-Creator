/** Bounded read-only previews of registered original WAV support. The caller
 * supplies trusted source/registration readers; this adapter owns containment,
 * byte identity, native PCM slicing and cancellation. It grants no cut authority. */
import { constants } from "node:fs";
import { open, stat } from "node:fs/promises";
import type { FileHandle } from "node:fs/promises";
import { containedProjectFile } from "../filesystem/contained-project-files.js";
import { hashPcmFile, inspectPcmWave, pcmWaveHeader, readPcmBytes, PcmWaveError } from "../filesystem/pcm-wave.js";
import { NUMERIC_SPEECH_POLICY, parseNumericSpeech } from "../shared/numeric-speech.js";
import { numericAcousticGroupBinding, resolveAcousticReferenceGroups } from "../timeline/numeric-acoustic-references.js";
import { canonicalIdentity } from "../visual-materialization/scene-image-authority.js";
import { narrationActivationStamp } from "./narration-activation.js";
import { numericPronunciationBinding, type NumericPronunciationPreviewAvailability, type NumericSpeechBlocked,
  type NumericSpeechSource, type NumericSpeechSourceReader } from "./numeric-speech-service.js";

export interface NumericPronunciationPreviewInput {
  readonly projectId: string;
  readonly expressionId: string;
  readonly binding: string;
  readonly signal?: AbortSignal;
}
/** A server-owned lookup of the current registered original audio, never a client
 * path. Default application construction and registry selection belong to startup. */
export interface NumericPreviewRegisteredAudioReader {
  readCurrent(input: { readonly projectId: string; readonly segmentId: string; readonly signal?: AbortSignal }): Promise<
    { readonly audioArtifactRef: string; readonly inputAudioHash: string } | undefined>;
}
export type ReadNumericPronunciationPreviewResult = NumericSpeechBlocked | {
  readonly status: "ready";
  readonly contentType: "audio/wav";
  readonly bytes: Uint8Array;
  readonly expressionId: string; readonly binding: string; readonly segmentId: string; readonly groupId: string;
  readonly groupBinding: string; readonly inputAudioHash: string; readonly rawTimingHash: string;
  /** Original target support; context padding never changes these measurements. */
  readonly startSeconds: number; readonly endSeconds: number;
  /** Actual playback crop, including bounded surrounding context, in native frames. */
  readonly startFrame: number; readonly endFrame: number; readonly sampleRate: number; readonly channels: number;
};
export interface NumericPronunciationPreviewAdapter extends NumericPronunciationPreviewAvailability {
  readNumericPronunciationPreview(input: NumericPronunciationPreviewInput): Promise<ReadNumericPronunciationPreviewResult>;
}
export const numericPronunciationPreviewLimits = Object.freeze({
  contextSeconds: 1, maximumSeconds: 30, maximumResponseBytes: 4 * 1024 * 1024,
  maximumSourceBytes: 256 * 1024 * 1024, maximumWaveChunks: 4096
});
class PreviewFailure extends Error {}
const same = (a: unknown, b: unknown) => canonicalIdentity(a) === canonicalIdentity(b);
const identity = (s: Awaited<ReturnType<FileHandle["stat"]>>) => [s.dev, s.ino, s.size, s.mtimeMs, s.ctimeMs];
const validHash = (value: string) => /^sha256:[a-f0-9]{64}$/.test(value);
const unavailable = (message: string): NumericSpeechBlocked => ({ status: "blocked", reason: "unavailable", issues: [{
  code: "numeric-preview-unavailable", message,
  remediation: "Restore current registered PCM16 WAV audio and complete original measured expression support, reload pronunciation state and listen before confirming."
}] });
const conflict = (): NumericSpeechBlocked => ({ status: "blocked", reason: "conflict", issues: [{ code: "numeric-choice-stale",
  message: "Preview source, registration or expression binding changed. Reload current pronunciation state and listen again before confirming." }] });

/** Stop waiting for a cancelled source/registry read without leaving listeners.
 * These read-only boundaries may finish independently; no bytes are published. */
async function cancellable<T>(operation: () => Promise<T>, signal?: AbortSignal): Promise<T> {
  signal?.throwIfAborted();
  if (!signal) return operation();
  let abort: () => void = () => {};
  const cancelled = new Promise<never>((_resolve, reject) => { abort = () => reject(signal.reason); signal.addEventListener("abort", abort, { once: true }); });
  try { return await Promise.race([operation(), cancelled]); }
  finally { signal.removeEventListener("abort", abort); }
}

export function createNumericPronunciationPreviewAdapter(options: {
  readonly sourceReader: NumericSpeechSourceReader;
  readonly registeredAudioReader: NumericPreviewRegisteredAudioReader;
}): NumericPronunciationPreviewAdapter {
  const read = async (input: NumericPronunciationPreviewInput, expectedSource?: NumericSpeechSource): Promise<ReadNumericPronunciationPreviewResult> => {
    let file: FileHandle | undefined;
    let details: { segmentId: string; expressionId: string; expression: string; range: { start: number; end: number } } | undefined;
    try {
      if (!input || typeof input.projectId !== "string" || !input.projectId.length
        || !/^numeric-expression-v1:[a-f0-9]{64}$/.test(input.expressionId) || !validHash(input.binding)
        || Object.keys(input).some(k => !["projectId", "expressionId", "binding", "signal"].includes(k)))
        return { ...unavailable("Supply only current project, expression identity and binding for a numeric preview."), reason: "invalid-request" };
      input.signal?.throwIfAborted();
      const current = await cancellable(() => options.sourceReader.readCurrent({ projectId: input.projectId }), input.signal);
      if (!current) return { ...unavailable("Current approved pronunciation source was not found. Reload the project."), reason: "not-found" };
      const source = structuredClone(current);
      if (source.projectId !== input.projectId || expectedSource && !same(source, expectedSource)) return conflict();
      const segment = source.segments.find(s => parseNumericSpeech(s.text, { policy: NUMERIC_SPEECH_POLICY, sourceId: s.segmentId }).expressions.some(e => e.expressionId === input.expressionId));
      const expression = segment && parseNumericSpeech(segment.text, { policy: NUMERIC_SPEECH_POLICY, sourceId: segment.segmentId }).expressions.find(e => e.expressionId === input.expressionId);
      if (!segment || !expression) return { ...unavailable("Unknown current numeric expression. Reload the exact occurrence."), reason: "not-found" };
      details = { segmentId: segment.segmentId, expressionId: expression.expressionId, expression: expression.text, range: expression.range };
      if (numericPronunciationBinding(source.projectId, source.scriptApproval, segment, expression, "existing-audio") !== input.binding) return conflict();
      const audio = segment.audio;
      if (!audio || audio.segmentId !== segment.segmentId || audio.approvedText !== segment.text
        || !validHash(audio.inputAudioHash) || !validHash(audio.rawTimingHash)) throw new PreviewFailure("Current original audio/raw identity is unavailable.");
      // The shared resolver checks complete ranges, IDs, coverage and outer
      // support even while pronunciation itself is unresolved or conflicting.
      const checked = resolveAcousticReferenceGroups(audio);
      if (checked.status === "blocked" && checked.issues.some(i => i.code === "numeric-choice-stale")) throw new PreviewFailure("Original expression support is incomplete or stale.");
      const groups = audio.groups.filter(g => g.approvedRange.start <= expression.range.start && g.approvedRange.end >= expression.range.end && g.supportKind !== "removed");
      const group = groups[0];
      if (groups.length !== 1 || !group.sourceWordIds.length || group.supportKind === "approved-gap") throw new PreviewFailure("Complete measured expression support is unavailable.");
      if (group.endSeconds - group.startSeconds > numericPronunciationPreviewLimits.maximumSeconds) throw new PreviewFailure("Complete expression support exceeds the 30-second preview limit.");
      const before = await cancellable(() => narrationActivationStamp(source), input.signal);
      if (before.status !== "ready") throw new PreviewFailure("Narration activation is busy or requires recovery. Refresh after it completes.");
      const lookup = () => options.registeredAudioReader.readCurrent({ projectId: source.projectId, segmentId: segment.segmentId, signal: input.signal });
      const registration = structuredClone(await cancellable(lookup, input.signal));
      if (!registration || registration.inputAudioHash !== audio.inputAudioHash) throw new PreviewFailure("Current registered original WAV is missing or has a different identity.");
      const path = await containedProjectFile(source.projectPath, registration.audioArtifactRef);
      file = await open(path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
      const original = await file.stat();
      if (!original.isFile() || original.size > numericPronunciationPreviewLimits.maximumSourceBytes) throw new PreviewFailure("Original WAV is not a regular file within the 256 MiB source limit.");
      const wave = await inspectPcmWave(file, input.signal, numericPronunciationPreviewLimits.maximumWaveChunks);
      if (wave.channels > 2 || wave.sampleRate < 8000 || wave.sampleRate > 96000) throw new PreviewFailure("Preview requires mono/stereo PCM16 WAV at 8–96 kHz.");
      if (Math.abs(wave.frames / wave.sampleRate - audio.durationSeconds) > .0000005 + 1e-12) throw new PreviewFailure("Original duration differs from native WAV samples.");
      const targetStartFrame = Math.floor(group.startSeconds * wave.sampleRate), targetEndFrame = Math.ceil(group.endSeconds * wave.sampleRate);
      const targetFrames = targetEndFrame - targetStartFrame, bytesPerFrame = wave.channels * 2;
      if (!Number.isSafeInteger(targetStartFrame) || !Number.isSafeInteger(targetEndFrame) || targetStartFrame < 0
        || targetFrames <= 0 || targetEndFrame > wave.frames
        || targetFrames * bytesPerFrame + 44 > numericPronunciationPreviewLimits.maximumResponseBytes)
        throw new PreviewFailure("Complete native preview range is invalid or exceeds the 4 MiB response limit.");
      // Context is for listening only. Keep the complete original target and
      // reduce padding, rather than truncating speech, at duration/byte limits.
      // A full 30-second target may include one extra outward-rounding frame.
      const maximumFrames = Math.min(Math.max(targetFrames, Math.floor(numericPronunciationPreviewLimits.maximumSeconds * wave.sampleRate)),
        Math.floor((numericPronunciationPreviewLimits.maximumResponseBytes - 44) / bytesPerFrame));
      const paddingFrames = Math.min(Math.round(numericPronunciationPreviewLimits.contextSeconds * wave.sampleRate),
        Math.floor((maximumFrames - targetFrames) / 2));
      const startFrame = Math.max(0, targetStartFrame - paddingFrames), endFrame = Math.min(wave.frames, targetEndFrame + paddingFrames);
      const length = (endFrame - startFrame) * bytesPerFrame;
      if (await hashPcmFile(file, input.signal, numericPronunciationPreviewLimits.maximumSourceBytes) !== audio.inputAudioHash) throw new PreviewFailure("Registered WAV bytes changed. Restore current original audio.");
      const bytes = Buffer.concat([pcmWaveHeader(length, wave.sampleRate, wave.channels),
        await readPcmBytes(file, length, wave.dataOffset + startFrame * wave.channels * 2, input.signal)]);
      const nextRegistration = await cancellable(lookup, input.signal);
      const nextSource = await cancellable(() => options.sourceReader.readCurrent({ projectId: input.projectId }), input.signal);
      const after = await cancellable(() => narrationActivationStamp(source), input.signal);
      if (!same(registration, nextRegistration) || !same(source, nextSource) || after.status !== "ready" || after.identity !== before.identity) return conflict();
      // Revalidate both the opened inode and the still-contained path: a rename
      // cannot leave a preview apparently bound to a replacement source file.
      const currentPath = await containedProjectFile(source.projectPath, registration.audioArtifactRef);
      if (currentPath !== path || !same(identity(original), identity(await stat(currentPath)))
        || await hashPcmFile(file, input.signal, numericPronunciationPreviewLimits.maximumSourceBytes) !== audio.inputAudioHash
        || !same(identity(original), identity(await file.stat()))) return conflict();
      input.signal?.throwIfAborted();
      return { status: "ready", contentType: "audio/wav", bytes, expressionId: expression.expressionId, binding: input.binding,
        segmentId: segment.segmentId, groupId: group.groupId, groupBinding: numericAcousticGroupBinding(audio, group.groupId),
        inputAudioHash: audio.inputAudioHash, rawTimingHash: audio.rawTimingHash,
        startSeconds: group.startSeconds, endSeconds: group.endSeconds, startFrame, endFrame, sampleRate: wave.sampleRate, channels: wave.channels };
    } catch (error) {
      const result = unavailable(input?.signal?.aborted ? "Audio preview was cancelled. Request and listen to a current preview before confirming."
        : error instanceof PreviewFailure || error instanceof PcmWaveError ? error.message
          : "Registered source WAV is missing, unreadable or outside the contained project. Restore original readable audio and reload.");
      return { ...result, issues: result.issues.map(i => ({ ...i, ...details })) };
    } finally { await file?.close(); }
  };
  return { readNumericPronunciationPreview: input => read(input),
    async verify(input) {
      const segment = input.source.segments.find(s => s.segmentId === input.segmentId);
      if (!segment || !parseNumericSpeech(segment.text, { policy: NUMERIC_SPEECH_POLICY, sourceId: segment.segmentId }).expressions
        .some(e => e.expressionId === input.expressionId)) return false;
      return (await read({ projectId: input.source.projectId, expressionId: input.expressionId, binding: input.binding }, input.source)).status === "ready";
    } };
}
