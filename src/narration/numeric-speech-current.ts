/** Shared current-reader contract and source-audio freshness checks. Persistence
 * readers own source/revision validation; this module does not save decisions,
 * generate audio or reinterpret legacy synthesis provenance. */
import { legacyNumericParseOptions, NUMERIC_SPEECH_POLICY } from "../shared/numeric-speech.js";
import { canonicalIdentity } from "../visual-materialization/scene-image-authority.js";
import { composeNumericSpeechPlan, type NumericSpeechPlan, type NumericSpeechPlanChoice } from "./numeric-speech-plan.js";
import type { NarrationProviderMetadata, NarrationSegmentState, NarrationStateFile, NarrationValidationIssue } from "./index.js";
import type { ProductionTimelineCurrentInputs } from "../timeline/timeline-input-reader.js";

export interface NumericAudioSpeechPlan {
  readonly schemaVersion: NumericSpeechPlan["schemaVersion"];
  readonly plan: NumericSpeechPlan;
  /** Exact provider request, bound to independently inspected source audio. */
  readonly providerRequestText: string;
  readonly inputAudioHash: string;
  readonly providerMetadata: NarrationProviderMetadata;
}
export interface NumericSpeechCurrentSnapshot {
  readonly policy: typeof NUMERIC_SPEECH_POLICY;
  readonly documentRevision: number;
  readonly newSynthesisChoices?: Readonly<Record<string, readonly NumericSpeechPlanChoice[]>>;
  readonly authorities?: ProductionTimelineCurrentInputs["numericSpeechAuthorities"];
  readonly candidateEvidence?: ProductionTimelineCurrentInputs["numericSpeechCandidateEvidence"];
}
export interface NumericSpeechCurrentReader {
  /** Returns normalized, independently source-checked inputs, never client claims.
   * Default startup registration and revisioned storage are owned by 4.2/4.5. */
  readCurrent(input: { readonly projectId: string }): Promise<
    | { readonly status: "ready"; readonly snapshot: NumericSpeechCurrentSnapshot }
    | { readonly status: "blocked"; readonly issues: readonly NarrationValidationIssue[] }
  >;
}
const same = (a: unknown, b: unknown) => canonicalIdentity(a) === canonicalIdentity(b);

function replayChoices(plan: NumericSpeechPlan): NumericSpeechPlanChoice[] {
  return plan.sourceMap.flatMap(m => m.choice ? [{ choiceId: m.choice.choiceId, revision: m.choice.revision, expressionId: m.expressionId,
    ...(m.selectionReason === "grouped" ? { groupedPhrase: m.groupedPhrase, effectiveBinding: m.effectiveBinding }
      : m.selectionReason === "reviewed" ? { reviewedWording: m.reviewedWording }
      : m.selectionReason === "custom" ? { customText: m.spokenText } : { readingId: m.readingId }),
    ...(m.interpretation ? { interpretation: m.interpretation } : {}),
  }] : []);
}

/** Replays the stored pure plan and independently supplied segment/provider/audio
 * binding. A self-hash alone cannot establish exact request or source ownership. */
export function validateNumericAudioSpeechPlan(value: unknown, state: Pick<NarrationStateFile, "scriptApproval">,
  segment: Pick<NarrationSegmentState, "segmentId" | "text" | "providerId" | "providerMetadata">,
  inputAudioHash?: string): value is NumericAudioSpeechPlan {
  try {
    const saved = value as NumericAudioSpeechPlan;
    if (!saved || !saved.plan || saved.plan.schemaVersion !== saved.schemaVersion
      || !/^sha256:[a-f0-9]{64}$/.test(saved.inputAudioHash) || saved.providerRequestText !== saved.plan.spokenText
      || saved.plan.segmentId !== segment.segmentId || saved.plan.displayText !== segment.text
      || !same(saved.plan.scriptApproval, state.scriptApproval)
      || !same(saved.providerMetadata, segment.providerMetadata) || saved.providerMetadata?.id !== segment.providerId
      || inputAudioHash !== undefined && saved.inputAudioHash !== inputAudioHash || !Array.isArray(saved.plan.sourceMap)) return false;
    const choices = replayChoices(saved.plan);
    const input = { segmentId: segment.segmentId, displayText: segment.text,
      scriptApproval: state.scriptApproval, documentRevision: saved.plan.documentRevision, choices };
    const replay = composeNumericSpeechPlan(input);
    if (replay.status === "resolved" && same(saved.plan, replay.plan)) return true;
    return legacyNumericParseOptions.some(options => {
      const legacy = composeNumericSpeechPlan(input, options);
      return legacy.status === "resolved" && same(saved.plan, legacy.plan);
    });
  } catch { return false; }
}

const intent = (plan: NumericSpeechPlan) => ({ policy: plan.policy, segmentId: plan.segmentId,
  scriptApproval: plan.scriptApproval, displayTextHash: plan.displayTextHash, spokenTextHash: plan.spokenTextHash, sourceMap: plan.sourceMap });

/** New-synthesis choices stale source audio; retrospective authority only stales
 * downstream readers. Unrelated document revisions do not invalidate a segment. */
export function numericNarrationAuthorityIssues(state: NarrationStateFile, snapshot: NumericSpeechCurrentSnapshot | undefined,
  audioHashes: Readonly<Record<string, string>> = {}): readonly NarrationValidationIssue[] {
  const issues: NarrationValidationIssue[] = [];
  const stale = (segmentId: string, message: string, canRegenerateReviewed = false) => issues.push({ code: "numeric-choice-stale", segmentId,
    message: `${message} Explicitly regenerate this narration segment, then refresh timing and downstream outputs.`,
    ...(canRegenerateReviewed ? { synthesisRecovery: "regenerate-segment" } : {}) });
  if (snapshot && (snapshot.policy !== NUMERIC_SPEECH_POLICY || !Number.isSafeInteger(snapshot.documentRevision) || snapshot.documentRevision < 0))
    return [{ code: "numeric-choice-stale", message: "Numeric policy/revision is unsupported. Review current pronunciation choices before explicit narration generation." }];
  for (const segment of state.segments) {
    const saved = segment.speechPlan, choices = snapshot ? snapshot.newSynthesisChoices?.[segment.segmentId] ?? [] : undefined;
    if (saved && !validateNumericAudioSpeechPlan(saved, state, segment, audioHashes[segment.segmentId])) {
      stale(segment.segmentId, "Saved numeric speech plan, exact request, provider or verified audio binding is invalid."); continue;
    }
    if (!saved && !choices?.length) continue; // Missing legacy intent is not fabricated audio provenance.
    if (!saved && segment.audioArtifactRef === undefined) continue; // An unrecorded segment has no audio to invalidate.
    if (!saved) { stale(segment.segmentId, "A new-synthesis pronunciation choice has no corresponding audio-bound plan."); continue; }
    const input = { segmentId: segment.segmentId, displayText: segment.text,
      scriptApproval: state.scriptApproval, documentRevision: snapshot?.documentRevision ?? saved.plan.documentRevision,
      choices: choices ?? replayChoices(saved.plan) };
    const expected = composeNumericSpeechPlan(input);
    if (expected.status === "resolved" && same(intent(expected.plan), intent(saved.plan))) continue;
    // Historical plans remain valid if the original request still replays with the current choices.
    if (!legacyNumericParseOptions.some(options => {
      const legacy = composeNumericSpeechPlan(input, options);
      return legacy.status === "resolved" && same(intent(legacy.plan), intent(saved.plan));
    })) stale(segment.segmentId, "New-synthesis pronunciation intent changed after this audio was generated.",
      expected.status === "resolved" && (expected.plan.schemaVersion >= 2 || saved.schemaVersion >= 2));
  }
  return issues;
}
