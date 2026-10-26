/** Resolves intended caption words against immutable measured recognition. No I/O. */
import type { SpeechTimingCorrection, SpeechTimingFile, SpeechTimingSegment, SpeechTimingWord, SpeechTimingPhrase } from "./index.js";
import { reconcileScriptSpeechTimingV1 } from "./script-word-reconciliation-v1.js";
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

const protectedWords = new Set(["no", "not", "never", "without", "cannot", "neither", "nor"]);
const isNegation = (word: string) => protectedWords.has(word) || word.endsWith("n't");
const blocked = (segmentId: string | undefined, detail: string): ReconcileScriptSpeechTimingResult => ({
  status: "blocked", issues: [{ segmentId, message: `${detail} Review approved text and measured alignment; refresh source captions from current alignment or regenerate unsafe alignment.` }]
});

/** Builds a deterministic correction envelope without altering raw segments. */
export function reconcileScriptSpeechTiming({ timing, approvedSegments }: ScriptSpeechTimingInput): ReconcileScriptSpeechTimingResult {
  const { reconciliation: _old, ...raw } = timing;
  const corrections: SpeechTimingCorrection[] = [];
  const effective: SpeechTimingSegment[] = [];
  if (new Set(approvedSegments.map(s => s.segmentId)).size !== approvedSegments.length
    || new Set(timing.segments.map(s => s.segmentId)).size !== timing.segments.length
    || timing.segments.length !== approvedSegments.length)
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
    const describe = (unit: typeof units[number] | undefined, approvedIndex: number) => {
      const range = unit?.word ?? unit?.phrase;
      return `${unit?.phrase.phraseId ?? "missing phrase"}/${unit?.word?.wordId ?? "missing word"} at ${range?.startSeconds ?? "unknown"}-${range?.endSeconds ?? "unknown"}s: observed “${unit?.word?.text ?? unit?.text ?? ""}”, approved[${approvedIndex}] “${tokensWithPunctuation[approvedIndex]?.[0] ?? "missing word"}”`;
    };
    let correspondence: readonly { from: number; to: number }[] = [];
    const correctWord = (unit: typeof lexicalUnits[number], approvedIndex: number, contextWordIds: string[], basis: NonNullable<SpeechTimingCorrection["basis"]>) => {
      const original = unit.word!;
      const approvedToken = tokensWithPunctuation[approvedIndex][0];
      unit.text = original.text.replace(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/u, approvedToken);
      corrections.push({ segmentId: segment.segmentId, phraseId: unit.phrase.phraseId, wordId: original.wordId,
        observedText: original.text, approvedText: unit.text, startSeconds: original.startSeconds, endSeconds: original.endSeconds,
        contextWordIds, basis, approvedTokenIndex: approvedIndex });
    };
    const pending: { approvedIndex: number; observedUnit: number }[] = [];
    for (;;) {
      const match = matchPacingLexicalUnits({ approvedText: approved.text, measuredTexts: lexicalUnits.map(u => u.text), protectedEdges });
      if (match.status === "matched") {
        correspondence = match.units;
        // A reviewed lexical match cannot supply missing word measurements.
        // Inspect token-level groups only to detect unsafe spelling changes;
        // supported numeric/compound bundles keep their original representation.
        if (lexicalUnits.some(u => !u.word || pacingLexicalTokens(u.text).length !== 1)) {
          const tokens = lexicalUnits.flatMap((unit, unitIndex) => [...unit.text.matchAll(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu)]
            .map(token => ({ text: token[0], unitIndex })));
          const fine = matchPacingLexicalUnits({ approvedText: approved.text, measuredTexts: tokens.map(t => t.text), protectedEdges });
          if (fine.status === "matched") {
            for (let start = 0; start < fine.units.length;) {
              const group = fine.units[start];
              let end = start + 1;
              while (end < fine.units.length && fine.units[end].from === group.from && fine.units[end].to === group.to) end++;
              if (group.to - group.from === end - start) {
                for (let i = start; i < end; i++) {
                  const a = group.from + i - start, unit = lexicalUnits[tokens[i].unitIndex];
                  if ((!unit.word || pacingLexicalTokens(unit.text).length !== 1)
                    && tokens[i].text !== tokensWithPunctuation[a][0]
                    && !isSpeechNumericToken(pacingLexicalTokens(tokens[i].text)[0]) && !isSpeechNumericToken(approvedTokens[a]))
                    return blocked(segment.segmentId, `A spelling replacement requires individual measured words at ${describe(unit, a)}.`);
                }
              }
              start = end;
            }
          }
        }
        // Validate original anchors only after the entire segment corresponds.
        // Provisional replacements establish positions, never independent proof.
        for (const { approvedIndex: a, observedUnit: b } of pending) {
          if (pending.some(candidate => Math.abs(candidate.observedUnit - b) === 1))
            return blocked(segment.segmentId, `Adjacent unresolved substitutions at ${describe(lexicalUnits[b], a)}.`);
          const offsets: number[] = [];
          for (const direction of [-1, 1]) {
            for (let distance = 1; distance <= 8; distance++) {
              const offset = distance * direction, mapped = match.units[b + offset];
              if (!mapped || mapped.from !== a + offset || mapped.to !== a + offset + 1
                || [...protectedEdges].some(edge => edge > Math.min(a, a + offset) && edge <= Math.max(a, a + offset))) break;
              const original = lexicalUnits[b + offset].word;
              const tokens = pacingLexicalTokens(original?.text ?? "");
              if (!original || tokens.length !== 1 || tokens[0] !== approvedTokens[a + offset]) break;
              offsets.push(offset);
            }
          }
          // Prefer the legacy two-before/two-after proof when available, then
          // fill from the available side at sentence edges.
          offsets.sort((x, y) => Math.abs(x) - Math.abs(y) || x - y);
          const selected = offsets.slice(0, 4).sort((x, y) => x - y);
          const consecutive = selected.some(offset => selected.includes(offset + 1));
          const detail = `Cannot uniquely reconcile ${describe(lexicalUnits[b], a)}.`;
          if (selected.length !== 4 || !consecutive) return blocked(segment.segmentId, detail);
          const context = selected.map(offset => approvedTokens[a + offset]);
          const occurrences = (tokens: readonly string[]) => tokens.reduce((n, _, i) => n + (selected.every((offset, j) => tokens[i + offset] === context[j]) ? 1 : 0), 0);
          if (occurrences(approvedTokens) !== 1 || occurrences(units.flatMap(u => pacingLexicalTokens(u.word?.text ?? u.phrase.text))) !== 1)
            return blocked(segment.segmentId, detail);
          const sentenceStart = Math.max(0, ...[...protectedEdges].filter(edge => edge <= a));
          const sentenceEnd = Math.min(approvedTokens.length, ...[...protectedEdges].filter(edge => edge > a));
          const basis = a - sentenceStart < 2 ? "sentence-start" : sentenceEnd - a <= 2 ? "sentence-end" : "interior";
          correctWord(lexicalUnits[b], a, selected.map(offset => lexicalUnits[b + offset].word!.wordId), basis);
        }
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
              const spelling = lexicalUnits[i].text.match(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/u)?.[0];
              if (spelling !== tokensWithPunctuation[a][0] && !isSpeechNumericToken(observed) && !isSpeechNumericToken(approvedTokens[a])) {
                correctWord(lexicalUnits[i], a, lexicalUnits.slice(Math.max(0, start - 2), Math.min(lexicalUnits.length, end + 2))
                  .filter(u => u !== lexicalUnits[i]).map(u => u.word?.wordId ?? u.phrase.phraseId),
                  observed === approvedTokens[a] ? "exact-spelling" : "reviewed-spelling");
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
      const detail = `Cannot uniquely reconcile ${describe(unit, a)}.`;
      if (!original || observed.length !== 1 || !expected
        || observed[0] === expected || isNegation(expected) || isNegation(observed[0])
        || isSpeechNumericToken(expected) || isSpeechNumericToken(observed[0])
        || pending.some(candidate => candidate.observedUnit === b)) return blocked(segment.segmentId, detail);
      pending.push({ approvedIndex: a, observedUnit: b });
      unit.text = original.text.replace(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/u, tokensWithPunctuation[a][0]);
    }
    if (corrections.some(c => c.segmentId === segment.segmentId)) {
      if (!Number.isFinite(segment.durationSeconds) || segment.durationSeconds <= 0)
        return blocked(segment.segmentId, `Unsafe measured segment duration at ${describe(units[0], correspondence[0]?.from ?? 0)}.`);
      const wordIds = new Set<string>(), phraseIds = new Set<string>();
      let previousPhraseEnd = 0;
      for (const phrase of segment.phrases) {
        const unit = units.find(u => u.phrase === phrase);
        const a = correspondence[lexicalUnits.indexOf(unit!)]?.from ?? 0;
        if (phraseIds.has(phrase.phraseId))
          return blocked(segment.segmentId, `Duplicate measured phrase identity at ${describe(unit, a)}.`);
        phraseIds.add(phrase.phraseId);
        if (!Number.isFinite(phrase.startSeconds) || !Number.isFinite(phrase.endSeconds)
          || phrase.startSeconds < previousPhraseEnd || phrase.endSeconds <= phrase.startSeconds || phrase.endSeconds > segment.durationSeconds)
          return blocked(segment.segmentId, `Unsafe measured phrase timing at ${describe(unit, a)}.`);
        previousPhraseEnd = phrase.endSeconds;
      }
      let previousEnd = 0;
      for (const unit of units) {
        const a = correspondence[lexicalUnits.indexOf(unit)]?.from ?? 0;
        if (unit.word && wordIds.has(unit.word.wordId))
          return blocked(segment.segmentId, `Duplicate measured word identity at ${describe(unit, a)}.`);
        if (unit.word) wordIds.add(unit.word.wordId);
        const range = unit.word ?? unit.phrase;
        if (!Number.isFinite(range.startSeconds) || !Number.isFinite(range.endSeconds)
          || range.startSeconds < previousEnd || range.startSeconds < unit.phrase.startSeconds
          || range.endSeconds <= range.startSeconds || range.endSeconds > segment.durationSeconds || range.endSeconds > unit.phrase.endSeconds)
          return blocked(segment.segmentId, `Unsafe measured timing at ${describe(unit, a)}.`);
        previousEnd = range.endSeconds;
      }
    }
    effective.push({ ...segment, phrases: segment.phrases.map(phrase => {
      if (!corrections.some(c => c.segmentId === segment.segmentId && c.phraseId === phrase.phraseId)) return phrase;
      const words = phrase.words!.map(word => ({ ...word, text: units.find(u => u.word?.wordId === word.wordId)!.text }));
      return { ...phrase, words, text: words.map(w => w.text).join(" ") };
    }) });
  }
  const envelope = { schemaVersion: 1 as const, algorithmVersion: 2 as const,
    rawTimingHash: hashSpeechTiming(raw), approvedTextHash: hashText(JSON.stringify(approvedSegments.map(s => ({ segmentId: s.segmentId, text: s.text })))), corrections };
  return { status: "resolved", timing: corrections.length ? { ...raw, reconciliation: envelope } : raw, segments: effective };
}

/** Validates persisted provenance against raw timing/current approved text before applying it. */
export function resolveReconciledSpeechTiming(input: ScriptSpeechTimingInput): ReconcileScriptSpeechTimingResult {
  const envelope = input.timing.reconciliation;
  if (envelope !== undefined && (envelope?.schemaVersion !== 1 || (envelope.algorithmVersion !== 1 && envelope.algorithmVersion !== 2)))
    return blocked(undefined, "Unsupported script-word reconciliation version.");
  const result = envelope?.algorithmVersion === 2 ? reconcileScriptSpeechTiming(input) : reconcileScriptSpeechTimingV1(input);
  if (result.status === "blocked") return result;
  if (hashSpeechTiming(input.timing) !== hashSpeechTiming(result.timing))
    return blocked(undefined, "Missing, stale or invalid script-word reconciliation provenance.");
  return result;
}
