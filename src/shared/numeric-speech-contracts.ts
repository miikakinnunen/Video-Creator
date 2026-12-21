/** Numeric HTTP uses the service discriminants; paths and support stay server-owned. */
import type { NumericPronunciationSetInput, NumericPronunciationRevokeInput,
  NumericSpeechReviewBatchInput, RevokeNumericSpeechReviewInput } from "../narration/numeric-speech-service.js";
export type { ReadNumericSpeechResult, MutateNumericSpeechResult, NumericSpeechBlocked,
  ReadNumericSpeechPreparationResult, SaveNumericSpeechReviewBatchResult, RevokeNumericSpeechReviewResult } from "../narration/numeric-speech-service.js";
export type { ReadNumericPronunciationPreviewResult, NumericPronunciationPreviewInput } from "../narration/numeric-pronunciation-preview.js";
export type SetNumericPronunciationRequestBody = Omit<NumericPronunciationSetInput, "projectId">;
export type RevokeNumericPronunciationRequestBody = Omit<NumericPronunciationRevokeInput, "projectId">;
export type SaveNumericSpeechReviewBatchRequestBody = Omit<NumericSpeechReviewBatchInput, "projectId">;
export type RevokeNumericSpeechReviewRequestBody = Omit<RevokeNumericSpeechReviewInput, "projectId">;
