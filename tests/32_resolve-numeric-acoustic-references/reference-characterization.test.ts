import { describe, expect, it } from "vitest";
import { spanTimelineFixture } from "../31_reconcile-anchored-caption-spans/span-timeline-fixtures.js";
import { createSpeechEdgeContexts } from "../../src/timeline/speech-edge-contexts.js";
import { sceneSpeechEdgeReference } from "../../src/timeline/scene-acoustic-boundaries.js";
import { matchSceneSpeechBoundaries } from "../../src/timeline/scene-speech-boundaries.js";
import { NumericAcousticReferenceError } from "../../src/timeline/timeline-acoustic-reference-groups.js";
import { numericCorrespondenceMatrix } from "./numeric-acceptance-matrix.js";

describe("current and legacy numeric request/expected-reference agreement", () => {
  it.each(numericCorrespondenceMatrix)("agrees on complete legacy expression reference: $id", row => {
    const f = spanTimelineFixture("We carefully counted exactly twelve.", "We carefully counted exactly twelve.");
    const measured = `${row.observed.text} Next thought.`, approved = `${row.approved.text} Next thought.`;
    const words = measured.split(" ").map((text, i) => ({ wordId: `raw-${i}`, text, startSeconds: i * .3, endSeconds: (i + 1) * .3, confidence: .73, provenance: "transcribed" as const }));
    const outgoing = words[words.length - 3], incoming = words[words.length - 2], durationSeconds = words.length * .3;
    const source = { ...f.inputs.narration.segments[0], text: approved, durationSeconds };
    const inputs = { ...f.inputs, narration: { ...f.inputs.narration, segments: [source] },
      speechTiming: { ...f.inputs.speechTiming, reconciliation: undefined, effectiveCaptionSegments: undefined,
        segments: [{ segmentId: "s", inputAudioHash: source.inputAudioHash, durationSeconds,
          phrases: [{ phraseId: "phrase", text: measured, startSeconds: 0, endSeconds: durationSeconds, confidence: .73, provenance: "transcribed" as const, words }] }] } };
    const before = structuredClone(inputs);
    const contexts = createSpeechEdgeContexts(inputs, [{ outgoingSceneId: "out", incomingSceneId: "in", outgoingSegmentId: "s", incomingSegmentId: "s",
      outgoingPhraseId: "phrase", incomingPhraseId: "phrase", outgoingWordId: outgoing.wordId, incomingWordId: incoming.wordId,
      sourceSpeechEndSeconds: outgoing.endSeconds, sourceNextSpeechSeconds: incoming.startSeconds }]);
    const numeric = contexts[0].crops[0].groups.find(g => g.referenceText === row.referenceText);
    expect(numeric).toBeDefined();
    for (const id of numeric!.wordIds) expect(sceneSpeechEdgeReference(inputs, "s", id)).toBe(row.referenceText);
    expect(inputs).toEqual(before);
  });
  it.each([false, true])("uses TWELVE from the established approved counterpart; legacy=%s", legacy => {
    const f = spanTimelineFixture("We carefully counted exactly twelve.", "We carefully counted exactly 12.");
    const inputs = legacy ? { ...f.inputs, speechTiming: { ...f.inputs.speechTiming, reconciliation: undefined, effectiveCaptionSegments: undefined } } : f.inputs;
    const before = structuredClone(f);
    const result = matchSceneSpeechBoundaries(inputs);
    expect(result.status).toBe("matched");
    if (result.status !== "matched") throw new Error(JSON.stringify(result));
    const boundary = result.boundaries[0];
    const contexts = createSpeechEdgeContexts(inputs, result.boundaries);
    expect(contexts[0].crops.every(c => c.groups.some(g => g.referenceText === "TWELVE" && g.wordIds.includes(boundary.outgoingWordId!)))).toBe(true);
    expect(sceneSpeechEdgeReference(inputs, boundary.outgoingSegmentId, boundary.outgoingWordId!)).toBe("TWELVE");
    expect(f).toEqual(before);
  });

  it.each(["12", "1989"])("returns source-bound pronunciation review for %s", text => {
    const f = spanTimelineFixture(`We carefully counted exactly ${text}.`, `We carefully counted exactly ${text}.`);
    const before = structuredClone(f), result = matchSceneSpeechBoundaries(f.inputs);
    if (result.status !== "matched") throw new Error(JSON.stringify(result));
    const b = result.boundaries[0];
    let error: any;
    try { createSpeechEdgeContexts(f.inputs, result.boundaries); } catch (e) { error = e; }
    expect(error?.issues).toContainEqual(expect.objectContaining({ code: "numeric-pronunciation-required", segmentId: "s", expression: text,
      expressionId: expect.any(String), sourceWordIds: [b.outgoingWordId], bindingHash: expect.stringMatching(/^sha256:/) }));
    expect(error.issues[0]).not.toHaveProperty("sceneId");
    expect(sceneSpeechEdgeReference(f.inputs, b.outgoingSegmentId, b.outgoingWordId!)).toBeUndefined();
    expect(f).toEqual(before);
  });

  it.each([false, true])("feeds identical plan-bound year speech to request and expected lookup; legacy=%s", legacy => {
    const f = spanTimelineFixture("We carefully counted exactly 1989.", "We carefully counted exactly 1989.");
    const source = legacy ? { ...f.inputs, speechTiming: { ...f.inputs.speechTiming, reconciliation: undefined, effectiveCaptionSegments: undefined } } : f.inputs;
    const matched = matchSceneSpeechBoundaries(source);
    if (matched.status !== "matched") throw new Error(JSON.stringify(matched));
    const b = matched.boundaries[0];
    let failure: NumericAcousticReferenceError | undefined;
    try { createSpeechEdgeContexts(source, matched.boundaries); } catch (e) { if (e instanceof NumericAcousticReferenceError) failure = e; else throw e; }
    const issue = failure!.issues.find(i => i.code === "numeric-pronunciation-required")!;
    const authority = { kind: "speech-plan" as const, schemaVersion: 1 as const, policy: "english-numeric-speech-v1" as const,
      authorityId: "plan", expressionId: issue.expressionId!, bindingHash: issue.bindingHash, spokenText: "nineteen eighty nine", interpretation: { numberMode: "year" as const } };
    const inputs = { ...source, numericSpeechAuthorities: { s: [authority] } };
    const before = structuredClone(inputs), contexts = createSpeechEdgeContexts(inputs, matched.boundaries);
    expect(contexts[0].crops.every(c => c.groups.some(g => g.wordIds.includes(b.outgoingWordId!) && g.referenceText === "NINETEEN EIGHTY NINE"))).toBe(true);
    expect(sceneSpeechEdgeReference(inputs, "s", b.outgoingWordId!)).toBe("NINETEEN EIGHTY NINE");
    expect(inputs).toEqual(before);
    const stale = { ...inputs, numericSpeechAuthorities: { s: [{ ...authority, bindingHash: "stale" }] } };
    expect(() => createSpeechEdgeContexts(stale, matched.boundaries)).toThrow(NumericAcousticReferenceError);
    expect(sceneSpeechEdgeReference(stale, "s", b.outgoingWordId!)).toBeUndefined();
  });

  it("keeps removed recognition in both references and rejects partial current support", () => {
    const f = spanTimelineFixture("We carefully watched the bright stars.", "We carefully watched the extra bright stars.");
    const matched = matchSceneSpeechBoundaries(f.inputs);
    if (matched.status !== "matched") throw new Error(JSON.stringify(matched));
    const proof = f.inputs.speechTiming.reconciliation!;
    if (proof.schemaVersion !== 2) throw new Error("Expected current proof");
    const removal = proof.replacements.find(r => !r.approvedText)!;
    const contexts = createSpeechEdgeContexts(f.inputs, matched.boundaries);
    expect(contexts[0].crops.some(c => c.groups.some(g => g.referenceText === "EXTRA" && g.wordIds.includes(removal.sourceWordIds[0])))).toBe(true);
    expect(sceneSpeechEdgeReference(f.inputs, "s", removal.sourceWordIds[0])).toBe("EXTRA");
    const changed = structuredClone(f.inputs);
    const unit = changed.speechTiming.effectiveCaptionSegments![0].units.find(u => u.sourceWordIds.length)!;
    (unit as { endSeconds: number }).endSeconds -= .1;
    expect(() => createSpeechEdgeContexts(changed, matched.boundaries)).toThrow(/inconsistent|support/i);
    expect(sceneSpeechEdgeReference(changed, "s", unit.sourceWordIds[0])).toBeUndefined();
  });
});
