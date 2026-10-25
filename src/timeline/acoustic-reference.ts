/** Encode approved words for the English acoustic model, without changing
 * editorial text or word correspondence. Unsupported scripts/numbers remain
 * unsupported rather than being silently removed. */
export function englishAcousticReference(text: string): string {
  return text.normalize("NFKD").replace(/\p{M}/gu, "").toUpperCase();
}
