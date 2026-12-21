/**
 * Public shared module boundary for local shell route contracts.
 * It will export DTO and request types consumed by backend routes, frontend
 * client code, and smoke tests, but it does not perform runtime persistence.
 */
export * from "./shell-contracts.js";
export * from "./correction-guidance-contracts.js";
export * from "./scene-image-contracts.js";
export * from "./generated-result-contracts.js";

export type { SetNumericPronunciationRequestBody, RevokeNumericPronunciationRequestBody, ReadNumericSpeechResult, MutateNumericSpeechResult,
  ReadNumericPronunciationPreviewResult, ReadNumericSpeechPreparationResult, SaveNumericSpeechReviewBatchRequestBody,
  SaveNumericSpeechReviewBatchResult, RevokeNumericSpeechReviewRequestBody, RevokeNumericSpeechReviewResult } from "./numeric-speech-contracts.js";
export * from "./boundary-review-contracts.js";
export * from "./acoustic-boundary-contracts.js";
