/** Encode approved words for the English acoustic model, without changing
 * editorial text or word correspondence. Unsupported scripts/numbers remain
 * unsupported rather than being silently removed. */
export const ENGLISH_ACOUSTIC_ENCODER_POLICY = "english-acoustic-nfkd-v1" as const;
export function englishAcousticReference(text: string): string {
  return text.normalize("NFKD").replace(/\p{M}/gu, "").toUpperCase();
}
