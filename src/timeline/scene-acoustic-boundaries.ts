/** Owns independent evidence validation and native guarded cut selection.
 * Raw recognition, model execution, media reads and successor publication have
 * separate owners. Model scores corroborate ownership; they never prove quiet.
 */
import { hashText } from "../schemas/manifest-serialization.js";
import { canonicalIdentity } from "../visual-materialization/scene-image-authority.js";
import type { ProductionTimelineCurrentInputs } from "./timeline-input-reader.js";
import type { SceneSpeechBoundary } from "./scene-speech-boundaries.js";
import type { ProductionTimelineIssue } from "./index.js";
import type { PacingBoundaryDecision } from "./scene-pacing-plan.js";
import { assessBoundaryCropSupport, boundaryDiagnostic } from "./boundary-acoustic-policy.js";
import type { BoundaryDiagnostic, BoundarySide, BoundaryWordOwner } from "../shared/acoustic-boundary-contracts.js";
import { createSpeechEdgeContexts, prepareSpeechEdgeContexts } from "./speech-edge-contexts.js";
import { resolveTimelineAcousticReferenceGroups } from "./timeline-acoustic-reference-groups.js";
import { resolveNumericReferenceAuthority, isNumericReferenceAuthority, type NumericReferenceAuthority, type PreparedNumericReference } from "./numeric-reference-authority.js";

export const sceneSpeechEdgeModel = Object.freeze({
  modelId: "Xenova/wav2vec2-large-xlsr-53-english",
  revision: "1069a135be5e7a72b173421acc29111b0763adf8",
  modelSha256: "86b7d6b8603fd4dec80d92edae4bc71ebab57ef4dd671883ffe20c13eb95444c",
  vocabSha256: "f7a204596a4f25139bf3e0e3f6d5d205f16cd58fb6aa29e29bb70240a60401e4",
  configSha256: "8ac7a635ac47c45a30fb8145f463f4f40db2706c544e385c54dd98e831b422ff",
  preprocessorSha256: "2c594304e9d9832162bedd5345051df29e8daf458a845cbed58c6ede23ceeae3",
});
export const sceneSpeechEdgeRuntime = Object.freeze({ python: "3.12.13", numpy: "2.2.6", onnxruntime: "1.27.0" });
export const sceneAcousticLimits = Object.freeze({
  maximumAbsoluteAmplitude: .001, minimumQuietSeconds: .04,
  minimumWordMeanProbability: .85, minimumCharacterProbability: .5,
  maximumCropEdgeSpreadSeconds: .04, maximumRawEndpointDisplacementSeconds: .75,
  maximumOutgoingTailSeconds: .5, maximumIncomingEdgeDistanceSeconds: .2,
  modelFrameToleranceSeconds: .025, insertionOwnershipGuardSeconds: .025,
});

export interface SceneSpeechEdgeWord {
  readonly wordId: string;
  readonly referenceText: string;
  /** Approximate independent-model support in original segment-local seconds. */
  readonly startSeconds: number;
  readonly endSeconds: number;
  /** Additive audit fields from the current worker, in segment-local seconds.
   * Historical envelopes may omit both; readers never infer missing originals.
   * startSeconds/endSeconds remain aliases of intersectedSupport. */
  readonly originalSupport?: { readonly startSeconds: number; readonly endSeconds: number };
  readonly intersectedSupport?: { readonly startSeconds: number; readonly endSeconds: number };
  readonly characterProbabilities: readonly number[];
}
export interface SceneSpeechEdgeCrop {
  readonly paddingSeconds: number;
  /** Content identity of native ranges and complete approved lexical context. */
  readonly contextHash: string;
  readonly outgoing: SceneSpeechEdgeWord;
  readonly incoming: SceneSpeechEdgeWord;
}
export interface SceneBoundarySpeechEdges {
  readonly outgoingSceneId: string;
  readonly incomingSceneId: string;
  readonly crops: readonly SceneSpeechEdgeCrop[];
}
export interface LegacySceneSpeechEdgeEvidence {
  readonly schemaVersion: 1;
  readonly algorithmVersion: 2;
  readonly bindingHash: string;
  readonly model: typeof sceneSpeechEdgeModel;
  readonly runtime: typeof sceneSpeechEdgeRuntime;
  readonly boundaries: readonly SceneBoundarySpeechEdges[];
  /** Hash of this envelope without evidenceHash; source binding excludes pause tuning. */
  readonly evidenceHash: string;
}
/** Current acoustic envelope binds reference wording independently of cut scores.
 * Legacy envelopes stay inspectable but cannot drop a current choice snapshot. */
export interface NumericSceneSpeechEdgeEvidence extends Omit<LegacySceneSpeechEdgeEvidence, "schemaVersion" | "algorithmVersion"> {
  readonly schemaVersion: 2;
  readonly algorithmVersion: 3;
  readonly referenceAuthority: NumericReferenceAuthority;
}
export type SceneSpeechEdgeEvidence = LegacySceneSpeechEdgeEvidence | NumericSceneSpeechEdgeEvidence;
type SceneSpeechEdgeEvidenceBase = Omit<LegacySceneSpeechEdgeEvidence, "evidenceHash"> | Omit<NumericSceneSpeechEdgeEvidence, "evidenceHash">;
export interface SceneSpeechEdgeProvider {
  verify(input: {
    readonly inputs: ProductionTimelineCurrentInputs;
    readonly boundaries: readonly SceneSpeechBoundary[];
    readonly bindingHash: string;
    readonly signal?: AbortSignal;
  }): Promise<
    | { readonly status: "verified"; readonly evidence: SceneSpeechEdgeEvidence }
    | { readonly status: "blocked"; readonly issues: readonly ProductionTimelineIssue[] }
  >;
}
export interface NativeQuietPoint { readonly segmentId: string; readonly frame: number }
export interface NativeQuietRun {
  readonly start: NativeQuietPoint;
  readonly end: NativeQuietPoint;
  readonly incomplete: boolean;
}
export interface RefinedBoundaryEvidence {
  readonly method: "ctc-refined";
  readonly evidenceHash: string;
  readonly quietStart: NativeQuietPoint;
  readonly quietEnd: NativeQuietPoint;
}
export type AcousticBoundaryDecision = RefinedBoundaryEvidence | { readonly method: "aligned-quiet" };

/** Includes full semantic/timing/media identities and limits, excluding output
 * captions and pause/visual scheduling. Reuse never depends on a ready flag. */
export function sceneSpeechEdgeBindingHash(inputs: ProductionTimelineCurrentInputs, boundaries: readonly SceneSpeechBoundary[]): string {
  return bindingHash(inputs, boundaries, resolveNumericReferenceAuthority(inputs));
}
export function preparedSpeechEdgeBindingHash(prepared: PreparedNumericReference, boundaries: readonly SceneSpeechBoundary[]): string {
  return bindingHash(prepared.inputs, boundaries, prepared.resolve(prepared.inputs));
}
function bindingHash(inputs: ProductionTimelineCurrentInputs, boundaries: readonly SceneSpeechBoundary[], referenceAuthority: ReturnType<typeof resolveNumericReferenceAuthority>) {
  return hashText(canonicalIdentity({ algorithmVersion: 3, model: sceneSpeechEdgeModel, runtime: sceneSpeechEdgeRuntime,
    limits: sceneAcousticLimits, editorial: inputs.editorial, narration: inputs.narration,
    speechTiming: inputs.speechTiming, boundaries, referenceAuthority }));
}
export function hashSceneSpeechEdgeEvidence(value: SceneSpeechEdgeEvidenceBase): string {
  return hashText(canonicalIdentity(value));
}
const record = (v: unknown): v is Record<string, any> => typeof v === "object" && v !== null && !Array.isArray(v);
const finite = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const text = (v: unknown): v is string => typeof v === "string" && v.length > 0;
const supportInterval = (v: unknown): v is { startSeconds: number; endSeconds: number } => record(v)
  && finite(v.startSeconds) && finite(v.endSeconds) && v.endSeconds > v.startSeconds;

/** Strict portable envelope validation also protects history/cache readers. */
export function isSceneSpeechEdgeEvidence(value: unknown): value is SceneSpeechEdgeEvidence {
  if (!record(value) || !(value.schemaVersion === 1 && value.algorithmVersion === 2 || value.schemaVersion === 2 && value.algorithmVersion === 3) || !text(value.bindingHash)
    || !record(value.model) || !Object.entries(sceneSpeechEdgeModel).every(([k, v]) => value.model[k] === v)
    || !record(value.runtime) || !Object.entries(sceneSpeechEdgeRuntime).every(([k, v]) => value.runtime[k] === v)
    || !Array.isArray(value.boundaries) || !text(value.evidenceHash)) return false;
  if (value.schemaVersion === 2 && !isNumericReferenceAuthority(value.referenceAuthority)) return false;
  const word = (v: unknown) => record(v) && text(v.wordId) && text(v.referenceText)
    && /^[A-Z]+(?:[' ][A-Z]+)*$/.test(v.referenceText)
    && finite(v.startSeconds) && v.startSeconds >= 0 && finite(v.endSeconds) && v.endSeconds > v.startSeconds
    && (v.originalSupport === undefined && v.intersectedSupport === undefined
      || supportInterval(v.originalSupport) && supportInterval(v.intersectedSupport)
        && v.startSeconds === v.intersectedSupport.startSeconds && v.endSeconds === v.intersectedSupport.endSeconds)
    && Array.isArray(v.characterProbabilities)
    && v.characterProbabilities.length === v.referenceText.replaceAll(" ", "").length
    && v.characterProbabilities.every((p: unknown) => finite(p) && p >= 0 && p <= 1);
  if (!value.boundaries.every((b: unknown) => record(b) && text(b.outgoingSceneId) && text(b.incomingSceneId)
    && Array.isArray(b.crops) && b.crops.length === 2
    && b.crops.every((c: unknown, i: number) => record(c) && text(c.contextHash) && c.paddingSeconds === [.1, .18][i] && word(c.outgoing) && word(c.incoming)))) return false;
  const { evidenceHash, ...base } = value;
  return evidenceHash === hashText(canonicalIdentity(base));
}

/** Uses the existing unique correspondence, including spoken numbers. No second
 * pronunciation grammar and no dropping numeric or compound measured units. */
export function sceneSpeechEdgeReference(inputs: ProductionTimelineCurrentInputs, segmentId: string, wordId: string): string | undefined {
  const resolved = resolveTimelineAcousticReferenceGroups(inputs);
  if (resolved.status !== "resolved") return undefined;
  return resolved.groups.find(g => g.segmentId === segmentId && g.sourceWordIds.includes(wordId))?.referenceText;
}

export function validateSceneSpeechEdgeEvidence(value: unknown, inputs: ProductionTimelineCurrentInputs, boundaries: readonly SceneSpeechBoundary[]): value is SceneSpeechEdgeEvidence {
  return prepareSceneAcousticValidation(inputs, boundaries, value).validateEvidence();
}

/** Internal per-call validator. Every method binds the same detached source,
 * boundaries and envelope; no replacement inputs or trusted-validation flag can
 * be supplied. Public standalone calls always construct independent acceptance. */
export function prepareSceneAcousticValidation(source: ProductionTimelineCurrentInputs, sourceBoundaries: readonly SceneSpeechBoundary[], value: unknown,
  preparedReference?: PreparedNumericReference) {
  // Reject bad portable shapes before copying/preparing large source graphs.
  const portable = isSceneSpeechEdgeEvidence(value);
  const inputs = portable && !preparedReference ? structuredClone(source) : source;
  const boundaries = portable ? structuredClone(sourceBoundaries) : sourceBoundaries;
  const evidence = portable ? structuredClone(value) : undefined;
  const valid = evidence !== undefined && validateBoundEvidence(evidence, inputs, boundaries, preparedReference);
  return { validateEvidence: () => valid, resolveBoundary(index: number, quietRuns: readonly NativeQuietRun[]) {
    const boundary = boundaries[index];
    if (!boundary) throw new RangeError("Unknown scene boundary index.");
    return resolveBoundBoundary({ inputs, boundary, boundaries, evidence, quietRuns }, valid);
  } };
}

function validateBoundEvidence(value: SceneSpeechEdgeEvidence, inputs: ProductionTimelineCurrentInputs, boundaries: readonly SceneSpeechBoundary[],
  preparedReference?: PreparedNumericReference): boolean {
  if (value.boundaries.length !== boundaries.length) return false;
  let prepared: ReturnType<typeof prepareSpeechEdgeContexts>;
  let contexts: ReturnType<typeof createSpeechEdgeContexts>;
  try { prepared = prepareSpeechEdgeContexts(inputs, preparedReference); contexts = prepared.createContexts(boundaries); } catch { return false; }
  const reference = prepared.reference;
  if (value.bindingHash !== bindingHash(inputs, boundaries, reference)) return false;
  // Every endpoint uses the same fully validated source authority. Resolving the
  // whole source again per endpoint repeats group hashing across every crop.
  const referenceFor = (segmentId: string, wordId: string) => reference.authority.groups
    .find(group => group.segmentId === segmentId && group.sourceWordIds.includes(wordId))?.referenceText;
  if (value.schemaVersion === 2) {
    if (canonicalIdentity(value.referenceAuthority) !== canonicalIdentity(reference.authority)) return false;
  } else if (inputs.narration.segments.some(segment => segment.speechPlan && segment.speechPlan.schemaVersion >= 2)
    || Object.values(inputs.numericSpeechAuthorities ?? {}).some(a => a.length)
    || Object.values(inputs.numericSpeechCandidateEvidence ?? {}).some(a => a.length)) return false;
  const sourceSupport = (word: SceneSpeechEdgeWord, duration: number) => {
    if (word.endSeconds > duration) return false;
    const original = word.originalSupport;
    if (!original) return true; // Historical support stays under its original contract.
    const tolerance = sceneAcousticLimits.modelFrameToleranceSeconds + 1e-7;
    return original.startSeconds >= -tolerance && original.endSeconds <= duration + tolerance
      && word.startSeconds === Math.max(0, original.startSeconds)
      && word.endSeconds === Math.min(duration, original.endSeconds);
  };
  return value.boundaries.every((row, i) => {
    const b = boundaries[i];
    if (row.outgoingSceneId !== b.outgoingSceneId || row.incomingSceneId !== b.incomingSceneId || !b.outgoingWordId || !b.incomingWordId) return false;
    const outgoing = inputs.narration.segments.find(s => s.segmentId === b.outgoingSegmentId);
    const incoming = inputs.narration.segments.find(s => s.segmentId === b.incomingSegmentId);
    return !!outgoing && !!incoming && row.crops.every((c, j) => c.contextHash === contexts[i].crops[j].contextHash
      && c.outgoing.wordId === b.outgoingWordId && c.incoming.wordId === b.incomingWordId
      && c.outgoing.referenceText === referenceFor(b.outgoingSegmentId, b.outgoingWordId!)
      && c.incoming.referenceText === referenceFor(b.incomingSegmentId, b.incomingWordId!)
      && sourceSupport(c.outgoing, outgoing.durationSeconds) && sourceSupport(c.incoming, incoming.durationSeconds));
  });
}

/** Check the combined view, because two locally safe decisions can otherwise
 * reverse a shared edge word or reuse the same source gap. */
export function validateDerivedSpeechOrder(inputs: ProductionTimelineCurrentInputs, boundaries: readonly (SceneSpeechBoundary &
  Partial<Pick<PacingBoundaryDecision, "derivedSourceSpeechEndSeconds" | "derivedSourceNextSpeechSeconds" | "quietEvidence">>)[]): boolean {
  const changes = new Map<string, { start?: number; end?: number }>();
  const offsets = new Map<string, number>();
  let cursor = 0;
  for (const s of inputs.narration.segments) { offsets.set(s.segmentId, cursor); cursor += s.durationSeconds; }
  let previousSpeech = -Infinity, previousInsertion = -Infinity;
  for (const b of boundaries) {
    const out = offsets.get(b.outgoingSegmentId)! + (b.derivedSourceSpeechEndSeconds ?? b.sourceSpeechEndSeconds);
    const incoming = offsets.get(b.incomingSegmentId)! + (b.derivedSourceNextSpeechSeconds ?? b.sourceNextSpeechSeconds);
    if (!(out > previousSpeech && (b.quietEvidence ? incoming > out : incoming >= out))) return false;
    previousSpeech = incoming;
    if (b.quietEvidence) {
      const { segmentId, insertionFrame } = b.quietEvidence;
      const source = inputs.narration.segments.find(s => s.segmentId === segmentId);
      const insertion = source?.sampleRate ? offsets.get(source.segmentId)! + insertionFrame / source.sampleRate : NaN;
      if (!(insertion > previousInsertion)) return false;
      previousInsertion = insertion;
    }
    if (b.derivedSourceSpeechEndSeconds !== undefined) {
      const key = `${b.outgoingSegmentId}\0${b.outgoingWordId}`;
      changes.set(key, { ...changes.get(key), end: b.derivedSourceSpeechEndSeconds });
    }
    if (b.derivedSourceNextSpeechSeconds !== undefined) {
      const key = `${b.incomingSegmentId}\0${b.incomingWordId}`;
      changes.set(key, { ...changes.get(key), start: b.derivedSourceNextSpeechSeconds });
    }
  }
  for (const segment of inputs.speechTiming.segments) {
    let previous = 0;
    for (const word of segment.phrases?.flatMap(p => p.words ?? []) ?? []) {
      const change = changes.get(`${segment.segmentId}\0${word.wordId}`);
      const start = change?.start ?? word.startSeconds, end = change?.end ?? word.endSeconds;
      if (!(start >= previous - 1e-7 && end > start && end <= segment.durationSeconds + 1e-7)) return false;
      previous = end;
    }
  }
  return true;
}

export function resolveSceneAcousticBoundary(input: {
  readonly inputs: ProductionTimelineCurrentInputs;
  readonly boundary: SceneSpeechBoundary;
  readonly boundaries: readonly SceneSpeechBoundary[];
  readonly evidence: SceneSpeechEdgeEvidence;
  readonly quietRuns: readonly NativeQuietRun[];
}): AcousticBoundaryResult {
  // A standalone boundary may be a richer pacing decision. Bind only its
  // semantic boundary from the supplied source list, then select that index.
  const index = input.boundaries.findIndex(b => Object.entries(b).every(([k, v]) => (input.boundary as unknown as Record<string, unknown>)[k] === v));
  const prepared = prepareSceneAcousticValidation(input.inputs, input.boundaries, input.evidence);
  if (index >= 0) return prepared.resolveBoundary(index, input.quietRuns);
  return resolveBoundBoundary(input, false);
}
type AcousticBoundaryResult =
  | { readonly status: "verified"; readonly derivedSourceSpeechEndSeconds: number; readonly derivedSourceNextSpeechSeconds: number;
      readonly insertion: NativeQuietPoint; readonly sampleRate: number; readonly channels: number; readonly decision: RefinedBoundaryEvidence }
  | { readonly status: "blocked"; readonly issues: readonly ProductionTimelineIssue[] };

function resolveBoundBoundary(input: Omit<Parameters<typeof resolveSceneAcousticBoundary>[0], "evidence"> & { evidence?: SceneSpeechEdgeEvidence }, valid: boolean): AcousticBoundaryResult {
  const { inputs, boundary: b, evidence } = input;
  const fail = (message: string) => ({ status: "blocked" as const, issues: [{ code: "unsafe-scene-boundary" as const,
    sceneId: b.outgoingSceneId, segmentId: b.outgoingSegmentId,
    scriptSectionId: inputs.narration.segments.find(s => s.segmentId === b.outgoingSegmentId)?.scriptSectionId,
    message: `${message} Review source speech/scene alignment and regenerate verified acoustic evidence.` }] });
  if (!valid || !evidence) return fail("Independent acoustic evidence is missing, malformed or stale.");
  const row = evidence.boundaries.find(r => r.outgoingSceneId === b.outgoingSceneId && r.incomingSceneId === b.incomingSceneId)!;
  const offsets = new Map<string, number>();
  let duration = 0;
  for (const s of inputs.narration.segments) { offsets.set(s.segmentId, duration); duration += s.durationSeconds; }
  const outOffset = offsets.get(b.outgoingSegmentId)!;
  const inOffset = offsets.get(b.incomingSegmentId)!;
  const outgoingEdges = row.crops.map(c => outOffset + c.outgoing.endSeconds);
  const incomingEdges = row.crops.map(c => inOffset + c.incoming.startSeconds);
  const limits = sceneAcousticLimits;
  const owner = (side: BoundarySide): BoundaryWordOwner => {
    const segmentId = side === "outgoing" ? b.outgoingSegmentId : b.incomingSegmentId;
    const wordId = side === "outgoing" ? b.outgoingWordId! : b.incomingWordId!;
    const segment = inputs.narration.segments.find(s => s.segmentId === segmentId)!;
    const group = evidence.schemaVersion === 2 ? evidence.referenceAuthority.groups.find(g => g.segmentId === segmentId && g.sourceWordIds.includes(wordId)) : undefined;
    const phrases = inputs.speechTiming.originalEvidence?.segments.find(s => s.segmentId === segmentId)?.phrases
      ?? inputs.speechTiming.segments.find(s => s.segmentId === segmentId)!.phrases!;
    const words = phrases.flatMap(p => p.words ?? []);
    const wordIds = group?.sourceWordIds ?? [wordId];
    return { side, segmentId, sceneId: side === "outgoing" ? b.outgoingSceneId : b.incomingSceneId,
      scriptSectionId: segment.scriptSectionId, phraseId: side === "outgoing" ? b.outgoingPhraseId : b.incomingPhraseId,
      wordIds, observedText: wordIds.map(id => words.find(w => w.wordId === id)!.text).join(" "),
      effectiveText: group ? segment.text.slice(group.approvedRange.start, group.approvedRange.end) : words.find(w => w.wordId === wordId)!.text };
  };
  const diagnostics = assessBoundaryCropSupport({ bindingHash: evidence.bindingHash,
    owners: { outgoing: owner("outgoing"), incoming: owner("incoming") }, crops: row.crops });
  const blocked = (diagnostics: readonly BoundaryDiagnostic[]): AcousticBoundaryResult => ({ status: "blocked", issues: diagnostics.map(d => ({ code: "unsafe-scene-boundary",
    sceneId: d.affected[0].sceneId, segmentId: d.affected[0].segmentId, scriptSectionId: d.affected[0].scriptSectionId,
    message: `${d.message} ${d.remediation}`, boundaryDiagnostic: d })) });
  if (diagnostics.length) return blocked(diagnostics);
  const outWord = inputs.speechTiming.segments.find(s => s.segmentId === b.outgoingSegmentId)?.phrases?.flatMap(p => p.words ?? []).find(w => w.wordId === b.outgoingWordId)!;
  const inWord = inputs.speechTiming.segments.find(s => s.segmentId === b.incomingSegmentId)?.phrases?.flatMap(p => p.words ?? []).find(w => w.wordId === b.incomingWordId)!;
  const time = (point: NativeQuietPoint) => {
    const s = inputs.narration.segments.find(s => s.segmentId === point.segmentId);
    return s?.sampleRate && Number.isSafeInteger(point.frame) && point.frame >= 0 && point.frame <= Math.round(s.durationSeconds * s.sampleRate)
      ? offsets.get(point.segmentId)! + point.frame / s.sampleRate : NaN;
  };
  const candidates: { a: number; z: number; run: NativeQuietRun; insertion: NativeQuietPoint; sampleRate: number; channels: number }[] = [];
  const rejected: BoundaryDiagnostic[] = [];
  const reject = (code: BoundaryDiagnostic["code"], sides: readonly BoundarySide[], message: string, run?: NativeQuietRun) => {
    const range = run && run.start.segmentId === run.end.segmentId && run.end.frame > run.start.frame
      ? { segmentId: run.start.segmentId, startFrame: run.start.frame, endFrame: run.end.frame } : undefined;
    rejected.push(boundaryDiagnostic({ bindingHash: evidence.bindingHash, code, affected: sides.map(owner),
      ...(range ? { sourceRange: range } : {}), message,
      remediation: "Inspect the affected native source interval and regenerate independently verified evidence. Listening confirmation cannot bypass speech, ownership, ambiguity or movement limits." }));
  };
  for (const run of input.quietRuns) {
    const a = time(run.start), z = time(run.end);
    const outEnd = a - outOffset, inStart = z - inOffset;
    if (run.incomplete || !Number.isFinite(a + z) || z - a < limits.minimumQuietSeconds - 1e-7
      || run.start.segmentId !== b.outgoingSegmentId || run.end.segmentId !== b.incomingSegmentId) {
      // Subminimum noise fragments are not candidates. Do not allocate a
      // source/word diagnostic for each fragment in a sample-scale noise train.
      continue;
    }
    const speechSides: BoundarySide[] = [];
    if (outEnd <= outWord.startSeconds || outgoingEdges.some(edge => a < edge - 1e-7)) speechSides.push("outgoing");
    if (inStart >= inWord.endSeconds || incomingEdges.some(edge => z - edge > limits.modelFrameToleranceSeconds + 1e-7)) speechSides.push("incoming");
    if (speechSides.length) { reject("detected-speech", speechSides, "The proposed quiet interval conflicts with independently aligned speech support.", run); continue; }
    const moved: BoundarySide[] = [];
    if (Math.abs(outEnd - b.sourceSpeechEndSeconds) > limits.maximumRawEndpointDisplacementSeconds + 1e-7) moved.push("outgoing");
    if (Math.abs(inStart - b.sourceNextSpeechSeconds) > limits.maximumRawEndpointDisplacementSeconds + 1e-7) moved.push("incoming");
    if (moved.length) { reject("excessive-displacement", moved, "Derived endpoints would exceed the 750 ms movement limit.", run); continue; }
    const unowned: BoundarySide[] = [];
    if (outgoingEdges.some(edge => a - edge > limits.maximumOutgoingTailSeconds + 1e-7)) unowned.push("outgoing");
    if (incomingEdges.some(edge => z - edge < -limits.maximumIncomingEdgeDistanceSeconds - 1e-7)) unowned.push("incoming");
    if (unowned.includes("outgoing")) {
      reject("invalid-ownership", unowned, "The quiet interval exceeds the outgoing tail limit.", run); continue;
    }
    if (unowned.includes("incoming")) {
      reject("incoming-quiet-too-far", unowned, "The quiet interval ends too far before the incoming word.", run); continue;
    }
    const low = Math.max(a + .02, ...outgoingEdges.map(t => t + limits.insertionOwnershipGuardSeconds));
    const high = Math.min(z - .02, ...incomingEdges.map(t => t - limits.insertionOwnershipGuardSeconds));
    if (low > high + 1e-7) { reject("detected-speech", ["outgoing", "incoming"], "No insertion satisfies the independent 25 ms speech guards.", run); continue; }
    const midpoint = (low + high) / 2;
    const segment = inputs.narration.segments.find(s => midpoint >= offsets.get(s.segmentId)! - 1e-7
      && midpoint <= offsets.get(s.segmentId)! + s.durationSeconds + 1e-7)!;
    const rate = segment.sampleRate!;
    const offset = offsets.get(segment.segmentId)!;
    const first = Math.max(0, Math.ceil((low - offset) * rate - 1e-7));
    const last = Math.min(Math.round(segment.durationSeconds * rate), Math.floor((high - offset) * rate + 1e-7));
    if (first > last) { reject("invalid-ownership", ["outgoing", "incoming"], "No native insertion frame satisfies the complete quiet guards.", run); continue; }
    candidates.push({ a, z, run, insertion: { segmentId: segment.segmentId, frame: Math.floor((first + last) / 2) }, sampleRate: rate, channels: segment.channels! });
  }
  if (candidates.length !== 1) {
    if (candidates.length) { rejected.length = 0; reject("ambiguous-quiet-intervals", ["outgoing", "incoming"], "Multiple native quiet intervals remain plausible."); }
    else if (!rejected.length) reject("no-quiet-interval", ["outgoing", "incoming"],
      "No complete owned native quiet interval meets the minimum duration in the bounded source window.");
    return blocked([...new Map(rejected.map(d => [d.diagnosticId, d])).values()]);
  }
  const c = candidates[0];
  return { status: "verified", derivedSourceSpeechEndSeconds: c.a - outOffset, derivedSourceNextSpeechSeconds: c.z - inOffset,
    insertion: c.insertion, sampleRate: c.sampleRate, channels: c.channels,
    decision: { method: "ctc-refined", evidenceHash: evidence.evidenceHash, quietStart: c.run.start, quietEnd: c.run.end } };
}
