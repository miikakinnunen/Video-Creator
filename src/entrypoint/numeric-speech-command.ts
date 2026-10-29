/** Scriptable operations share the exact runtime service used by HTTP. */
import type { NumericSpeechService, NumericPronunciationSetInput, NumericPronunciationRevokeInput } from "../narration/numeric-speech-service.js";
import type { NumericPronunciationPreviewInput } from "../narration/numeric-pronunciation-preview.js";
export type NumericSpeechCommandInput = { readonly service: NumericSpeechService } & (
  | { readonly command: "read"; readonly projectId: string }
  | ({ readonly command: "set" } & NumericPronunciationSetInput)
  | ({ readonly command: "revoke" } & NumericPronunciationRevokeInput)
  | ({ readonly command: "preview" } & NumericPronunciationPreviewInput));
export async function runNumericSpeechCommand(input?: NumericSpeechCommandInput) {
  if (!input || !["read", "set", "revoke", "preview"].includes(input.command))
    return { ok: false, code: "numeric-speech-invalid-command", data: { status: "blocked" as const, reason: "invalid-request" as const,
      issues: [{ code: "numeric-choice-stale" as const, message: "Choose numeric speech read, set, revoke or preview with current source bindings." }] } };
  if (!input.service)
    return { ok: false, code: "numeric-speech-unavailable", data: { status: "blocked" as const, reason: "unavailable" as const,
      issues: [{ code: "numeric-runtime-unavailable" as const, message: "Inject the configured numeric speech runtime before running pronunciation commands." }] } };
  const { command, service, ...request } = input;
  const data = command === "read" ? await service.readNumericSpeech(request)
    : command === "set" ? await service.setNumericPronunciation(request as NumericPronunciationSetInput)
      : command === "revoke" ? await service.revokeNumericPronunciation(request as NumericPronunciationRevokeInput)
        : await service.readNumericPronunciationPreview(request as NumericPronunciationPreviewInput);
  return { ok: data.status !== "blocked", code: `numeric-speech-${command}`, data };
}
