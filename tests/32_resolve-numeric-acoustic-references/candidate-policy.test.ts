import { describe, expect, it } from "vitest";
import { evaluateNumericCandidateEvidence, numericCandidatePolicy } from "../../src/timeline/numeric-candidate-policy.js";

const request = { expressionId: "source-occurrence", bindingHash: "sha256:source", family: "cardinal" as const, startSeconds: 1, endSeconds: 1.5 };
const candidate = (readingId: string, spokenText: string, probability: number) => ({ readingId, spokenText,
  crops: [.1, .18].map(paddingSeconds => ({ paddingSeconds, startSeconds: 1.01, endSeconds: 1.49,
    characterProbabilities: Array(spokenText.replaceAll(" ", "").length).fill(probability) })) });
const evidence = (candidates = [candidate("twelve", "twelve", .99), candidate("digits", "one two", .2)]) => ({
  policy: "numeric-lexical-candidates-v1" as const, expressionId: request.expressionId, bindingHash: request.bindingHash, candidates,
});

describe("evaluated numeric lexical evidence never substitutes a default for proof", () => {
  it("freezes absolute/separation/crop criteria with no empirically eligible automatic family", () => {
    expect(numericCandidatePolicy).toMatchObject({ policy: "numeric-lexical-candidates-v1", eligibleFamilies: [],
      minimumMeanProbability: .95, minimumCharacterProbability: .8, minimumCompetingSeparation: .1, maximumCropEdgeSpreadSeconds: .04 });
    expect(evaluateNumericCandidateEvidence(request, evidence())).toMatchObject({ status: "review-required", reason: "unqualified-family", policy: numericCandidatePolicy.policy });
  });
  it("reports missing absolute support rather than selecting the top scoring reading", () => {
    expect(evaluateNumericCandidateEvidence(request, evidence([candidate("twelve", "twelve", .94), candidate("digits", "one two", .1)])))
      .toMatchObject({ status: "review-required", reason: "insufficient-absolute-support" });
  });
  it("rejects plausible competitors and crop disagreement independently of cut thresholds", () => {
    expect(evaluateNumericCandidateEvidence(request, evidence([candidate("twelve", "twelve", .99), candidate("digits", "one two", .95)])))
      .toMatchObject({ status: "review-required", reason: "insufficient-separation" });
    const changed = evidence(); changed.candidates[0].crops[1].endSeconds += .08;
    expect(evaluateNumericCandidateEvidence(request, changed)).toMatchObject({ status: "review-required", reason: "crop-disagreement" });
  });
  it("rejects stale, partial, nonfinite and unbounded candidate evidence", () => {
    const invalid = [ { ...evidence(), bindingHash: "stale" }, { ...evidence(), expressionId: "other-occurrence" },
      evidence([candidate("one", "one", NaN), candidate("two", "two", .2)]), evidence(Array.from({ length: 9 }, (_, i) => candidate(String(i), "twelve", .99))) ];
    for (const value of invalid) expect(evaluateNumericCandidateEvidence(request, value).status).toBe("blocked");
    const partial = evidence(); partial.candidates[0].crops[0].characterProbabilities.pop();
    expect(evaluateNumericCandidateEvidence(request, partial).status).toBe("blocked");
    expect(evaluateNumericCandidateEvidence(request, evidence([candidate("only", "twelve", .999)]))).toMatchObject({ status: "review-required", reason: "missing-competition" });
  });
});
