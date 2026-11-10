import { describe, expect, it } from "vitest";
import { hashText } from "../../src/schemas/manifest-serialization.js";
import { inspectBoundaryOutcomeContract, inspectRecoveryPacingExtension } from "../../src/timeline/boundary-contract-validation.js";
import { legacyFixture, hash } from "./fixtures/recovery-contract-fixture.js";

function fixture(editorialSeconds: number) {
    const old = legacyFixture();
    const { bindingHash: _, ...oldBinding } = old.binding;
    const base = { ...oldBinding, acceptancePolicy: "boundary-recovery-v2", evidenceAlgorithm: 5 };
    const binding = { ...base, bindingHash: hash(base) };
    const segmentId = binding.outgoing.segmentId, sampleRate = 16000;
    const candidateBase = { bindingHash: binding.bindingHash,
      quietRanges: [{ segmentId, startFrame: 12000, endFrame: 21920 }],
      insertion: { segmentId, frame: 16960 }, outgoingEndSeconds: .75,
      incomingStartSeconds: 1.37, evidenceHash: hash("strict full-gap observations") };
    const candidate = { ...candidateBase, candidateId: hash(candidateBase) };
    const evidenceBase = { schemaVersion: 4, algorithmVersion: 5, binding, crops: [],
      decision: { method: "aligned-quiet", candidate } };
    const insertedFrames = Math.max(0, Math.ceil((1 - .62 - editorialSeconds) * sampleRate - 1e-7));
    const nextSpeech = 1.37 + editorialSeconds + insertedFrames / sampleRate;
    const plan = { schemaVersion: 5, acceptancePolicy: "boundary-recovery-v2",
      policy: { algorithmVersion: 5, scenePauseSeconds: 1, sceneVisualLeadInSeconds: .4 },
      policyHash: hashText(JSON.stringify([5, 1, .4])), numericAuthorityHash: hash("numeric"),
      editorialIntervals: editorialSeconds ? [{ kind: "pause", spanId: "editorial-pause", reason: "editorial",
        afterSceneId: binding.outgoing.sceneId, afterRangeId: "outgoing-range", durationSeconds: editorialSeconds,
        startSeconds: 1.06, endSeconds: 1.06 + editorialSeconds }] : [],
      insertedSilences: insertedFrames ? [{ silenceId: "policy-silence", frameCount: insertedFrames,
        sampleRate, channels: 1, afterRangeId: "outgoing-range",
        startSeconds: 1.06 + editorialSeconds, endSeconds: 1.06 + editorialSeconds + insertedFrames / sampleRate }] : [],
      boundaries: [{ outgoingSceneId: binding.outgoing.sceneId, incomingSceneId: binding.incoming.sceneId,
        outgoingSegmentId: segmentId, incomingSegmentId: segmentId,
        outgoingPhraseId: binding.outgoing.phraseId, incomingPhraseId: binding.incoming.phraseId,
        sourceSpeechEndSeconds: .75, sourceNextSpeechSeconds: 1.37,
        productionSpeechEndSeconds: .75, productionNextSpeechSeconds: nextSpeech,
        visualSwitchSeconds: nextSpeech - Math.min(.4, (nextSpeech - .75) / 2),
        ...(insertedFrames ? { insertedSilenceId: "policy-silence" } : {}),
        recovery: { outcome: "automatic", boundaryId: binding.boundaryId, binding,
          targetSilenceSeconds: 1, insertedFrames, existingSilenceSeconds: .62,
          evidence: { ...evidenceBase, evidenceHash: hash(evidenceBase) } } }] };

    return { plan, binding, insertedFrames };
}

describe("recovery pacing preserves explicit editorial silence accounting", () => {
  it.each([0, .1, .5])("counts a %s-second editorial interval before adding policy silence", editorialSeconds => {
    const { plan, binding, insertedFrames } = fixture(editorialSeconds);
    // The portable reader does not prove native safety or full source coverage.
    // This checks the existing total-silence rule at its new public contract.
    expect(inspectRecoveryPacingExtension(plan, [binding] as any)).toEqual({ status: "compatible" });
    expect(plan.boundaries[0].recovery.existingSilenceSeconds).toBe(.62);
    expect(plan.boundaries[0].recovery.insertedFrames).toBe(insertedFrames);
  });
  it.each(["missing", "unrelated", "duplicate", "overlap", "negative", "nonfinite", "duration", "outside-gap", "malformed"])("rejects false editorial credit: %s", kind => {
    const { plan, binding } = fixture(.5);
    const value: any = structuredClone(plan), interval = value.editorialIntervals[0];
    if (kind === "missing") value.editorialIntervals = [];
    if (kind === "unrelated") interval.afterSceneId = "another-scene";
    if (kind === "duplicate") value.editorialIntervals.push({ ...interval });
    if (kind === "overlap") value.editorialIntervals.push({ ...interval, spanId: "overlapping" });
    if (kind === "negative") interval.durationSeconds = -.5;
    if (kind === "nonfinite") interval.durationSeconds = Infinity;
    if (kind === "duration") interval.endSeconds += .1;
    if (kind === "outside-gap") { interval.startSeconds += 5; interval.endSeconds += 5; }
    if (kind === "malformed") value.editorialIntervals = {};
    expect(inspectRecoveryPacingExtension(value, [binding] as any)).toMatchObject({ code: "invalid-evidence" });
  });
  it("standalone outcomes require explicit valid accounting context", () => {
    const { plan, binding } = fixture(.5), outcome = plan.boundaries[0].recovery;
    expect(inspectBoundaryOutcomeContract(outcome, binding as any)).toMatchObject({ code: "invalid-evidence" });
    expect(inspectBoundaryOutcomeContract(outcome, binding as any, undefined, { editorialSilenceSeconds: .5 }))
      .toEqual({ status: "compatible" });
    for (const editorialSilenceSeconds of [-1, NaN, Infinity])
      expect(inspectBoundaryOutcomeContract(outcome, binding as any, undefined, { editorialSilenceSeconds }))
        .toMatchObject({ code: "invalid-evidence" });
  });
});
