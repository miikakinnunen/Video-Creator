/** Encode approved words for the English acoustic model, without changing
 * editorial text or word correspondence. Unsupported scripts/numbers remain
 * unsupported rather than being silently removed. */
import { speechLexicalSpans } from "../shared/speech-lexical-spans.js";

export const ENGLISH_ACOUSTIC_ENCODER_POLICY = "english-acoustic-nfkd-v1" as const;
export function englishAcousticReference(text: string): string {
  return text.normalize("NFKD").replace(/\p{M}/gu, "").toUpperCase();
}

/** Encode complete lexical units after numeric resolution. Original spans keep
 * combining marks attached until model normalization; unsupported letters and
 * digits survive for the caller's vocabulary check, never disappear as speech. */
export function englishAcousticLexicalReference(text: string): string {
  return speechLexicalSpans(text).map(token => englishAcousticReference(text.slice(token.start, token.end))
    .replaceAll("’", "'")).join(" ");
}
