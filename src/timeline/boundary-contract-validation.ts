/** Portable compatibility checks only. Native PCM/source revalidation, runtime
 * publication and read-only byte authority belong to their respective adapters. */
import { boundaryPauseOmissionReasons, type SupportedBoundarySourceBinding } from "../shared/acoustic-boundary-contracts.js";
import type { BoundaryReviewDocument } from "../shared/boundary-review-contracts.js";
import { scriptSectionKinds } from "../artifacts/index.js";
import { canonicalIdentity } from "../visual-materialization/scene-image-authority.js";
import { hashText } from "../schemas/manifest-serialization.js";
import { isNumericReferenceAuthority } from "./numeric-reference-authority.js";
import { sceneAcousticLimits, sceneSpeechEdgeModel, sceneSpeechEdgeRuntime } from "./scene-acoustic-boundaries.js";

export type BoundaryContractInspection = { readonly status: "compatible" } | {
  readonly status: "regeneration-required";
  readonly code: "unsupported-evidence" | "stale-binding" | "invalid-evidence" | "unqualified-contextual-family" | "stale-review";
};
const record = (v: unknown): v is Record<string, any> => !!v && typeof v === "object" && !Array.isArray(v);
const text = (v: unknown): v is string => typeof v === "string" && v.trim().length > 0;
const digest = (v: unknown) => hashText(canonicalIdentity(v));
const hash = (v: unknown) => typeof v === "string" && /^sha256:[a-f0-9]{64}$/.test(v);
const finite = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const integer = (v: unknown): v is number => Number.isSafeInteger(v) && (v as number) >= 0;
const probability = (v: unknown) => finite(v) && v >= 0 && v <= 1;
const same = (a: unknown, b: unknown) => canonicalIdentity(a) === canonicalIdentity(b);
const fail = (code: Extract<BoundaryContractInspection, { status: "regeneration-required" }>["code"]): BoundaryContractInspection => ({ status: "regeneration-required", code });
const compatible = (): BoundaryContractInspection => ({ status: "compatible" });
function hasHash(v: Record<string, any>, key: string): boolean {
  const { [key]: actual, ...base } = v;
  return hash(actual) && actual === digest(base);
}
function owner(v: unknown): boolean {
  return record(v) && ["outgoing", "incoming"].includes(v.side)
    && [v.sceneId, v.segmentId, v.phraseId].every(text) && scriptSectionKinds.includes(v.scriptSectionId)
    && Array.isArray(v.wordIds) && v.wordIds.length > 0 && v.wordIds.every(text)
    && new Set(v.wordIds).size === v.wordIds.length && typeof v.observedText === "string" && typeof v.effectiveText === "string";
}
function sourceBinding(v: unknown): v is SupportedBoundarySourceBinding {
  return record(v) && [v.projectId, v.boundaryId].every(text)
    && [v.scriptApprovalHash, v.storyboardApprovalHash, v.narrationHash, v.speechTimingHash].every(hash)
    && v.referencePolicy === "english-acoustic-nfkd-v1" && ((v.acceptancePolicy === "contextual-boundary-v1" && v.evidenceAlgorithm === 4)
      || (v.acceptancePolicy === "boundary-recovery-v2" && v.evidenceAlgorithm === 5))
    && same(v.model, sceneSpeechEdgeModel) && same(v.runtime, sceneSpeechEdgeRuntime) && same(v.limits, sceneAcousticLimits)
    && isNumericReferenceAuthority(v.referenceAuthority) && owner(v.outgoing) && owner(v.incoming)
    && v.outgoing.side === "outgoing" && v.incoming.side === "incoming"
    && Array.isArray(v.sources) && v.sources.length > 0
    && new Set(v.sources.map((s: any) => s?.segmentId)).size === v.sources.length
    && v.sources.every((s: unknown) => record(s) && text(s.segmentId) && hash(s.audioHash) && hash(s.rawTimingHash)
      && integer(s.sampleRate) && s.sampleRate > 0 && integer(s.channels) && s.channels > 0 && integer(s.frameCount) && s.frameCount > 0
      && record(s.reconciliation) && integer(s.reconciliation.schemaVersion) && s.reconciliation.schemaVersion > 0
      && integer(s.reconciliation.algorithmVersion) && s.reconciliation.algorithmVersion > 0 && hash(s.reconciliation.hash))
    && [v.outgoing, v.incoming].every(o => v.sources.some((s: any) => s.segmentId === o.segmentId))
    && hasHash(v, "bindingHash");
}
function interval(v: unknown): v is { startSeconds: number; endSeconds: number } {
  return record(v) && finite(v.startSeconds) && finite(v.endSeconds) && v.endSeconds > v.startSeconds;
}
function word(v: unknown, binding: SupportedBoundarySourceBinding): boolean {
  if (!record(v) || !owner(v.owner) || !text(v.referenceText) || !/^[A-Z]+(?:[' ][A-Z]+)*$/.test(v.referenceText)
    || !interval(v.originalSupport) || !interval(v.intersectedSupport) || !Array.isArray(v.characterProbabilities)
    || v.characterProbabilities.length !== v.referenceText.replaceAll(" ", "").length || !v.characterProbabilities.every(probability)) return false;
  const source = binding.sources.find(s => s.segmentId === v.owner.segmentId);
  if (!source) return false;
  const duration = source.frameCount / source.sampleRate, original = v.originalSupport, adjusted = v.intersectedSupport;
  const tolerance = sceneAcousticLimits.modelFrameToleranceSeconds + 1e-7;
  if (original.startSeconds < -tolerance || original.endSeconds > duration + tolerance
    || adjusted.startSeconds !== Math.max(0, original.startSeconds) || adjusted.endSeconds !== Math.min(duration, original.endSeconds)) return false;
  if (v.endpointSupport !== undefined) {
    const p = v.endpointSupport;
    if (!record(p) || !interval(p.onset) || !interval(p.tail) || !probability(p.onsetProbability) || !probability(p.tailProbability)
      || p.onset.startSeconds < adjusted.startSeconds || p.tail.endSeconds > adjusted.endSeconds
      || p.onset.endSeconds > p.tail.endSeconds || p.onset.startSeconds > p.tail.startSeconds) return false;
  }
  return true;
}
function candidate(v: unknown, binding: SupportedBoundarySourceBinding): boolean {
  if (!record(v) || !text(v.candidateId) || v.bindingHash !== binding.bindingHash || !hash(v.evidenceHash)
    || !Array.isArray(v.quietRanges) || v.quietRanges.length < 1 || v.quietRanges.length > 2
    || !record(v.insertion) || !integer(v.insertion.frame) || !text(v.insertion.segmentId)
    || !finite(v.outgoingEndSeconds) || !finite(v.incomingStartSeconds) || v.outgoingEndSeconds < 0 || v.incomingStartSeconds < 0) return false;
  const sourceIds = [binding.outgoing.segmentId, binding.incoming.segmentId];
  const rangeIds = v.quietRanges.map((r: any) => r?.segmentId);
  if (new Set(rangeIds).size !== rangeIds.length || !rangeIds.every((id: unknown) => sourceIds.includes(id as string))
    || rangeIds.length === 2 && !same(rangeIds, sourceIds)) return false;
  if (!v.quietRanges.every((r: unknown) => {
    if (!record(r) || !integer(r.startFrame) || !integer(r.endFrame) || r.endFrame <= r.startFrame) return false;
    const source = binding.sources.find(s => s.segmentId === r.segmentId);
    return !!source && r.endFrame <= source.frameCount;
  })) return false;
  const out = binding.sources.find(s => s.segmentId === sourceIds[0])!, incoming = binding.sources.find(s => s.segmentId === sourceIds[1])!;
  if (v.outgoingEndSeconds > out.frameCount / out.sampleRate || v.incomingStartSeconds > incoming.frameCount / incoming.sampleRate
    || sourceIds[0] === sourceIds[1] && v.incomingStartSeconds <= v.outgoingEndSeconds) return false;
  if (v.quietRanges.some((r: any) => r.segmentId === v.insertion.segmentId && v.insertion.frame >= r.startFrame && v.insertion.frame < r.endFrame)) return true;
  // The strict midpoint's file-edge tie belongs to the outgoing source. It is
  // the same between-sample point as frame zero of the next quiet source, not
  // an out-of-range sample or permission to insert after the final recording.
  return v.quietRanges.length === 2 && v.insertion.segmentId === out.segmentId
    && v.insertion.frame === out.frameCount && v.quietRanges[0].endFrame === out.frameCount
    && v.quietRanges[1].segmentId === incoming.segmentId && v.quietRanges[1].startFrame === 0;
}

const keys = (v: Record<string, any>, allowed: readonly string[]) => Object.keys(v).every(k => allowed.includes(k));
function judgment(v: unknown): boolean {
  return record(v) && keys(v, ["speechEdgeAuthority", "modelUncertainty"])
    && v.speechEdgeAuthority === "operator-listening" && Array.isArray(v.modelUncertainty)
    && new Set(v.modelUncertainty).size === v.modelUncertainty.length
    && v.modelUncertainty.every((u: unknown) => ["lexical-confidence", "model-endpoints", "model-anchors"].includes(u as string));
}
function previewPair(v: unknown, binding: SupportedBoundarySourceBinding, cut: Record<string, any>): boolean {
  if (!record(v) || !keys(v, ["previewPairId", "bindingHash", "candidateId", "original", "proposed"])
    || !text(v.previewPairId) || v.bindingHash !== binding.bindingHash || v.candidateId !== cut.candidateId) return false;
  const original = v.original, proposed = v.proposed;
  if (!record(original) || !record(proposed) || original.kind !== "original" || proposed.kind !== "proposed-pause"
    || !same(original.ranges, proposed.ranges) || original.previewId === proposed.previewId
    || !same(proposed.insertion, cut.insertion) || !integer(proposed.insertedFrames)
    || !finite(proposed.targetSilenceSeconds) || proposed.targetSilenceSeconds <= 0) return false;
  for (const preview of [original, proposed]) {
    const allowed = ["previewId", "kind", "bindingHash", "ranges", "durationSeconds"];
    if (preview === proposed) allowed.push("insertion", "insertedFrames", "targetSilenceSeconds");
    if (!keys(preview, allowed) || !text(preview.previewId) || preview.bindingHash !== binding.bindingHash
      || !Array.isArray(preview.ranges) || preview.ranges.length < 1 || preview.ranges.length > 2
      || !finite(preview.durationSeconds) || preview.durationSeconds <= 0) return false;
  }
  const ids = original.ranges.map((r: any) => r?.segmentId);
  const ownerIds = [binding.outgoing.segmentId, binding.incoming.segmentId];
  if (new Set(ids).size !== ids.length || !ids.every((id: string) => ownerIds.includes(id))
    || ids.length === 2 && !same(ids, ownerIds)) return false;
  let duration = 0;
  for (const range of original.ranges) {
    if (!record(range) || !keys(range, ["segmentId", "startFrame", "endFrame"])
      || !integer(range.startFrame) || !integer(range.endFrame) || range.endFrame <= range.startFrame) return false;
    const source = binding.sources.find(s => s.segmentId === range.segmentId);
    if (!source || range.endFrame > source.frameCount) return false;
    duration += (range.endFrame - range.startFrame) / source.sampleRate;
  }
  const source = binding.sources.find(s => s.segmentId === cut.insertion.segmentId)!;
  return original.ranges.some((r: any) => r.segmentId === cut.insertion.segmentId
    && r.startFrame <= cut.insertion.frame && cut.insertion.frame < r.endFrame)
    && Math.abs(original.durationSeconds - duration) <= 1e-7
    && Math.abs(proposed.durationSeconds - duration - proposed.insertedFrames / source.sampleRate) <= 1e-7;
}

/** Explicit allowlist, not a catch-all error fallback. Even a recoverable pause
 * failure still requires independent current-source/semantic/coverage proof. */
export function boundaryFailureDisposition(code: string): "pause-recoverable" | "hard-prerequisite" {
  return boundaryPauseOmissionReasons.includes(code as typeof boundaryPauseOmissionReasons[number])
    ? "pause-recoverable" : "hard-prerequisite";
}

/** Reads one revised outcome only. It does not certify native safety, original
 * semantic endpoints, sample coverage or package/readiness reachability. */
export function inspectBoundaryOutcomeContract(value: unknown, currentBinding: SupportedBoundarySourceBinding,
  review?: { readonly document: BoundaryReviewDocument; readonly documentBytesHash: string },
  accounting: { readonly editorialSilenceSeconds: number } = { editorialSilenceSeconds: 0 }): BoundaryContractInspection {
  if (!finite(accounting.editorialSilenceSeconds) || accounting.editorialSilenceSeconds < 0) return fail("invalid-evidence");
  if (!record(value) || !sourceBinding(currentBinding) || currentBinding.evidenceAlgorithm !== 5
    || !same(value.binding, currentBinding)) return fail("stale-binding");
  if (value.boundaryId !== currentBinding.boundaryId || !finite(value.targetSilenceSeconds)
    || value.targetSilenceSeconds <= 0 || !integer(value.insertedFrames)) return fail("invalid-evidence");
  if (value.outcome === "pause-omitted") {
    if (!keys(value, ["outcome", "boundaryId", "binding", "targetSilenceSeconds", "insertedFrames", "reason", "original"])
      || value.insertedFrames !== 0 || !boundaryPauseOmissionReasons.includes(value.reason)
      || !record(value.original) || !keys(value.original, ["outgoingEndSeconds", "incomingStartSeconds"])) return fail("invalid-evidence");
    const out = currentBinding.sources.find(s => s.segmentId === currentBinding.outgoing.segmentId)!;
    const incoming = currentBinding.sources.find(s => s.segmentId === currentBinding.incoming.segmentId)!;
    const { outgoingEndSeconds: end, incomingStartSeconds: start } = value.original;
    return finite(end) && finite(start) && end > 0 && start >= 0
      && end <= out.frameCount / out.sampleRate && start < incoming.frameCount / incoming.sampleRate
      && (out.segmentId !== incoming.segmentId || end <= start) ? compatible() : fail("invalid-evidence");
  }
  if (!["automatic", "operator-reviewed"].includes(value.outcome) || !record(value.evidence)
    || value.evidence.schemaVersion !== 4 || !record(value.evidence.decision)
    || (value.outcome === "operator-reviewed") !== (value.evidence.decision.method === "operator-reviewed")
    || !keys(value, ["outcome", "boundaryId", "binding", "targetSilenceSeconds", "insertedFrames", "evidence", "existingSilenceSeconds"])
    || !finite(value.existingSilenceSeconds) || value.existingSilenceSeconds < 0) return fail("invalid-evidence");
  const evidence = inspectBoundaryEvidenceContract(value.evidence, currentBinding, review);
  if (evidence.status !== "compatible") return evidence;
  const rate = currentBinding.sources.find(s => s.segmentId === value.evidence.decision.candidate.insertion.segmentId)!.sampleRate;
  return value.existingSilenceSeconds + accounting.editorialSilenceSeconds + value.insertedFrames / rate + 1e-7 >= value.targetSilenceSeconds
    ? compatible() : fail("invalid-evidence");
}

/** Version-aware reader for the staged pacing recovery extension, not the whole
 * plan. Source-range/materialized-byte/caption coverage still requires the
 * independent timeline validator before publication or readiness (4.4–4.5). */
export function inspectRecoveryPacingExtension(value: unknown, currentBindings: readonly SupportedBoundarySourceBinding[],
  review?: { readonly document: BoundaryReviewDocument; readonly documentBytesHash: string }): BoundaryContractInspection {
  if (!record(value) || value.schemaVersion !== 5 || !record(value.policy) || value.policy.algorithmVersion !== 5
    || value.acceptancePolicy !== "boundary-recovery-v2") return fail("unsupported-evidence");
  const policy = value.policy;
  if (!finite(policy.scenePauseSeconds) || policy.scenePauseSeconds <= 0
    || !finite(policy.sceneVisualLeadInSeconds) || policy.sceneVisualLeadInSeconds < 0
    || value.policyHash !== hashText(JSON.stringify([5, policy.scenePauseSeconds, policy.sceneVisualLeadInSeconds]))
    || !hash(value.numericAuthorityHash) || value.acousticEvidence !== undefined || !Array.isArray(value.insertedSilences) || !Array.isArray(value.boundaries)
    || value.boundaries.length !== currentBindings.length) return fail("invalid-evidence");
  const ids = new Set<string>();
  const insertions = new Map<string, number>();
  const editorial = value.editorialIntervals ?? [];
  if (!Array.isArray(editorial)) return fail("invalid-evidence");
  const intervalIds = new Set<string>();
  for (const interval of editorial) {
    if (!record(interval) || !text(interval.spanId) || intervalIds.has(interval.spanId) || !text(interval.afterRangeId)
      || !(interval.kind === "pause" && text(interval.reason) || interval.kind === "transition" && text(interval.transitionId))
      || !finite(interval.durationSeconds) || interval.durationSeconds <= 0
      || !finite(interval.startSeconds) || interval.startSeconds < 0 || !finite(interval.endSeconds)
      || Math.abs(interval.endSeconds - interval.startSeconds - interval.durationSeconds) > 1e-7
      || interval.afterSceneId !== undefined && !text(interval.afterSceneId)) return fail("invalid-evidence");
    intervalIds.add(interval.spanId);
  }
  let consumesReview = false;
  for (const [i, row] of value.boundaries.entries()) {
    if (!record(row) || !record(row.recovery)) return fail("invalid-evidence");
    const recovery = row.recovery, binding = currentBindings[i];
    if (ids.has(recovery.boundaryId)) return fail("invalid-evidence");
    ids.add(recovery.boundaryId);
    const boundaryIntervals = editorial.filter(interval => interval.afterSceneId === binding.outgoing.sceneId);
    if (boundaryIntervals.some(interval => interval.startSeconds < row.productionSpeechEndSeconds - 1e-7
      || interval.endSeconds > row.productionNextSpeechSeconds + 1e-7)
      || [...boundaryIntervals].sort((a, b) => a.startSeconds - b.startSeconds)
        .some((interval, index, ordered) => index > 0 && interval.startSeconds < ordered[index - 1].endSeconds - 1e-7)) return fail("invalid-evidence");
    const inspected = inspectBoundaryOutcomeContract(recovery, binding, review, {
      editorialSilenceSeconds: boundaryIntervals.reduce((sum, interval) => sum + interval.durationSeconds, 0),
    });
    if (inspected.status !== "compatible") return inspected;
    if (recovery.targetSilenceSeconds !== policy.scenePauseSeconds
      || row.outgoingSceneId !== binding.outgoing.sceneId || row.incomingSceneId !== binding.incoming.sceneId
      || row.outgoingSegmentId !== binding.outgoing.segmentId || row.incomingSegmentId !== binding.incoming.segmentId
      || row.outgoingPhraseId !== binding.outgoing.phraseId || row.incomingPhraseId !== binding.incoming.phraseId
      || ![row.sourceSpeechEndSeconds, row.sourceNextSpeechSeconds, row.productionSpeechEndSeconds,
        row.productionNextSpeechSeconds, row.visualSwitchSeconds].every(v => finite(v) && v >= 0)
      || row.productionNextSpeechSeconds < row.productionSpeechEndSeconds
      || row.visualSwitchSeconds < row.productionSpeechEndSeconds - 1e-7
      || row.visualSwitchSeconds > row.productionNextSpeechSeconds + 1e-7) return fail("invalid-evidence");
    const allowed = ["outgoingSceneId", "incomingSceneId", "outgoingSegmentId", "incomingSegmentId",
      "outgoingPhraseId", "incomingPhraseId", "outgoingWordId", "incomingWordId", "sourceSpeechEndSeconds",
      "sourceNextSpeechSeconds", "productionSpeechEndSeconds", "productionNextSpeechSeconds", "visualSwitchSeconds", "recovery"];
    if (recovery.outcome === "pause-omitted") {
      if (boundaryIntervals.length || !keys(row, allowed) || row.sourceSpeechEndSeconds !== recovery.original.outgoingEndSeconds
        || row.sourceNextSpeechSeconds !== recovery.original.incomingStartSeconds
        || Math.abs(row.visualSwitchSeconds - (row.productionSpeechEndSeconds + row.productionNextSpeechSeconds) / 2) > 1e-7)
        return fail("invalid-evidence");
    } else {
      if (!keys(row, [...allowed, "insertedSilenceId"]) || row.insertedSilenceId !== undefined && !text(row.insertedSilenceId)
        || (recovery.insertedFrames > 0) !== (row.insertedSilenceId !== undefined)) return fail("invalid-evidence");
      if (row.insertedSilenceId !== undefined) {
        if (insertions.has(row.insertedSilenceId)) return fail("invalid-evidence");
        insertions.set(row.insertedSilenceId, recovery.insertedFrames);
      }
      consumesReview ||= recovery.outcome === "operator-reviewed";
    }
  }
  if (value.insertedSilences.length !== insertions.size || value.insertedSilences.some((s: unknown) => !record(s)
    || !insertions.has(s.silenceId) || s.frameCount !== insertions.get(s.silenceId))
    || new Set(value.insertedSilences.map((s: any) => s.silenceId)).size !== insertions.size) return fail("invalid-evidence");
  if (consumesReview) {
    if (!review || !same(value.reviewAuthority, { revision: review.document.revision, documentBytesHash: review.documentBytesHash })) return fail("stale-review");
  } else if (value.reviewAuthority !== undefined) return fail("invalid-evidence");
  return compatible();
}

/** Compatibility is necessary but not sufficient for acceptance. Callers must
 * independently resolve the supplied current binding and verify all cut guards.
 * The review byte hash must come from the actual read, never document.hash. */
export function inspectBoundaryEvidenceContract(value: unknown, currentBinding: SupportedBoundarySourceBinding,
  review?: { readonly document: BoundaryReviewDocument; readonly documentBytesHash: string }): BoundaryContractInspection {
  if (!record(value) || !(value.schemaVersion === 3 && value.algorithmVersion === 4
    || value.schemaVersion === 4 && value.algorithmVersion === 5)) return fail("unsupported-evidence");
  const revised = value.schemaVersion === 4;
  if (!sourceBinding(currentBinding) || !sourceBinding(value.binding) || !same(value.binding, currentBinding)
    || currentBinding.evidenceAlgorithm !== (revised ? 5 : 4)) return fail("stale-binding");
  if (!hasHash(value, "evidenceHash") || !record(value.decision) || !candidate(value.decision.candidate, currentBinding)
    || !Array.isArray(value.crops)) return fail("invalid-evidence");
  const method = value.decision.method;
  if (!["aligned-quiet", "ctc-refined", "automatic-contextual", "operator-reviewed"].includes(method)) return fail("unsupported-evidence");
  if (revised && (!keys(value, ["schemaVersion", "algorithmVersion", "binding", "crops", "decision", "evidenceHash"])
    || !keys(value.decision, method === "operator-reviewed"
      ? ["method", "candidate", "decisionId", "reviewRevision", "reviewDocumentHash", "previewPairId", "judgment"]
      : method === "automatic-contextual" ? ["method", "candidate", "family"] : ["method", "candidate"]))) return fail("invalid-evidence");
  // The evaluated policy qualifies zero contextual families. Adding a family
  // name or a high word mean cannot change that policy decision.
  if (method === "automatic-contextual") return fail("unqualified-contextual-family");
  if (!(method === "aligned-quiet" && value.crops.length === 0)
    && inspectBoundaryObservationContract(value.crops, currentBinding).status !== "compatible") return fail("invalid-evidence");
  if (method === "operator-reviewed") {
    if (!review || review.document.schemaVersion !== (revised ? 2 : 1) || !hash(review.documentBytesHash) || inspectBoundaryReviewDocument(review.document, currentBinding.projectId).status !== "compatible"
      || value.decision.reviewDocumentHash !== review.documentBytesHash || value.decision.reviewRevision !== review.document.revision) return fail("stale-review");
    const latest = review.document.history.filter(e => e.boundaryId === currentBinding.boundaryId).at(-1);
    if (!latest || latest.action !== "confirm" || latest.decisionId !== value.decision.decisionId || latest.bindingHash !== currentBinding.bindingHash
      || !same(latest.candidate, value.decision.candidate)) return fail("stale-review");
    if (revised && (latest.schemaVersion !== 2 || !same(latest.judgment, value.decision.judgment)
      || latest.previews.previewPairId !== value.decision.previewPairId)) return fail("stale-review");
  }
  return compatible();
}

/** Portable observation validation before a decision exists. It requires audited
 * support and never fabricates missing historical/model endpoint measurements. */
export function inspectBoundaryObservationContract(crops: unknown, currentBinding: SupportedBoundarySourceBinding): BoundaryContractInspection {
  if (!sourceBinding(currentBinding)) return fail("stale-binding");
  return Array.isArray(crops) && crops.length === 2
    && crops.every((c: unknown, i: number) => record(c) && c.paddingSeconds === [.1, .18][i] && hash(c.contextHash)
      && word(c.outgoing, currentBinding) && word(c.incoming, currentBinding)
      && same(c.outgoing.owner, currentBinding.outgoing) && same(c.incoming.owner, currentBinding.incoming)
      && Array.isArray(c.anchors) && c.anchors.every((a: unknown) => word(a, currentBinding))) ? compatible() : fail("invalid-evidence");
}

/** Validates history as recorded, including stale confirmations. Current-source
 * eligibility is a separate read/commit check, never a history rewrite. */
export function inspectBoundaryReviewDocument(value: unknown, projectId: string): BoundaryContractInspection {
  if (!record(value) || ![1, 2].includes(value.schemaVersion)) return fail("unsupported-evidence");
  if (value.projectId !== projectId || !integer(value.revision) || !Array.isArray(value.history)
    || value.revision !== value.history.length || !hasHash(value, "hash")
    || value.schemaVersion === 2 && !keys(value, ["schemaVersion", "projectId", "revision", "history", "hash"])) return fail("invalid-evidence");
  let previousHash = digest([]);
  const ids = new Set<string>(), current = new Map<string, string>();
  for (const [i, e] of value.history.entries()) {
    if (!record(e) || e.schemaVersion !== value.schemaVersion || e.projectId !== projectId || !text(e.boundaryId) || !text(e.decisionId) || ids.has(e.decisionId)
      || e.revision !== i + 1 || !hash(e.bindingHash) || !text(e.actor) || !text(e.createdAt) || !Number.isFinite(Date.parse(e.createdAt))
      || e.previousHash !== previousHash || !hasHash(e, "hash")) return fail("invalid-evidence");
    if (value.schemaVersion === 2 && !keys(e, ["schemaVersion", "projectId", "boundaryId", "decisionId", "revision",
      "bindingHash", "actor", "createdAt", "previousHash", "hash", "action", ...(e.action === "confirm"
        ? ["provenance", "listeningConfirmed", "binding", "candidate", "previews", "judgment", "note"]
        : ["targetDecisionId", "reason"])])) return fail("invalid-evidence");
    if (e.action === "confirm") {
      if (e.provenance !== "operator-listening" || e.listeningConfirmed !== true || !text(e.note) || (value.schemaVersion === 1 && !text(e.previewId))
        || !sourceBinding(e.binding) || e.binding.projectId !== projectId || e.binding.boundaryId !== e.boundaryId
        || e.binding.bindingHash !== e.bindingHash || !candidate(e.candidate, e.binding)
        || e.binding.evidenceAlgorithm !== (value.schemaVersion === 2 ? 5 : 4)
        || value.schemaVersion === 2 && (!judgment(e.judgment) || !previewPair(e.previews, e.binding, e.candidate))) return fail("invalid-evidence");
      current.set(e.boundaryId, e.decisionId);
    } else if (e.action === "revoke") {
      if (!text(e.reason) || !text(e.targetDecisionId) || current.get(e.boundaryId) !== e.targetDecisionId) return fail("invalid-evidence");
      current.delete(e.boundaryId);
    } else return fail("unsupported-evidence");
    ids.add(e.decisionId); previousHash = e.hash;
  }
  return compatible();
}
