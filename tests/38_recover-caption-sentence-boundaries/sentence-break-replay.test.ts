import { describe, expect, it } from "vitest";
import { hashSpeechTiming, reconcileScriptSpeechTiming, resolveReconciledSpeechTiming, serializeSpeechTiming } from "../../src/index.js";
import { reconcileScriptSpeechTimingV3 } from "../../src/narration/script-word-reconciliation-v3.js";
import { approvedSegments, measuredTiming } from "../31_reconcile-anchored-caption-spans/fixtures.js";

const approved = "Kaysing pointed to the empty sky. One theory says otherwise.";
const timing = measuredTiming("Cacing pointed to the empty sky, one theory says otherwise.");

describe("replaying measured sentence break evidence", () => {
  it.each([
    ["isolated correction", approved, "corrections", { numericSpeech: {} }],
    ["replacement span", approved.replace("Kaysing", "Charles Kaysing"), "replacements", { numericSpeech: {} }],
    ["anchored schema without numeric authority", approved, "corrections", {}]
  ] as const)("replays a source-bound %s and rejects changed provenance", (_name, text, decisions, options) => {
    const input = { timing, approvedSegments: approvedSegments(text), ...options };
    const result = reconcileScriptSpeechTiming(input);
    expect(result.status).toBe("resolved");
    if (result.status !== "resolved") return;
    expect(result.effectiveSegments?.[0].units.map(unit => unit.text).join(" ")).toBe(text);
    expect(result.timing.segments).toEqual(timing.segments);
    const stored = JSON.parse(serializeSpeechTiming(result.timing));
    expect(stored.reconciliation).toMatchObject({
      policy: { sentenceBreakSupport: "original-measured-context-v1" },
      [decisions]: [expect.objectContaining({ inferredSentenceBreaks: [
        { approvedTokenIndex: text.startsWith("Charles") ? 7 : 6, approvedCharacterIndex: text.indexOf("."),
          before: { wordId: "w5", phraseId: "p", endSeconds: 2.8 },
          after: { wordId: "w6", phraseId: "p", startSeconds: 3 },
          anchors: expect.arrayContaining([expect.objectContaining({ wordId: "w4" }), expect.objectContaining({ wordId: "w7" })]) }
      ] })]
    });
    expect(resolveReconciledSpeechTiming({ ...input, timing: stored })).toEqual(result);

    const mutations = {
      "policy": (value: typeof stored) => { delete value.reconciliation.policy.sentenceBreakSupport; },
      "missing evidence": (value: typeof stored) => { delete value.reconciliation[decisions][0].inferredSentenceBreaks; },
      "break index": (value: typeof stored) => { value.reconciliation[decisions][0].inferredSentenceBreaks[0].approvedCharacterIndex++; },
      "original word": (value: typeof stored) => { value.reconciliation[decisions][0].inferredSentenceBreaks[0].before.wordId = "w4"; },
      "measured endpoint": (value: typeof stored) => { value.reconciliation[decisions][0].inferredSentenceBreaks[0].after.startSeconds += 0.01; },
      "anchor order": (value: typeof stored) => { value.reconciliation[decisions][0].inferredSentenceBreaks[0].anchors.reverse(); },
      "recording binding": (value: typeof stored) => { value.segments[0].inputAudioHash = "sha256:different-recording"; },
      "raw recognition": (value: typeof stored) => { value.segments[0].phrases[0].words[5].text = "sky."; }
    };
    for (const [label, mutate] of Object.entries(mutations)) {
      const changed = structuredClone(stored);
      mutate(changed);
      expect(hashSpeechTiming(changed), label).not.toBe(hashSpeechTiming(stored));
      expect(resolveReconciledSpeechTiming({ ...input, timing: changed }).status, label).toBe("blocked");
    }
    expect(resolveReconciledSpeechTiming({
      ...input, timing: stored, approvedSegments: approvedSegments(text.replace("otherwise", "so"))
    }).status).toBe("blocked");
  });

  it("keeps historical isolated correction replay with the original policy", () => {
    const input = { timing, approvedSegments: approvedSegments(approved) };
    const historical = reconcileScriptSpeechTimingV3(input, { bundleMeasuredSubstitutions: true, combineNearbyConflicts: true });

    expect(historical.status).toBe("resolved");
    if (historical.status !== "resolved") return;
    expect(historical.timing.reconciliation).not.toHaveProperty("policy.sentenceBreakSupport");
    const read = resolveReconciledSpeechTiming({ ...input, timing: JSON.parse(serializeSpeechTiming(historical.timing)) });
    expect(read).toEqual(historical);
  });

  it("returns the safe candidate in the current blocked diagnostic and blocks a shared measurement", () => {
    const approvedSegmentsInput = approvedSegments(approved);
    const edgeMismatch = measuredTiming(approved.replace("sky. One", "air, one"));
    const diagnostic = reconcileScriptSpeechTiming({ timing: edgeMismatch, approvedSegments: approvedSegmentsInput, numericSpeech: {} });

    expect(diagnostic).toMatchObject({ status: "blocked", issues: [{
      conflict: { observedText: "air,", sentenceBreakCandidate: { before: { wordId: "w5" }, after: { wordId: "w6" } } }
    }] });

    const shared = measuredTiming("Cacing pointed to the empty sky, one theory says otherwise.");
    const [segment] = shared.segments;
    const [phrase] = segment.phrases;
    const words = phrase.words!;
    const result = reconcileScriptSpeechTiming({
      timing: { ...shared, segments: [{ ...segment, phrases: [{
        ...phrase, words: [...words.slice(0, 5), { ...words[5], text: "sky, one", endSeconds: words[6].endSeconds }, ...words.slice(7)]
      }] }] }, approvedSegments: approvedSegmentsInput, numericSpeech: {}
    });
    expect(result.status).toBe("blocked");
    if (result.status === "blocked") expect(result.issues[0].conflict?.sentenceBreakCandidate).toBeUndefined();
  });

  it("offers a uniquely measured break when the sentence is too short to correct the wording automatically", () => {
    const text = "Kaysing watched the sky. One theory says otherwise.";
    const result = reconcileScriptSpeechTiming({
      timing: measuredTiming("Cacing watched the sky, one theory says otherwise."),
      approvedSegments: approvedSegments(text), numericSpeech: {}
    });

    expect(result).toMatchObject({ status: "blocked", issues: [{
      conflict: { observedText: "Cacing", sentenceBreakCandidate: { before: { wordId: "w3" }, after: { wordId: "w4" } } }
    }] });
  });
});
