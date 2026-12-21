import { speechLexicalSpans } from "../shared/speech-lexical-spans.js";
import { isDeepStrictEqual } from "node:util";
import { projectMeasuredNumericText, parseMeasuredNumericText, type MeasuredNumericProjection } from "../shared/measured-numeric-text.js";
/** Pure algorithm-3 correspondence against original measurements. Owns matching
 * and anchor proof; effective text, persistence and caption allocation belong to
 * its callers. No corrected token can enter the matching input.
 */
import { hyphenatedNumberSuffixEnd, NUMERIC_SPEECH_POLICY, NUMERIC_SPOKEN_LIMIT, isSpeechDecadeToken, matchesGroupedMeasuredWording, matchesReviewedMeasuredWording, parseNumericSpeech, resolveNumericSpeechCounterpart, type NumericExpression, type NumericInterpretation } from "../shared/numeric-speech.js";
import type { NumericSpeechSourceMap } from "./numeric-speech-plan.js";
import type { CaptionSentenceBreak, CaptionSpanAnchor, SpeechTimingSegment } from "./index.js";
import { isSpeechNumericToken, matchPacingLexicalUnits, pacingLexicalTokens } from "../shared/speech-lexical-equivalence.js";
import { captionWordingReviewKind, insufficientCaptionContext, protectedCaptionMeaning, type CaptionWordingAcceptance } from "./caption-wording-acceptance.js";
import { correspondenceGrid, MAX_CORRESPONDENCE_GRID, MAX_WINDOWED_CONTEXT_WORK, MAX_WINDOWED_TEXT_LENGTH, MAX_WINDOWED_TOKENS,
  WINDOW_ANCHOR_RADIUS, partitionFailure, selectCorrespondenceWindows,
  type CaptionWindowProof, type CorrespondenceWindow, type PartitionFailureReason } from "./caption-correspondence-windows.js";

export interface AnchoredCorrespondenceGroup {
  readonly approvedStart: number;
  readonly approvedEnd: number;
  readonly observedStart: number;
  readonly observedEnd: number;
  readonly kind: "original" | "reviewed-equivalence" | "replacement";
  readonly beforeAnchors: readonly CaptionSpanAnchor[];
  readonly afterAnchors: readonly CaptionSpanAnchor[];
  readonly inferredSentenceBreaks?: readonly CaptionSentenceBreak[];
  /** Original lexical bounds of the sentence that owns an accepted edge removal. */
  readonly removalEnvelope?: { readonly start: number; readonly end: number };
  readonly wordingAcceptance?: {
    readonly id: string; readonly position: "interior" | "sentence-start" | "sentence-end";
    readonly equivalentNumber?: true;
    readonly confirmedSentenceBreak?: CaptionSentenceBreak;
  };
}
export type AnchoredCorrespondenceResult =
  | { readonly status: "matched"; readonly groups: readonly AnchoredCorrespondenceGroup[]; readonly usedBundledSubstitution?: true;
      readonly windowProof?: CaptionWindowProof }
  | { readonly status: "blocked"; readonly approvedIndex: number; readonly observedIndex: number; readonly reason: string;
      readonly approvedEnd?: number; readonly observedEnd?: number; readonly beforeAnchors?: readonly CaptionSpanAnchor[]; readonly afterAnchors?: readonly CaptionSpanAnchor[];
      readonly protectedNumericPhrase?: true; readonly unverifiedSentenceEnvelope?: true;
      readonly sentenceBreakCandidate?: CaptionSentenceBreak; readonly partitionFailure?: PartitionFailureReason };

const sentenceEndPunctuation = /[.!?]["'’”)]*$/u;

/** Establish whole-section correspondence before any replacement is applied. */
export function matchAnchoredCaptionCorrespondence(input: {
  readonly approvedText: string;
  readonly segment: SpeechTimingSegment;
  /** False only when validating an absent-marker historical policy. */
  readonly bundleMissingArticles?: boolean;
  readonly bundleMeasuredSubstitutions?: boolean;
  readonly lookPastNumericEquivalences?: boolean;
  readonly combineNearbyConflicts?: boolean;
  readonly inferSentenceBreaks?: boolean;
  readonly removeSentenceEdgeExtraWords?: boolean;
  readonly numericPolicy?: typeof NUMERIC_SPEECH_POLICY;
  readonly numericInterpretations?: readonly NumericInterpretation[];
  readonly wordingAcceptances?: readonly CaptionWordingAcceptance[];
  readonly reviewedMappings?: readonly NumericSpeechSourceMap[];
  readonly groupedProjection?: MeasuredNumericProjection;
  /** Current matching opts into bounded windows. Frozen replay uses the whole-section path. */
  readonly windowed?: boolean;
}): AnchoredCorrespondenceResult {
  const { approvedText, segment } = input;
  const lexicalTokens = (text: string) => pacingLexicalTokens(text, input.numericPolicy);
  const approvedMatches = input.numericPolicy ? speechLexicalSpans(approvedText).map(t => ({ 0: approvedText.slice(t.start, t.end), index: t.start }))
    : [...approvedText.matchAll(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu)];
  const approved = approvedMatches.map(m => lexicalTokens(m[0])[0]);
  const observed = segment.phrases.flatMap(phrase => (phrase.words ?? []).flatMap(word =>
    lexicalTokens(word.text).map(text => ({ text, word, phrase }))));
  const fail = (a: number, b: number, reason: string): AnchoredCorrespondenceResult =>
    ({ status: "blocked", approvedIndex: a, observedIndex: b, reason });
  if (segment.phrases.some(p => !p.words?.length)) return fail(0, 0, "Individual original word measurements are required.");
  const n = approved.length, m = observed.length;
  const sectionStart = { approved: 0, observed: 0 }, sectionEnd = { approved: n, observed: m };
  const overBudget = correspondenceGrid(sectionStart, sectionEnd) > MAX_CORRESPONDENCE_GRID;
  if (overBudget && !input.windowed) return { status: "blocked", approvedIndex: 0, observedIndex: 0, approvedEnd: n, observedEnd: m,
    reason: "Section exceeds the bounded correspondence work budget; split narration sections." };
  if (overBudget && (Math.max(n, m) > MAX_WINDOWED_TOKENS || approvedText.length > MAX_WINDOWED_TEXT_LENGTH
    || segment.phrases.reduce((sum, phrase) => sum + phrase.text.length + phrase.words!.reduce((size, word) => size + word.text.length, 0), 0) > MAX_WINDOWED_TEXT_LENGTH))
    return partitionFailure("work-limit", { approved: Math.min(n, MAX_WINDOWED_TOKENS), observed: Math.min(m, MAX_WINDOWED_TOKENS) }, sectionEnd);
  let contextWork = 0;
  const spendContextWork = (units: number) => !overBudget || (contextWork += units) <= MAX_WINDOWED_CONTEXT_WORK;
  const leftNumeric = input.numericPolicy ? parseNumericSpeech(approvedText, { policy: input.numericPolicy, sourceId: segment.segmentId, interpretations: input.numericInterpretations }).expressions : [];
  const projection = input.numericPolicy ? projectMeasuredNumericText(segment.phrases) : undefined;
  const rawText = projection?.text ?? segment.phrases.flatMap(p => (p.words ?? []).map(w => w.text)).join(" ");
  const rawExpressions = projection ? parseMeasuredNumericText(projection, { sourceId: "raw" }) : [];
  const rawInterpretations = rawExpressions.flatMap((expression, i) => {
    const selected = input.numericInterpretations?.find(mode => mode.range.start === leftNumeric[i]?.range.start && mode.range.end === leftNumeric[i]?.range.end);
    return selected ? [{ ...selected, range: expression.range }] : [];
  });
  const rightNumeric = projection ? parseMeasuredNumericText(projection, { sourceId: "raw", interpretations: rawInterpretations }) : [];
  const leftAt = Array.from({ length: n }, (_, i) => leftNumeric.find(e => e.tokenRange.start <= i && e.tokenRange.end > i));
  const rightAt = Array.from({ length: m }, (_, i) => rightNumeric.find(e => e.tokenRange.start <= i && e.tokenRange.end > i));
  const reviewedSpans = (input.reviewedMappings ?? []).flatMap<{ mapping: NumericSpeechSourceMap; start: number; end: number }>(mapping => {
    const expression = leftNumeric.find(row => row.expressionId === mapping.expressionId);
    if (!expression) return [];
    if (mapping.selectionReason === "grouped") {
      const start = approvedMatches.findIndex(token => token.index === mapping.displayRange.start);
      if (start < 0) return [];
      const next = approvedMatches.findIndex(token => token.index! >= mapping.displayRange.end);
      return [{ mapping, start, end: next < 0 ? n : next }];
    }
    return mapping.displayRange.start === expression.range.start && mapping.displayRange.end === expression.range.end
      ? [{ mapping, start: expression.tokenRange.start, end: expression.tokenRange.end }] : [];
  });
  const reviewedAt = Array.from({ length: n }, (_, i) => reviewedSpans.find(span => span.start <= i && span.end > i));
  const pieceById = new Map(reviewedSpans.length ? projection?.pieces.map(piece => [piece.wordId, piece]) : []);
  const groupedPieceById = new Map(input.groupedProjection?.pieces.map(piece => [piece.wordId, piece]));
  const reviewedEnds = new Map<string, Map<number, number>>();
  function measuredEnd(mapping: NumericSpeechSourceMap, start: number): number | undefined {
    if (observed[start - 1]?.word === observed[start].word) return;
    const grouped = mapping.selectionReason === "grouped" ? input.groupedProjection : undefined;
    const pieces = grouped ? groupedPieceById : pieceById;
    const first = pieces.get(observed[start].word.wordId);
    if (!first) return;
    let matched: number | undefined;
    for (let end = start + 1; end <= m; end++) {
      if (!spendContextWork(1)) return;
      const last = pieces.get(observed[end - 1].word.wordId);
      if (!last || last.end - first.start > NUMERIC_SPOKEN_LIMIT + 1) break;
      if (observed[end - 1].word === observed[end]?.word) continue;
      const text = (grouped?.text ?? rawText).slice(first.start, last.end);
      if (!(mapping.selectionReason === "grouped" ? matchesGroupedMeasuredWording(mapping.groupedPhrase, text)
        : matchesReviewedMeasuredWording(mapping.spokenText, text))) continue;
      if (matched !== undefined) return;
      matched = end;
    }
    return matched;
  }
  const suffixTokens = (text: string, expressions: readonly NumericExpression[], starts: readonly number[]) => {
    const result = new Set<number>();
    for (const expression of expressions) {
      const end = hyphenatedNumberSuffixEnd(text, expression.range);
      if (end === undefined) continue;
      for (let i = expression.tokenRange.end; i < starts.length && starts[i] < end; i++) result.add(i);
    }
    return result;
  };
  const approvedSuffix = suffixTokens(approvedText, leftNumeric, approvedMatches.map(token => token.index!));
  const observedSuffix = suffixTokens(rawText, rightNumeric, projection?.tokens.map(token => token.start) ?? []);
  const meanings = new Map([...leftNumeric, ...rightNumeric].map(e => [e, e.status === "parsed" ? JSON.stringify(e.meaning) : undefined]));
  const edges = new Set([0, n]);
  approvedMatches.forEach((t, i) => {
    if (/[.!?]/u.test(approvedText.slice(t.index! + t[0].length, approvedMatches[i + 1]?.index ?? approvedText.length))
      && !leftNumeric.some(e => e.tokenRange.start < i + 1 && e.tokenRange.end > i + 1)) edges.add(i + 1);
  });
  const crossesSentence = (start: number, end: number) => {
    for (let at = start + 1; at < end; at++) if (edges.has(at)) return true;
    return false;
  };
  const counterpartMeanings = new Map<string, string | undefined>();
  const counterpartMeaning = (text: string, sourceId: string, expression: NumericExpression, counterpart: NumericExpression,
    interpretations?: readonly NumericInterpretation[]) => {
    const key = JSON.stringify([expression.expressionId, meanings.get(counterpart), /\p{N}/u.test(counterpart.text)]);
    if (!counterpartMeanings.has(key)) {
      if (!spendContextWork(64)) return;
      const resolved = resolveNumericSpeechCounterpart(text, expression, counterpart, { policy: NUMERIC_SPEECH_POLICY, sourceId, interpretations });
      counterpartMeanings.set(key, resolved.status === "parsed" ? JSON.stringify(resolved.meaning) : undefined);
    }
    return counterpartMeanings.get(key);
  };
  const currentMatch = (a: number, b: number): { a: number; b: number } | undefined => {
    const left = leftAt[a];
    const right = rightAt[b];
    const reviewed = reviewedAt[a];
    if (reviewed) {
      if (reviewed.start !== a || crossesSentence(a, reviewed.end)) return;
      const { mapping } = reviewed;
      const key = mapping.selectionReason === "grouped" ? mapping.expressionId : mapping.spokenText;
      let ends = reviewedEnds.get(key);
      if (!ends) {
        ends = new Map();
        for (let start = 0; start < m && spendContextWork(1); start++) {
          const end = measuredEnd(mapping, start);
          if (end !== undefined) ends.set(start, end);
        }
        reviewedEnds.set(key, ends);
      }
      const end = ends.get(b);
      return end === undefined ? undefined : { a: reviewed.end, b: end };
    }
    if (left || right) {
      if (left?.status !== "parsed" || right?.status !== "parsed" || left.tokenRange.start !== a || right.tokenRange.start !== b
        || counterpartMeaning(approvedText, segment.segmentId, left, right, input.numericInterpretations)
          !== counterpartMeaning(rawText, "raw", right, left, rawInterpretations)
        || crossesSentence(a, left.tokenRange.end)) return;
      return { a: left.tokenRange.end, b: right.tokenRange.end };
    }
    if (approved[a] === observed[b]?.text) return { a: a + 1, b: b + 1 };
  };
  const originalWords = overBudget ? [] : segment.phrases.flatMap(p => p.words!).filter(word => lexicalTokens(word.text).length > 0);
  const reviewed = overBudget ? undefined : matchPacingLexicalUnits({ approvedText, measuredTexts: originalWords.map(w => w.text), protectedEdges: edges, numericPolicy: input.numericPolicy });
  if (reviewed?.status === "matched" && !reviewedSpans.length && !input.numericInterpretations?.length && !projection?.joinedPhraseIds.length &&
      !approvedSuffix.size && !observedSuffix.size) {
    const groups: AnchoredCorrespondenceGroup[] = [];
    let observedStart = 0;
    for (let i = 0; i < originalWords.length;) {
      const mapping = reviewed.units[i];
      let end = i + 1;
      while (end < originalWords.length && reviewed.units[end].from === mapping.from && reviewed.units[end].to === mapping.to) end++;
      const count = originalWords.slice(i, end).reduce((sum, w) => sum + lexicalTokens(w.text).length, 0);
      if (count === mapping.to - mapping.from && !leftNumeric.some(e => e.tokenRange.start < mapping.to && e.tokenRange.end > mapping.from)) {
        for (let offset = 0; offset < count; offset++) groups.push({ approvedStart: mapping.from + offset, approvedEnd: mapping.from + offset + 1,
          observedStart: observedStart + offset, observedEnd: observedStart + offset + 1,
          kind: approved[mapping.from + offset] === observed[observedStart + offset].text ? "original" : "reviewed-equivalence", beforeAnchors: [], afterAnchors: [] });
      } else groups.push({ approvedStart: mapping.from, approvedEnd: mapping.to, observedStart, observedEnd: observedStart + count,
        kind: "reviewed-equivalence", beforeAnchors: [], afterAnchors: [] });
      observedStart += count; i = end;
    }
    return { status: "matched", groups };
  }
  const selected = overBudget ? selectCorrespondenceWindows({ approved, observed, sentenceEdges: edges, durationSeconds: segment.durationSeconds,
    approvedProtected: at => !!leftAt[at] || !!reviewedAt[at] || approvedSuffix.has(at) || isSpeechNumericToken(approved[at]),
    observedProtected: at => !!rightAt[at] || observedSuffix.has(at) || isSpeechNumericToken(observed[at].text),
  }) : undefined;
  if (selected?.status === "blocked") return selected;

  type Pair = { a: number; b: number; endA: number; endB: number };
  const pairs: Pair[] = [];
  function collectPairs(window: CorrespondenceWindow): { a: number; b: number } | undefined {
    const { start, end } = window;
    const width = end.observed - start.observed + 1;
    const scores = new Uint32Array(correspondenceGrid(start, end));
    const indexOf = (a: number, b: number) => (a - start.approved) * width + b - start.observed;
    const score = (a: number, b: number) => scores[indexOf(a, b)];
    const match = (a: number, b: number) => {
      const step = currentMatch(a, b);
      return step && step.a <= end.approved && step.b <= end.observed ? step : undefined;
    };
    for (let a = end.approved - 1; a >= start.approved; a--) for (let b = end.observed - 1; b >= start.observed; b--) {
      const step = match(a, b);
      scores[indexOf(a, b)] = Math.max(step ? 1 + score(step.a, step.b) : 0, score(a + 1, b), score(a, b + 1));
    }

    let a = start.approved, b = start.observed;
    while (score(a, b)) {
    // Find distinct next original matches, not edit-operation paths (skipping
    // approved then observed is the same mapping as the opposite skip order).
      const queue: [number, number][] = [[a, b]], seen = new Set<number>(), next = new Map<number, Pair>();
      for (let q = 0; q < queue.length && next.size < 2; q++) {
        const [x, y] = queue[q], key = indexOf(x, y);
        if (seen.has(key)) continue;
        seen.add(key);
        const best = score(x, y);
        const step = x < end.approved && y < end.observed ? match(x, y) : undefined;
        if (step && score(step.a, step.b) + 1 === best)
          next.set(key, { a: x, b: y, endA: step.a, endB: step.b });
        if (x < end.approved && score(x + 1, y) === best) queue.push([x + 1, y]);
        if (y < end.observed && score(x, y + 1) === best) queue.push([x, y + 1]);
      }
      if (next.size !== 1) return { a, b };
      const pair = [...next.values()][0];
      pairs.push(pair); a = pair.endA; b = pair.endB;
    }
  }
  let ambiguous: { a: number; b: number } | undefined;
  for (const window of selected?.windows ?? [{ start: sectionStart, end: sectionEnd }]) {
    ambiguous = collectPairs(window);
    if (contextWork > MAX_WINDOWED_CONTEXT_WORK) return partitionFailure("work-limit", window.start, sectionEnd);
    if (ambiguous) break;
  }
  if (selected && !ambiguous) {
    const byApproved = new Map(pairs.map(pair => [pair.a, pair]));
    for (const seam of selected.proof.seams) {
      for (let offset = -WINDOW_ANCHOR_RADIUS; offset < WINDOW_ANCHOR_RADIUS; offset++) {
        const pair = byApproved.get(seam.approved + offset);
        if (!pair || pair.b !== seam.observed + offset || pair.endA !== pair.a + 1 || pair.endB !== pair.b + 1)
          return partitionFailure("unsupported-boundary", seam, sectionEnd);
      }
    }
  }
  // Interpret all pairs against the complete original input. Window edges never
  // become sentence edges or restrict the search for competing anchor placements.
  const groups: AnchoredCorrespondenceGroup[] = [];
  let a = 0, b = 0;
  for (const [index, pair] of [...pairs, { ...(ambiguous ?? { a: n, b: m }), endA: n, endB: m }].entries()) {
    if (pair.a > a || pair.b > b) groups.push({ approvedStart: a, approvedEnd: pair.a, observedStart: b, observedEnd: pair.b,
      kind: "replacement", beforeAnchors: [], afterAnchors: [] });
    if (index < pairs.length) groups.push({ approvedStart: pair.a, approvedEnd: pair.endA, observedStart: pair.b, observedEnd: pair.endB,
      kind: reviewedAt[pair.a] || leftNumeric.some(e => e.tokenRange.start === pair.a)
        ? "reviewed-equivalence" : "original", beforeAnchors: [], afterAnchors: [] });
    a = pair.endA; b = pair.endB;
  }
  const isProtected = (text: string) => isSpeechNumericToken(text)
    || ["no", "not", "never", "without", "cannot", "neither", "nor"].includes(text) || text.endsWith("n't");
  const rawTokens = observed.map(o => o.text);
  const pairsByApproved = new Map(input.inferSentenceBreaks ? pairs.map(pair => [pair.a, pair]) : []);

  function assessSentenceBreak(
    approvedIndex: number, observedIndex: number,
    conflict: AnchoredCorrespondenceGroup
  ): { evidence: CaptionSentenceBreak; automatic: boolean } | undefined {
    const before = observed[observedIndex - 1], after = observed[observedIndex];
    if (ambiguous || !approvedMatches[approvedIndex - 1] || !approvedMatches[approvedIndex] || !before || !after
      || before.word.wordId === after.word.wordId || before.word.endSeconds > after.word.startSeconds
      || [before.word, after.word].some(word => !Number.isFinite(word.startSeconds) || !Number.isFinite(word.endSeconds)
        || word.startSeconds < 0 || word.endSeconds <= word.startSeconds || word.endSeconds > segment.durationSeconds)) return;
    const beforeToken = approvedMatches[approvedIndex - 1];
    const gapStart = beforeToken.index! + beforeToken[0].length;
    const punctuation = approvedText.slice(gapStart, approvedMatches[approvedIndex].index!).search(/[.!?]/u);
    if (punctuation < 0) return;

    const left: CaptionSpanAnchor[] = [], right: CaptionSpanAnchor[] = [];
    for (const direction of [-1, 1]) {
      const side = direction === -1 ? left : right;
      for (let distance = 1; distance <= 8; distance++) {
        const offset = direction === -1 ? -distance : distance - 1;
        const a = approvedIndex + offset, b = observedIndex + offset;
        if (distance > 1 && edges.has(direction === -1 ? a + 1 : a)) break;
        if (a < conflict.approvedStart - 8 || a >= conflict.approvedEnd + 8
          || b < conflict.observedStart - 8 || b >= conflict.observedEnd + 8) break;
        const pair = pairsByApproved.get(a), word = observed[b];
        if (!word) break;
        // A terminal mark at another join in this context conflicts with the proposed break.
        if (offset !== -1 && sentenceEndPunctuation.test(word.word.text) && !edges.has(a + 1)) return;
        if (pair?.b === b && pair.endA === a + 1 && pair.endB === b + 1 && approved[a] === word.text
          && lexicalTokens(word.word.text).length === 1) {
          side.push({ wordId: word.word.wordId, phraseId: word.phrase.phraseId,
            approvedTokenIndex: a, observedTokenIndex: b });
          if (side.length === 2) break;
        }
      }
    }
    if (!left.length || !right.length) return;
    const anchors = [...left.reverse(), ...right];
    const unique = (tokens: readonly string[], boundary: number, tokenIndex: (anchor: CaptionSpanAnchor) => number) => {
      if (!spendContextWork(tokens.length * anchors.length)) return false;
      let found = false;
      for (let at = 1; at < tokens.length; at++) {
        if (!anchors.every(anchor => tokens[at + tokenIndex(anchor) - boundary] === approved[anchor.approvedTokenIndex])) continue;
        if (found) return false;
        found = true;
      }
      return found;
    };
    if (!unique(approved, approvedIndex, anchor => anchor.approvedTokenIndex)
      || !unique(rawTokens, observedIndex, anchor => anchor.observedTokenIndex)) return;
    return {
      evidence: {
        approvedTokenIndex: approvedIndex, approvedCharacterIndex: gapStart + punctuation,
        before: { wordId: before.word.wordId, phraseId: before.phrase.phraseId, endSeconds: before.word.endSeconds },
        after: { wordId: after.word.wordId, phraseId: after.phrase.phraseId, startSeconds: after.word.startSeconds },
        anchors
      },
      automatic: anchors.length === 4 && anchors.every((anchor, index) => anchor.approvedTokenIndex === approvedIndex + index - 2)
    };
  }

  let usedBundledSubstitution = false;
  let combinedConflict: AnchoredCorrespondenceGroup | undefined;
  for (let i = 0; i < groups.length; i++) {
    let g = groups[i];
    if (g.kind !== "replacement") continue;
    if (reviewedSpans.some(span => span.start < g.approvedEnd && g.approvedStart < span.end)) {
      return { status: "blocked", approvedIndex: g.approvedStart, approvedEnd: g.approvedEnd,
        observedIndex: g.observedStart, observedEnd: g.observedEnd, protectedNumericPhrase: true,
        reason: ambiguous ? "Ambiguous original measured support for reviewed wording."
          : "Original measured words do not support the complete reviewed wording." };
    }
    const combined = g === combinedConflict;
    let articleBundled = false;
    // An omitted article with touching anchors can share the following real
    // word's whole support. Absorb it before anchor selection so it cannot also
    // corroborate the repair. Historical policy never enters this branch.
    const next = groups[i + 1];
    const following = observed[g.observedStart];
    const gapStart = observed[g.observedStart - 1]?.word.endSeconds;
    if (input.bundleMissingArticles !== false && g.approvedEnd === g.approvedStart + 1
      && ["a", "an"].includes(approved[g.approvedStart]) && g.observedStart === g.observedEnd
      && next?.kind === "original" && next.approvedStart === g.approvedEnd
      && next.observedStart === g.observedStart && !edges.has(g.approvedEnd)
      && next.approvedEnd === next.approvedStart + 1 && next.observedEnd === next.observedStart + 1
      && following && lexicalTokens(following.word.text).length === 1 && !isProtected(following.text)
      && (gapStart === following.word.startSeconds || g.observedStart === 0 && following.word.startSeconds === 0)) {
      g = { ...g, approvedEnd: next.approvedEnd, observedEnd: next.observedEnd };
      groups.splice(i, 2, g);
      articleBundled = true;
    }
    const measured = observed[g.observedStart]?.word;
    let substitutionBundled = false;
    if (input.bundleMeasuredSubstitutions && g.approvedEnd === g.approvedStart + 1
      && g.observedEnd === g.observedStart + 1 && measured
      && /^\p{L}+(?:['’]\p{L}+)?\s+\p{L}+(?:['’]\p{L}+)?[.!?,;:]?$/u.test(measured.text.trim())
      && lexicalTokens(measured.text).length === 2) {
      // Include the exact lexical match from the same measurement. Neither
      // piece has an independent endpoint or can anchor this replacement.
      const neighborIndex = [i - 1, i + 1].find(index => {
        const neighbor = groups[index];
        return neighbor?.kind === "original" && neighbor.approvedEnd === neighbor.approvedStart + 1
          && neighbor.observedEnd === neighbor.observedStart + 1
          && observed[neighbor.observedStart].word === measured;
      });
      if (neighborIndex !== undefined) {
        i = Math.min(i, neighborIndex);
        const first = groups[i], last = groups[i + 1];
        g = { ...g, approvedStart: first.approvedStart, approvedEnd: last.approvedEnd,
          observedStart: first.observedStart, observedEnd: last.observedEnd };
        groups.splice(i, 2, g);
        substitutionBundled = true;
      }
    }
    const { approvedStart: x, approvedEnd: y, observedStart: u, observedEnd: v } = g;
    const context = (direction: number) => {
      const anchors: CaptionSpanAnchor[] = [];
      for (let d = 1; d <= 8; d++) {
        const h = groups[i + direction * d];
        if (!h || h.kind !== "original") break;
        const original = observed[h.observedStart];
        anchors.push({ wordId: original.word.wordId, phraseId: original.phrase.phraseId, approvedTokenIndex: h.approvedStart, observedTokenIndex: h.observedStart });
      }
      return anchors.sort((l, r) => l.approvedTokenIndex - r.approvedTokenIndex);
    };
    const reject = (reason: string): Extract<AnchoredCorrespondenceResult, { status: "blocked" }> => ({ status: "blocked", approvedIndex: x, observedIndex: u,
      approvedEnd: y, observedEnd: v, reason, beforeAnchors: context(-1), afterAnchors: context(1) });
    const expected = approved.slice(x, y), actual = rawTokens.slice(u, v);
    const numericPossessive = input.numericPolicy !== undefined && [...expected, ...actual].some(token =>
      token.endsWith("'s") && isSpeechNumericToken(token.slice(0, -2)));
    const changedSuffix = [...approvedSuffix].some(index => x <= index && index < y)
      || [...observedSuffix].some(index => u <= index && index < v);
    if (changedSuffix) return { ...reject(protectedCaptionMeaning), protectedNumericPhrase: true };
    // Preserve the existing reviewed equivalence policy without extending its
    // lexical families. Full text supplies currency/decimal context.
    const reviewed = !numericPossessive && !combined && !substitutionBundled && expected.length && actual.length ? matchPacingLexicalUnits({
      approvedText: approvedText.slice(x ? approvedMatches[x - 1].index! + approvedMatches[x - 1][0].length : 0,
        approvedMatches[y]?.index ?? approvedText.length).trim(),
      measuredTexts: observed.slice(u, v).map(o => o.word.text), protectedEdges: new Set(), numericPolicy: input.numericPolicy,
    }) : undefined;
    if (reviewed?.status === "matched") { groups[i] = { ...g, kind: "reviewed-equivalence" }; continue; }
    const numericContext = [...leftAt.slice(x, y), ...rightAt.slice(u, v)];
    const protectedDecade = input.numericPolicy !== undefined && ([...expected, ...actual].some(isSpeechDecadeToken) ||
      numericContext.some(e => e?.status === "parsed" && e.meaning.kind === "decade"));
    const protectedMeaning = numericPossessive || [...expected, ...actual].some(isProtected) ||
      ((substitutionBundled || combined) && numericContext.some(Boolean));
    const canAcceptLexical = !protectedMeaning && !protectedDecade
      && ![...expected, ...actual].some(text => /\p{N}/u.test(text)) && !numericContext.some(Boolean);
    if (expected.length > 4 || actual.length > 4) return reject("Original conflict exceeds the four-token bound.");
    if ([...edges].some(edge => edge > x && edge < y)) return reject("Conflict crosses an approved sentence boundary.");
    if (combined && observed.slice(u, v - 1).some((token, offset) => token.word !== observed[u + offset + 1].word
      && /[.!?]["'’”)]*$/u.test(token.word.text))) return reject("Combined conflict crosses a measured sentence boundary.");
    const start = observed[u]?.word.startSeconds ?? observed[u - 1]?.word.endSeconds;
    const end = v > u ? observed[v - 1]?.word.endSeconds : observed[u]?.word.startSeconds;
    const supportStart = v > u ? start : observed[u - 1]?.word.endSeconds;
    if (!Number.isFinite(supportStart) || !Number.isFinite(end) || end! <= supportStart! || end! - supportStart! > 3 + 1e-10)
      return reject("Original conflict requires positive measured support of at most three seconds.");
    const edgeRemoval = input.removeSentenceEdgeExtraWords === true && x === y && edges.has(x)
      && v === u + 1 && lexicalTokens(observed[u].word.text).length === 1;
    // At a zero-width boundary the following sentence owns the extra word,
    // except at the original section end, where only the preceding one exists.
    const sentenceStart = Math.max(...[...edges].filter(e => edgeRemoval && x === n ? e < x : e <= x));
    const sentenceEnd = Math.min(...[...edges].filter(e => edgeRemoval && x < n ? e > y : e >= y));
    const interior = x !== sentenceStart && y !== sentenceEnd;
    const checkSentenceEnvelope = (requiresReview: boolean): {
      blocked?: Extract<AnchoredCorrespondenceResult, { status: "blocked" }>;
      inferred?: readonly CaptionSentenceBreak[];
      removalEnvelope?: AnchoredCorrespondenceGroup["removalEnvelope"];
    } => {
      if (interior) return {};
      const first = pairs.find(p => p.a >= sentenceStart), last = pairs.findLast(p => p.a < sentenceEnd);
      const observedStart = x === sentenceStart ? u : first?.b;
      const observedEnd = y === sentenceEnd ? v : last?.endB;
      const firstWord = observedStart === undefined ? undefined : observed[observedStart];
      const lastWord = observedEnd === undefined ? undefined : observed[observedEnd - 1];
      const rejection = reject("Sentence-edge conflict lacks a uniquely matched original measured sentence envelope.");
      let removalEnvelope: AnchoredCorrespondenceGroup["removalEnvelope"];
      if (edgeRemoval) {
        const blocked = { blocked: { ...rejection, unverifiedSentenceEnvelope: true as const } };
        if (!firstWord || !lastWord || observedStart === undefined || observedEnd === undefined
          || (x !== sentenceStart && first?.a !== sentenceStart)
          || (y !== sentenceEnd && last?.endA !== sentenceEnd)
          || (sentenceStart === 0) !== (observedStart === 0)
          || (sentenceEnd === n) !== (observedEnd === m)
          || observed[observedStart - 1]?.word === firstWord.word
          || observed[observedEnd]?.word === lastWord.word) return blocked;
        // A terminal mark on another whole measurement would place the
        // observed sentence boundary inside the proposed owner.
        for (let at = observedStart; at < observedEnd - 1; at++) {
          if (observed[at].word !== observed[at + 1].word && sentenceEndPunctuation.test(observed[at].word.text))
            return blocked;
        }
        removalEnvelope = { start: observedStart, end: observedEnd };
      }
      const startUnverified = observedStart !== undefined && observedStart > 0
        && !sentenceEndPunctuation.test(observed[observedStart - 1].word.text);
      const endUnverified = (!edgeRemoval || sentenceEnd < n) && lastWord && !sentenceEndPunctuation.test(lastWord.word.text);
      if (firstWord && lastWord && !startUnverified && !endUnverified) return { removalEnvelope };
      if (!input.inferSentenceBreaks || !firstWord || !lastWord
        || (!(startUnverified && sentenceStart > 0) && !(endUnverified && sentenceEnd < n))) return { blocked: rejection };
      const breaks = [
        ...(startUnverified ? [assessSentenceBreak(sentenceStart, observedStart!, g)] : []),
        ...(endUnverified ? [assessSentenceBreak(sentenceEnd, observedEnd!, g)] : [])
      ];
      if (!requiresReview && breaks.every(row => row?.automatic))
        return { inferred: breaks.map(row => row!.evidence), removalEnvelope };
      const candidate = breaks.length === 1 && canAcceptLexical && x < y && u < v ? breaks[0]?.evidence : undefined;
      return { blocked: { ...rejection, unverifiedSentenceEnvelope: true, ...(candidate ? { sentenceBreakCandidate: candidate } : {}) } };
    };

    if (input.wordingAcceptances?.length && x < y && u < v) {
      const source = observed.slice(u, v);
      const wordIds = [...new Set(source.map(row => row.word.wordId))];
      const phraseIds = [...new Set(source.map(row => row.phrase.phraseId))];
      const approvedStart = approvedMatches[x].index!;
      const approvedEnd = (approvedMatches[y]?.index ?? approvedText.length);
      const currentBreak = input.inferSentenceBreaks && input.wordingAcceptances.some(row => row.decision)
        ? checkSentenceEnvelope(true).blocked?.sentenceBreakCandidate : undefined;
      const acceptance = input.wordingAcceptances.find(({ conflict, decision }) =>
        conflict.approvedRange.tokenStart === x && conflict.approvedRange.tokenEnd === y &&
        conflict.approvedRange.characterStart === approvedStart &&
        conflict.approvedRange.characterEnd === approvedStart + approvedText.slice(approvedStart, approvedEnd).trimEnd().length &&
        conflict.approvedText === approvedText.slice(approvedStart, approvedEnd).trimEnd() &&
        conflict.observedText === [...new Map(source.map(row => [row.word.wordId, row.word.text])).values()].join(" ") &&
        conflict.startSeconds === supportStart && conflict.endSeconds === end &&
        wordIds.length === conflict.sourceWordIds.length && wordIds.every((id, index) => id === conflict.sourceWordIds[index]) &&
        phraseIds.length === conflict.sourcePhraseIds.length && phraseIds.every((id, index) => id === conflict.sourcePhraseIds[index]) &&
        (decision ? currentBreak !== undefined && isDeepStrictEqual(currentBreak, conflict.sentenceBreakCandidate)
          : captionWordingReviewKind(conflict) === "equivalent-number" || canAcceptLexical && captionWordingReviewKind(conflict) === "wording"));
      if (acceptance) {
        // The diagnostic lists whole measured words even when an exact neighbor
        // shares one of those measurements. Preserve that text and its support.
        let first = i, last = i;
        while (groups[first - 1]?.kind === "original" &&
          observed[groups[first].observedStart - 1]?.word === observed[u].word &&
          observed[groups[first - 1].observedStart]?.word === observed[u].word) first--;
        while (groups[last + 1]?.kind === "original" &&
          observed[groups[last].observedEnd]?.word === observed[v - 1].word &&
          observed[groups[last + 1].observedEnd - 1]?.word === observed[v - 1].word) last++;
        const { approvedStart, observedStart } = groups[first];
        const { approvedEnd, observedEnd } = groups[last];
        if (approvedStart >= sentenceStart && approvedEnd <= sentenceEnd &&
          approvedEnd - approvedStart <= 4 && observedEnd - observedStart <= 4 &&
          observed[observedStart - 1]?.word !== observed[observedStart].word &&
          observed[observedEnd - 1].word !== observed[observedEnd]?.word) {
          const position = approvedStart === sentenceStart ? "sentence-start" : approvedEnd === sentenceEnd ? "sentence-end" : "interior";
          groups.splice(first, last - first + 1, {
            approvedStart, approvedEnd, observedStart, observedEnd, kind: "replacement",
            wordingAcceptance: { id: acceptance.acceptanceId, position,
              ...(acceptance.decision ? { confirmedSentenceBreak: currentBreak } : {}),
              ...(captionWordingReviewKind(acceptance.conflict) === "equivalent-number" ? { equivalentNumber: true as const } : {}) },
            beforeAnchors: [], afterAnchors: []
          });
          i = first;
          continue;
        }
      }
    }
    if (protectedDecade || numericPossessive || (edgeRemoval && !canAcceptLexical))
      return { ...reject(protectedCaptionMeaning), protectedNumericPhrase: true };
    if (protectedMeaning) return reject(protectedCaptionMeaning);

    const anchors: CaptionSpanAnchor[] = [];
    const anchorsBeyondMatch = new Set<CaptionSpanAnchor>();
    for (const direction of [-1, 1]) {
      let passedMatch = false;
      for (let distance = 1; distance <= 8; distance++) {
        const h = groups[i + direction * distance];
        if (!h || h.approvedStart < sentenceStart || h.approvedEnd > sentenceEnd) break;
        if (input.lookPastNumericEquivalences && interior && h.kind === "reviewed-equivalence") {
          // A complete numeric match keeps the context connected without supplying an anchor.
          const left = leftAt[h.approvedStart], right = rightAt[h.observedStart];
          if (left?.status !== "parsed" || right?.status !== "parsed" || left.tokenRange.end !== h.approvedEnd
            || right.tokenRange.end !== h.observedEnd) break;
          const meaning = counterpartMeaning(approvedText, segment.segmentId, left, right, input.numericInterpretations);
          if (meaning === undefined || meaning !== counterpartMeaning(rawText, "raw", right, left, rawInterpretations)) break;
          passedMatch = true;
          continue;
        }
        if (h.kind !== "original") break;
        if (passedMatch && (direction < 0 ? x - h.approvedStart > 8 || u - h.observedStart > 8
          : h.approvedEnd - y > 8 || h.observedEnd - v > 8)) break;
        const original = observed[h.observedStart];
        // A lexical piece of a bundled measured word is not an independent anchor.
        const wordLength = lexicalTokens(original.word.text).length;
        if (wordLength !== 1) {
          // Traverse a grouped measurement only when every token matched exactly.
          if ((combined || edgeRemoval) && distance + wordLength - 1 <= 8 && Array.from({ length: wordLength }, (_, offset) =>
            groups[i + direction * (distance + offset)]).every(part => part?.kind === "original"
              && part.approvedStart >= sentenceStart && part.approvedEnd <= sentenceEnd
              && observed[part.observedStart].word === original.word)) {
            distance += wordLength - 1;
            passedMatch = true;
            continue;
          }
          if (!articleBundled) break;
          continue;
        }
        const anchor = { wordId: original.word.wordId, phraseId: original.phrase.phraseId,
          approvedTokenIndex: h.approvedStart, observedTokenIndex: h.observedStart };
        anchors.push(anchor);
        if (passedMatch) anchorsBeyondMatch.add(anchor);
      }
    }
    anchors.sort((l, r) => {
      const distance = (h: CaptionSpanAnchor) => h.approvedTokenIndex < x ? x - h.approvedTokenIndex : h.approvedTokenIndex - y + 1;
      return distance(l) - distance(r) || l.approvedTokenIndex - r.approvedTokenIndex;
    });
    if (anchorsBeyondMatch.size && anchors.length > 4) {
      // Skipping a verified match can put all four nearest anchors on one side.
      const beforeConflict = (anchor: CaptionSpanAnchor) => anchor.approvedTokenIndex < x;
      const firstSide = beforeConflict(anchors[0]);
      if (anchors.slice(0, 4).every(anchor => beforeConflict(anchor) === firstSide)) {
        const oppositeSide = anchors.findIndex(anchor => beforeConflict(anchor) !== firstSide);
        if (oppositeSide >= 4 && anchorsBeyondMatch.has(anchors[oppositeSide])) {
          anchors.splice(3, 0, ...anchors.splice(oppositeSide, 1));
        }
      }
    }
    let selected = anchors.slice(0, 4).sort((l, r) => l.approvedTokenIndex - r.approvedTokenIndex);
    if (selected.length < 4 || (interior
      && (!selected.some(h => h.approvedTokenIndex < x) || !selected.some(h => h.approvedTokenIndex >= y)))) {
      // Retry the same checks on the combined span, using only its outer context.
      const connector = groups[i + 1], followingConflict = groups[i + 2];
      if (input.combineNearbyConflicts && interior && !combined && !articleBundled && !substitutionBundled && v > u && y > x
        && connector?.kind === "original" && ["and", "or", "to", "with"].includes(approved[connector.approvedStart])
        && lexicalTokens(observed[connector.observedStart].word.text).length === 1
        && followingConflict?.kind === "replacement" && followingConflict.approvedEnd > followingConflict.approvedStart
        && followingConflict.observedEnd > followingConflict.observedStart
        && followingConflict.approvedEnd < sentenceEnd && followingConflict.approvedEnd - x <= 4 && followingConflict.observedEnd - u <= 4
        && observed[u - 1]?.word !== observed[u].word
        && observed[followingConflict.observedEnd - 1].word !== observed[followingConflict.observedEnd]?.word) {
        combinedConflict = { ...g, approvedEnd: followingConflict.approvedEnd, observedEnd: followingConflict.observedEnd };
        groups.splice(i, 3, combinedConflict);
        i--;
        continue;
      }
      const envelope = checkSentenceEnvelope(true).blocked;
      return envelope?.unverifiedSentenceEnvelope ? envelope : reject(insufficientCaptionContext);
    }
    const occurrences = (tokens: readonly string[], side: "approved" | "observed") => {
      const positions = tokens.length + Number(edgeRemoval && side === "approved" && x === n);
      if (!spendContextWork(positions * selected.length)) return 0;
      const base = side === "approved" ? x : u;
      let count = 0;
      for (let at = 0; at < positions; at++) {
        if (selected.every(h => {
          const index = side === "approved" ? h.approvedTokenIndex : h.observedTokenIndex;
          return tokens[at + index - base] === approved[h.approvedTokenIndex];
        })) count++;
      }
      return count;
    };
    for (let count = 5; count <= anchors.length && (occurrences(approved, "approved") !== 1 || occurrences(rawTokens, "observed") !== 1); count++)
      selected = anchors.slice(0, count).sort((l, r) => l.approvedTokenIndex - r.approvedTokenIndex);
    const unique = occurrences(approved, "approved") === 1 && occurrences(rawTokens, "observed") === 1;
    if (contextWork > MAX_WINDOWED_CONTEXT_WORK) return partitionFailure("work-limit", { approved: x, observed: u }, sectionEnd);
    if (!unique) return reject("Original contextual anchors repeat in a complete section sequence.");
    const envelope = checkSentenceEnvelope(false);
    if (contextWork > MAX_WINDOWED_CONTEXT_WORK) return partitionFailure("work-limit", { approved: x, observed: u }, sectionEnd);
    if (envelope.blocked) return envelope.blocked;
    groups[i] = { ...g, beforeAnchors: selected.filter(h => h.approvedTokenIndex < x), afterAnchors: selected.filter(h => h.approvedTokenIndex >= y),
      ...(envelope.removalEnvelope ? { removalEnvelope: envelope.removalEnvelope } : {}),
      ...(envelope.inferred ? { inferredSentenceBreaks: envelope.inferred } : {}) };
    if (substitutionBundled) usedBundledSubstitution = true;
  }
  return ambiguous ? { status: "blocked", approvedIndex: ambiguous.a, observedIndex: ambiguous.b,
    reason: "Ambiguous complete original monotonic correspondence.", beforeAnchors: pairs.slice(-8).map(p => ({ wordId: observed[p.b].word.wordId,
      phraseId: observed[p.b].phrase.phraseId, approvedTokenIndex: p.a, observedTokenIndex: p.b })), afterAnchors: [] }
    : { status: "matched", groups, ...(usedBundledSubstitution ? { usedBundledSubstitution: true } : {}),
      ...(selected ? { windowProof: selected.proof } : {}) };
}
