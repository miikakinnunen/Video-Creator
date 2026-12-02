/** Numeric correction envelope owner. Replays anchored support and independently
 * resolves current reference authority; it neither trusts stored selected words
 * nor writes audio, recognition, caption artifacts or pronunciation history. */
import { numericSpeechRecovery } from "../shared/numeric-speech-issues.js";
import { NUMERIC_SPEECH_POLICY, parseNumericSpeech } from "../shared/numeric-speech.js";
import type { ScriptSpeechTimingInput, ReconcileScriptSpeechTimingResult } from "./script-word-reconciliation.js";
import { reconcileScriptSpeechTimingV3 } from "./script-word-reconciliation-v3.js";
import { resolveNumericReferenceAuthority } from "../timeline/numeric-reference-authority.js";

export function reconcileScriptSpeechTimingV4(input: ScriptSpeechTimingInput, options: {
  readonly bundleMeasuredSubstitutions: boolean;
  readonly lookPastNumericEquivalences: boolean;
  readonly combineNearbyConflicts: boolean;
}): ReconcileScriptSpeechTimingResult {
  const numericInterpretations = Object.fromEntries(input.approvedSegments.map(segment => {
    const expressions = parseNumericSpeech(segment.text, { policy: NUMERIC_SPEECH_POLICY, sourceId: segment.segmentId }).expressions;
    return [segment.segmentId, expressions.flatMap(expression => {
      const interpretation = input.numericSpeech?.audioPlans?.[segment.segmentId]?.plan.sourceMap.find(m => m.expressionId === expression.expressionId)?.interpretation
        ?? input.numericSpeech?.authorities?.[segment.segmentId]?.find(a => a.expressionId === expression.expressionId)?.interpretation;
      return interpretation ? [{ ...interpretation, range: expression.range }] : [];
    })];
  }));
  const result = reconcileScriptSpeechTimingV3(input, { ...options, numericPolicy: NUMERIC_SPEECH_POLICY, numericInterpretations });
  if (result.status === "blocked") return { ...result, issues: result.issues.map(issue => {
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
    const code = expression.status === "unsupported" ? "numeric-expression-unsupported" as const
      : expression.status === "choice-required" ? "numeric-pronunciation-required" as const : "numeric-semantic-conflict" as const;
    return { ...issue, code, expression: expression.text, expressionId: expression.expressionId, range: expression.range,
      sourceWordIds: conflict.sourceWordIds, sourcePhraseIds: conflict.sourcePhraseIds,
      ...(conflict.startSeconds === undefined ? {} : { startSeconds: conflict.startSeconds }),
      ...(conflict.endSeconds === undefined ? {} : { endSeconds: conflict.endSeconds }), remediation: numericSpeechRecovery(code) };
  }) };
  const proof = result.timing.reconciliation;
  if (proof?.schemaVersion !== 2 || !result.effectiveSegments) return { status: "blocked", issues: [{
    message: "Numeric correction requires complete original word support; refresh source captions from current measured alignment." }] };
  const reference = resolveNumericReferenceAuthority({
    narration: { segments: input.timing.segments.map(s => ({ segmentId: s.segmentId,
      text: input.approvedSegments.find(a => a.segmentId === s.segmentId)!.text,
      inputAudioHash: s.inputAudioHash, durationSeconds: s.durationSeconds, speechPlan: input.numericSpeech?.audioPlans?.[s.segmentId] })) },
    speechTiming: { segments: input.timing.segments, reconciliation: proof, effectiveCaptionSegments: result.effectiveSegments },
    numericSpeechAuthorities: input.numericSpeech?.authorities,
    numericSpeechCandidateEvidence: input.numericSpeech?.candidateEvidence,
  });
  if (reference.status === "blocked") return { status: "blocked", issues: reference.issues.map(i => ({
    ...i, remediation: numericSpeechRecovery(i.code) })) };
  return { ...result, timing: { ...result.timing, reconciliation: { ...proof,
    schemaVersion: 3, algorithmVersion: 4, numericAuthority: reference.authority } } };
}
