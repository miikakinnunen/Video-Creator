/** Resolves intended caption words against immutable measured recognition. No I/O. */
import type { SpeechTimingCorrection, SpeechTimingFile, SpeechTimingSegment, SpeechTimingWord, SpeechTimingPhrase } from "./index.js";
import { hashSpeechTiming } from "./speech-timing.js";
import { hashText } from "../schemas/manifest-serialization.js";
import { isSpeechNumericToken, matchPacingLexicalUnits, pacingLexicalTokens } from "../shared/speech-lexical-equivalence.js";

export interface ScriptSpeechTimingInput {
  readonly timing: SpeechTimingFile;
  readonly approvedSegments: readonly { readonly segmentId: string; readonly text: string }[];
}
export type ReconcileScriptSpeechTimingResult =
  | { readonly status: "resolved"; readonly timing: SpeechTimingFile; readonly segments: readonly SpeechTimingSegment[] }
  | { readonly status: "blocked"; readonly issues: readonly { readonly segmentId?: string; readonly message: string }[] };

const protectedWords = new Set(["no", "not", "never", "without"]);
const blocked = (segmentId: string | undefined, detail: string): ReconcileScriptSpeechTimingResult => ({
  status: "blocked", issues: [{ segmentId, message: `${detail} Review approved text and measured alignment; refresh source captions from current alignment or regenerate unsafe alignment.` }]
});

/** Builds a deterministic correction envelope without altering raw segments. */
export function reconcileScriptSpeechTiming({ timing, approvedSegments }: ScriptSpeechTimingInput): ReconcileScriptSpeechTimingResult {
  const { reconciliation: _old, ...raw } = timing;
  const corrections: SpeechTimingCorrection[] = [];
  const effective: SpeechTimingSegment[] = [];
  if (new Set(approvedSegments.map(s => s.segmentId)).size !== approvedSegments.length || timing.segments.length !== approvedSegments.length)
    return blocked(undefined, "Script and measured segment coverage differ.");
  for (const segment of timing.segments) {
    const approved = approvedSegments.find(s => s.segmentId === segment.segmentId);
    if (!approved) return blocked(segment.segmentId, "Approved segment is missing.");
    const approvedTokens = pacingLexicalTokens(approved.text);
    const normalizedApproved = approved.text.normalize("NFKC");
    const tokensWithPunctuation = [...normalizedApproved.matchAll(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu)];
    const protectedEdges = new Set<number>();
    tokensWithPunctuation.forEach((token, i) => {
      const end = token.index! + token[0].length;
      const next = tokensWithPunctuation[i+1]?.index ?? normalizedApproved.length;
      if (/[.!?]/u.test(normalizedApproved.slice(end, next))) protectedEdges.add(i+1);
    });
    const units = segment.phrases.flatMap<{ phrase: SpeechTimingPhrase; word: SpeechTimingWord | undefined; text: string }>(phrase => phrase.words?.length
      ? phrase.words.map(word => ({ phrase, word, text: word.text }))
      : [{ phrase, word: undefined, text: phrase.text }]);
    const lexicalUnits = units.filter(u => pacingLexicalTokens(u.text).length > 0);
    const correctWord = (unit: typeof lexicalUnits[number], approvedIndex: number, contextWordIds: string[]) => {
      const original = unit.word!;
      const approvedToken = tokensWithPunctuation[approvedIndex][0];
      unit.text = original.text.replace(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/u, approvedToken);
      corrections.push({ segmentId: segment.segmentId, phraseId: unit.phrase.phraseId, wordId: original.wordId,
        observedText: original.text, approvedText: unit.text, startSeconds: original.startSeconds, endSeconds: original.endSeconds,
        contextWordIds });
    };
    for (;;) {
      const match = matchPacingLexicalUnits({ approvedText: approved.text, measuredTexts: lexicalUnits.map(u => u.text), protectedEdges });
      if (match.status === "matched") {
        // Reviewed spelling equivalents establish correspondence, but captions
        // must still use approved spelling. Keep raw words/timestamps immutable.
        // Numeric/compound expressions with different token counts stay intact.
        for (let start = 0; start < match.units.length;) {
          const group = match.units[start];
          let end = start + 1;
          while (end < match.units.length && match.units[end].from === group.from && match.units[end].to === group.to) end++;
          if (group.to - group.from === end - start && lexicalUnits.slice(start, end).every(u => u.word && pacingLexicalTokens(u.text).length === 1)) {
            for (let i = start; i < end; i++) {
              const a = group.from + i - start;
              const observed = pacingLexicalTokens(lexicalUnits[i].text)[0];
              if (observed !== approvedTokens[a] && !isSpeechNumericToken(observed) && !isSpeechNumericToken(approvedTokens[a])) {
                correctWord(lexicalUnits[i], a, lexicalUnits.slice(Math.max(0, start - 2), Math.min(lexicalUnits.length, end + 2))
                  .filter(u => u !== lexicalUnits[i]).map(u => u.word?.wordId ?? u.phrase.phraseId));
              }
            }
          }
          start = end;
        }
        break;
      }
      const a = match.approvedIndex, b = match.observedUnit;
      const unit = lexicalUnits[b], original = unit?.word;
      const expected = approvedTokens[a];
      const observed = pacingLexicalTokens(unit?.text ?? "");
      const detail = `Cannot uniquely reconcile ${original?.wordId ?? unit?.phrase.phraseId ?? "missing word"} at ${original?.startSeconds ?? "unknown"}s: observed “${unit?.text ?? ""}”, approved “${expected ?? ""}”.`;
      if (!original || observed.length !== 1 || !expected || a < 2 || a + 2 >= approvedTokens.length || b < 2 || b + 2 >= lexicalUnits.length
        || observed[0] === expected || protectedWords.has(expected) || protectedWords.has(observed[0])
        || isSpeechNumericToken(expected) || isSpeechNumericToken(observed[0])
        || [...protectedEdges].some(edge => edge > a-2 && edge <= a+2)) return blocked(segment.segmentId, detail);
      const offsets = [-2, -1, 1, 2];
      if (offsets.some(offset => pacingLexicalTokens(lexicalUnits[b+offset].text).length !== 1 || pacingLexicalTokens(lexicalUnits[b+offset].text)[0] !== approvedTokens[a+offset]))
        return blocked(segment.segmentId, detail);
      const context = offsets.map(offset => approvedTokens[a+offset]);
      const occurrences = (tokens: readonly string[]) => tokens.reduce((n, _, i) => n + (i >= 2 && i+2 < tokens.length && offsets.every((offset, j) => tokens[i+offset] === context[j]) ? 1 : 0), 0);
      if (occurrences(approvedTokens) !== 1 || occurrences(units.flatMap(u => pacingLexicalTokens(u.text))) !== 1)
        return blocked(segment.segmentId, detail);
      // Keep original punctuation, replacing exactly its single lexical token.
      correctWord(unit, a, offsets.map(offset => lexicalUnits[b+offset].word?.wordId ?? lexicalUnits[b+offset].phrase.phraseId));
    }
    if (corrections.some(c => c.segmentId === segment.segmentId)) {
    const wordIds = units.flatMap(u => u.word ? [u.word.wordId] : []);
    if (new Set(wordIds).size !== wordIds.length || new Set(segment.phrases.map(p => p.phraseId)).size !== segment.phrases.length)
      return blocked(segment.segmentId, "Measured word/phrase identities are duplicated.");
    let previousEnd = 0;
    for (const unit of units) {
      const range = unit.word ?? unit.phrase;
      if (!Number.isFinite(range.startSeconds) || !Number.isFinite(range.endSeconds) || range.startSeconds < previousEnd || range.endSeconds <= range.startSeconds || range.endSeconds > segment.durationSeconds)
        return blocked(segment.segmentId, `Unsafe measured timing at ${unit.word?.wordId ?? unit.phrase.phraseId}.`);
      previousEnd = range.endSeconds;
    }
    }
    effective.push({ ...segment, phrases: segment.phrases.map(phrase => {
      if (!corrections.some(c => c.segmentId === segment.segmentId && c.phraseId === phrase.phraseId)) return phrase;
      const words = phrase.words!.map(word => ({ ...word, text: units.find(u => u.word?.wordId === word.wordId)!.text }));
      return { ...phrase, words, text: words.map(w => w.text).join(" ") };
    }) });
  }
  const envelope = { schemaVersion: 1 as const, algorithmVersion: 1 as const,
    rawTimingHash: hashSpeechTiming(raw), approvedTextHash: hashText(JSON.stringify(approvedSegments.map(s => ({ segmentId: s.segmentId, text: s.text })))), corrections };
  return { status: "resolved", timing: corrections.length ? { ...raw, reconciliation: envelope } : raw, segments: effective };
}

/** Validates persisted provenance against raw timing/current approved text before applying it. */
export function resolveReconciledSpeechTiming(input: ScriptSpeechTimingInput): ReconcileScriptSpeechTimingResult {
  const result = reconcileScriptSpeechTiming(input);
  if (result.status === "blocked") return result;
  if (hashSpeechTiming(input.timing) !== hashSpeechTiming(result.timing))
    return blocked(undefined, "Missing, stale or invalid script-word reconciliation provenance.");
  return result;
}
