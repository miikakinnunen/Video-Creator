import { describe, expect, it } from "vitest";
import { hashText } from "../../src/schemas/manifest-serialization.js";
import { acousticBoundaryVersions, legacyAcousticBoundaryVersions } from "../../src/shared/acoustic-boundary-contracts.js";
import { inspectBoundaryEvidenceContract, inspectBoundaryReviewDocument,
  inspectBoundaryOutcomeContract, inspectRecoveryPacingExtension, boundaryFailureDisposition } from "../../src/timeline/boundary-contract-validation.js";
import { legacyFixture, hash, seal } from "./fixtures/recovery-contract-fixture.js";

function fixture() {
  const old = legacyFixture();
  const { bindingHash: _, ...base } = old.binding;
  const next = { ...base, acceptancePolicy: "boundary-recovery-v2", evidenceAlgorithm: 5 };
  const binding = { ...next, bindingHash: hash(next) };
  const candidate = { ...old.evidence.decision.candidate, bindingHash: binding.bindingHash };
  const previews = { previewPairId: "pair", bindingHash: binding.bindingHash, candidateId: candidate.candidateId,
    original: { previewId: "original", kind: "original", bindingHash: binding.bindingHash,
      ranges: [{ segmentId: binding.outgoing.segmentId, startFrame: 0, endFrame: 32000 }], durationSeconds: 2 },
    proposed: { previewId: "proposed", kind: "proposed-pause", bindingHash: binding.bindingHash,
      ranges: [{ segmentId: binding.outgoing.segmentId, startFrame: 0, endFrame: 32000 }], durationSeconds: 2.7,
      insertion: candidate.insertion, insertedFrames: 11200, targetSilenceSeconds: 1 } };
  const judgment = { speechEdgeAuthority: "operator-listening", modelUncertainty: ["lexical-confidence", "model-endpoints", "model-anchors"] };
  const { hash: oldHash, previewId: oldPreview, ...oldEvent } = old.event;
  const event = seal({ ...oldEvent, schemaVersion: 2, binding, bindingHash: binding.bindingHash, candidate,
    previews, judgment });
  const document = seal({ schemaVersion: 2, projectId: binding.projectId, revision: 1, history: [event] });
  const review = { document, documentBytesHash: hash(JSON.stringify(document)) };
  const evidenceBase = { schemaVersion: 4, algorithmVersion: 5, binding, crops: old.evidence.crops,
    decision: { method: "operator-reviewed", candidate, decisionId: event.decisionId, reviewRevision: 1,
      reviewDocumentHash: review.documentBytesHash, previewPairId: previews.previewPairId, judgment } };
  const evidence = { ...evidenceBase, evidenceHash: hash(evidenceBase) };
  const omitted = { outcome: "pause-omitted", boundaryId: binding.boundaryId, binding,
    targetSilenceSeconds: 1, insertedFrames: 0, reason: "review-unconfirmed",
    original: { outgoingEndSeconds: .75, incomingStartSeconds: 1.05 } };
  return { old, binding, candidate, previews, judgment, event, document, review, evidence, omitted };
}
function reseal(e: any) {
  const { evidenceHash: _, ...base } = e;
  return { ...base, evidenceHash: hash(base) };
}
function withEvent(f: ReturnType<typeof fixture>, change: (e: any) => void) {
  const { hash: _, ...base } = structuredClone(f.event);
  change(base);
  return seal({ schemaVersion: 2, projectId: f.binding.projectId, revision: 1, history: [seal(base)] });
}

describe("reader-first recovery-v2 authority (portable compatibility only)", () => {
  it("keeps historical policy versions literal while staging new authority", () => {
    expect(acousticBoundaryVersions).toMatchObject({ evidenceSchema: 4, evidenceAlgorithm: 5,
      pacingSchema: 5, pacingAlgorithm: 5, reviewSchema: 2, acceptancePolicy: "boundary-recovery-v2" });
    expect(legacyAcousticBoundaryVersions).toMatchObject({ evidenceSchema: 3, evidenceAlgorithm: 4,
      pacingSchema: 4, pacingAlgorithm: 4, reviewSchema: 1, acceptancePolicy: "contextual-boundary-v1" });
  });
  it("retains legacy round trips without treating them as current-v2 decisions", () => {
    const f = fixture();
    expect(inspectBoundaryEvidenceContract(f.old.evidence, f.old.binding)).toEqual({ status: "compatible" });
    expect(inspectBoundaryReviewDocument(f.old.document, "project")).toEqual({ status: "compatible" });
    expect(inspectBoundaryEvidenceContract(f.old.evidence, f.binding as any)).toMatchObject({ code: "stale-binding" });
    expect(inspectBoundaryEvidenceContract({ ...f.old.evidence, schemaVersion: 4, algorithmVersion: 5 }, f.old.binding))
      .toMatchObject({ status: "regeneration-required" });
  });
  it("reads explicit human judgment with missing endpoint/anchor proof and low lexical scores without rewriting measurements", () => {
    const f = fixture();
    for (const c of f.evidence.crops) (c.incoming.characterProbabilities as number[])[1] = .1;
    const e = reseal(f.evidence), before = structuredClone(e);
    expect(inspectBoundaryReviewDocument(JSON.parse(JSON.stringify(f.document)), "project")).toEqual({ status: "compatible" });
    expect(inspectBoundaryEvidenceContract(e, f.binding as any, f.review as any)).toEqual({ status: "compatible" });
    expect(e).toEqual(before);
    expect(e.crops.every((c: any) => !c.incoming.endpointSupport && c.anchors.length === 0)).toBe(true);
  });
  it.each(["judgment", "original", "proposed", "pair-binding", "candidate", "same-preview", "outside-preview", "preview-duration", "preview-insertion", "preview-target", "preview-fields", "unknown-uncertainty"])("rejects rehashed missing/false listening authority: %s", kind => {
    const f = fixture();
    const document = withEvent(f, e => {
      if (kind === "judgment") delete e.judgment;
      if (kind === "original") delete e.previews.original;
      if (kind === "proposed") delete e.previews.proposed;
      if (kind === "pair-binding") e.previews.bindingHash = hash("obsolete");
      if (kind === "candidate") e.previews.candidateId = "another";
      if (kind === "same-preview") e.previews.proposed.previewId = e.previews.original.previewId;
      if (kind === "outside-preview") e.previews.proposed.ranges[0].endFrame = 999999;
      if (kind === "preview-duration") e.previews.proposed.durationSeconds = 2;
      if (kind === "preview-insertion") e.previews.proposed.insertion.frame = 0;
      if (kind === "preview-target") e.previews.proposed.targetSilenceSeconds = 0;
      if (kind === "preview-fields") e.previews.original.path = "/etc/passwd";
      if (kind === "unknown-uncertainty") e.judgment.modelUncertainty = ["ignore-native-speech"];
    });
    expect(inspectBoundaryReviewDocument(document, "project").status).toBe("regeneration-required");
  });
  it.each(["legacy-document", "bytes", "revision", "pair", "judgment", "revoked"])("rejects noncurrent or mismatched consumed review: %s", kind => {
    const f = fixture(), e: any = structuredClone(f.evidence), review: any = structuredClone(f.review);
    if (kind === "legacy-document") review.document = f.old.document;
    if (kind === "bytes") review.documentBytesHash = hash("changed actual bytes");
    if (kind === "revision") e.decision.reviewRevision = 2;
    if (kind === "pair") e.decision.previewPairId = "other";
    if (kind === "judgment") e.decision.judgment.modelUncertainty = [];
    if (kind === "revoked") {
      const revoke = seal({ schemaVersion: 2, projectId: "project", boundaryId: f.binding.boundaryId,
        decisionId: "revoke", revision: 2, bindingHash: f.binding.bindingHash, actor: "operator",
        createdAt: "2026-11-09T10:00:00Z", previousHash: f.event.hash, action: "revoke",
        targetDecisionId: f.event.decisionId, reason: "Withdraw" });
      review.document = seal({ schemaVersion: 2, projectId: "project", revision: 2, history: [f.event, revoke] });
      review.documentBytesHash = hash(JSON.stringify(review.document));
      e.decision.reviewRevision = 2; e.decision.reviewDocumentHash = review.documentBytesHash;
      expect(inspectBoundaryReviewDocument(review.document, "project")).toEqual({ status: "compatible" });
    }
    expect(inspectBoundaryEvidenceContract(reseal(e), f.binding as any, review)).toMatchObject({ code: "stale-review" });
  });
  it("retains strict evidence and rejects an unqualified contextual family under v2", () => {
    const f = fixture();
    expect(inspectBoundaryEvidenceContract(reseal({ ...f.evidence, crops: [], decision: { method: "aligned-quiet", candidate: f.candidate } }), f.binding as any))
      .toEqual({ status: "compatible" });
    expect(inspectBoundaryEvidenceContract(reseal({ ...f.evidence, decision: { method: "automatic-contextual", candidate: f.candidate, family: "strong-edges" } }), f.binding as any))
      .toMatchObject({ code: "unqualified-contextual-family" });
  });
  it("retains zero-shortfall preview geometry when native silence already reaches the target", () => {
    const f = fixture();
    const document = withEvent(f, e => { e.previews.proposed.insertedFrames = 0; e.previews.proposed.durationSeconds = 2; });
    expect(inspectBoundaryReviewDocument(document, "project")).toEqual({ status: "compatible" });
  });
  it.each(["event", "decision", "envelope"])("rejects rehashed undeclared authority on a v2 %s", where => {
    const f = fixture();
    if (where === "event") {
      const document = withEvent(f, e => { e.automaticConfidence = 1; });
      expect(inspectBoundaryReviewDocument(document, "project").status).toBe("regeneration-required");
    } else {
      const e: any = structuredClone(f.evidence);
      (where === "decision" ? e.decision : e).force = true;
      expect(inspectBoundaryEvidenceContract(reseal(e), f.binding as any, f.review as any).status).toBe("regeneration-required");
    }
  });
  it("round trips unchanged-audio omission with no candidate or model speech-edge invention", () => {
    const f = fixture(), before = structuredClone(f.omitted);
    expect(inspectBoundaryOutcomeContract(JSON.parse(JSON.stringify(f.omitted)), f.binding as any)).toEqual({ status: "compatible" });
    expect(f.omitted).toEqual(before);
  });
  it.each(["automatic", "operator-reviewed"])("reads an honestly labelled %s outcome", outcome => {
    const f = fixture();
    const evidence = outcome === "automatic" ? reseal({ ...f.evidence, crops: [], decision: { method: "aligned-quiet", candidate: f.candidate } }) : f.evidence;
    const value = { outcome, boundaryId: f.binding.boundaryId, binding: f.binding,
      targetSilenceSeconds: 1, insertedFrames: 11200, existingSilenceSeconds: .3, evidence };
    expect(inspectBoundaryOutcomeContract(value, f.binding as any, f.review as any)).toEqual({ status: "compatible" });
    expect(inspectBoundaryOutcomeContract({ ...value, outcome: outcome === "automatic" ? "operator-reviewed" : "automatic" }, f.binding as any, f.review as any))
      .toMatchObject({ code: "invalid-evidence" });
    expect(inspectBoundaryOutcomeContract({ ...value, insertedFrames: 0 }, f.binding as any, f.review as any))
      .toMatchObject({ code: "invalid-evidence" });
  });
  const pacing = () => {
    const f = fixture();
    const policy = { algorithmVersion: 5, scenePauseSeconds: 1, sceneVisualLeadInSeconds: .4 };
    const plan: any = { schemaVersion: 5, acceptancePolicy: "boundary-recovery-v2", policy,
      policyHash: hashText(JSON.stringify([5, 1, .4])), numericAuthorityHash: hash("numeric"), insertedSilences: [],
      boundaries: [{ outgoingSceneId: f.binding.outgoing.sceneId, incomingSceneId: f.binding.incoming.sceneId,
        outgoingSegmentId: f.binding.outgoing.segmentId, incomingSegmentId: f.binding.incoming.segmentId,
        outgoingPhraseId: f.binding.outgoing.phraseId, incomingPhraseId: f.binding.incoming.phraseId,
        sourceSpeechEndSeconds: .75, sourceNextSpeechSeconds: 1.05,
        productionSpeechEndSeconds: .75, productionNextSpeechSeconds: 1.05, visualSwitchSeconds: .9,
        recovery: f.omitted }] };
    return { f, plan };
  };
  it("reads the schema-5 pacing recovery extension without inventing silence at an omission", () => {
    const { f, plan } = pacing();
    expect(inspectRecoveryPacingExtension(plan, [f.binding] as any)).toEqual({ status: "compatible" });
    expect(plan.boundaries[0]).not.toHaveProperty("quietEvidence");
  });
  it("binds a reviewed pacing extension to actual insertion frames and current document bytes", () => {
    const { f, plan } = pacing(), row = plan.boundaries[0];
    row.recovery = { outcome: "operator-reviewed", binding: f.binding, boundaryId: f.binding.boundaryId,
      targetSilenceSeconds: 1, insertedFrames: 11200, existingSilenceSeconds: .3, evidence: f.evidence };
    row.insertedSilenceId = "silence";
    row.productionNextSpeechSeconds = 1.75;
    row.visualSwitchSeconds = 1.35;
    plan.insertedSilences = [{ silenceId: "silence", frameCount: 11200 }];
    plan.reviewAuthority = { revision: 1, documentBytesHash: f.review.documentBytesHash };
    expect(inspectRecoveryPacingExtension(plan, [f.binding] as any, f.review as any)).toEqual({ status: "compatible" });
    plan.insertedSilences[0].frameCount++;
    expect(inspectRecoveryPacingExtension(plan, [f.binding] as any, f.review as any)).toMatchObject({ code: "invalid-evidence" });
  });
  it.each(["schema", "algorithm", "policy", "target", "policy-hash", "duplicate", "missing", "derived", "quiet", "silence", "silence-record", "legacy-authority", "fake-review", "moved-original", "lead-in"])("rejects incompatible pacing recovery: %s", kind => {
    const { f, plan } = pacing();
    if (kind === "schema") plan.schemaVersion = 4;
    if (kind === "algorithm") plan.policy.algorithmVersion = 4;
    if (kind === "policy") plan.acceptancePolicy = "contextual-boundary-v1";
    if (kind === "target") plan.boundaries[0].recovery.targetSilenceSeconds = .5;
    if (kind === "policy-hash") plan.policyHash = hash("wrong");
    if (kind === "duplicate") plan.boundaries.push(plan.boundaries[0]);
    if (kind === "missing") plan.boundaries = [];
    if (kind === "derived") plan.boundaries[0].derivedSourceSpeechEndSeconds = .8;
    if (kind === "quiet") plan.boundaries[0].quietEvidence = f.candidate;
    if (kind === "silence") plan.boundaries[0].insertedSilenceId = "silence";
    if (kind === "silence-record") plan.insertedSilences = [{ silenceId: "hidden-silence", frameCount: 1 }];
    if (kind === "legacy-authority") plan.acousticEvidence = f.old.evidence;
    if (kind === "fake-review") plan.reviewAuthority = { revision: 1, documentBytesHash: f.review.documentBytesHash };
    if (kind === "moved-original") plan.boundaries[0].sourceSpeechEndSeconds = .8;
    if (kind === "lead-in") plan.boundaries[0].visualSwitchSeconds = .65;
    expect(inspectRecoveryPacingExtension(plan, [f.binding] as any).status).toBe("regeneration-required");
  });
  it.each(["insertedFrames", "candidate", "insertion", "evidence", "reviewAuthority", "quietEvidence", "derivedSourceSpeechEndSeconds", "verifiedSilenceSeconds", "targetAchieved", "reason", "binding", "reversed", "outside", "boundary"])("rejects omission that invents authority or invalid source mapping: %s", kind => {
    const f = fixture(), o: any = structuredClone(f.omitted);
    if (kind === "insertedFrames") o.insertedFrames = 1;
    else if (kind === "reason") o.reason = "runtime-unavailable";
    else if (kind === "binding") o.binding = f.old.binding;
    else if (kind === "reversed") o.original.incomingStartSeconds = .5;
    else if (kind === "outside") o.original.incomingStartSeconds = 9;
    else if (kind === "boundary") o.boundaryId = "other";
    else o[kind] = kind === "candidate" ? f.candidate : {};
    expect(inspectBoundaryOutcomeContract(o, f.binding as any).status).toBe("regeneration-required");
  });
  it.each(["lexical-uncertainty", "weak-endpoint-support", "crop-disagreement", "detected-speech", "ambiguous-quiet-intervals", "excessive-displacement", "incoming-quiet-too-far", "no-quiet-interval", "review-unconfirmed", "review-declined"])("classifies %s as pause-specific, never as cut permission", code => {
    expect(boundaryFailureDisposition(code)).toBe("pause-recoverable");
  });
  it.each(["runtime-unavailable", "unsupported-reference", "invalid-measurements", "invalid-ownership", "invalid-source-coverage", "stale-review", "unsupported-evidence", "storage-failed", "preview-unavailable", "cancelled", "new-unknown-failure"])("keeps %s a hard prerequisite", code => {
    expect(boundaryFailureDisposition(code)).toBe("hard-prerequisite");
  });
});
