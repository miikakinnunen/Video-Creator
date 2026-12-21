/** Scriptable operations share the exact runtime service used by HTTP. */
import type { NumericSpeechService, NumericPronunciationSetInput, NumericPronunciationRevokeInput,
  NumericSpeechReviewBatchInput, RevokeNumericSpeechReviewInput } from "../narration/numeric-speech-service.js";
import type { NumericPronunciationPreviewInput } from "../narration/numeric-pronunciation-preview.js";
export type NumericSpeechCommandInput = { readonly service: NumericSpeechService } & (
  | { readonly command: "read"; readonly projectId: string }
  | ({ readonly command: "set" } & NumericPronunciationSetInput)
  | ({ readonly command: "revoke" } & NumericPronunciationRevokeInput)
  | ({ readonly command: "preview" } & NumericPronunciationPreviewInput)
  | { readonly command: "read-preparation"; readonly projectId: string }
  | ({ readonly command: "save-review-batch" } & NumericSpeechReviewBatchInput)
  | ({ readonly command: "revoke-review" } & RevokeNumericSpeechReviewInput));
export async function runNumericSpeechCommand(input?: NumericSpeechCommandInput) {
  if (!input || !["read", "set", "revoke", "preview", "read-preparation", "save-review-batch", "revoke-review"].includes(input.command))
    return { ok: false, code: "numeric-speech-invalid-command", data: { status: "blocked" as const, reason: "invalid-request" as const,
      issues: [{ code: "numeric-choice-stale" as const, message: "Choose read, set, revoke, preview, read-preparation, save-review-batch or revoke-review with current source bindings." }] } };
  if (!input.service)
    return { ok: false, code: "numeric-speech-unavailable", data: { status: "blocked" as const, reason: "unavailable" as const,
      issues: [{ code: "numeric-runtime-unavailable" as const, message: "Inject the configured numeric speech runtime before running pronunciation commands." }] } };
  const { command, service, ...request } = input;
  const data = await execute();
  return { ok: data.status !== "blocked", code: `numeric-speech-${command}`, data };

  function execute() {
    switch (command) {
      case "read": return service.readNumericSpeech(request);
      case "set": return service.setNumericPronunciation(request as NumericPronunciationSetInput);
      case "revoke": return service.revokeNumericPronunciation(request as NumericPronunciationRevokeInput);
      case "preview": return service.readNumericPronunciationPreview(request as NumericPronunciationPreviewInput);
      case "read-preparation": return service.readNumericSpeechPreparation(request);
      case "save-review-batch": return service.saveNumericSpeechReviewBatch(request as NumericSpeechReviewBatchInput);
      case "revoke-review": return service.revokeNumericSpeechReview(request as RevokeNumericSpeechReviewInput);
    }
  }
}
