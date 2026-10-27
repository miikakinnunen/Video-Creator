/** Lexical disambiguation is independent of scene cut safety. This policy has
 * no qualified automatic families: scores can explain review, never authorize
 * a reading or a cut until a separately evaluated policy successor enables one. */
import type { NumericMeaning } from "../shared/numeric-speech.js";
import { englishAcousticReference } from "./acoustic-reference.js";
export const numericCandidatePolicy = Object.freeze({
  policy: "numeric-lexical-candidates-v1" as const,
  minimumMeanProbability: .95, minimumCharacterProbability: .8,
  minimumCompetingSeparation: .1, maximumCropEdgeSpreadSeconds: .04,
  eligibleFamilies: Object.freeze([] as NumericMeaning["kind"][]),
});
export interface NumericCandidateRequest {
  readonly expressionId: string; readonly bindingHash: string; readonly family: NumericMeaning["kind"];
  readonly startSeconds: number; readonly endSeconds: number;
}
export interface NumericCandidateEvidence {
  readonly policy: typeof numericCandidatePolicy.policy;
  readonly expressionId: string; readonly bindingHash: string;
  readonly candidates: readonly { readonly readingId: string; readonly spokenText: string;
    readonly crops: readonly { readonly paddingSeconds: number; readonly startSeconds: number; readonly endSeconds: number;
      readonly characterProbabilities: readonly number[] }[] }[];
}
export type NumericCandidateResult =
  | { readonly status: "blocked"; readonly reason: "stale-or-invalid-evidence"; readonly policy: typeof numericCandidatePolicy.policy }
  | { readonly status: "review-required"; readonly reason: "missing-competition" | "insufficient-absolute-support" | "insufficient-separation" | "crop-disagreement" | "unqualified-family";
      readonly policy: typeof numericCandidatePolicy.policy };
/** Input scores must come from a pinned-worker adapter bound to these exact
 * groups. This pure gate does not establish worker/media identity itself;
 * production evidence binding remains the adapter/version-reader's obligation. */
export function evaluateNumericCandidateEvidence(request: NumericCandidateRequest, evidence: NumericCandidateEvidence): NumericCandidateResult {
  const policy = numericCandidatePolicy.policy;
  const invalid = (): NumericCandidateResult => ({ status: "blocked", policy, reason: "stale-or-invalid-evidence" });
  const review = (reason: Extract<NumericCandidateResult, { status: "review-required" }>["reason"]): NumericCandidateResult => ({ status: "review-required", policy, reason });
  if (!request.expressionId || !request.bindingHash || !Number.isFinite(request.startSeconds) || !Number.isFinite(request.endSeconds)
    || request.startSeconds < 0 || request.endSeconds <= request.startSeconds || evidence.policy !== policy
    || evidence.expressionId !== request.expressionId || evidence.bindingHash !== request.bindingHash
    || !evidence.candidates.length || evidence.candidates.length > 8 || new Set(evidence.candidates.map(c => c.readingId)).size !== evidence.candidates.length) return invalid();
  const scored: { mean: number; min: number; start: number; end: number }[][] = [];
  for (const candidate of evidence.candidates) {
    const reference = englishAcousticReference(candidate.spokenText);
    if (!candidate.readingId || candidate.spokenText.length > 512 || !/^[A-Z]+(?:[' ][A-Z]+)*$/.test(reference) || candidate.crops.length !== 2) return invalid();
    const crops: typeof scored[number] = [];
    for (const [index, crop] of candidate.crops.entries()) {
      const probabilities = crop.characterProbabilities;
      if (crop.paddingSeconds !== [.1, .18][index] || !Number.isFinite(crop.startSeconds) || !Number.isFinite(crop.endSeconds)
        || crop.startSeconds < Math.max(0, request.startSeconds - crop.paddingSeconds - 1e-7) || crop.endSeconds > request.endSeconds + crop.paddingSeconds + 1e-7
        || crop.endSeconds <= crop.startSeconds || probabilities.length !== reference.replaceAll(" ", "").length
        || !probabilities.every(p => Number.isFinite(p) && p >= 0 && p <= 1)) return invalid();
      crops.push({ mean: probabilities.reduce((sum, p) => sum + p, 0) / probabilities.length,
        min: Math.min(...probabilities), start: crop.startSeconds, end: crop.endSeconds });
    }
    scored.push(crops);
  }
  if (scored.length < 2) return review("missing-competition");
  const best = [0, 1].map(crop => scored.map((scores, index) => ({ score: scores[crop].mean, index })).sort((a, b) => b.score - a.score));
  if (best[0][0].index !== best[1][0].index) return review("crop-disagreement");
  const winner = scored[best[0][0].index];
  if (winner.some(c => c.mean < numericCandidatePolicy.minimumMeanProbability || c.min < numericCandidatePolicy.minimumCharacterProbability)) return review("insufficient-absolute-support");
  if (best.some(crop => crop[0].score - crop[1].score < numericCandidatePolicy.minimumCompetingSeparation)) return review("insufficient-separation");
  if (Math.abs(winner[0].start - winner[1].start) > numericCandidatePolicy.maximumCropEdgeSpreadSeconds + 1e-7
    || Math.abs(winner[0].end - winner[1].end) > numericCandidatePolicy.maximumCropEdgeSpreadSeconds + 1e-7) return review("crop-disagreement");
  return review("unqualified-family");
}
