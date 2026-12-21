/** Adapts validated current/legacy caption ownership once for both acoustic
 * consumers. Original phrase/word measurements and caption presentation survive. */
import { hashText } from "../schemas/manifest-serialization.js";
import { canonicalIdentity } from "../visual-materialization/scene-image-authority.js";
import { NUMERIC_SPEECH_POLICY, parseNumericSpeech } from "../shared/numeric-speech.js";
import { matchPacingLexicalUnits } from "../shared/speech-lexical-equivalence.js";
import { speechLexicalSpans } from "../shared/speech-lexical-spans.js";
import { projectMeasuredNumericText } from "../shared/measured-numeric-text.js";
import { effectiveCaptionSupport } from "./effective-caption-support.js";
import { NUMERIC_REFERENCE_POLICY, resolveAcousticReferenceGroups, type AcousticReferenceInput, type AcousticReferenceGroupInput,
  type AcousticReferenceGroup, type AcousticReferenceResult, type NumericReferenceIssue } from "./numeric-acoustic-references.js";
import type { ProductionTimelineCurrentInputs } from "./timeline-input-reader.js";

/** Keeps structured source diagnostics while preserving the existing throwing
 * context API. Runtime projection/transport of issues is owned by Phase 2. */
export class NumericAcousticReferenceError extends Error {
  constructor(readonly issues: readonly NumericReferenceIssue[]) {
    super(issues.map(i => `${i.message} Expression “${i.expression}” in segment ${i.segmentId}.`).join(" "));
    this.name = "NumericAcousticReferenceError";
  }
}

/** Minimal measured-input contract also permits correction readers to validate
 * numeric authority without constructing editorial, caption or media identities. */
export type MeasuredAcousticReferenceInputs = Pick<ProductionTimelineCurrentInputs, "numericSpeechAuthorities" | "numericSpeechCandidateEvidence"> & {
  readonly narration: { readonly segments: readonly Pick<ProductionTimelineCurrentInputs["narration"]["segments"][number], "segmentId" | "text" | "inputAudioHash" | "durationSeconds" | "speechPlan">[] };
  readonly speechTiming: Omit<ProductionTimelineCurrentInputs["speechTiming"], "identity">;
};
export function prepareTimelineAcousticReferenceInputs(inputs: MeasuredAcousticReferenceInputs): { sources: AcousticReferenceInput[]; issues: NumericReferenceIssue[] } {
  const sources: AcousticReferenceInput[] = [], issues: NumericReferenceIssue[] = [];
  for (const source of inputs.narration.segments) {
    const evidence = inputs.speechTiming.originalEvidence;
    const original = evidence?.segments.filter(s => s.segmentId === source.segmentId);
    const playback = inputs.speechTiming.segments.find(s => s.segmentId === source.segmentId);
    const timing = original?.length === 1 ? { ...original[0], durationSeconds: original[0].bindingDurationSeconds } : playback;
    const bindingDuration = original?.length === 1 ? original[0].bindingDurationSeconds : source.durationSeconds;
    const words = timing?.phrases?.flatMap(p => (p.words ?? []).map(w => ({ ...w, phraseId: p.phraseId }))) ?? [];
    const proof = inputs.speechTiming.reconciliation;
    const joinGroupedHyphens = (proof?.schemaVersion === 2 || proof?.schemaVersion === 3)
      && proof.policy.groupedHyphenSupport === "original-phrase-v1"
      && source.speechPlan?.plan.sourceMap.some(mapping => mapping.selectionReason === "grouped");
    const projection = projectMeasuredNumericText(timing?.phrases ?? [], joinGroupedHyphens);
    const measuredPhrases = (timing?.phrases ?? []).filter(p => projection.joinedPhraseIds.includes(p.phraseId))
      .map(p => ({ phraseId: p.phraseId, text: p.text, sourceWordIds: p.words!.map(w => w.wordId) })) ?? [];
    const rawTimingHash = hashText(canonicalIdentity({ segmentId: source.segmentId, inputAudioHash: timing?.inputAudioHash, phrases: timing?.phrases }));
    const issue = (message: string) => issues.push({ code: "numeric-choice-stale", message, segmentId: source.segmentId, groupId: "",
      expression: source.text, range: { start: 0, end: source.text.length }, bindingHash: rawTimingHash,
      sourceWordIds: words.map(w => w.wordId), sourcePhraseIds: [...new Set(words.map(w => w.phraseId))], startSeconds: 0, endSeconds: source.durationSeconds });
    if (evidence && (original?.length !== 1 || evidence.segments.length !== inputs.narration.segments.length
      || evidence.approvedTextHash !== hashText(JSON.stringify(inputs.narration.segments.map(s => ({ segmentId: s.segmentId, text: s.text }))))
      || proof && (proof.rawTimingHash !== evidence.rawTimingHash || proof.approvedTextHash !== evidence.approvedTextHash)
      || !playback || playback.inputAudioHash !== source.inputAudioHash
      || !Number.isFinite(bindingDuration) || Math.abs(bindingDuration - source.durationSeconds) > .0000005 + 1e-12)) {
      issue("Missing or inconsistent original measured evidence. Restore current source timing and refresh source captions."); continue;
    }
    // Legacy injected adapters already supply measured phrases. A correction's
    // observed word must still be present; corrected-only words cannot prove it.
    if (!evidence && proof?.corrections.some(c => c.segmentId === source.segmentId
      && words.find(w => w.wordId === c.wordId && w.phraseId === c.phraseId)?.text !== c.observedText)) {
      issue("Original measured phrases are missing; corrected caption words cannot replace original evidence. Refresh source captions."); continue;
    }
    if (!words.length || timing?.phrases?.some(p => !p.words?.length) || (timing?.inputAudioHash && timing.inputAudioHash !== source.inputAudioHash)) {
      issue("Complete current measured words are required for independent alignment."); continue;
    }
    let supports: AcousticReferenceGroupInput[];
    try {
      const effective = effectiveCaptionSupport(inputs, source.segmentId);
      if (effective) {
        const numericReviews = new Set(proof?.schemaVersion === 2 || proof?.schemaVersion === 3
          ? proof.replacements.filter(row => row.segmentId === source.segmentId && row.equivalentNumberConfirmed && row.wordingAcceptanceId).map(row => row.spanId)
          : []);
        supports = effective.units.map(u => ({ groupId: u.unitId, displayText: u.text,
          approvedRange: { start: u.approvedRange.characterStart, end: u.approvedRange.characterEnd },
          sourceWordIds: u.sourceWordIds, sourcePhraseIds: u.sourcePhraseIds, startSeconds: u.startSeconds, endSeconds: u.endSeconds,
          ...(u.kind === "replacement-span" && numericReviews.has(u.spanId) ? { equivalentNumberConfirmed: true as const } : {}),
          ...(!u.sourceWordIds.length ? { supportKind: "approved-gap" as const } : {}) }));
        if (proof?.schemaVersion === 2 || proof?.schemaVersion === 3) for (const r of proof.replacements.filter(r => r.segmentId === source.segmentId && !r.approvedText))
          supports.push({ groupId: r.spanId, displayText: r.observedText,
            approvedRange: { start: r.approvedRange.characterStart, end: r.approvedRange.characterEnd },
            sourceWordIds: r.sourceWordIds, sourcePhraseIds: r.sourcePhraseIds, startSeconds: r.startSeconds, endSeconds: r.endSeconds, supportKind: "removed" });
        supports.sort((a, b) => a.startSeconds - b.startSeconds || a.endSeconds - b.endSeconds);
      } else {
        const request = { approvedText: source.text, measuredTexts: words.map(w => w.text), protectedEdges: new Set<number>() };
        let mapping = matchPacingLexicalUnits({ ...request, numericPolicy: NUMERIC_SPEECH_POLICY });
        if (mapping.status !== "matched") mapping = matchPacingLexicalUnits(request);
        if (mapping.status !== "matched") { issue("Approved speech cannot be uniquely grouped over original measured words."); continue; }
        const tokens = speechLexicalSpans(source.text);
        const numeric = parseNumericSpeech(source.text, { policy: NUMERIC_SPEECH_POLICY, sourceId: source.segmentId }).expressions;
        supports = [];
        for (let i = 0; i < words.length;) {
          const first = i, mapped = mapping.units[i];
          while (i + 1 < words.length && mapping.units[i + 1].from < mapping.units[i].to) i++;
          const start = tokens[mapped.from]?.start, last = tokens[mapping.units[i].to - 1];
          if (start === undefined || !last) { issue("Incomplete approved lexical ownership in a legacy group."); break; }
          const complete = numeric.filter(e => e.tokenRange.start >= mapped.from && e.tokenRange.end <= mapping.units[i].to);
          const characterStart = Math.min(start, ...complete.map(e => e.range.start));
          const characterEnd = Math.max(last.end, ...complete.map(e => e.range.end));
          const owned = words.slice(first, i + 1);
          supports.push({ groupId: `${source.segmentId}:${first}:${i + 1}`, displayText: owned.map(w => w.text).join(" "),
            approvedRange: { start: characterStart, end: characterEnd }, sourceWordIds: owned.map(w => w.wordId), sourcePhraseIds: [...new Set(owned.map(w => w.phraseId))],
            startSeconds: Math.min(...owned.map(w => w.startSeconds)), endSeconds: Math.max(...owned.map(w => w.endSeconds)) });
          i++;
        }
      }
    } catch (error) { issue(error instanceof Error ? error.message : "Invalid effective caption support."); continue; }
    sources.push({ segmentId: source.segmentId, approvedText: source.text,
      inputAudioHash: source.inputAudioHash, rawTimingHash, durationSeconds: bindingDuration,
      sourceWords: words, groups: supports, ...(measuredPhrases.length ? { measuredPhrases } : {}),
      ...(projection.joinedHyphenPhraseIds.length ? { joinGroupedHyphens: true } : {}),
      speechPlan: source.speechPlan, authorities: inputs.numericSpeechAuthorities?.[source.segmentId], candidateEvidence: inputs.numericSpeechCandidateEvidence?.[source.segmentId] });
  }
  return { sources, issues };
}

export function resolveTimelineAcousticReferenceGroups(inputs: MeasuredAcousticReferenceInputs): AcousticReferenceResult {
  const prepared = prepareTimelineAcousticReferenceInputs(inputs);
  const groups: AcousticReferenceGroup[] = [], issues = [...prepared.issues];
  for (const source of prepared.sources) {
    const result = resolveAcousticReferenceGroups(source);
    if (result.status === "blocked") issues.push(...result.issues);
    else groups.push(...result.groups);
  }
  const unknown = [...new Set([...Object.keys(inputs.numericSpeechAuthorities ?? {}), ...Object.keys(inputs.numericSpeechCandidateEvidence ?? {})])]
    .filter(id => !inputs.narration.segments.some(s => s.segmentId === id));
  for (const segmentId of unknown) issues.push({ code: "numeric-choice-stale", message: "Pronunciation authority targets an unknown source segment.", segmentId,
    groupId: "", expression: "", range: { start: 0, end: 0 }, bindingHash: "", sourceWordIds: [], sourcePhraseIds: [], startSeconds: 0, endSeconds: 0 });
  return issues.length ? { status: "blocked", policy: NUMERIC_REFERENCE_POLICY, issues }
    : { status: "resolved", policy: NUMERIC_REFERENCE_POLICY, groups, authorityHash: hashText(canonicalIdentity({ policy: NUMERIC_REFERENCE_POLICY, groups })) };
}
