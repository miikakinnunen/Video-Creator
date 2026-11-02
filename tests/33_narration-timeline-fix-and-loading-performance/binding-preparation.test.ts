import { describe, expect, it } from "vitest";
import { numericAcousticGroupBinding, resolveAcousticReferenceGroups, NUMERIC_REFERENCE_POLICY, type AcousticReferenceInput } from "../../src/timeline/numeric-acoustic-references.js";
import { canonicalIdentity } from "../../src/visual-materialization/scene-image-authority.js";
import { hashText } from "../../src/schemas/manifest-serialization.js";

function fixture(count = 40): AcousticReferenceInput {
  return { segmentId: "s", approvedText: Array(count).fill("word").join(" "), inputAudioHash: "audio", rawTimingHash: "raw", durationSeconds: count,
    sourceWords: Array.from({ length: count }, (_, i) => ({ wordId: `w${i}`, phraseId: "p", text: "word", startSeconds: i, endSeconds: i + .8 })),
    groups: Array.from({ length: count }, (_, i) => ({ groupId: `g${i}`, displayText: "word", approvedRange: { start: i * 5, end: i * 5 + 4 },
      sourceWordIds: [`w${i}`], sourcePhraseIds: ["p"], startSeconds: i, endSeconds: i + .8 })) };
}
function original(input: AcousticReferenceInput, groupId: string) {
  return hashText(canonicalIdentity({ policy: NUMERIC_REFERENCE_POLICY, segmentId: input.segmentId, approvedText: input.approvedText,
    inputAudioHash: input.inputAudioHash, rawTimingHash: input.rawTimingHash, durationSeconds: input.durationSeconds,
    sourceWords: input.sourceWords, groups: input.groups, groupId,
    ...(input.measuredPhrases ? { measuredPhrases: input.measuredPhrases } : {}) }));
}
describe("operation-scoped canonical bindings", () => {
  it("reads invariant evidence once for all resolver bindings", () => {
    const input = fixture();
    let reads = 0;
    for (const word of input.sourceWords) Object.defineProperty(word, "text", { enumerable: true, get: () => { reads++; return "word"; } });
    const result = resolveAcousticReferenceGroups(input);
    expect(result.status).toBe("resolved");
    expect(reads).toBeLessThanOrEqual(input.sourceWords.length * 5);
  });
  for (const measured of [false, true]) it(`retains original hashes for 553 groups, phrase proof=${measured}`, () => {
    let input = fixture(553);
    if (measured) input = { ...input, measuredPhrases: [{ phraseId: "p", text: input.approvedText, sourceWordIds: input.sourceWords.map(w => w.wordId) }] };
    const result = resolveAcousticReferenceGroups(input);
    expect(result.status).toBe("resolved");
    if (result.status !== "resolved") return;
    expect(result.groups.map(g => g.bindingHash)).toEqual(input.groups.map(g => original(input, g.groupId)));
    // Unknown/escaped IDs still bind exactly; insertion order and undefined are canonicalized.
    const reordered = Object.fromEntries(Object.entries({ ...input, speechPlan: undefined }).reverse()) as unknown as AcousticReferenceInput;
    for (const id of ['quote"\\\n', "é/東京", "e\u0301", "changed"]) {
      expect(numericAcousticGroupBinding(reordered, id)).toBe(original(input, id));
      expect(numericAcousticGroupBinding(reordered, id)).not.toBe(original(input, "g0"));
    }
    const escaped = { ...reordered, segmentId: 's"\\\n東京', sourceWords: input.sourceWords.map(w => ({ ...w, optional: undefined, text: 'é"\\\n' })) };
    expect(numericAcousticGroupBinding(escaped, "é")).toBe(original(escaped, "é"));
  });
});
