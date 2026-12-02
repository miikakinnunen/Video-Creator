import { describe, expect, it, vi } from "vitest";
import { resolveAcousticReferenceGroups, type AcousticReferenceInput } from "../../src/timeline/numeric-acoustic-references.js";
import { createSpeechEdgeContexts } from "../../src/timeline/speech-edge-contexts.js";
import { sceneSpeechEdgeReference, sceneSpeechEdgeBindingHash, hashSceneSpeechEdgeEvidence,
  sceneSpeechEdgeModel, sceneSpeechEdgeRuntime, validateSceneSpeechEdgeEvidence, resolveSceneAcousticBoundary } from "../../src/timeline/scene-acoustic-boundaries.js";
import { prepareOriginalSpeechEvidence } from "../../src/timeline/original-speech-evidence.js";
import { createSceneSpeechEdgeProvider } from "../../src/timeline/scene-speech-edge-provider.js";
import { spanTimelineFixture } from "../31_reconcile-anchored-caption-spans/span-timeline-fixtures.js";
import { measuredTiming } from "../31_reconcile-anchored-caption-spans/fixtures.js";
import { matchSceneSpeechBoundaries } from "../../src/timeline/scene-speech-boundaries.js";
import { reconcileScriptSpeechTiming, resolveReconciledSpeechTiming } from "../../src/narration/script-word-reconciliation.js";
import { reconcileScriptSpeechTimingV3 } from "../../src/narration/script-word-reconciliation-v3.js";
import { matchPacingLexicalUnits } from "../../src/shared/speech-lexical-equivalence.js";
import { createHash } from "node:crypto";
import { hashText } from "../../src/schemas/manifest-serialization.js";
import { canonicalIdentity } from "../../src/visual-materialization/scene-image-authority.js";

function source(text: string): AcousticReferenceInput {
  return { segmentId: "actual-segment", approvedText: text, inputAudioHash: "audio", rawTimingHash: "raw", durationSeconds: 1,
    sourceWords: [{ wordId: "original-word", phraseId: "original-phrase", text, startSeconds: .1, endSeconds: .8 }],
    groups: [{ groupId: "original-group", displayText: text, approvedRange: { start: 0, end: text.length },
      sourceWordIds: ["original-word"], sourcePhraseIds: ["original-phrase"], startSeconds: .1, endSeconds: .8 }] };
}

describe("complete model reference encoding", () => {
  it("reports original observed spelling separately from corrected effective boundary wording", () => {
    const f = spanTimelineFixture("We carefully watched exactly Schrödinger.", "We carefully watched exactly Schrodinger.");
    const original = prepareOriginalSpeechEvidence({ projectId: f.raw.projectId, timing: f.resolved.timing,
      segments: f.inputs.narration.segments.map(s => ({ segmentId: s.segmentId, text: s.text,
        inputAudioHash: s.inputAudioHash, durationSeconds: s.durationSeconds })) });
    if (original.status !== "ready") throw new Error(original.message);
    const inputs = { ...f.inputs, speechTiming: { ...f.inputs.speechTiming, originalEvidence: original.evidence,
      segments: f.resolved.segments } };
    const matched = matchSceneSpeechBoundaries(inputs);
    if (matched.status !== "matched") throw new Error(JSON.stringify(matched));
    const contexts = createSpeechEdgeContexts(inputs, matched.boundaries);
    const word = (segmentId: string, wordId: string, weak: boolean) => {
      const g = contexts[0].referenceAuthority.groups.find(g => g.segmentId === segmentId && g.sourceWordIds.includes(wordId))!;
      const probabilities = Array(g.referenceText.replaceAll(" ", "").length).fill(.99);
      if (weak) probabilities[3] = .1;
      return { wordId, referenceText: g.referenceText, startSeconds: g.startSeconds, endSeconds: g.endSeconds, characterProbabilities: probabilities };
    };
    const base = { schemaVersion: 2 as const, algorithmVersion: 3 as const, bindingHash: sceneSpeechEdgeBindingHash(inputs, matched.boundaries),
      referenceAuthority: contexts[0].referenceAuthority, model: sceneSpeechEdgeModel, runtime: sceneSpeechEdgeRuntime,
      boundaries: matched.boundaries.map((b, i) => ({ outgoingSceneId: b.outgoingSceneId, incomingSceneId: b.incomingSceneId,
        crops: contexts[i].crops.map(c => ({ paddingSeconds: c.paddingSeconds, contextHash: c.contextHash,
          outgoing: word(b.outgoingSegmentId, b.outgoingWordId!, true), incoming: word(b.incomingSegmentId, b.incomingWordId!, false) })) })) };
    expect(resolveSceneAcousticBoundary({ inputs, boundaries: matched.boundaries, boundary: matched.boundaries[0], quietRuns: [],
      evidence: { ...base, evidenceHash: hashSceneSpeechEdgeEvidence(base) } })).toMatchObject({ status: "blocked",
      issues: expect.arrayContaining([expect.objectContaining({ boundaryDiagnostic: expect.objectContaining({
        affected: [expect.objectContaining({ observedText: "Schrodinger.", effectiveText: "Schrödinger." })],
      }) })]) });
  });
  it("keeps current marked words indivisible without changing historical correspondence", () => {
    const input = { approvedText: "q\u0301ara twelve", measuredTexts: ["q\u0301ara", "12"], protectedEdges: new Set<number>() };
    expect(matchPacingLexicalUnits({ ...input, numericPolicy: "english-numeric-speech-v1" })).toEqual({ status: "matched",
      units: [{ from: 0, to: 1, endsGroup: true }, { from: 1, to: 2, endsGroup: true }] });
    expect(matchPacingLexicalUnits(input)).toEqual({ status: "matched",
      units: [{ from: 0, to: 2, endsGroup: true }, { from: 2, to: 3, endsGroup: true }] });
    // Acoustic accent folding never expands the reviewed semantic equivalence list.
    expect(matchPacingLexicalUnits({ ...input, measuredTexts: ["qara", "12"], numericPolicy: "english-numeric-speech-v1" }).status).toBe("blocked");
  });

  it.each([
    ["q\u0301ara", "14edb6bee0214cacf99cc9a008cbd7b59d24c37e9a382e2eaba91156660cef4c"],
    ["Schrödinger", "ce6560f509dc33fca5a46c55ec835802b860e2f71e1363d8aa723bd58b8976d1"],
    ["Schro\u0308dinger", "606d17effb613cdd5b12ade6f750473e91e4b614b41147db06f0b2b4725f5b33"],
  ])("preserves the captured historical 2/3 output for %s", (name, hash) => {
    const text = `We carefully watched exactly ${name}. We remember someone who cannot repay it in that moment.`;
    const approvedSegments = [{ segmentId: "s", text }];
    const historical = reconcileScriptSpeechTimingV3({ timing: measuredTiming(text), approvedSegments }, { bundleMeasuredSubstitutions: true });
    if (historical.status !== "resolved") throw new Error(JSON.stringify(historical));
    const saved = JSON.stringify(historical.timing);
    expect(createHash("sha256").update(saved).digest("hex")).toBe(hash);
    expect(resolveReconciledSpeechTiming({ timing: JSON.parse(saved), approvedSegments })).toEqual(historical);
  });

  it.each(["q\u0301ara", "Schrödinger", "Schro\u0308dinger", "D’Árcy"])("encodes %s without splitting a marked lexical unit", text => {
    const input = source(text), before = structuredClone(input);
    const referenceText = text.normalize("NFKD").replace(/\p{M}/gu, "").toUpperCase().replaceAll("’", "'");
    expect(resolveAcousticReferenceGroups(input)).toMatchObject({ status: "resolved", groups: [expect.objectContaining({
      referenceText, displayText: text, sourceWordIds: ["original-word"], sourcePhraseIds: ["original-phrase"], startSeconds: .1, endSeconds: .8,
    })] });
    expect(input).toEqual(before);
  });

  it.each(["hello 猫 world", "hello Ж world", "…", "\u0301"])("blocks unsupported or empty %s with complete source identity", text => {
    const input = source(text), before = structuredClone(input);
    expect(resolveAcousticReferenceGroups(input)).toMatchObject({ status: "blocked", issues: [expect.objectContaining({
      code: "numeric-expression-unsupported", segmentId: input.segmentId, groupId: "original-group", expression: text,
      range: { start: 0, end: text.length }, sourceWordIds: ["original-word"], sourcePhraseIds: ["original-phrase"], startSeconds: .1, endSeconds: .8,
    })] });
    expect(input).toEqual(before);
  });

  it.each(["q\u0301ara", "Schrödinger", "Schro\u0308dinger"])("shares %s between current requests, expected references and cache validation", async name => {
    const f = spanTimelineFixture(`We carefully watched exactly ${name}.`, `We carefully watched exactly ${name}.`);
    const current = reconcileScriptSpeechTiming({ timing: f.raw,
      approvedSegments: f.inputs.narration.segments.map(s => ({ segmentId: s.segmentId, text: s.text })), numericSpeech: {} });
    if (current.status !== "resolved") throw new Error(JSON.stringify(current));
    expect(current.timing.reconciliation).toMatchObject({ schemaVersion: 3, algorithmVersion: 4 });
    expect(current.timing.segments).toEqual(f.raw.segments);
    const inputs = { ...f.inputs, speechTiming: { ...f.inputs.speechTiming, reconciliation: current.timing.reconciliation,
      effectiveCaptionSegments: current.effectiveSegments } };
    const before = structuredClone(inputs), matched = matchSceneSpeechBoundaries(inputs);
    if (matched.status !== "matched") throw new Error(JSON.stringify(matched));
    const contexts = createSpeechEdgeContexts(inputs, matched.boundaries);
    const expected = name.normalize("NFKD").replace(/\p{M}/gu, "").toUpperCase();
    const boundary = matched.boundaries[0];
    expect(sceneSpeechEdgeReference(inputs, boundary.outgoingSegmentId, boundary.outgoingWordId!)).toBe(expected);
    expect(contexts[0].referenceAuthority.encoderPolicy).toBe("english-acoustic-nfkd-v1");
    for (const crop of contexts[0].crops) expect(crop.groups).toContainEqual({ segmentId: boundary.outgoingSegmentId,
      wordIds: [boundary.outgoingWordId], referenceText: expected });
    const word = (segmentId: string, wordId: string) => {
      const g = contexts[0].referenceAuthority.groups.find(g => g.segmentId === segmentId && g.sourceWordIds.includes(wordId))!;
      return { wordId, referenceText: g.referenceText, startSeconds: g.startSeconds, endSeconds: g.endSeconds,
        characterProbabilities: Array(g.referenceText.replaceAll(" ", "").length).fill(.99) };
    };
    const base = { schemaVersion: 2 as const, algorithmVersion: 3 as const, bindingHash: sceneSpeechEdgeBindingHash(inputs, matched.boundaries),
      referenceAuthority: contexts[0].referenceAuthority, model: sceneSpeechEdgeModel, runtime: sceneSpeechEdgeRuntime,
      boundaries: matched.boundaries.map((b, i) => ({ outgoingSceneId: b.outgoingSceneId, incomingSceneId: b.incomingSceneId,
        crops: contexts[i].crops.map(c => ({ paddingSeconds: c.paddingSeconds, contextHash: c.contextHash,
          outgoing: word(b.outgoingSegmentId, b.outgoingWordId!), incoming: word(b.incomingSegmentId, b.incomingWordId!) })) })) };
    expect(validateSceneSpeechEdgeEvidence({ ...base, evidenceHash: hashSceneSpeechEdgeEvidence(base) }, inputs, matched.boundaries)).toBe(true);
    const execute = vi.fn();
    const cached = { ...base, evidenceHash: hashSceneSpeechEdgeEvidence(base) };
    expect(await createSceneSpeechEdgeProvider({ projectPath: "/tmp", executor: { execute }, readCachedEvidence: async () => cached })
      .verify({ inputs, boundaries: matched.boundaries, bindingHash: base.bindingHash })).toEqual({ status: "verified", evidence: cached });
    expect(execute).not.toHaveBeenCalled();
    const stale = structuredClone(base);
    stale.boundaries[0].crops[0].outgoing.referenceText = "Q ARA";
    stale.boundaries[0].crops[0].outgoing.characterProbabilities = Array(4).fill(.99);
    expect(validateSceneSpeechEdgeEvidence({ ...stale, evidenceHash: hashSceneSpeechEdgeEvidence(stale) }, inputs, matched.boundaries)).toBe(false);
    expect(resolveReconciledSpeechTiming({ timing: current.timing,
      approvedSegments: inputs.narration.segments.map(s => ({ segmentId: s.segmentId, text: s.text })), numericSpeech: {} })).toEqual(current);
    const oldTiming = structuredClone(current.timing), oldProof = oldTiming.reconciliation!;
    if (oldProof.schemaVersion !== 3) throw new Error("Expected current numeric authority");
    const oldReference = oldProof.numericAuthority.groups.find(g => g.referenceText === expected)!;
    (oldReference as { referenceText: string }).referenceText = "Q ARA";
    const { authorityHash: _hash, ...oldAuthority } = oldProof.numericAuthority;
    (oldProof.numericAuthority as { authorityHash: string }).authorityHash = hashText(canonicalIdentity(oldAuthority));
    const oldBytes = JSON.stringify(oldTiming);
    expect(resolveReconciledSpeechTiming({ timing: oldTiming,
      approvedSegments: inputs.narration.segments.map(s => ({ segmentId: s.segmentId, text: s.text })), numericSpeech: {} }))
      .toMatchObject({ status: "blocked", issues: [{ code: "numeric-choice-stale" }] });
    expect(JSON.stringify(oldTiming)).toBe(oldBytes);
    expect(inputs).toEqual(before);
  });

  it("reports a later unsupported word before consulting cache, model files or worker", async () => {
    const f = spanTimelineFixture("We carefully watched bright stars.", "We carefully watched bright stars.");
    const matched = matchSceneSpeechBoundaries(f.inputs);
    if (matched.status !== "matched") throw new Error(JSON.stringify(matched));
    const inputs = structuredClone(f.inputs);
    // Preserve current validated effective/raw ownership; change a later word in
    // the same input representation, without assigning it to the first boundary.
    const last = inputs.speechTiming.segments[0].phrases!.at(-1)!.words!.at(-1)!;
    (inputs.narration.segments[0] as { text: string }).text = inputs.narration.segments[0].text.replace("moment.", "猫.");
    (last as { text: string }).text = "猫.";
    const proof = inputs.speechTiming.reconciliation!;
    if (proof.schemaVersion !== 2 && proof.schemaVersion !== 3) throw new Error("Expected effective support");
    for (const segment of [proof.effectiveSegments[0], inputs.speechTiming.effectiveCaptionSegments![0]]) {
      const unit = segment.units.at(-1)!;
      (unit as { text: string }).text = "猫.";
      (unit.approvedRange as { characterEnd: number }).characterEnd = inputs.narration.segments[0].text.length;
    }
    const execute = vi.fn(), readCachedEvidence = vi.fn();
    const result = await createSceneSpeechEdgeProvider({ projectPath: "/tmp", executor: { execute }, readCachedEvidence }).verify({ inputs,
      boundaries: matched.boundaries, bindingHash: sceneSpeechEdgeBindingHash(inputs, matched.boundaries) });
    expect(result).toMatchObject({ status: "blocked", issues: expect.arrayContaining([expect.objectContaining({
      code: "numeric-expression-unsupported", segmentId: "s", expression: "猫.", sourceWordIds: [last.wordId],
    })]) });
    if (result.status === "blocked") for (const issue of result.issues) expect(issue.sceneId).toBeUndefined();
    expect(execute).not.toHaveBeenCalled();
    expect(readCachedEvidence).not.toHaveBeenCalled();
  });
});
