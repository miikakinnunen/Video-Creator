import { describe, expect, it } from "vitest";
import { inspectBoundaryEvidenceContract, inspectBoundaryReviewDocument } from "../../src/timeline/boundary-contract-validation.js";
import { assessAuditedBoundaryCrops } from "../../src/timeline/boundary-acoustic-policy.js";
import type { AcousticBoundaryEvidenceV3, BoundarySourceBinding, AuditedAcousticWord } from "../../src/shared/acoustic-boundary-contracts.js";
import type { BoundaryReviewDocument, BoundaryReviewEvent } from "../../src/shared/boundary-review-contracts.js";
import { sceneAcousticLimits, sceneSpeechEdgeModel, sceneSpeechEdgeRuntime } from "../../src/timeline/scene-acoustic-boundaries.js";
import { resolveNumericReferenceAuthority } from "../../src/timeline/numeric-reference-authority.js";
import { canonicalIdentity } from "../../src/visual-materialization/scene-image-authority.js";
import { hashText } from "../../src/schemas/manifest-serialization.js";
import { createAcousticPacingFixture } from "../29_add-natural-scene-pauses/fixtures/acoustic-pacing-fixture.js";

const hash = (value: unknown) => hashText(canonicalIdentity(value));
const seal = <T extends object>(base: T) => ({ ...base, hash: hash(base) });
function fixture() {
  const { inputs } = createAcousticPacingFixture();
  const ref = resolveNumericReferenceAuthority(inputs);
  if (ref.status !== "resolved") throw new Error("invalid fixture reference");
  const source = inputs.narration.segments[0];
  const outgoing = { side: "outgoing" as const, sceneId: "scene-a", scriptSectionId: source.scriptSectionId,
    segmentId: source.segmentId, phraseId: "phrase-a", wordIds: ["word-a"], observedText: "Hello", effectiveText: "Hello" };
  const incoming = { ...outgoing, side: "incoming" as const, sceneId: "scene-b", phraseId: "phrase-b", wordIds: ["word-b"] };
  const base = { projectId: "project", boundaryId: "boundary", scriptApprovalHash: hash("script"),
    storyboardApprovalHash: hash("storyboard"), narrationHash: hash("narration"), speechTimingHash: hash("timing"),
    sources: [{ segmentId: source.segmentId, audioHash: hash("audio"), sampleRate: 16000, channels: 1, frameCount: 32000,
      rawTimingHash: hash("raw"), reconciliation: { schemaVersion: 3, algorithmVersion: 4, hash: hash("reconciliation") } }],
    outgoing, incoming, referenceAuthority: ref.authority, model: sceneSpeechEdgeModel, runtime: sceneSpeechEdgeRuntime, limits: sceneAcousticLimits,
    referencePolicy: "english-acoustic-nfkd-v1" as const, acceptancePolicy: "contextual-boundary-v1" as const, evidenceAlgorithm: 4 as const };
  const binding: BoundarySourceBinding = { ...base, bindingHash: hash(base) };
  const candidate = { candidateId: "candidate", bindingHash: binding.bindingHash,
    quietRanges: [{ segmentId: source.segmentId, startFrame: 12800, endFrame: 16000 }],
    insertion: { segmentId: source.segmentId, frame: 14400 }, outgoingEndSeconds: .75,
    incomingStartSeconds: 1.05, evidenceHash: hash("observations") };
  const word = (owner: typeof outgoing | typeof incoming): AuditedAcousticWord => ({ owner,
    referenceText: "HELLO", originalSupport: { startSeconds: .1, endSeconds: .7 },
    intersectedSupport: { startSeconds: .1, endSeconds: .7 }, characterProbabilities: [.99, .99, .99, .99, .99] });
  const evidenceBase = { schemaVersion: 3 as const, algorithmVersion: 4 as const, binding,
    crops: [.1, .18].map(padding => ({ paddingSeconds: padding as .1 | .18, contextHash: hash(padding),
      outgoing: word(outgoing), incoming: { ...word(incoming), originalSupport: { startSeconds: 1.05, endSeconds: 1.5 },
        intersectedSupport: { startSeconds: 1.05, endSeconds: 1.5 } }, anchors: [] })),
    decision: { method: "ctc-refined" as const, candidate } };
  const evidence: AcousticBoundaryEvidenceV3 = { ...evidenceBase, evidenceHash: hash(evidenceBase) };
  const event = seal({ schemaVersion: 1 as const, projectId: "project", boundaryId: "boundary", decisionId: "decision",
    revision: 1, bindingHash: binding.bindingHash, actor: "operator", createdAt: "2026-11-08T10:00:00.000Z",
    previousHash: hash([]), action: "confirm" as const, provenance: "operator-listening" as const,
    binding, candidate, listeningConfirmed: true as const, previewId: "preview", note: "Listened to both words." });
  const document: BoundaryReviewDocument = seal({ schemaVersion: 1 as const, projectId: "project", revision: 1, history: [event] });
  const currentReview = { document, documentBytesHash: hash(JSON.stringify(document)) };
  return { binding, evidence, document, currentReview, event };
}
function resealEvidence(e: AcousticBoundaryEvidenceV3): AcousticBoundaryEvidenceV3 {
  const { evidenceHash: _, ...base } = e;
  return { ...base, evidenceHash: hash(base) };
}
function reviewed(f: ReturnType<typeof fixture>): AcousticBoundaryEvidenceV3 {
  return resealEvidence({ ...f.evidence, decision: { ...f.evidence.decision, method: "operator-reviewed", decisionId: f.event.decisionId,
    reviewRevision: 1, reviewDocumentHash: f.currentReview.documentBytesHash } });
}
describe("audited contextual observation policy, before native cut authorization", () => {
  const observationFixture = () => {
    const f = fixture();
    const { bindingHash: _, ...base } = f.binding;
    const owners = ["outgoing", "incoming"].map((side, i) => ({ ...base[side as "outgoing" | "incoming"],
      wordIds: base.referenceAuthority.groups[i].sourceWordIds, phraseId: base.referenceAuthority.groups[i].sourcePhraseIds[0] }));
    const next = { ...base, outgoing: owners[0], incoming: owners[1] };
    f.binding = { ...next, bindingHash: hash(next) };
    for (const c of f.evidence.crops) for (const [i, side] of (["outgoing", "incoming"] as const).entries()) {
      const referenceText = base.referenceAuthority.groups[i].referenceText;
      Object.assign(c[side], { owner: f.binding[side], referenceText, characterProbabilities: Array(referenceText.replaceAll(" ", "").length).fill(.99) });
    }
    return f;
  };
  const assess = (f: ReturnType<typeof fixture>, crops: unknown = f.evidence.crops) => assessAuditedBoundaryCrops({
    binding: f.binding, crops, expectedContextHashes: f.evidence.crops.map(c => c.contextHash) as [string, string],
  });
  it("allows complete audited strict support to proceed to independent native cut checks", () => {
    const f = observationFixture(), before = structuredClone(f);
    expect(assess(f)).toMatchObject({ status: "strict-support", crops: f.evidence.crops });
    expect(f).toEqual(before);
  });
  it.each(["outgoing", "incoming"] as const)("never upgrades uncertain %s scores or endpoint-shaped claims into automatic or review eligibility", side => {
    const f = observationFixture();
    for (const c of f.evidence.crops) {
      (c[side].characterProbabilities as number[])[2] = .1;
      (c[side] as any).endpointSupport = { onset: c[side].intersectedSupport, tail: c[side].intersectedSupport,
        onsetProbability: .99, tailProbability: .99 };
    }
    expect(assess(f)).toMatchObject({ status: "blocked", diagnostics: expect.arrayContaining([
      expect.objectContaining({ code: "lexical-uncertainty", affected: [expect.objectContaining({ side })] }),
      expect.objectContaining({ code: "weak-endpoint-support", affected: [expect.objectContaining({ side })] }),
    ]) });
  });
  it.each(["missing-original", "invented-intersection", "missing-crop", "stale-context", "wrong-reference"])("blocks %s before scores can corroborate a cut", kind => {
    const f = observationFixture(), crops: any = structuredClone(f.evidence.crops);
    if (kind === "missing-original") delete crops[0].incoming.originalSupport;
    if (kind === "invented-intersection") crops[0].incoming.intersectedSupport.startSeconds += .01;
    if (kind === "missing-crop") crops.pop();
    if (kind === "stale-context") crops[1].contextHash = hash("stale");
    if (kind === "wrong-reference") { crops[1].incoming.referenceText = "OTHER"; }
    expect(assess(f, crops)).toMatchObject({ status: "blocked", diagnostics: [expect.objectContaining({ code: "invalid-measurements" })] });
  });
});
describe("portable boundary evidence compatibility (not PCM authorization)", () => {
  it("round trips strict evidence and leaves source/observations immutable", () => {
    const f = fixture(), before = structuredClone(f);
    expect(inspectBoundaryEvidenceContract(JSON.parse(JSON.stringify(f.evidence)), f.binding)).toEqual({ status: "compatible" });
    expect(f).toEqual(before);
  });
  it("retains strict full-gap evidence without model execution", () => {
    const f = fixture();
    const e = resealEvidence({ ...f.evidence, crops: [], decision: { ...f.evidence.decision, method: "aligned-quiet" } });
    expect(inspectBoundaryEvidenceContract(e, f.binding)).toEqual({ status: "compatible" });
  });
  it("allows a two-source boundary whose quiet interval is wholly in the outgoing source", () => {
    const f = fixture();
    const { bindingHash: _, ...base } = f.binding;
    const next = { ...base, incoming: { ...base.incoming, segmentId: "next-source" },
      sources: [...base.sources, { ...base.sources[0], segmentId: "next-source" }] };
    const binding = { ...next, bindingHash: hash(next) };
    const candidate = { ...f.evidence.decision.candidate, bindingHash: binding.bindingHash, incomingStartSeconds: .1 };
    const e = resealEvidence({ ...f.evidence, binding, crops: [], decision: { method: "aligned-quiet", candidate } });
    expect(inspectBoundaryEvidenceContract(e, binding)).toEqual({ status: "compatible" });
  });
  it.each(["scriptApprovalHash", "storyboardApprovalHash", "narrationHash", "speechTimingHash"] as const)("rejects changed %s despite a new valid self hash", field => {
    const f = fixture();
    const { bindingHash: _, ...base } = f.binding;
    const changed = { ...base, [field]: hash("changed") };
    const binding = { ...changed, bindingHash: hash(changed) };
    expect(inspectBoundaryEvidenceContract(f.evidence, binding)).toMatchObject({ status: "regeneration-required", code: "stale-binding" });
  });
  it.each([1, 2, 4, 99])("does not upgrade schema %s into current acceptance", schemaVersion => {
    const f = fixture();
    expect(inspectBoundaryEvidenceContract({ ...f.evidence, schemaVersion }, f.binding)).toMatchObject({ status: "regeneration-required", code: "unsupported-evidence" });
  });
  it("rejects automatic contextual acceptance under the unqualified policy", () => {
    const f = fixture();
    const e = resealEvidence({ ...f.evidence, decision: { ...f.evidence.decision, method: "automatic-contextual", family: "strong-edges" } });
    expect(inspectBoundaryEvidenceContract(e, f.binding)).toMatchObject({ status: "regeneration-required", code: "unqualified-contextual-family" });
  });
  it("rejects forged reference/provenance even when the outer envelope is rehashed", () => {
    const f = fixture();
    const e = structuredClone(f.evidence);
    (e.binding.referenceAuthority.groups[0] as any).referenceText = "FORGED";
    expect(inspectBoundaryEvidenceContract(resealEvidence(e), f.binding).status).toBe("regeneration-required");
  });
  it("rejects rehashed changed detector limits even when the caller supplies the same binding", () => {
    const f = fixture();
    const { bindingHash: _, ...base } = f.binding;
    const changed = { ...base, limits: { ...sceneAcousticLimits, minimumQuietSeconds: .001 } };
    const binding = { ...changed, bindingHash: hash(changed) } as unknown as BoundarySourceBinding;
    const e = resealEvidence({ ...f.evidence, binding, decision: { ...f.evidence.decision,
      candidate: { ...f.evidence.decision.candidate, bindingHash: binding.bindingHash } } });
    expect(inspectBoundaryEvidenceContract(e, binding)).toMatchObject({ code: "stale-binding" });
  });
  it.each(["audio", "raw-timing", "reconciliation", "owner", "model", "reference", "policy"])("rejects changed source authority: %s", kind => {
    const f = fixture(), b = structuredClone(f.binding) as any;
    if (kind === "audio") b.sources[0].audioHash = hash("new audio");
    if (kind === "raw-timing") b.sources[0].rawTimingHash = hash("new timing");
    if (kind === "reconciliation") b.sources[0].reconciliation.hash = hash("new reconciliation");
    if (kind === "owner") b.outgoing.wordIds = ["another-occurrence"];
    if (kind === "model") b.model.revision = "different-model";
    if (kind === "reference") b.referenceAuthority.encoderPolicy = "other-encoder";
    if (kind === "policy") b.acceptancePolicy = "unreviewed-policy";
    const { bindingHash: _, ...base } = b;
    b.bindingHash = hash(base);
    expect(inspectBoundaryEvidenceContract(f.evidence, b)).toMatchObject({ code: "stale-binding" });
  });
  it("keeps identical cut evidence reusable independently of output pause settings", () => {
    const f = fixture();
    for (const scenePauseSeconds of [.9, 1, 1.2]) {
      const outputPolicy = { scenePauseSeconds, sceneVisualLeadInSeconds: .4 };
      expect(inspectBoundaryEvidenceContract(f.evidence, f.binding)).toEqual({ status: "compatible" });
      expect(f.binding).not.toHaveProperty("scenePauseSeconds");
      expect(outputPolicy.scenePauseSeconds).toBe(scenePauseSeconds);
    }
  });
  it("rejects changed bytes represented by a mismatched envelope integrity hash", () => {
    const f = fixture();
    expect(inspectBoundaryEvidenceContract({ ...f.evidence, evidenceHash: hash("tampered") }, f.binding)).toMatchObject({ code: "invalid-evidence" });
  });
  it.each([-.013, -.025, -.0250001])("retains bounded original native support at %s seconds", startSeconds => {
    const f = fixture(), e = structuredClone(f.evidence);
    Object.assign(e.crops[0].outgoing, { originalSupport: { startSeconds, endSeconds: .7 },
      intersectedSupport: { startSeconds: 0, endSeconds: .7 } });
    expect(inspectBoundaryEvidenceContract(resealEvidence(e), f.binding)).toEqual({ status: "compatible" });
  });
  it.each([-.025001, NaN, Infinity, .8])("rejects invalid original support %s", startSeconds => {
    const f = fixture(), e = structuredClone(f.evidence);
    Object.assign(e.crops[0].outgoing, { originalSupport: { startSeconds, endSeconds: .7 } });
    expect(inspectBoundaryEvidenceContract(resealEvidence(e), f.binding).status).toBe("regeneration-required");
  });
  it.each(["out-of-bounds", "unknown-source", "empty", "insertion-outside"])("rejects candidate geometry: %s", kind => {
    const f = fixture(), e = structuredClone(f.evidence), c = e.decision.candidate as any;
    if (kind === "out-of-bounds") c.quietRanges[0].endFrame = 999999;
    if (kind === "unknown-source") c.quietRanges[0].segmentId = "other";
    if (kind === "empty") c.quietRanges[0].endFrame = c.quietRanges[0].startFrame;
    if (kind === "insertion-outside") c.insertion.frame = 0;
    expect(inspectBoundaryEvidenceContract(resealEvidence(e), f.binding).status).toBe("regeneration-required");
  });
  it("binds reviewed evidence to the exact live decision and actual document identity", () => {
    const f = fixture(), e = reviewed(f);
    expect(inspectBoundaryEvidenceContract(JSON.parse(JSON.stringify(e)), f.binding, f.currentReview)).toEqual({ status: "compatible" });
    expect(inspectBoundaryEvidenceContract(e, f.binding)).toMatchObject({ code: "stale-review" });
    expect(inspectBoundaryEvidenceContract(e, f.binding, { ...f.currentReview, documentBytesHash: hash("changed bytes") })).toMatchObject({ code: "stale-review" });
    expect(inspectBoundaryEvidenceContract(resealEvidence({ ...e, decision: { ...e.decision, method: "operator-reviewed",
      decisionId: "other-decision", reviewRevision: 1, reviewDocumentHash: f.currentReview.documentBytesHash } }), f.binding, f.currentReview)).toMatchObject({ code: "stale-review" });
  });
  it("rejects revoked authority while retaining a valid inspectable history", () => {
    const f = fixture();
    const revoke: BoundaryReviewEvent = seal({ schemaVersion: 1, projectId: "project", boundaryId: "boundary", decisionId: "revocation",
      revision: 2, bindingHash: f.binding.bindingHash, actor: "operator", createdAt: "2026-11-08T10:01:00.000Z",
      previousHash: f.event.hash, action: "revoke", targetDecisionId: f.event.decisionId, reason: "Withdraw review." });
    const document = seal({ schemaVersion: 1 as const, projectId: "project", revision: 2, history: [f.event, revoke] });
    expect(inspectBoundaryReviewDocument(document, "project")).toEqual({ status: "compatible" });
    expect(inspectBoundaryEvidenceContract(reviewed(f), f.binding, { document, documentBytesHash: hash(JSON.stringify(document)) })).toMatchObject({ code: "stale-review" });
  });
});

describe("portable immutable boundary review history", () => {
  it("round trips and binds project ownership", () => {
    const f = fixture();
    expect(inspectBoundaryReviewDocument(JSON.parse(JSON.stringify(f.document)), "project")).toEqual({ status: "compatible" });
    expect(inspectBoundaryReviewDocument(f.document, "another").status).toBe("regeneration-required");
  });
  it.each(["revision", "chain", "listening", "note", "unknown-schema", "candidate"])("rejects rehashed invalid history: %s", kind => {
    const f = fixture(), event = structuredClone(f.event) as any;
    if (kind === "revision") event.revision = 3;
    if (kind === "chain") event.previousHash = hash("forged");
    if (kind === "listening") event.listeningConfirmed = false;
    if (kind === "note") event.note = " ";
    if (kind === "unknown-schema") event.schemaVersion = 99;
    if (kind === "candidate") event.candidate.bindingHash = hash("other");
    const { hash: _, ...base } = event;
    const doc = seal({ schemaVersion: 1, projectId: "project", revision: 1, history: [seal(base)] });
    expect(inspectBoundaryReviewDocument(doc, "project").status).toBe("regeneration-required");
  });
});
