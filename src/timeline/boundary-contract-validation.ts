/** Portable compatibility checks only. Native PCM/source revalidation, runtime
 * publication and read-only byte authority belong to their respective adapters. */
import type { BoundarySourceBinding } from "../shared/acoustic-boundary-contracts.js";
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
function sourceBinding(v: unknown): v is BoundarySourceBinding {
  return record(v) && [v.projectId, v.boundaryId].every(text)
    && [v.scriptApprovalHash, v.storyboardApprovalHash, v.narrationHash, v.speechTimingHash].every(hash)
    && v.referencePolicy === "english-acoustic-nfkd-v1" && v.acceptancePolicy === "contextual-boundary-v1" && v.evidenceAlgorithm === 4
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
function word(v: unknown, binding: BoundarySourceBinding): boolean {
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
function candidate(v: unknown, binding: BoundarySourceBinding): boolean {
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
  return v.quietRanges.some((r: any) => r.segmentId === v.insertion.segmentId && v.insertion.frame >= r.startFrame && v.insertion.frame < r.endFrame);
}

/** Compatibility is necessary but not sufficient for acceptance. Callers must
 * independently resolve the supplied current binding and verify all cut guards.
 * The review byte hash must come from the actual read, never document.hash. */
export function inspectBoundaryEvidenceContract(value: unknown, currentBinding: BoundarySourceBinding,
  review?: { readonly document: BoundaryReviewDocument; readonly documentBytesHash: string }): BoundaryContractInspection {
  if (!record(value) || value.schemaVersion !== 3 || value.algorithmVersion !== 4) return fail("unsupported-evidence");
  if (!sourceBinding(currentBinding) || !sourceBinding(value.binding) || !same(value.binding, currentBinding)) return fail("stale-binding");
  if (!hasHash(value, "evidenceHash") || !record(value.decision) || !candidate(value.decision.candidate, currentBinding)
    || !Array.isArray(value.crops)) return fail("invalid-evidence");
  const method = value.decision.method;
  if (!["aligned-quiet", "ctc-refined", "automatic-contextual", "operator-reviewed"].includes(method)) return fail("unsupported-evidence");
  // The evaluated policy qualifies zero contextual families. Adding a family
  // name or a high word mean cannot change that policy decision.
  if (method === "automatic-contextual") return fail("unqualified-contextual-family");
  if (!(method === "aligned-quiet" && value.crops.length === 0)
    && inspectBoundaryObservationContract(value.crops, currentBinding).status !== "compatible") return fail("invalid-evidence");
  if (method === "operator-reviewed") {
    if (!review || !hash(review.documentBytesHash) || inspectBoundaryReviewDocument(review.document, currentBinding.projectId).status !== "compatible"
      || value.decision.reviewDocumentHash !== review.documentBytesHash || value.decision.reviewRevision !== review.document.revision) return fail("stale-review");
    const latest = review.document.history.filter(e => e.boundaryId === currentBinding.boundaryId).at(-1);
    if (!latest || latest.action !== "confirm" || latest.decisionId !== value.decision.decisionId || latest.bindingHash !== currentBinding.bindingHash
      || !same(latest.candidate, value.decision.candidate)) return fail("stale-review");
  }
  return compatible();
}

/** Portable observation validation before a decision exists. It requires audited
 * support and never fabricates missing historical/model endpoint measurements. */
export function inspectBoundaryObservationContract(crops: unknown, currentBinding: BoundarySourceBinding): BoundaryContractInspection {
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
  if (!record(value) || value.schemaVersion !== 1) return fail("unsupported-evidence");
  if (value.projectId !== projectId || !integer(value.revision) || !Array.isArray(value.history)
    || value.revision !== value.history.length || !hasHash(value, "hash")) return fail("invalid-evidence");
  let previousHash = digest([]);
  const ids = new Set<string>(), current = new Map<string, string>();
  for (const [i, e] of value.history.entries()) {
    if (!record(e) || e.schemaVersion !== 1 || e.projectId !== projectId || !text(e.boundaryId) || !text(e.decisionId) || ids.has(e.decisionId)
      || e.revision !== i + 1 || !hash(e.bindingHash) || !text(e.actor) || !text(e.createdAt) || !Number.isFinite(Date.parse(e.createdAt))
      || e.previousHash !== previousHash || !hasHash(e, "hash")) return fail("invalid-evidence");
    if (e.action === "confirm") {
      if (e.provenance !== "operator-listening" || e.listeningConfirmed !== true || !text(e.note) || !text(e.previewId)
        || !sourceBinding(e.binding) || e.binding.projectId !== projectId || e.binding.boundaryId !== e.boundaryId
        || e.binding.bindingHash !== e.bindingHash || !candidate(e.candidate, e.binding)) return fail("invalid-evidence");
      current.set(e.boundaryId, e.decisionId);
    } else if (e.action === "revoke") {
      if (!text(e.reason) || !text(e.targetDecisionId) || current.get(e.boundaryId) !== e.targetDecisionId) return fail("invalid-evidence");
      current.delete(e.boundaryId);
    } else return fail("unsupported-evidence");
    ids.add(e.decisionId); previousHash = e.hash;
  }
  return compatible();
}
