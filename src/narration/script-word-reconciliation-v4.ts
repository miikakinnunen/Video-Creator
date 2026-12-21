/** Numeric correction envelope owner. Replays anchored support and independently
 * resolves current reference authority; it neither trusts stored selected words
 * nor writes audio, recognition, caption artifacts or pronunciation history. */
import { numericSpeechRecovery } from "../shared/numeric-speech-issues.js";
import { NUMERIC_SPEECH_POLICY, parseNumericSpeech } from "../shared/numeric-speech.js";
import { projectMeasuredNumericText } from "../shared/measured-numeric-text.js";
import type { ScriptSpeechTimingInput, ReconcileScriptSpeechTimingResult } from "./script-word-reconciliation.js";
import { reconcileScriptSpeechTimingV3 } from "./script-word-reconciliation-v3.js";
import { resolveNumericReferenceAuthority } from "../timeline/numeric-reference-authority.js";
import type { NumericReferenceIssue } from "../timeline/numeric-acoustic-references.js";
import { validateNumericAudioSpeechPlan } from "./numeric-speech-current.js";

function reviewedExpectation(input: ScriptSpeechTimingInput, segmentId: string, expressionId: string) {
  const spoken = input.numericSpeech?.audioPlans?.[segmentId];
  const measured = input.timing.segments.find(segment => segment.segmentId === segmentId);
  const source = input.approvedSegments.find(segment => segment.segmentId === segmentId);
  if (!spoken || !source || !measured || spoken.inputAudioHash !== measured.inputAudioHash
    || spoken.plan.segmentId !== segmentId || spoken.plan.displayText !== source.text) return;
  const mapping = spoken.plan.sourceMap.find(row => row.expressionId === expressionId
    && (row.selectionReason === "reviewed" || row.selectionReason === "grouped"));
  if (mapping) return { mapping, measured, source };
}

/** Use original words and times for a diagnostic excerpt. The reviewed
 * request is expectation only, even when original evidence supports playback. */
function describeReviewedMismatch(input: ScriptSpeechTimingInput, issue: NumericReferenceIssue) {
  if (issue.code !== "numeric-semantic-conflict" || !issue.expressionId || !issue.range) return {};
  const reviewed = reviewedExpectation(input, issue.segmentId, issue.expressionId);
  if (!reviewed || reviewed.mapping.displayRange.start !== issue.range.start || reviewed.mapping.displayRange.end !== issue.range.end) return {};
  const diagnostic = { expectedSpokenText: reviewed.mapping.spokenText };
  const expression = parseNumericSpeech(reviewed.source.text, { policy: NUMERIC_SPEECH_POLICY, sourceId: issue.segmentId })
    .expressions.find(row => row.expressionId === issue.expressionId);
  const selectedIds = new Set(issue.sourceWordIds);
  const words = reviewed.measured.phrases.flatMap(phrase => (phrase.words ?? []).filter(word => selectedIds.has(word.wordId))
    .map(word => ({ word, phraseId: phrase.phraseId })));
  if (!expression || !words.length || words.length !== issue.sourceWordIds.length
    || words.some(({ word }, i) => word.wordId !== issue.sourceWordIds[i])
    || JSON.stringify([...new Set(words.map(row => row.phraseId))]) !== JSON.stringify(issue.sourcePhraseIds)
    || words[0].word.startSeconds !== issue.startSeconds || words.at(-1)?.word.endSeconds !== issue.endSeconds
    || issue.endSeconds <= issue.startSeconds) return diagnostic;
  return { ...diagnostic, conflict: {
    approvedRange: { characterStart: issue.range.start, characterEnd: issue.range.end,
      tokenStart: expression.tokenRange.start, tokenEnd: expression.tokenRange.end },
    approvedText: issue.expression, observedText: words.map(row => row.word.text).join(" "),
    startSeconds: issue.startSeconds, endSeconds: issue.endSeconds,
    sourceWordIds: issue.sourceWordIds, sourcePhraseIds: issue.sourcePhraseIds,
    beforeAnchors: [], afterAnchors: [], reason: issue.message,
  } };
}

export function reconcileScriptSpeechTimingV4(input: ScriptSpeechTimingInput, options: {
  readonly bundleMeasuredSubstitutions: boolean;
  readonly lookPastNumericEquivalences: boolean;
  readonly combineNearbyConflicts: boolean;
  readonly inferSentenceBreaks?: boolean;
  readonly removeSentenceEdgeExtraWords?: boolean;
  readonly joinGroupedHyphens?: boolean;
  readonly windowed?: boolean;
}): ReconcileScriptSpeechTimingResult {
  const numericInterpretations = Object.fromEntries(input.approvedSegments.map(segment => {
    const expressions = parseNumericSpeech(segment.text, { policy: NUMERIC_SPEECH_POLICY, sourceId: segment.segmentId }).expressions;
    return [segment.segmentId, expressions.flatMap(expression => {
      const interpretation = input.numericSpeech?.audioPlans?.[segment.segmentId]?.plan.sourceMap.find(m => m.expressionId === expression.expressionId)?.interpretation
        ?? input.numericSpeech?.authorities?.[segment.segmentId]?.find(a => a.expressionId === expression.expressionId)?.interpretation;
      return interpretation ? [{ ...interpretation, range: expression.range }] : [];
    })];
  }));
  const reviewedMappings = Object.fromEntries(input.approvedSegments.flatMap(source => {
    const saved = input.numericSpeech?.audioPlans?.[source.segmentId];
    if (!saved || saved.schemaVersion < 2) return [];
    const measured = input.timing.segments.find(segment => segment.segmentId === source.segmentId);
    if (!measured || !validateNumericAudioSpeechPlan(saved, { scriptApproval: saved.plan.scriptApproval },
      { segmentId: source.segmentId, text: source.text, providerId: saved.providerMetadata?.id, providerMetadata: saved.providerMetadata },
      measured.inputAudioHash)) return [];
    return [[source.segmentId, saved.plan.sourceMap.filter(mapping => mapping.selectionReason === "reviewed" || mapping.selectionReason === "grouped")]];
  }));
  const groupedProjections = new Map(input.timing.segments.flatMap(segment => {
    if (!options.joinGroupedHyphens || !reviewedMappings[segment.segmentId]?.some(mapping => mapping.selectionReason === "grouped")) return [];
    const projection = projectMeasuredNumericText(segment.phrases, true);
    return projection.joinedHyphenPhraseIds.length ? [[segment.segmentId, projection] as const] : [];
  }));
  const result = reconcileScriptSpeechTimingV3(input, { ...options, numericPolicy: NUMERIC_SPEECH_POLICY, numericInterpretations, reviewedMappings, groupedProjections });
  if (result.status === "blocked") return { ...result, issues: result.issues.map(issue => {
    if (issue.partitionFailure) return issue;
    const source = input.approvedSegments.find(s => s.segmentId === issue.segmentId);
    const conflict = issue.conflict;
    if (!source || !conflict) return issue;
    const expressions = parseNumericSpeech(source.text, { policy: NUMERIC_SPEECH_POLICY, sourceId: source.segmentId,
      interpretations: numericInterpretations[source.segmentId] }).expressions.filter(e =>
        e.range.start < conflict.approvedRange.characterEnd && e.range.end > conflict.approvedRange.characterStart);
    // Only annotate actual numeric conflicts. Nonnumeric/negation and unsafe
    // measurement failures retain their original diagnostic and recovery.
    const expression = expressions.length === 1 ? expressions[0] : undefined;
    if (!expression) return issue;
    const reviewed = reviewedExpectation(input, source.segmentId, expression.expressionId);
    const code = reviewed ? "numeric-semantic-conflict" as const : expression.status === "unsupported" ? "numeric-expression-unsupported" as const
      : expression.status === "choice-required" ? "numeric-pronunciation-required" as const : "numeric-semantic-conflict" as const;
    const range = reviewed?.mapping.displayRange ?? expression.range;
    return { ...issue, code, expression: source.text.slice(range.start, range.end), expressionId: expression.expressionId, range,
      ...(reviewed ? { expectedSpokenText: reviewed.mapping.spokenText } : {}),
      sourceWordIds: conflict.sourceWordIds, sourcePhraseIds: conflict.sourcePhraseIds,
      ...(conflict.startSeconds === undefined ? {} : { startSeconds: conflict.startSeconds }),
      ...(conflict.endSeconds === undefined ? {} : { endSeconds: conflict.endSeconds }), remediation: numericSpeechRecovery(code) };
  }) };
  const anchoredProof = result.timing.reconciliation;
  if (anchoredProof?.schemaVersion !== 2 || !result.effectiveSegments) return { status: "blocked", issues: [{
    message: "Numeric correction requires complete original word support; refresh source captions from current measured alignment." }] };
  const proof = groupedProjections.size
    ? { ...anchoredProof, policy: { ...anchoredProof.policy, groupedHyphenSupport: "original-phrase-v1" as const } }
    : anchoredProof;
  const reference = resolveNumericReferenceAuthority({
    narration: { segments: input.timing.segments.map(s => ({ segmentId: s.segmentId,
      text: input.approvedSegments.find(a => a.segmentId === s.segmentId)!.text,
      inputAudioHash: s.inputAudioHash, durationSeconds: s.durationSeconds, speechPlan: input.numericSpeech?.audioPlans?.[s.segmentId] })) },
    speechTiming: { segments: input.timing.segments, reconciliation: proof, effectiveCaptionSegments: result.effectiveSegments },
    numericSpeechAuthorities: input.numericSpeech?.authorities,
    numericSpeechCandidateEvidence: input.numericSpeech?.candidateEvidence,
  });
  if (reference.status === "blocked") return { status: "blocked", issues: reference.issues.map(i => ({
    ...i, ...describeReviewedMismatch(input, i), remediation: numericSpeechRecovery(i.code) })) };
  return { ...result, timing: { ...result.timing, reconciliation: { ...proof,
    schemaVersion: 3, algorithmVersion: 4, numericAuthority: reference.authority } } };
}
