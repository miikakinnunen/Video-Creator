/** Owns source-bound review candidate eligibility and bounded native previews.
 * This explicit-operation adapter grants no automatic cut authority and writes
 * neither review history nor production media. Startup wiring belongs to 4.3. */
import type { ProductionTimelineCurrentInputs } from "./timeline-input-reader.js";
import type { SceneSpeechBoundary } from "./scene-speech-boundaries.js";
import { preparedSpeechEdgeBindingHash, prepareSceneAcousticValidation, sceneSpeechEdgeBindingHash, validateDerivedSpeechOrder,
  sceneAcousticLimits, sceneSpeechEdgeModel, sceneSpeechEdgeRuntime, type SceneSpeechEdgeProvider } from "./scene-acoustic-boundaries.js";
import { matchSourceSpeechBoundaries } from "./scene-speech-boundaries.js";
import { resolveNumericReferenceAuthority, type PreparedNumericReference } from "./numeric-reference-authority.js";
import { inspectBoundaryObservationContract } from "./boundary-contract-validation.js";
import { boundaryDiagnostic } from "./boundary-acoustic-policy.js";
import { resolveScenePacingPolicy } from "./scene-pacing-policy.js";
import { constants, type Stats } from "node:fs";
import { open, stat, type FileHandle } from "node:fs/promises";
import { createHash } from "node:crypto";
import { containedProjectFile } from "../filesystem/contained-project-files.js";
import { hashPcmFile, inspectPcmWave, pcmWaveHeader, readPcmBytes, type PcmWave } from "../filesystem/pcm-wave.js";
import { narrationActivationStamp, inspectNarrationWithoutRecovery } from "../narration/narration-activation.js";
import type { BoundaryWordOwner, NativeBoundaryRange } from "../shared/acoustic-boundary-contracts.js";
import type { ScenePacingPolicyOverride } from "./scene-pacing-policy.js";
import type { AuditedAcousticCrop, BoundaryDiagnostic, BoundaryListeningJudgment, BoundaryQuietCandidate, BoundarySourceBindingV2 } from "../shared/acoustic-boundary-contracts.js";
import type { BoundaryPreviewPair, BoundaryReviewBlocked, ReadBoundaryAudioInput, ReadBoundaryAudioResult, ReadBoundaryReviewInput } from "../shared/boundary-review-contracts.js";
import { canonicalIdentity } from "../visual-materialization/scene-image-authority.js";
import { hashText } from "../schemas/manifest-serialization.js";
import { reuseInspectionPreparation } from "../diagnostics/read-inspection-operation.js";
const bindingPreparationKey = {};

export interface BoundaryPreviewSource {
  readonly projectId: string;
  readonly projectPath: string;
  /** Independently current approved editorial, original timing/reconciliation,
   * numeric and caption evidence from the production input readers. */
  readonly inputs: ProductionTimelineCurrentInputs;
}
export interface BoundaryCandidateState {
  readonly status: "ready";
  readonly binding: BoundarySourceBindingV2;
  readonly crops: readonly AuditedAcousticCrop[];
  readonly judgment: BoundaryListeningJudgment;
  readonly candidates: readonly BoundaryQuietCandidate[];
  readonly previews: readonly BoundaryPreviewPair[];
  readonly diagnostics: readonly BoundaryDiagnostic[];
}
export interface BoundaryPreviewReaderDependencies {
  readonly readCurrent: (input: { readonly projectId: string; readonly signal?: AbortSignal }) => Promise<BoundaryReviewBlocked | {
    readonly status: "ready"; readonly source: BoundaryPreviewSource;
  }>;
  readonly speechEdgeProvider: SceneSpeechEdgeProvider;
  readonly policy?: ScenePacingPolicyOverride;
}
export interface BoundaryPreviewReader {
  readBoundaryCandidates(input: ReadBoundaryReviewInput): Promise<BoundaryCandidateState | BoundaryReviewBlocked>;
  readBoundaryAudio(input: ReadBoundaryAudioInput): Promise<ReadBoundaryAudioResult>;
}
export function boundaryReviewId(boundary: Pick<SceneSpeechBoundary, "outgoingSceneId" | "incomingSceneId">): string {
  return hashText(canonicalIdentity([boundary.outgoingSceneId, boundary.incomingSceneId]));
}

export const boundaryPreviewLimits = Object.freeze({ contextSeconds: 1, maximumOriginalSeconds: 12,
  maximumPlaybackSeconds: 30, maximumResponseBytes: 4 * 1024 * 1024,
  maximumSourceBytes: 256 * 1024 * 1024, maximumWaveChunks: 4096, maximumQuietRuns: 128 });
const digest = (v: unknown) => hashText(canonicalIdentity(v));
const equal = (a: unknown, b: unknown) => canonicalIdentity(a) === canonicalIdentity(b);
const bytesHash = (bytes: Uint8Array) => `sha256:${createHash("sha256").update(bytes).digest("hex")}`;
const identity = (s: Stats) => [s.dev, s.ino, s.size, s.mtimeMs, s.ctimeMs];
class ReviewFailure extends Error {
  constructor(readonly code: BoundaryDiagnostic["code"], message: string, readonly reason: BoundaryReviewBlocked["reason"] = "domain") { super(message); }
}
function fail(code: BoundaryDiagnostic["code"], message: string, reason?: BoundaryReviewBlocked["reason"]): never {
  throw new ReviewFailure(code, message, reason);
}
type NativeFile = { segmentId: string; file: FileHandle; path: string; wave: PcmWave; hash: string; stamp: readonly number[] };

/** Pure source identity preparation shared by explicit writers and read-only
 * validators. Actual media/registration reads remain the caller's obligation. */
export function prepareBoundarySourceBinding(projectId: string, inputs: ProductionTimelineCurrentInputs, b: SceneSpeechBoundary,
  prepared?: PreparedNumericReference) {
  const reference = prepared?.resolve(inputs)
    ?? reuseInspectionPreparation(bindingPreparationKey, "reference", inputs, resolveNumericReferenceAuthority);
  if (reference.status !== "resolved") fail("unsupported-reference", reference.issues.map(i => i.message).join(" "));
  const proof = inputs.speechTiming.reconciliation, original = inputs.speechTiming.originalEvidence;
  if (!proof || !original || proof.rawTimingHash !== original.rawTimingHash)
    fail("invalid-measurements", "Current original raw timing and reconciliation are required.");
  const first = inputs.narration.segments.findIndex(s => s.segmentId === b.outgoingSegmentId);
  const last = inputs.narration.segments.findIndex(s => s.segmentId === b.incomingSegmentId);
  if (first < 0 || last < first || last - first > 1) fail("invalid-source-coverage", "Boundary requires adjacent original sources.");
  const selected = inputs.narration.segments.slice(first, last + 1);
  const owners = (["outgoing", "incoming"] as const).map(side => {
        const segmentId = side === "outgoing" ? b.outgoingSegmentId : b.incomingSegmentId;
        const wordId = side === "outgoing" ? b.outgoingWordId : b.incomingWordId;
        const groups = reference.authority.groups.filter(g => g.segmentId === segmentId && g.sourceWordIds.includes(wordId!));
        const g = groups[0], segment = selected.find(s => s.segmentId === segmentId)!;
        const raw = original.segments.find(s => s.segmentId === segmentId);
        if (groups.length !== 1 || !g || !raw || raw.inputAudioHash !== segment.inputAudioHash || !g.sourceWordIds.length
          || Math.abs((side === "outgoing" ? g.endSeconds : g.startSeconds) - (side === "outgoing" ? b.sourceSpeechEndSeconds : b.sourceNextSpeechSeconds)) > 1e-7)
          fail("invalid-ownership", "Boundary must own the complete current original lexical group.");
        const words = raw.phrases.flatMap(p => p.words ?? []);
        const owned = g.sourceWordIds.map(id => words.find(w => w.wordId === id));
        if (owned.some(w => !w)) fail("invalid-ownership", "Original boundary word support is missing.");
        const owner: BoundaryWordOwner = { side, segmentId, sceneId: side === "outgoing" ? b.outgoingSceneId : b.incomingSceneId,
          scriptSectionId: segment.scriptSectionId, phraseId: side === "outgoing" ? b.outgoingPhraseId : b.incomingPhraseId,
          wordIds: g.sourceWordIds, observedText: owned.map(w => w!.text).join(" "),
          effectiveText: segment.text.slice(g.approvedRange.start, g.approvedRange.end) };
        return { owner, group: g };
      });
      const common = reuseInspectionPreparation(bindingPreparationKey, "common", inputs, snapshot => ({
        scriptApprovalHash: digest(snapshot.editorial.scriptApproval), storyboardApprovalHash: digest(snapshot.editorial.storyboardApproval),
        narrationHash: digest(snapshot.narration), speechTimingHash: digest(snapshot.speechTiming), reconciliationHash: digest(snapshot.speechTiming.reconciliation) }));
      const base = { projectId, boundaryId: boundaryReviewId(b), scriptApprovalHash: common.scriptApprovalHash,
        storyboardApprovalHash: common.storyboardApprovalHash, narrationHash: common.narrationHash, speechTimingHash: common.speechTimingHash,
        sources: selected.map(f => ({ segmentId: f.segmentId, audioHash: f.inputAudioHash, sampleRate: f.sampleRate!, channels: f.channels!,
          frameCount: Math.round(f.durationSeconds * f.sampleRate!), rawTimingHash: original.rawTimingHash,
          reconciliation: { schemaVersion: proof.schemaVersion, algorithmVersion: proof.algorithmVersion, hash: common.reconciliationHash } })),
        outgoing: owners[0].owner, incoming: owners[1].owner, referenceAuthority: reference.authority,
        model: sceneSpeechEdgeModel, runtime: sceneSpeechEdgeRuntime, limits: sceneAcousticLimits,
        referencePolicy: "english-acoustic-nfkd-v1" as const, acceptancePolicy: "boundary-recovery-v2" as const, evidenceAlgorithm: 5 as const };
  return structuredClone({ binding: { ...base, bindingHash: digest(base) }, owners });
}

export function createBoundaryPreviewReader(dependencies: BoundaryPreviewReaderDependencies): BoundaryPreviewReader {
  return createRecoveryBoundaryPreviewReader(dependencies);
}

export function createRecoveryBoundaryPreviewReader(dependencies: BoundaryPreviewReaderDependencies,
  prepared?: PreparedNumericReference): BoundaryPreviewReader {
  const execute = async (input: ReadBoundaryReviewInput | ReadBoundaryAudioInput, audio: boolean): Promise<
    BoundaryCandidateState | BoundaryReviewBlocked | ReadBoundaryAudioResult> => {
    const files: NativeFile[] = [];
    let binding: BoundarySourceBindingV2 | undefined;
    const diagnostics: BoundaryDiagnostic[] = [];
    const issue = (code: BoundaryDiagnostic["code"], message: string, owners = binding ? [binding.outgoing, binding.incoming] : [], sourceRange?: NativeBoundaryRange) =>
      boundaryDiagnostic({ bindingHash: binding?.bindingHash ?? digest([input?.projectId, input?.boundaryId]), code,
        affected: owners, ...(sourceRange ? { sourceRange } : {}), message, remediation: "Reload current source timing and review. Restore pinned runtime/readable native WAVs for setup or source failures; listening cannot waive native, crop, ownership or order guards." });
    try {
      const allowed = ["projectId", "boundaryId", "signal", ...(audio ? ["expectedBindingHash", "previewId"] : [])];
      if (!input || ![input.projectId, input.boundaryId].every(v => typeof v === "string" && v.trim().length > 0 && v.length <= 256)
        || Object.keys(input).some(k => !allowed.includes(k)) || audio && (!("expectedBindingHash" in input)
          || !/^sha256:[a-f0-9]{64}$/.test(input.expectedBindingHash) || typeof input.previewId !== "string" || !input.previewId.length || input.previewId.length > 256))
        fail("invalid-measurements", "Supply only the exact project/boundary and server preview/source IDs.", "invalid-request");
      input.signal?.throwIfAborted();
      const read = await dependencies.readCurrent({ projectId: input.projectId, signal: input.signal });
      if (read.status === "blocked") return read;
      const source = prepared ? read.source : structuredClone(read.source), { inputs } = source;
      if (source.projectId !== input.projectId) fail("invalid-ownership", "Source belongs to another project.", "conflict");
      const activation = await narrationActivationStamp(source);
      if (activation.status !== "ready") fail("invalid-measurements", "Narration activation requires explicit recovery before review.", "unavailable");
      const matched = matchSourceSpeechBoundaries(inputs, prepared);
      if (matched.status !== "matched") fail("invalid-ownership", matched.issues.map(i => i.message).join(" "));
      const b = matched.boundaries.find(b => boundaryReviewId(b) === input.boundaryId);
      if (!b) fail("invalid-ownership", "Unknown current scene transition.", "not-found");
      const reference = prepared?.resolve(inputs) ?? resolveNumericReferenceAuthority(inputs);
      if (reference.status !== "resolved") fail("unsupported-reference", reference.issues.map(i => i.message).join(" "));
      const proof = inputs.speechTiming.reconciliation, original = inputs.speechTiming.originalEvidence;
      if (!proof || !original || proof.rawTimingHash !== original.rawTimingHash)
        fail("invalid-measurements", "Current original raw timing and literal reconciliation provenance are required. Refresh source captions.");
      const first = inputs.narration.segments.findIndex(s => s.segmentId === b.outgoingSegmentId);
      const last = inputs.narration.segments.findIndex(s => s.segmentId === b.incomingSegmentId);
      if (first < 0 || last < first || last - first > 1) fail("invalid-source-coverage", "Review requires one source or two adjacent original sources.");
      const selected = inputs.narration.segments.slice(first, last + 1);
      for (const segment of selected) {
        const path = await containedProjectFile(source.projectPath, segment.audioArtifactRef);
        const file = await open(path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
        // Track ownership immediately so malformed files and cancellation close handles.
        const entry: NativeFile = { segmentId: segment.segmentId, file, path, wave: undefined!, hash: segment.inputAudioHash, stamp: [] };
        files.push(entry);
        const details = await file.stat();
        if (!details.isFile() || details.size > boundaryPreviewLimits.maximumSourceBytes)
          fail("preview-unavailable", "Native source must be a regular WAV within the 256 MiB limit.", "unavailable");
        entry.stamp = identity(details);
        entry.wave = await inspectPcmWave(file, input.signal, boundaryPreviewLimits.maximumWaveChunks);
        const w = entry.wave;
        if (w.sampleRate < 8000 || w.sampleRate > 96000 || w.channels > 2 || w.sampleRate !== segment.sampleRate || w.channels !== segment.channels
          || Math.abs(w.frames / w.sampleRate - segment.durationSeconds) > 1e-7)
          fail("invalid-measurements", "Review requires matching native mono/stereo PCM16 WAV metadata at 8–96 kHz.");
        if (await hashPcmFile(file, input.signal, boundaryPreviewLimits.maximumSourceBytes) !== segment.inputAudioHash)
          fail("invalid-measurements", "Native source bytes no longer match current registered audio.", "conflict");
      }
      if (files.some(f => f.wave.sampleRate !== files[0].wave.sampleRate || f.wave.channels !== files[0].wave.channels))
        fail("preview-unavailable", "Two-source preview requires the same native rate/channels; conversion is not permitted.", "unavailable");
      const { owners, binding: currentBinding } = prepareBoundarySourceBinding(source.projectId, inputs, b, prepared);
      binding = currentBinding;
      if (audio && (input as ReadBoundaryAudioInput).expectedBindingHash !== binding.bindingHash)
        fail("stale-review", "Source binding changed. Request current previews before listening.", "conflict");
      const policy = resolveScenePacingPolicy(dependencies.policy);
      if (policy.status !== "resolved") fail("preview-unavailable", policy.issues.map(i => i.message).join(" "), "invalid-request");
      const measurement = await dependencies.speechEdgeProvider.verify({ inputs, boundaries: [b],
        bindingHash: prepared ? preparedSpeechEdgeBindingHash(prepared, [b]) : sceneSpeechEdgeBindingHash(inputs, [b]), signal: input.signal });
      input.signal?.throwIfAborted();
      if (measurement.status === "blocked") fail(measurement.issues.some(i => i.code === "pacing-tool-unavailable") ? "runtime-unavailable" : "invalid-measurements",
        measurement.issues.map(i => i.message).join(" "), "unavailable");
      const evidence = structuredClone(measurement.evidence);
      if (evidence.schemaVersion !== 2 || !prepareSceneAcousticValidation(inputs, [b], evidence, prepared).validateEvidence())
        fail("invalid-measurements", "Pinned acoustic measurements do not match current references, original supports or contexts.");
      const crops: AuditedAcousticCrop[] = evidence.boundaries[0].crops.map(c => ({ paddingSeconds: c.paddingSeconds as .1 | .18,
        contextHash: c.contextHash, anchors: [], outgoing: { owner: binding!.outgoing, referenceText: c.outgoing.referenceText,
          originalSupport: c.outgoing.originalSupport!, intersectedSupport: c.outgoing.intersectedSupport!, characterProbabilities: c.outgoing.characterProbabilities },
        incoming: { owner: binding!.incoming, referenceText: c.incoming.referenceText, originalSupport: c.incoming.originalSupport!,
          intersectedSupport: c.incoming.intersectedSupport!, characterProbabilities: c.incoming.characterProbabilities } }));
      if (inspectBoundaryObservationContract(crops, binding).status !== "compatible")
        fail("invalid-measurements", "Audited original/intersected model support is missing or invalid; do not synthesize it from historical timing.");
      const judgment: BoundaryListeningJudgment = { speechEdgeAuthority: "operator-listening",
        modelUncertainty: ["model-endpoints", "model-anchors"] };
      let cropConflict = false;
      for (const side of ["outgoing", "incoming"] as const) {
        if (crops.some(c => c[side].characterProbabilities.some(p => p < sceneAcousticLimits.minimumCharacterProbability)
          || c[side].characterProbabilities.reduce((a, p) => a + p, 0) / c[side].characterProbabilities.length < sceneAcousticLimits.minimumWordMeanProbability)) {
          diagnostics.push(issue("lexical-uncertainty", "Model lexical confidence is uncertain; listening supplies distinct human speech-edge judgment.", [binding[side]]));
          (judgment.modelUncertainty as string[]).unshift("lexical-confidence");
        }
        const edges = crops.map(c => side === "outgoing" ? c[side].intersectedSupport.endSeconds : c[side].intersectedSupport.startSeconds);
        if (Math.max(...edges) - Math.min(...edges) > sceneAcousticLimits.maximumCropEdgeSpreadSeconds + 1e-7) {
          diagnostics.push(issue("crop-disagreement", "Crop edges disagree by more than 40 ms; listening cannot waive this conflict.", [binding[side]])); cropConflict = true;
        }
      }
      const humanJudgment = { ...judgment, modelUncertainty: [...new Set(judgment.modelUncertainty)] };
      diagnostics.push(issue("weak-endpoint-support", "Qualified model endpoints and flanking anchors are absent. A candidate requires explicit original/proposed listening, not automatic acceptance."));
      const rate = files[0].wave.sampleRate, channels = files[0].wave.channels, stride = channels * 2;
      const offsets = [0, files[0].wave.frames];
      const outGroup = owners[0].group, inGroup = owners[1].group;
      const totalFrames = files.reduce((sum, f) => sum + f.wave.frames, 0);
      const scanStart = Math.max(0, Math.floor(outGroup.startSeconds * rate + 1e-7));
      const scanEnd = Math.min(totalFrames, offsets[files.length - 1] + Math.ceil(inGroup.endSeconds * rate - 1e-7));
      const start = Math.max(0, scanStart - Math.round(rate * boundaryPreviewLimits.contextSeconds));
      const end = Math.min(totalFrames, scanEnd + Math.round(rate * boundaryPreviewLimits.contextSeconds));
      if (end <= start || (end - start) / rate > boundaryPreviewLimits.maximumOriginalSeconds
        || (end - start) * stride + 44 > boundaryPreviewLimits.maximumResponseBytes)
        fail("preview-unavailable", "Complete boundary groups and context exceed the bounded 12-second / 4 MiB original preview.", "unavailable");
      const ranges: NativeBoundaryRange[] = [], buffers: Buffer[] = [];
      for (const [i, f] of files.entries()) {
        const a = Math.max(0, start - offsets[i]), z = Math.min(f.wave.frames, end - offsets[i]);
        if (z <= a) continue;
        ranges.push({ segmentId: f.segmentId, startFrame: a, endFrame: z });
        buffers.push(await readPcmBytes(f.file, (z - a) * stride, f.wave.dataOffset + a * stride, input.signal));
      }
      const originalPcm = Buffer.concat(buffers);
      const candidates: BoundaryQuietCandidate[] = [], previews: BoundaryPreviewPair[] = [];
      const runs: { a: number; z: number }[] = [];
      let openFrame: number | undefined;
      for (let frame = scanStart; frame < scanEnd; frame++) {
        if ((frame - scanStart) % 4096 === 0) input.signal?.throwIfAborted();
        let quiet = true;
        for (let c = 0; c < channels; c++) if (Math.abs(originalPcm.readInt16LE((frame - start) * stride + c * 2) / 32768) > sceneAcousticLimits.maximumAbsoluteAmplitude) quiet = false;
        if (quiet && openFrame === undefined) openFrame = frame;
        if (!quiet && openFrame !== undefined) {
          if (openFrame > scanStart && (frame - openFrame) / rate + 1e-7 >= sceneAcousticLimits.minimumQuietSeconds) runs.push({ a: openFrame, z: frame });
          openFrame = undefined;
          if (runs.length > boundaryPreviewLimits.maximumQuietRuns) fail("preview-unavailable", "Too many quiet intervals for bounded review; inspect the source passage.", "unavailable");
        }
      }
      // A run still open at the bounded scan end is truncated, never a candidate.
      const outEnds = crops.map(c => c.outgoing.intersectedSupport.endSeconds);
      const incomingOffset = offsets[files.length - 1] / rate;
      const inStarts = crops.map(c => incomingOffset + c.incoming.intersectedSupport.startSeconds);
      if (!cropConflict) for (const run of runs) {
        const a = run.a / rate, z = run.z / rate;
        const derivedOut = files.length === 2 && run.a >= offsets[1] ? b.sourceSpeechEndSeconds : a;
        const derivedIn = files.length === 2 && run.z <= offsets[1] ? b.sourceNextSpeechSeconds : z - incomingOffset;
        const rangeFile = files.findIndex((f, i) => run.a >= offsets[i] && run.z <= offsets[i] + f.wave.frames);
        const sourceRange = rangeFile >= 0 ? { segmentId: files[rangeFile].segmentId,
          startFrame: run.a - offsets[rangeFile], endFrame: run.z - offsets[rangeFile] } : undefined;
        const speechOwners = [
          ...(outEnds.some(t => a < t - 1e-7) ? [binding.outgoing] : []),
          ...(inStarts.some(t => z > t + sceneAcousticLimits.modelFrameToleranceSeconds + 1e-7) ? [binding.incoming] : [])
        ];
        if (speechOwners.length) {
          diagnostics.push(issue("detected-speech", "The quiet run conflicts with available model speech support.", speechOwners, sourceRange)); continue;
        }
        if (Math.abs(derivedOut - b.sourceSpeechEndSeconds) > sceneAcousticLimits.maximumRawEndpointDisplacementSeconds + 1e-7
          || Math.abs(derivedIn - b.sourceNextSpeechSeconds) > sceneAcousticLimits.maximumRawEndpointDisplacementSeconds + 1e-7) {
          diagnostics.push(issue("excessive-displacement", "Quiet endpoints exceed the 750 ms movement limit.")); continue;
        }
        if (outEnds.some(t => a - t > sceneAcousticLimits.maximumOutgoingTailSeconds + 1e-7)) {
          diagnostics.push(issue("invalid-ownership", "The quiet run exceeds the outgoing tail limit.")); continue;
        }
        if (inStarts.some(t => t - z > sceneAcousticLimits.maximumIncomingEdgeDistanceSeconds + 1e-7)) {
          diagnostics.push(issue("incoming-quiet-too-far", "The quiet run ends too far before the incoming word.", [binding.incoming], sourceRange)); continue;
        }
        const low = Math.max(a + .02, ...outEnds.map(t => t + sceneAcousticLimits.insertionOwnershipGuardSeconds));
        const high = Math.min(z - .02, ...inStarts.map(t => t - sceneAcousticLimits.insertionOwnershipGuardSeconds));
        const firstFrame = Math.ceil(low * rate - 1e-7), lastFrame = Math.floor(high * rate + 1e-7);
        if (firstFrame > lastFrame) { diagnostics.push(issue("detected-speech", "No native frame satisfies 25 ms model/ownership guards.")); continue; }
        const frame = Math.floor((firstFrame + lastFrame) / 2);
        const fileIndex = files.length === 2 && frame >= offsets[1] ? 1 : 0;
        const insertion = { segmentId: files[fileIndex].segmentId, frame: frame - offsets[fileIndex] };
        const quietRanges = files.flatMap((f, i) => {
          const startFrame = Math.max(0, run.a - offsets[i]), endFrame = Math.min(f.wave.frames, run.z - offsets[i]);
          return endFrame > startFrame ? [{ segmentId: f.segmentId, startFrame, endFrame }] : [];
        });
        if (!validateDerivedSpeechOrder(inputs, [{ ...b, derivedSourceSpeechEndSeconds: derivedOut, derivedSourceNextSpeechSeconds: derivedIn,
          quietEvidence: { maximumAbsoluteAmplitude: .001, minimumQuietFrames: Math.ceil(.04 * rate), wordGuardFrames: Math.ceil(.025 * rate),
            segmentId: insertion.segmentId, insertionFrame: insertion.frame } }])) {
          diagnostics.push(issue("invalid-source-coverage", "Proposed endpoints conflict with original adjacent group order or coverage.")); continue;
        }
        const observationHash = digest({ bindingHash: binding.bindingHash, measurementHash: evidence.evidenceHash, crops, quietRanges });
        const candidateBase = { bindingHash: binding.bindingHash, quietRanges, insertion, outgoingEndSeconds: derivedOut,
          incomingStartSeconds: derivedIn, evidenceHash: observationHash };
        candidates.push({ ...candidateBase, candidateId: digest(candidateBase) });
      }
      if (candidates.length !== 1) {
        if (candidates.length > 1) diagnostics.push(issue("ambiguous-quiet-intervals", "Multiple complete owned intervals remain plausible; no candidate is offered."));
        else if (!runs.length) diagnostics.push(issue("no-quiet-interval", "No complete untruncated native quiet interval is available."));
        candidates.length = 0;
      }
      const rendered = new Map<string, Buffer>();
      if (candidates.length) {
        const candidate = candidates[0];
        const natural = candidate.quietRanges.reduce((sum, r) => sum + (r.endFrame - r.startFrame) / rate, 0);
        const addedFrames = Math.ceil(Math.max(0, policy.policy.scenePauseSeconds - natural) * rate - 1e-7);
        const byteCount = (end - start + addedFrames) * stride;
        if ((end - start + addedFrames) / rate > boundaryPreviewLimits.maximumPlaybackSeconds || byteCount + 44 > boundaryPreviewLimits.maximumResponseBytes)
          fail("preview-unavailable", "Proposed pause exceeds the 30-second / 4 MiB playback limit.", "unavailable");
        const i = files.findIndex(f => f.segmentId === candidate.insertion.segmentId);
        const cut = (offsets[i] + candidate.insertion.frame - start) * stride;
        const originalBytes = Buffer.concat([pcmWaveHeader(originalPcm.length, rate, channels), originalPcm]);
        const proposedPcm = Buffer.concat([originalPcm.subarray(0, cut), Buffer.alloc(addedFrames * stride), originalPcm.subarray(cut)]);
        const proposedBytes = Buffer.concat([pcmWaveHeader(proposedPcm.length, rate, channels), proposedPcm]);
        const descriptor = { bindingHash: binding.bindingHash, ranges, durationSeconds: (end - start) / rate };
        const originalPreview = { ...descriptor, kind: "original" as const,
          previewId: digest({ ...descriptor, kind: "original", candidateId: candidate.candidateId, bytesHash: bytesHash(originalBytes) }) };
        const proposedBase = { ...descriptor, kind: "proposed-pause" as const, durationSeconds: proposedPcm.length / stride / rate,
          insertion: candidate.insertion, insertedFrames: addedFrames, targetSilenceSeconds: policy.policy.scenePauseSeconds };
        const proposedPreview = { ...proposedBase, previewId: digest({ ...proposedBase, candidateId: candidate.candidateId, bytesHash: bytesHash(proposedBytes) }) };
        const pair = { bindingHash: binding.bindingHash, candidateId: candidate.candidateId, original: originalPreview, proposed: proposedPreview };
        previews.push({ ...pair, previewPairId: digest(pair) });
        rendered.set(originalPreview.previewId, originalBytes); rendered.set(proposedPreview.previewId, proposedBytes);
      }
      const next = await dependencies.readCurrent({ projectId: input.projectId, signal: input.signal });
      const after = await narrationActivationStamp(source);
      if (next.status !== "ready" || !equal(next.source, source) || after.status !== "ready" || after.identity !== activation.identity)
        fail("stale-review", "Approved source changed while preparing review. Reload current previews.", "conflict");
      for (const f of files) {
        const segment = selected.find(s => s.segmentId === f.segmentId)!;
        const currentPath = await containedProjectFile(source.projectPath, segment.audioArtifactRef);
        if (currentPath !== f.path || !equal(f.stamp, identity(await stat(currentPath)))
          || await hashPcmFile(f.file, input.signal, boundaryPreviewLimits.maximumSourceBytes) !== f.hash
          || !equal(f.stamp, identity(await f.file.stat()))) fail("stale-review", "Native audio changed during preview.", "conflict");
      }
      input.signal?.throwIfAborted();
      if (audio) {
        const previewId = (input as ReadBoundaryAudioInput).previewId;
        const descriptor = previews.flatMap(p => [p.original, p.proposed]).find(p => p.previewId === previewId);
        if (!descriptor || !rendered.has(previewId)) fail("stale-review", "Preview is obsolete or not an eligible current server preview.", "conflict");
        return { status: "preview", projectId: source.projectId, boundaryId: input.boundaryId,
          preview: descriptor, mimeType: "audio/wav", bytes: rendered.get(previewId)! };
      }
      return { status: "ready", binding, crops, judgment: humanJudgment, candidates, previews,
        diagnostics: [...new Map(diagnostics.map(d => [d.diagnosticId, d])).values()] };
    } catch (error) {
      const aborted = input?.signal?.aborted;
      const code = error instanceof ReviewFailure ? error.code : "preview-unavailable";
      return { status: "blocked", reason: aborted ? "cancelled" : error instanceof ReviewFailure ? error.reason : "unavailable",
        issues: [issue(code, aborted ? "Preview cancelled; request a fresh current preview." : error instanceof ReviewFailure ? error.message
          : "Current native WAV is unreadable, invalid or outside the contained project. Restore original media and retry.")] };
    } finally { await Promise.all(files.map(f => f.file.close())); }
  };
  return {
    readBoundaryCandidates: input => inspectNarrationWithoutRecovery(() => execute(input, false)) as Promise<BoundaryCandidateState | BoundaryReviewBlocked>,
    readBoundaryAudio: input => inspectNarrationWithoutRecovery(() => execute(input, true)) as Promise<ReadBoundaryAudioResult>,
  };
}
