import { describe, expect, it } from "vitest";
import { parseNumericSpeech, NUMERIC_SPEECH_POLICY } from "../../src/shared/numeric-speech.js";
import { createSpeechEdgeContexts } from "../../src/timeline/speech-edge-contexts.js";
import { sceneSpeechEdgeBindingHash, hashSceneSpeechEdgeEvidence, isSceneSpeechEdgeEvidence,
  sceneSpeechEdgeModel, sceneSpeechEdgeRuntime, validateSceneSpeechEdgeEvidence } from "../../src/timeline/scene-acoustic-boundaries.js";
import { resolveTimelineAcousticReferenceGroups } from "../../src/timeline/timeline-acoustic-reference-groups.js";
import { matchSceneSpeechBoundaries } from "../../src/timeline/scene-speech-boundaries.js";
import { spanTimelineFixture } from "../31_reconcile-anchored-caption-spans/span-timeline-fixtures.js";
import { reconcileScriptSpeechTiming, resolveReconciledSpeechTiming } from "../../src/narration/script-word-reconciliation.js";
import { serializeSpeechTiming } from "../../src/narration/speech-timing.js";

function boundFixture() {
  const { inputs, raw } = spanTimelineFixture("We carefully counted exactly 1989.", "We carefully counted exactly 1989.");
  const missing = resolveTimelineAcousticReferenceGroups(inputs);
  if (missing.status !== "blocked") throw new Error("Expected pronunciation review");
  const issue = missing.issues.find(i => i.expression === "1989")!;
  const authority = { schemaVersion: 1 as const, kind: "existing-audio-choice" as const,
    policy: NUMERIC_SPEECH_POLICY, expressionId: issue.expressionId!, bindingHash: issue.bindingHash,
    authorityId: "choice-1", revision: 1, listeningConfirmed: true as const,
    spokenText: "nineteen eighty nine", interpretation: { numberMode: "year" as const } };
  const current = { ...inputs, numericSpeechAuthorities: { s: [authority] } };
  const matched = matchSceneSpeechBoundaries(current);
  if (matched.status !== "matched") throw new Error(JSON.stringify(matched));
  return { inputs: current, raw, authority, boundaries: matched.boundaries };
}

describe("bounded identity and complete production reference authority", () => {
  it("uses fixed-length occurrence IDs even in long source segments", () => {
    const text = "ordinary surrounding words ".repeat(1000) + "12 apples then 12 pears";
    const options = { policy: NUMERIC_SPEECH_POLICY, sourceId: "segment" };
    const expressions = parseNumericSpeech(text, options).expressions;
    expect(expressions).toHaveLength(2);
    expect(expressions.every(e => /^numeric-expression-v1:[a-f0-9]{64}$/.test(e.expressionId))).toBe(true);
    expect(expressions[0].expressionId).not.toBe(expressions[1].expressionId);
    expect(parseNumericSpeech(text, options)).toEqual(parseNumericSpeech(text, options));
    expect(parseNumericSpeech("changed " + text, options).expressions[0].expressionId).not.toBe(expressions[0].expressionId);
    expect(parseNumericSpeech(text, { ...options, sourceId: "other" }).expressions[0].expressionId).not.toBe(expressions[0].expressionId);
  });

  it.each(["revision", "provenance"])("binds changed %s even when reference words/audio/display stay identical", change => {
    const f = boundFixture(), before = structuredClone(f.inputs);
    const changed = { ...f.inputs, numericSpeechAuthorities: { s: [{ ...f.authority,
      ...(change === "revision" ? { revision: 2 } : { authorityId: "choice-2" }) }] } };
    const left = createSpeechEdgeContexts(f.inputs, f.boundaries), right = createSpeechEdgeContexts(changed, f.boundaries);
    expect(right[0].crops[0].groups).toEqual(left[0].crops[0].groups);
    expect(right[0].crops[0].contextHash).not.toBe(left[0].crops[0].contextHash);
    expect(sceneSpeechEdgeBindingHash(changed, f.boundaries)).not.toBe(sceneSpeechEdgeBindingHash(f.inputs, f.boundaries));
    expect(f.inputs).toEqual(before);
  });

  it("carries all policies and original group ownership in the current context snapshot", () => {
    const f = boundFixture();
    const contexts = createSpeechEdgeContexts(f.inputs, f.boundaries);
    const snapshot = contexts[0].referenceAuthority;
    expect(snapshot).toMatchObject({ schemaVersion: 1, normalizationPolicy: NUMERIC_SPEECH_POLICY,
      referencePolicy: "numeric-acoustic-reference-v1", candidatePolicy: "numeric-lexical-candidates-v1",
      encoderPolicy: "english-acoustic-nfkd-v1", authorityHash: expect.stringMatching(/^sha256:/) });
    expect(snapshot.groups).toContainEqual(expect.objectContaining({ segmentId: "s",
      selections: [expect.objectContaining({ expressionId: f.authority.expressionId,
        provenance: "existing-audio-choice", authorities: [f.authority] })],
      sourceWordIds: expect.any(Array), sourcePhraseIds: expect.any(Array), approvedRange: expect.any(Object) }));
  });

  it("validates current evidence with complete authority and rejects self-rehashed policy/group/revision tampering", () => {
    const f = boundFixture(), contexts = createSpeechEdgeContexts(f.inputs, f.boundaries);
    const referenceAuthority = contexts[0].referenceAuthority;
    const endpoint = (segmentId: string, wordId: string) => {
      const group = referenceAuthority.groups.find(g => g.segmentId === segmentId && g.sourceWordIds.includes(wordId))!;
      return { wordId, referenceText: group.referenceText, startSeconds: group.startSeconds, endSeconds: group.endSeconds,
        characterProbabilities: Array(group.referenceText.replaceAll(" ", "").length).fill(.99) };
    };
    const base = { schemaVersion: 2 as const, algorithmVersion: 3 as const,
      bindingHash: sceneSpeechEdgeBindingHash(f.inputs, f.boundaries), model: sceneSpeechEdgeModel, runtime: sceneSpeechEdgeRuntime,
      referenceAuthority, boundaries: f.boundaries.map((b, i) => ({ outgoingSceneId: b.outgoingSceneId, incomingSceneId: b.incomingSceneId,
        crops: contexts[i].crops.map(c => ({ paddingSeconds: c.paddingSeconds, contextHash: c.contextHash,
          outgoing: endpoint(b.outgoingSegmentId, b.outgoingWordId!), incoming: endpoint(b.incomingSegmentId, b.incomingWordId!) })) })) };
    const evidence = { ...base, evidenceHash: hashSceneSpeechEdgeEvidence(base) };
    expect(isSceneSpeechEdgeEvidence(evidence)).toBe(true);
    expect(validateSceneSpeechEdgeEvidence(evidence, f.inputs, f.boundaries)).toBe(true);
    const malformed = { ...base, referenceAuthority: {} };
    expect(isSceneSpeechEdgeEvidence({ ...malformed, evidenceHash: hashSceneSpeechEdgeEvidence(malformed as any) })).toBe(false);
    for (const change of ["policy", "ownership", "revision", "version"]) {
      const tampered: any = structuredClone(base);
      if (change === "policy") tampered.referenceAuthority.candidatePolicy = "unknown";
      if (change === "ownership") tampered.referenceAuthority.groups[0].sourceWordIds = ["other"];
      if (change === "revision") tampered.referenceAuthority.groups.find((g: any) => g.selections.length).selections[0].authorities[0].revision++;
      if (change === "version") tampered.referenceAuthority.schemaVersion = 99;
      expect(validateSceneSpeechEdgeEvidence({ ...tampered, evidenceHash: hashSceneSpeechEdgeEvidence(tampered as any) }, f.inputs, f.boundaries)).toBe(false);
    }
    const changed = { ...f.inputs, numericSpeechAuthorities: { s: [{ ...f.authority, revision: 2 }] } };
    expect(validateSceneSpeechEdgeEvidence(evidence, changed, f.boundaries)).toBe(false);
    // A legacy envelope cannot discard the reference snapshot to authorize a current choice.
    const { referenceAuthority: _authority, ...legacy } = base;
    const old = { ...legacy, schemaVersion: 1 as const, algorithmVersion: 2 as const };
    expect(isSceneSpeechEdgeEvidence({ ...old, evidenceHash: hashSceneSpeechEdgeEvidence(old) })).toBe(true);
    expect(validateSceneSpeechEdgeEvidence({ ...old, evidenceHash: hashSceneSpeechEdgeEvidence(old) }, f.inputs, f.boundaries)).toBe(false);
  });

  it("replays numeric correction authority against current readers without upgrading legacy history on read", () => {
    const f = boundFixture();
    const request = { timing: f.raw, approvedSegments: f.inputs.narration.segments.map(s => ({ segmentId: s.segmentId, text: s.text })),
      numericSpeech: { authorities: f.inputs.numericSpeechAuthorities } };
    const resolved = reconcileScriptSpeechTiming(request);
    expect(resolved.status).toBe("resolved");
    if (resolved.status !== "resolved") throw new Error(JSON.stringify(resolved));
    expect(resolved.timing.reconciliation).toMatchObject({ schemaVersion: 3, algorithmVersion: 4,
      numericAuthority: { normalizationPolicy: NUMERIC_SPEECH_POLICY, referencePolicy: "numeric-acoustic-reference-v1",
        candidatePolicy: "numeric-lexical-candidates-v1", groups: expect.any(Array) } });
    expect(resolved.timing.segments).toEqual(f.raw.segments);
    const before = serializeSpeechTiming(resolved.timing);
    expect(resolveReconciledSpeechTiming({ ...request, timing: JSON.parse(before) })).toEqual(resolved);
    expect(serializeSpeechTiming(resolved.timing)).toBe(before);
    const changed = { ...request, timing: resolved.timing, numericSpeech: { authorities: { s: [{ ...f.authority, revision: 2 }] } } };
    expect(resolveReconciledSpeechTiming(changed).status).toBe("blocked");
    expect(resolveReconciledSpeechTiming({ ...request, timing: resolved.timing, numericSpeech: undefined }).status).toBe("blocked");
    for (const mutation of ["policy", "range", "ids", "wording", "revision", "raw", "schema"]) {
      const timing = JSON.parse(before), proof = timing.reconciliation;
      const group = proof.numericAuthority.groups.find((g: any) => g.selections.length);
      if (mutation === "policy") proof.numericAuthority.normalizationPolicy = "unknown";
      if (mutation === "range") group.approvedRange.start++;
      if (mutation === "ids") group.sourceWordIds = ["wrong"];
      if (mutation === "wording") group.selections[0].spokenText = "thirteen";
      if (mutation === "revision") group.selections[0].authorities[0].revision++;
      if (mutation === "raw") timing.segments[0].phrases[0].words[0].confidence = .01;
      if (mutation === "schema") proof.schemaVersion = 99;
      expect(resolveReconciledSpeechTiming({ ...request, timing }).status).toBe("blocked");
    }
    const legacy = { ...f.raw, reconciliation: f.inputs.speechTiming.reconciliation };
    const legacyBytes = serializeSpeechTiming(legacy);
    const read = resolveReconciledSpeechTiming({ ...request, timing: legacy });
    expect(read.status).toBe("resolved");
    if (read.status === "resolved") expect(read.timing.reconciliation?.schemaVersion).toBe(2);
    expect(serializeSpeechTiming(legacy)).toBe(legacyBytes);
  });
});
