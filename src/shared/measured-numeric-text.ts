/** Reconstructs numeric separators and, for grouped review, hyphen boundaries
 * proved by original recognition phrase text. Token indices always refer to
 * the original measured pieces. */
import { NUMERIC_SPEECH_POLICY, parseNumericSpeech, type NumericInterpretation } from "./numeric-speech.js";
import { speechLexicalSpans } from "./speech-lexical-spans.js";

export interface MeasuredNumericPhrase {
  readonly phraseId: string;
  readonly text: string;
  readonly words?: readonly { readonly wordId: string; readonly text: string }[];
}
export interface MeasuredNumericProjection {
  readonly text: string;
  readonly joinedPhraseIds: readonly string[];
  readonly joinedHyphenPhraseIds: readonly string[];
  readonly invalidPhraseIds: readonly string[];
  readonly pieces: readonly { readonly wordId: string; readonly phraseId: string;
    readonly start: number; readonly end: number }[];
  readonly tokens: readonly { readonly start: number; readonly end: number }[];
}

export function projectMeasuredNumericText(phrases: readonly MeasuredNumericPhrase[], joinGroupedHyphens = false): MeasuredNumericProjection {
  let text = "";
  const pieces: MeasuredNumericProjection["pieces"][number][] = [], tokens: MeasuredNumericProjection["tokens"][number][] = [];
  const joinedPhraseIds: string[] = [], joinedHyphenPhraseIds: string[] = [], invalidPhraseIds: string[] = [];
  for (const phrase of phrases) {
    const words = phrase.words ?? [];
    let cursor = 0;
    const ranges = words.map(word => {
      while (/\s/u.test(phrase.text[cursor] ?? "") && cursor < phrase.text.length) cursor++;
      const value = word.text.trim(), start = cursor;
      if (!value || !phrase.text.startsWith(value, cursor)) return undefined;
      cursor += value.length;
      return { start, end: cursor };
    });
    const valid = ranges.every(Boolean) && !phrase.text.slice(cursor).trim();
    if (!valid) invalidPhraseIds.push(phrase.phraseId);
    const adjacent = valid && ranges.some((r, i) => i > 0 && r?.start === ranges[i - 1]?.end);
    const expressions = adjacent ? parseNumericSpeech(phrase.text, { policy: NUMERIC_SPEECH_POLICY, sourceId: phrase.phraseId }).expressions : [];
    for (const [i, word] of words.entries()) {
      const previous = ranges[i - 1], current = ranges[i];
      const touching = valid && previous && current && previous.end === current.start;
      const hyphenJoin = touching && joinGroupedHyphens && (
        /[\p{L}\p{N}][-‑]$/u.test(words[i - 1].text.trim()) && /^\p{L}/u.test(word.text.trim())
        || /[\p{L}\p{N}]$/u.test(words[i - 1].text.trim()) && /^[-‑]\p{L}/u.test(word.text.trim())
      );
      if (hyphenJoin && !joinedHyphenPhraseIds.includes(phrase.phraseId)) joinedHyphenPhraseIds.push(phrase.phraseId);
      const join = touching && (hyphenJoin
        || expressions.some(e => e.status !== "unsupported" && e.range.start < current.start && e.range.end > current.start));
      if (text && !join) text += " ";
      if (join && !joinedPhraseIds.includes(phrase.phraseId)) joinedPhraseIds.push(phrase.phraseId);
      const start = text.length;
      // Trimming at a proved numeric join removes representation whitespace,
      // never characters from the original word or phrase objects.
      const value = valid ? word.text.trim() : word.text;
      text += value;
      pieces.push({ wordId: word.wordId, phraseId: phrase.phraseId, start, end: text.length });
      tokens.push(...speechLexicalSpans(value).map(t => ({ start: start + t.start, end: start + t.end })));
    }
  }
  return { text, pieces, tokens, joinedPhraseIds, joinedHyphenPhraseIds, invalidPhraseIds };
}

/** Complete expressions use original measured lexical-piece indices even when
 * recognition splits a single lexical token (e.g. 21 / st). */
export function parseMeasuredNumericText(projection: MeasuredNumericProjection, options: {
  readonly sourceId: string; readonly interpretations?: readonly NumericInterpretation[];
}) {
  return parseNumericSpeech(projection.text, { policy: NUMERIC_SPEECH_POLICY, ...options }).expressions.map(e => {
    const first = projection.tokens.findIndex(t => t.end > e.range.start && t.start < e.range.end);
    const last = projection.tokens.findLastIndex(t => t.start < e.range.end && t.end > e.range.start);
    return { ...e, tokenRange: first < 0 ? e.tokenRange : { start: first, end: last + 1 } };
  });
}
