import { speechLexicalSpans } from "../shared/speech-lexical-spans.js";
import { projectMeasuredNumericText, parseMeasuredNumericText, type MeasuredNumericProjection } from "../shared/measured-numeric-text.js";
/** Algorithm-3 effective-unit producer and reusable original-support engine.
 * Only algorithm 4 supplies numericPolicy; legacy replay retains omitted-policy
 * behavior. Does not publish artifacts or infer internal word measurements.
 */
import { hyphenatedNumberSuffixEnd, NUMERIC_SPEECH_POLICY, isSpeechDecadeToken, parseNumericSpeech, type NumericInterpretation } from "../shared/numeric-speech.js";
import type { ScriptSpeechTimingInput, ReconcileScriptSpeechTimingResult } from "./script-word-reconciliation.js";
import type { AnchoredCaptionReplacement, AnchoredSpeechTimingReconciliation, ApprovedCaptionRange, CaptionCorrespondenceConflict, EffectiveCaptionSegment, EffectiveCaptionUnit, SpeechTimingCorrection, SpeechTimingWord } from "./index.js";
import { matchAnchoredCaptionCorrespondence } from "./anchored-caption-correspondence.js";
import { reconcileScriptSpeechTimingV2 } from "./script-word-reconciliation-v2.js";
import { hashSpeechTiming, validateReusableRawSpeechTiming } from "./speech-timing.js";
import { hashText } from "../schemas/manifest-serialization.js";
import { isSpeechNumericToken, pacingLexicalTokens } from "../shared/speech-lexical-equivalence.js";
import type { NumericSpeechSourceMap } from "./numeric-speech-plan.js";
import { correspondenceGrid, MAX_CORRESPONDENCE_GRID, type PartitionFailureReason } from "./caption-correspondence-windows.js";

const maximumPartitionExcerptLength = 240;

function boundedPartitionExcerpt(text: string): string {
  return text.length <= maximumPartitionExcerptLength ? text : `${text.slice(0, maximumPartitionExcerptLength - 1).trimEnd()}…`;
}

export function reconcileScriptSpeechTimingV3(input: ScriptSpeechTimingInput, options: {
  readonly bundleMissingArticles?: boolean;
  readonly bundleMeasuredSubstitutions?: boolean;
  readonly lookPastNumericEquivalences?: boolean;
  readonly combineNearbyConflicts?: boolean;
  readonly inferSentenceBreaks?: boolean;
  readonly removeSentenceEdgeExtraWords?: boolean;
  readonly numericPolicy?: typeof NUMERIC_SPEECH_POLICY;
  readonly numericInterpretations?: Readonly<Record<string, readonly NumericInterpretation[]>>;
  readonly reviewedMappings?: Readonly<Record<string, readonly NumericSpeechSourceMap[]>>;
  readonly groupedProjections?: ReadonlyMap<string, MeasuredNumericProjection>;
  readonly windowed?: boolean;
} = {}): ReconcileScriptSpeechTimingResult {
  const { timing, approvedSegments } = input, { reconciliation: _old, ...raw } = timing;
  const lexicalTokens = (text: string) => pacingLexicalTokens(text, options.numericPolicy);
  const firstSpelling = (text: string) => {
    if (!options.numericPolicy) return text.match(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/u)?.[0];
    const span = speechLexicalSpans(text)[0];
    return span && text.slice(span.start, span.end);
  };
  const blocked = (segmentId: string | undefined, message: string, conflict?: CaptionCorrespondenceConflict, partitionFailure?: PartitionFailureReason): ReconcileScriptSpeechTimingResult => ({ status: "blocked",
    issues: [{ segmentId, ...(conflict ? { conflict } : {}), ...(partitionFailure ? { partitionFailure } : {}),
      message: partitionFailure ? message : `${message} Review original evidence; refresh source captions from current alignment or regenerate unsafe alignment; listen to the affected narration section.` }] });
  const validatedRaw = validateReusableRawSpeechTiming(raw);
  if (!validatedRaw.valid) return blocked(validatedRaw.issues[0].segmentId, `Unsafe original timing structure. ${validatedRaw.issues[0].message}`);
  if (new Set(approvedSegments.map(s => s.segmentId)).size !== approvedSegments.length
    || new Set(raw.segments.map(s => s.segmentId)).size !== raw.segments.length || raw.segments.length !== approvedSegments.length)
    return blocked(undefined, "Script and measured section coverage differ.");
  const replacements: AnchoredCaptionReplacement[] = [], corrections: SpeechTimingCorrection[] = [], effectiveSegments: EffectiveCaptionSegment[] = [];
  const windowProofs: NonNullable<AnchoredSpeechTimingReconciliation["windowedCorrespondence"]>["sections"][number][] = [];
  const rawTimingHash = hashSpeechTiming(raw);
  let usedBundledSubstitution = false;
  let usedSentenceBreakSupport = false;
  let usedSentenceEdgeRemoval = false;
  const originalsBySection = raw.segments.map(segment => {
    const approved = approvedSegments.find(source => source.segmentId === segment.segmentId);
    const text = approved?.text ?? "";
    const tokens = options.numericPolicy ? speechLexicalSpans(text).map(span => ({ 0: text.slice(span.start, span.end), index: span.start }))
      : [...text.matchAll(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu)];
    const observed = segment.phrases.flatMap(phrase => (phrase.words ?? []).flatMap(word =>
      lexicalTokens(word.text).map(text => ({ text, word, phrase }))));
    const overBudget = !!options.windowed && correspondenceGrid({ approved: 0, observed: 0 }, { approved: tokens.length, observed: observed.length }) > MAX_CORRESPONDENCE_GRID;
    return { segment, approved, tokens, observed, overBudget };
  });
  // Retain the existing individually measured spelling and reviewed expression
  // family. Its frozen validator proves original anchors before any corrected
  // text is used here solely to recover that already-validated mapping.
  const wholeGridSections = originalsBySection.filter(section => !section.overBudget);
  const legacy = wholeGridSections.length === raw.segments.length ? reconcileScriptSpeechTimingV2(input)
    : wholeGridSections.length ? reconcileScriptSpeechTimingV2({ ...input,
      timing: { ...raw, segments: wholeGridSections.map(section => section.segment) },
      approvedSegments: wholeGridSections.flatMap(section => section.approved ? [section.approved] : []),
    }) : undefined;
  if (legacy?.status === "resolved" && wholeGridSections.length === raw.segments.length && raw.segments.some(s => s.phrases.some(p => !p.words?.length))) return legacy;
  for (const { segment, approved, tokens, observed, overBudget } of originalsBySection) {
    if (!approved) return blocked(segment.segmentId, "Approved section is missing.");
    const wordingAcceptances = input.wordingAcceptances?.filter(row => row.segmentId === segment.segmentId && (!overBudget || (
      row.projectId === raw.projectId && row.rawTimingHash === rawTimingHash && (!row.decision || row.audioHash === segment.inputAudioHash)
    ))) ?? [];
    const reviewedMappings = options.reviewedMappings?.[segment.segmentId] ?? [];
    let match = matchAnchoredCaptionCorrespondence({
      approvedText: approved.text, segment, bundleMissingArticles: options.bundleMissingArticles,
      bundleMeasuredSubstitutions: options.bundleMeasuredSubstitutions,
      lookPastNumericEquivalences: options.lookPastNumericEquivalences,
      combineNearbyConflicts: options.combineNearbyConflicts,
      inferSentenceBreaks: options.inferSentenceBreaks,
      removeSentenceEdgeExtraWords: options.removeSentenceEdgeExtraWords,
      numericPolicy: options.numericPolicy, numericInterpretations: options.numericInterpretations?.[segment.segmentId],
      wordingAcceptances, reviewedMappings, groupedProjection: options.groupedProjections?.get(segment.segmentId), windowed: options.windowed
    });
    const legacySegment = legacy?.status === "resolved" ? legacy.segments.find(s => s.segmentId === segment.segmentId) : undefined;
    const legacyCorrections = legacy?.status === "resolved" ? legacy.timing.reconciliation?.corrections.filter(c => c.segmentId === segment.segmentId) ?? [] : [];
    if (match.status === "blocked" && !reviewedMappings.length && !wordingAcceptances.length && !match.protectedNumericPhrase
      && !match.unverifiedSentenceEnvelope && legacySegment && legacyCorrections.every(c => c.endSeconds - c.startSeconds <= 3
      && (!options.numericPolicy || ![c.approvedText, c.observedText].some(text => lexicalTokens(text).some(isSpeechDecadeToken)))))
      match = matchAnchoredCaptionCorrespondence({ approvedText: approved.text, segment: legacySegment, bundleMissingArticles: options.bundleMissingArticles, numericPolicy: options.numericPolicy, numericInterpretations: options.numericInterpretations?.[segment.segmentId] });
    if (match.status === "blocked") {
      const original = observed[match.observedIndex];
      const tokenEnd = Math.min(tokens.length, match.approvedEnd ?? match.approvedIndex + 1);
      const characterStart = tokens[match.approvedIndex]?.index ?? approved.text.length;
      const boundary = tokenEnd === match.approvedIndex ? characterStart : tokens[tokenEnd]?.index ?? approved.text.length;
      const characterEnd = boundary - (approved.text.slice(characterStart, boundary).match(/\s*$/u)?.[0].length ?? 0);
      const source = observed.slice(match.observedIndex, match.observedEnd ?? match.observedIndex + 1);
      const gapStart = observed[match.observedIndex - 1]?.word.endSeconds, gapEnd = observed[match.observedIndex]?.word.startSeconds;
      const conflict: CaptionCorrespondenceConflict = { approvedRange: { tokenStart: match.approvedIndex, tokenEnd, characterStart, characterEnd },
        approvedText: approved.text.slice(characterStart, characterEnd), observedText: [...new Map(source.map(o => [o.word.wordId, o.word.text])).values()].join(" "),
        sourceWordIds: [...new Set(source.map(o => o.word.wordId))], sourcePhraseIds: [...new Set(source.map(o => o.phrase.phraseId))],
        beforeAnchors: match.beforeAnchors ?? [], afterAnchors: match.afterAnchors ?? [], reason: match.reason,
        ...(match.sentenceBreakCandidate ? { sentenceBreakCandidate: match.sentenceBreakCandidate } : {}),
        ...(source.length ? { startSeconds: source[0].word.startSeconds, endSeconds: source.at(-1)!.word.endSeconds }
          : Number.isFinite(gapStart) && Number.isFinite(gapEnd) ? { startSeconds: gapStart, endSeconds: gapEnd } : {}) };
      if (match.partitionFailure) return blocked(segment.segmentId, match.reason, {
        ...conflict,
        approvedText: boundedPartitionExcerpt(conflict.approvedText),
        observedText: boundedPartitionExcerpt(conflict.observedText)
      }, match.partitionFailure);
      return blocked(segment.segmentId, `${match.reason} Original ${original?.phrase.phraseId ?? "missing phrase"}/${original?.word.wordId ?? "anchor gap"} at ${conflict.startSeconds ?? "unknown"}-${conflict.endSeconds ?? "unknown"}s: observed “${conflict.observedText}”, approved[${match.approvedIndex}] “${conflict.approvedText}”.`, conflict);
    }
    if (match.usedBundledSubstitution) usedBundledSubstitution = true;
    const supportedBreaks = match.groups.flatMap(group => group.wordingAcceptance?.confirmedSentenceBreak
      ? [group.wordingAcceptance.confirmedSentenceBreak] : group.inferredSentenceBreaks ?? []);
    if (supportedBreaks.length) usedSentenceBreakSupport = true;
    const breakWordIds = new Set(supportedBreaks.flatMap(row => [row.before.wordId, row.after.wordId]));
    // Nonlexical measured words supply display text and timing, never anchors.
    // Locate them only in the exact approved gap between correspondence groups.
    const symbols: { word: SpeechTimingWord; phraseId: string; approvedRange: ApprovedCaptionRange }[] = [];
    const projection = options.numericPolicy ? projectMeasuredNumericText(segment.phrases) : undefined;
    const numericBundles = projection?.joinedPhraseIds.length ? parseMeasuredNumericText(projection, { sourceId: "raw" })
      .filter(e => e.status !== "unsupported").map(e => ({ ...e,
        pieces: projection.pieces.filter(p => p.start < e.range.end && p.end > e.range.start) })) : [];
    const bundledSymbols = new Map<string, typeof match.groups[number]>();
    let observedPosition = 0;
    for (const phrase of segment.phrases) for (const word of phrase.words ?? []) {
      const count = lexicalTokens(word.text).length;
      if (count) { observedPosition += count; continue; }
      const bundle = numericBundles.find(e => e.pieces.some(p => p.wordId === word.wordId));
      const owner = bundle && match.groups.find(g => g.kind !== "replacement"
        && g.observedStart <= bundle.tokenRange.start && g.observedEnd >= bundle.tokenRange.end);
      if (owner) { bundledSymbols.set(word.wordId, owner); continue; }
      if (match.groups.some(group => group.observedStart < observedPosition && group.observedEnd > observedPosition))
        return blocked(segment.segmentId, "Nonlexical measured text lies inside an indivisible correspondence group.");
      const previous = match.groups.findLast(group => group.observedEnd <= observedPosition);
      const next = match.groups.find(group => group.observedStart >= observedPosition);
      const tokenIndex = previous?.approvedEnd ?? 0;
      if (next && next.approvedStart !== tokenIndex)
        return blocked(segment.segmentId, "Nonlexical measured text has ambiguous approved support.");
      const gapStart = Math.max(tokenIndex ? tokens[tokenIndex - 1].index! + tokens[tokenIndex - 1][0].length : 0,
        symbols.at(-1)?.approvedRange.characterEnd ?? 0);
      const gapEnd = tokens[tokenIndex]?.index ?? approved.text.length;
      const characterStart = approved.text.indexOf(word.text, gapStart);
      const repeatedAt = approved.text.indexOf(word.text, characterStart + word.text.length);
      if (characterStart < gapStart || characterStart + word.text.length > gapEnd
        || repeatedAt !== -1 && repeatedAt < gapEnd)
        return blocked(segment.segmentId, "Nonlexical measured text lacks unique exact approved support.");
      symbols.push({ word, phraseId: phrase.phraseId, approvedRange: { tokenStart: tokenIndex, tokenEnd: tokenIndex,
        characterStart, characterEnd: characterStart + word.text.length } });
    }
    const numericExpressions = options.numericPolicy ? parseNumericSpeech(approved.text, { policy: options.numericPolicy, sourceId: segment.segmentId }).expressions : [];
    const range = (start: number, end: number): ApprovedCaptionRange => {
      const characterStart = numericExpressions.find(e => e.tokenRange.start === start)?.range.start ?? (start === 0 && !symbols.some(symbol => symbol.approvedRange.tokenStart === 0)
        ? 0 : tokens[start]?.index ?? approved.text.length);
      const boundary = Math.min(numericExpressions.find(e => e.tokenRange.start === end)?.range.start ?? tokens[end]?.index ?? approved.text.length,
        ...symbols.filter(symbol => symbol.approvedRange.tokenStart === end).map(symbol => symbol.approvedRange.characterStart));
      const characterEnd = end === start ? characterStart : boundary - (approved.text.slice(characterStart, boundary).match(/\s*$/u)?.[0].length ?? 0);
      return { tokenStart: start, tokenEnd: end, characterStart, characterEnd };
    };
    const groups: typeof match.groups[number][] = [];
    for (const group of match.groups) {
      const previous = groups.at(-1);
      const hyphenatedNumber = previous && numericExpressions.find(expression => {
        const suffixEnd = hyphenatedNumberSuffixEnd(approved.text, expression.range);
        const nextTokenStart = tokens[group.approvedStart]?.index;
        return suffixEnd !== undefined && nextTokenStart !== undefined &&
          previous.approvedStart <= expression.tokenRange.start && expression.tokenRange.end <= group.approvedStart &&
          expression.range.end < nextTokenStart && nextTokenStart < suffixEnd;
      });
      if (previous && hyphenatedNumber && group.kind !== "replacement" &&
        (previous.kind !== "replacement" || previous.wordingAcceptance)) {
        groups[groups.length - 1] = { ...previous, approvedEnd: group.approvedEnd, observedEnd: group.observedEnd };
        continue;
      }
      if (previous && previous.observedEnd > previous.observedStart && group.observedEnd > group.observedStart
        && observed[previous.observedEnd - 1].word === observed[group.observedStart].word) {
        if (previous.kind === "replacement" || group.kind === "replacement")
          return blocked(segment.segmentId, "A conflict splits an indivisible original measured word.");
        groups[groups.length - 1] = { ...previous, approvedEnd: group.approvedEnd, observedEnd: group.observedEnd };
      } else groups.push(group);
    }
    const units: EffectiveCaptionUnit[] = [];
    const originals = segment.phrases.flatMap(p => (p.words ?? []).map(word => ({ word, phraseId: p.phraseId })));
    if (overBudget) {
      let a = 0, b = 0;
      for (const group of groups) {
        if (group.approvedStart !== a || group.observedStart !== b || group.approvedEnd < a || group.observedEnd < b)
          return blocked(segment.segmentId, "Windowed correspondence does not cover the original section in order.");
        a = group.approvedEnd;
        b = group.observedEnd;
      }
      if (!match.windowProof || a !== tokens.length || b !== observed.length)
        return blocked(segment.segmentId, "Windowed correspondence lacks complete original section coverage.");
      const acceptedIds = new Set(groups.flatMap(group => group.wordingAcceptance ? [group.wordingAcceptance.id] : []));
      const appliedReviews = wordingAcceptances.filter(row => acceptedIds.has(row.acceptanceId));
      windowProofs.push({ segmentId: segment.segmentId, ...match.windowProof,
        ...(appliedReviews.length ? { wordingReviewHash: hashText(JSON.stringify(appliedReviews.map(row => ({
          acceptanceId: row.acceptanceId, projectId: row.projectId, scriptApprovalId: row.scriptApprovalId,
          rawTimingHash: row.rawTimingHash, audioHash: row.decision ? row.audioHash : undefined,
        })))) } : {}),
      });
    }
    const originalById = new Map(originals.map((o, i) => [o.word.wordId, { ...o, index: i }]));
    for (const [index, group] of groups.entries()) {
      const approvedRange = range(group.approvedStart, group.approvedEnd);
      const approvedText = approved.text.slice(approvedRange.characterStart, approvedRange.characterEnd);
      const source = observed.slice(group.observedStart, group.observedEnd);
      const ownedIds = new Set(source.map(o => o.word.wordId));
      for (const [wordId, owner] of bundledSymbols) if (owner.observedStart >= group.observedStart && owner.observedEnd <= group.observedEnd) ownedIds.add(wordId);
      const owned = [...ownedIds].map(id => originalById.get(id)!).sort((a, b) => a.index - b.index);
      const words = owned.map(o => o.word);
      const sourceWordIds = words.map(w => w.wordId), sourcePhraseIds = [...new Set(owned.length ? owned.map(o => o.phraseId)
        : [observed[group.observedStart - 1]?.phrase.phraseId, observed[group.observedStart]?.phrase.phraseId].filter((id): id is string => !!id))];
      const startSeconds = words[0]?.startSeconds ?? observed[group.observedStart - 1]?.word.endSeconds;
      const endSeconds = words.at(-1)?.endSeconds ?? observed[group.observedStart]?.word.startSeconds;
      if (!Number.isFinite(startSeconds) || !Number.isFinite(endSeconds) || endSeconds <= startSeconds
        || startSeconds < 0 || endSeconds > segment.durationSeconds)
        return blocked(segment.segmentId, `Unsafe original support for approved “${approvedText}”.`);
      const common = { unitId: `unit-${segment.segmentId}-${index + 1}`, segmentId: segment.segmentId, text: approvedText,
        approvedRange, sourceWordIds, sourcePhraseIds, startSeconds, endSeconds };
      if (group.kind === "replacement") {
        if (group.removalEnvelope) usedSentenceEdgeRemoval = true;
        const spanId = `span-${segment.segmentId}-${index + 1}`;
        const beforeAnchors = group.beforeAnchors, afterAnchors = group.afterAnchors;
        const breakProof = group.inferredSentenceBreaks ? { inferredSentenceBreaks: group.inferredSentenceBreaks } : {};
        const position = group.wordingAcceptance?.position ??
          (!beforeAnchors.length ? "sentence-start" : !afterAnchors.length ? "sentence-end" : "interior");
        const sentenceEnvelope = group.wordingAcceptance || position === "interior" ? undefined : (() => {
          const { start, end } = group.removalEnvelope ?? (() => {
            const edges = [0, ...tokens.flatMap((t, i) => /[.!?]/u.test(approved.text.slice(t.index! + t[0].length, tokens[i + 1]?.index ?? approved.text.length)) ? [i + 1] : []), tokens.length];
            const sentenceStart = Math.max(...edges.filter(e => e <= group.approvedStart));
            const sentenceEnd = Math.min(...edges.filter(e => e >= group.approvedEnd));
            return { start: groups.find(g => g.approvedStart === sentenceStart)!.observedStart,
              end: groups.findLast(g => g.approvedEnd === sentenceEnd)!.observedEnd };
          })();
          return { sourcePhraseIds: [...new Set(observed.slice(start, end).map(o => o.phrase.phraseId))],
            startSeconds: observed[start].word.startSeconds, endSeconds: observed[end - 1].word.endSeconds };
        })();
        // Existing isolated substitutions retain their individual measured-word
        // representation. Bundles/omissions/removals have explicit span proof.
        if (!group.wordingAcceptance && group.approvedEnd - group.approvedStart === 1 && source.length === 1 && lexicalTokens(words[0].text).length === 1) {
          const existing = legacyCorrections.find(c => c.wordId === words[0].wordId);
          const correction = existing ?? { segmentId: segment.segmentId, phraseId: source[0].phrase.phraseId, wordId: words[0].wordId,
            observedText: words[0].text, approvedText, startSeconds, endSeconds, basis: position,
            approvedTokenIndex: group.approvedStart, contextWordIds: [...beforeAnchors, ...afterAnchors].map(a => a.wordId) };
          corrections.push({ ...correction, ...breakProof });
          units.push({ ...common, kind: "measured-word", basis: "legacy-correction" });
        } else {
          replacements.push({ spanId, segmentId: segment.segmentId, approvedRange, approvedText,
            observedText: words.map(w => w.text).join(" "), sourceWordIds, sourcePhraseIds,
            startSeconds, endSeconds, beforeAnchors, afterAnchors, position, ...breakProof,
            ...(group.wordingAcceptance ? { wordingAcceptanceId: group.wordingAcceptance.id } : {}),
            ...(group.wordingAcceptance?.confirmedSentenceBreak ? { confirmedSentenceBreak: group.wordingAcceptance.confirmedSentenceBreak } : {}),
            ...(group.wordingAcceptance?.equivalentNumber ? { equivalentNumberConfirmed: true as const } : {}),
            supportBasis: words.length ? "measured-words" : "anchor-gap", ...(sentenceEnvelope ? { sentenceEnvelope } : {}) });
          if (approvedText) units.push({ ...common, kind: "replacement-span", spanId });
        }
      } else {
        const numeric = [...source.map(o => o.text), ...lexicalTokens(approvedText)].some(text =>
          isSpeechNumericToken(text) || (options.numericPolicy !== undefined && isSpeechDecadeToken(text)));
        if (!(options.numericPolicy && numeric && group.kind === "reviewed-equivalence") && words.length === 1 && source.length > 1 && !legacySegment
          && lexicalTokens(words[0].text).join(" ") !== lexicalTokens(approvedText).join(" "))
          return blocked(segment.segmentId, `A spelling replacement requires individual measured words: observed “${words[0].text}”, approved “${approvedText}”.`);
        const reviewedBundle = group.kind === "reviewed-equivalence" && (numeric || source.length !== group.approvedEnd - group.approvedStart);
        const legacyWord = words.length === 1 ? legacySegment?.phrases.flatMap(p => p.words ?? []).find(w => w.wordId === words[0].wordId) : undefined;
        const text = options.numericPolicy || words.some(word => breakWordIds.has(word.wordId))
          ? approvedText : legacyWord?.text ?? (reviewedBundle ? words.map(w => w.text).join(" ") : approvedText);
        const existing = legacyCorrections.find(c => words.length === 1 && c.wordId === words[0].wordId);
        if (existing) corrections.push(existing);
        else if (words.length === 1 && source.length === 1 && group.approvedEnd - group.approvedStart === 1 && !numeric
          && firstSpelling(words[0].text) !== tokens[group.approvedStart][0]) {
          corrections.push({ segmentId: segment.segmentId, phraseId: source[0].phrase.phraseId, wordId: words[0].wordId,
            observedText: words[0].text, approvedText: text, startSeconds, endSeconds, approvedTokenIndex: group.approvedStart,
            basis: group.kind === "reviewed-equivalence" ? "reviewed-spelling" : "exact-spelling", contextWordIds: [] });
        }
        units.push({ ...common, text, kind: "measured-word", basis: existing ? "legacy-correction" : group.kind });
      }
    }
    for (const [index, symbol] of symbols.entries()) units.push({ kind: "measured-word", basis: "original",
      unitId: `unit-${segment.segmentId}-symbol-${index + 1}`, segmentId: segment.segmentId, text: symbol.word.text,
      approvedRange: symbol.approvedRange, sourceWordIds: [symbol.word.wordId], sourcePhraseIds: [symbol.phraseId],
      startSeconds: symbol.word.startSeconds, endSeconds: symbol.word.endSeconds });
    units.sort((left, right) => left.startSeconds - right.startSeconds);
    if (overBudget) {
      const removed = replacements.filter(span => span.segmentId === segment.segmentId && !span.approvedText);
      const sourceWordIds = [...units, ...removed].sort((left, right) => left.startSeconds - right.startSeconds)
        .flatMap(unit => unit.sourceWordIds);
      if (sourceWordIds.length !== originals.length || originals.some(({ word }, i) => word.wordId !== sourceWordIds[i]))
        return blocked(segment.segmentId, "Windowed correspondence does not preserve the complete original measured word order.");
    }
    effectiveSegments.push({ segmentId: segment.segmentId, durationSeconds: segment.durationSeconds, units });
  }
  const reconciliation: AnchoredSpeechTimingReconciliation = { schemaVersion: 2, algorithmVersion: 3,
    rawTimingHash, approvedTextHash: hashText(JSON.stringify(approvedSegments.map(s => ({ segmentId: s.segmentId, text: s.text })))),
    policy: {
      ...(options.bundleMissingArticles === false ? {} : { missingArticleSupport: "following-measured-word-v1" }),
      ...(usedBundledSubstitution ? { bundledSubstitutionSupport: "whole-measured-word-v1" } : {}),
      ...(options.lookPastNumericEquivalences ? { numericAnchorContext: "verified-expression-v1" } : {}),
      ...(options.combineNearbyConflicts ? { nearbyConflictSupport: "exact-connector-v1" } : {}),
      ...(usedSentenceBreakSupport ? { sentenceBreakSupport: "original-measured-context-v1" } : {}),
      ...(usedSentenceEdgeRemoval ? { sentenceEdgeRemovalSupport: "original-measured-word-v1" } : {}),
      maxConflictTokens: 4, maxSupportSeconds: 3, minimumOriginalAnchors: 4, anchorWindowTokens: 8
    }, corrections, replacements, effectiveSegments,
    ...(windowProofs.length ? { windowedCorrespondence: { schemaVersion: 1, sections: windowProofs } } : {}) };
  const segments = raw.segments.map(segment => ({ ...segment, phrases: segment.phrases.map(phrase => {
    const changed = corrections.filter(c => c.segmentId === segment.segmentId && c.phraseId === phrase.phraseId);
    if (!changed.length) return phrase;
    const words = phrase.words!.map(word => ({ ...word, text: changed.find(c => c.wordId === word.wordId)?.approvedText ?? word.text }));
    return { ...phrase, words, text: words.map(w => w.text).join(" ") };
  }) }));
  return { status: "resolved", timing: { ...raw, reconciliation }, segments, effectiveSegments };
}
