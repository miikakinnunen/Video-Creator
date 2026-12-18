/** Resolve already-established complete caption/support groups to model speech.
 * Source readers own reconciliation proof; this boundary independently preserves
 * original ownership and validates numeric authority. No I/O, defaults or cuts. */
import { validateNumericAudioSpeechPlan, type NumericAudioSpeechPlan } from "../narration/numeric-speech-current.js";
import { captionNumberReviewText, equivalentCaptionNumber, equivalentCaptionPossessiveSpeech, groupedPhraseReferenceWording, hyphenatedNumberSuffixEnd, matchesGroupedMeasuredWording, matchesReviewedMeasuredWording, NUMERIC_SPEECH_POLICY, parseNumericSpeech, resolveNumericSpeechCounterpart, type NumericExpression, type NumericInterpretation, type NumericMeaning, type NumericParseCompatibility, type NumericRange } from "../shared/numeric-speech.js";
import { pacingLexicalTokens } from "../shared/speech-lexical-equivalence.js";
import { speechLexicalSpans } from "../shared/speech-lexical-spans.js";
import { projectMeasuredNumericText } from "../shared/measured-numeric-text.js";
import { englishAcousticLexicalReference } from "./acoustic-reference.js";
import { hashText } from "../schemas/manifest-serialization.js";
import { canonicalIdentity } from "../visual-materialization/scene-image-authority.js";
import { evaluateNumericCandidateEvidence, type NumericCandidateEvidence } from "./numeric-candidate-policy.js";
import { reuseInspectionPreparation } from "../diagnostics/read-inspection-operation.js";

export const NUMERIC_REFERENCE_POLICY = "numeric-acoustic-reference-v1" as const;
export interface AcousticReferenceSourceWord {
  readonly wordId: string; readonly phraseId: string; readonly text: string;
  readonly startSeconds: number; readonly endSeconds: number;
}
export interface AcousticReferenceGroupInput {
  readonly groupId: string;
  readonly displayText: string;
  readonly approvedRange: NumericRange;
  readonly sourceWordIds: readonly string[];
  readonly sourcePhraseIds: readonly string[];
  readonly startSeconds: number; readonly endSeconds: number;
  /** Approved gaps carry existing positive anchor-gap proof, never word timing. */
  readonly supportKind?: "measured" | "approved-gap" | "removed";
  readonly equivalentNumberConfirmed?: true;
}
interface BoundPronunciation {
  readonly schemaVersion: 1;
  readonly policy: typeof NUMERIC_SPEECH_POLICY;
  readonly expressionId: string;
  readonly bindingHash: string;
  readonly authorityId: string;
  readonly spokenText: string;
  readonly interpretation?: Omit<NumericInterpretation, "range">;
}
/** Normalized inputs from validated plan/decision readers, not persisted formats. */
export type NumericAcousticAuthority = BoundPronunciation & (
  | { readonly kind: "speech-plan" }
  | { readonly kind: "existing-audio-choice"; readonly revision: number; readonly listeningConfirmed: true }
);
export interface AcousticReferenceInput {
  readonly speechPlan?: NumericAudioSpeechPlan;
  readonly segmentId: string; readonly approvedText: string;
  readonly inputAudioHash: string; readonly rawTimingHash: string;
  readonly durationSeconds: number;
  readonly sourceWords: readonly AcousticReferenceSourceWord[];
  /** Original phrase proof for numeric joins between measured pieces. Readers
   * rederive it from raw timing; the resolver verifies exact ordered coverage. */
  readonly measuredPhrases?: readonly { readonly phraseId: string; readonly text: string; readonly sourceWordIds: readonly string[] }[];
  readonly joinGroupedHyphens?: true;
  readonly groups: readonly AcousticReferenceGroupInput[];
  readonly authorities?: readonly NumericAcousticAuthority[];
  readonly candidateEvidence?: readonly NumericCandidateEvidence[];
}
export interface NumericReferenceIssue {
  readonly code: "numeric-pronunciation-required" | "numeric-expression-unsupported" | "numeric-semantic-conflict" | "numeric-choice-stale";
  readonly segmentId: string; readonly groupId: string; readonly expression: string;
  readonly expressionId?: string; readonly range: NumericRange; readonly bindingHash: string;
  readonly sourceWordIds: readonly string[]; readonly sourcePhraseIds: readonly string[];
  readonly startSeconds: number; readonly endSeconds: number;
  readonly message: string;
}
export interface AcousticReferenceGroup extends AcousticReferenceGroupInput {
  readonly segmentId: string; readonly bindingHash: string;
  readonly referenceText: string; readonly spokenText: string;
  readonly selections: readonly { readonly expressionId: string; readonly spokenText: string;
    readonly provenance: "counterpart" | NumericAcousticAuthority["kind"];
    readonly authorities: readonly NumericAcousticAuthority[] }[];
}
export type AcousticReferenceResult =
  | { readonly status: "resolved"; readonly policy: typeof NUMERIC_REFERENCE_POLICY; readonly groups: readonly AcousticReferenceGroup[]; readonly authorityHash: string }
  | { readonly status: "blocked"; readonly policy: typeof NUMERIC_REFERENCE_POLICY; readonly issues: readonly NumericReferenceIssue[] };
const key = (value: unknown) => canonicalIdentity(value);
const finite = (value: number) => Number.isFinite(value);
const validRange = (range: NumericRange, length: number) => Number.isInteger(range.start) && Number.isInteger(range.end)
  && range.start >= 0 && range.end >= range.start && range.end <= length;
const spoken = (e: NumericExpression) => !/\p{N}/u.test(e.text);
function sameMeaning(a: NumericMeaning, b: NumericMeaning): boolean { return key(a) === key(b); }
function parseOne(text: string, mode?: Omit<NumericInterpretation, "range">): NumericExpression | undefined {
  const first = parseNumericSpeech(text, { policy: NUMERIC_SPEECH_POLICY, sourceId: "reading" }).expressions;
  if (first.length !== 1 || first[0].range.start !== 0 || first[0].range.end !== text.length) return;
  return parseNumericSpeech(text, { policy: NUMERIC_SPEECH_POLICY, sourceId: "reading",
    interpretations: mode ? [{ range: first[0].range, ...mode }] : [] }).expressions[0];
}

/** One result supplies request construction and expected-reference lookup. Its
 * hash binds selected speech/provenance as well as exact original group support.
 * Historical candidate automation remains disabled until the empirical policy
 * in task 2.7 qualifies a family; missing authority yields review, never a default. */
export function numericAcousticGroupBinding(input: AcousticReferenceInput, groupId: string): string {
  return prepareNumericAcousticGroupBinding(input)(groupId);
}

/** Snapshot invariant canonical fields for this operation only. Each group still
 * hashes the complete canonical bytes: groupId precedes the large suffix, so a
 * shared hash prefix cannot eliminate that cost. No persisted identity changes. */
export function prepareNumericAcousticGroupBinding(input: AcousticReferenceInput): (groupId: string) => string {
  const fields = { policy: NUMERIC_REFERENCE_POLICY, segmentId: input.segmentId, approvedText: input.approvedText,
    inputAudioHash: input.inputAudioHash, rawTimingHash: input.rawTimingHash, durationSeconds: input.durationSeconds,
    sourceWords: input.sourceWords, groups: input.groups,
    ...(input.measuredPhrases ? { measuredPhrases: input.measuredPhrases } : {}),
    ...(input.joinGroupedHyphens ? { joinGroupedHyphens: true } : {}) };
  return reuseInspectionPreparation(bindingPreparation, input.segmentId, fields, snapshot => {
    const entries = Object.entries(snapshot).filter(([, value]) => value !== undefined)
      .sort(([a], [b]) => a.localeCompare(b));
    const field = ([name, value]: [string, unknown]) => `${JSON.stringify(name)}:${key(value)}`;
    const prefix = entries.filter(([name]) => name.localeCompare("groupId") < 0).map(field).join(",");
    const suffix = entries.filter(([name]) => name.localeCompare("groupId") > 0).map(field).join(",");
    const hashes = new Map<string, string>();
    const groupIds = new Set(snapshot.groups.map(group => group.groupId));
    return groupId => {
      let hash = hashes.get(groupId);
      if (hash === undefined) {
        hash = hashText(`{${prefix ? prefix + "," : ""}"groupId":${JSON.stringify(groupId)}${suffix ? "," + suffix : ""}}`);
        if (groupIds.has(groupId)) hashes.set(groupId, hash);
      }
      return hash;
    };
  });
}
const bindingPreparation = {};
const referencePreparation = {};

export function resolveAcousticReferenceGroups(input: AcousticReferenceInput): AcousticReferenceResult {
  return prepareAcousticReferenceResolver(input).resolve();
}

/** Owns only operation-local pure evidence work. Callers must independently
 * validate current sources/documents; every resolve evaluates its own authority
 * set and preserves expression-local diagnostics, including historical choices. */
export function prepareAcousticReferenceResolver(input: AcousticReferenceInput, options: NumericParseCompatibility = {}) {
  // Selection acceptance belongs to each resolve, including expression-local
  // historical choices. Only original support and captured plan/candidate input
  // participate in this preparation; no resolved/blocked result is retained.
  const { authorities, ...support } = input;
  const prepared = reuseInspectionPreparation(referencePreparation, input.segmentId, { ...support, ...options }, prepareReferenceSupport);
  const initialAuthorities = structuredClone(authorities);
  return { bindingFor: prepared.bindingFor, resolve(currentAuthorities = initialAuthorities): AcousticReferenceResult {
    return structuredClone(prepared.resolve(currentAuthorities));
  } };
}

function prepareReferenceSupport(input: Omit<AcousticReferenceInput, "authorities"> & NumericParseCompatibility) {
  const parseOptions = { policy: NUMERIC_SPEECH_POLICY, sourceId: input.segmentId,
    legacyDecades: input.legacyDecades, legacyHyphenatedNumbers: input.legacyHyphenatedNumbers };
  const rawIds = input.sourceWords.map(w => w.wordId);
  const wordIndex = new Map<string, number>();
  const wordsByPhrase = new Map<string, AcousticReferenceSourceWord[]>();
  for (const [index, word] of input.sourceWords.entries()) {
    if (!wordIndex.has(word.wordId)) wordIndex.set(word.wordId, index);
    const words = wordsByPhrase.get(word.phraseId) ?? [];
    words.push(word); wordsByPhrase.set(word.phraseId, words);
  }
  const uniqueWords = new Set(rawIds).size === rawIds.length;
  const uniqueGroupIds = new Set(input.groups.map(g => g.groupId)).size === input.groups.length;
  const sourceBinding = { segmentId: input.segmentId, approvedText: input.approvedText, inputAudioHash: input.inputAudioHash,
    rawTimingHash: input.rawTimingHash, durationSeconds: input.durationSeconds, sourceWords: input.sourceWords, groups: input.groups,
    ...(input.measuredPhrases ? { measuredPhrases: input.measuredPhrases } : {}),
    ...(input.joinGroupedHyphens ? { joinGroupedHyphens: true } : {}) };
  const approved = parseNumericSpeech(input.approvedText, parseOptions).expressions;
  const saved = input.speechPlan;
  const reviewedPlan = saved && saved.schemaVersion >= 2 && validateNumericAudioSpeechPlan(saved, { scriptApproval: saved.plan?.scriptApproval },
    { segmentId: input.segmentId, text: input.approvedText, providerId: saved.providerMetadata?.id, providerMetadata: saved.providerMetadata },
    input.inputAudioHash) ? saved.plan : undefined;
  const reviewedMappings = reviewedPlan?.sourceMap.filter(mapping => mapping.selectionReason === "reviewed" || mapping.selectionReason === "grouped") ?? [];
  const lexical = speechLexicalSpans(input.approvedText);
  const phraseProofs = new Map<string, NonNullable<AcousticReferenceInput["measuredPhrases"]>[number]>();
  for (const proof of input.measuredPhrases ?? []) if (!phraseProofs.has(proof.phraseId)) phraseProofs.set(proof.phraseId, proof);
  const phrases = [...wordsByPhrase].map(([phraseId, words]) => {
    const proof = phraseProofs.get(phraseId);
    return { phraseId, text: proof?.text ?? words.map(w => w.text).join(" "), words };
  });
  const projection = input.measuredPhrases ? projectMeasuredNumericText(phrases) : undefined;
  const validPhraseProof = !input.measuredPhrases || new Set(input.measuredPhrases.map(p => p.phraseId)).size === input.measuredPhrases.length
    && input.measuredPhrases.every(p => typeof p.text === "string" && p.sourceWordIds.length > 0
      && key(p.sourceWordIds) === key((wordsByPhrase.get(p.phraseId) ?? []).map(w => w.wordId))
      && !projection!.invalidPhraseIds.includes(p.phraseId));
  const groupBinding = prepareNumericAcousticGroupBinding(input);
  const pieces = new Map(projection?.pieces.map(p => [p.wordId, p]));
  const groupedProjection = input.joinGroupedHyphens && input.measuredPhrases ? projectMeasuredNumericText(phrases, true) : undefined;
  const groupedPieces = new Map(groupedProjection?.pieces.map(p => [p.wordId, p]));
  const support = input.groups.map(group => {
    const indices = group.sourceWordIds.map(id => wordIndex.get(id) ?? -1);
    const source = indices.map(i => input.sourceWords[i]).filter(Boolean);
    const splitToken = lexical.some(t => (t.start < group.approvedRange.start && t.end > group.approvedRange.start)
      || (t.start < group.approvedRange.end && t.end > group.approvedRange.end));
    const validWords = source.every(w => finite(w.startSeconds) && finite(w.endSeconds) && w.startSeconds >= 0 && w.endSeconds > w.startSeconds && w.endSeconds <= input.durationSeconds);
    const firstPiece = source.length ? pieces.get(source[0].wordId) : undefined;
    const lastPiece = source.length ? pieces.get(source.at(-1)!.wordId) : undefined;
    const observedText = firstPiece && lastPiece ? projection!.text.slice(firstPiece.start, lastPiece.end) : source.map(w => w.text).join(" ");
    const groupedFirst = source.length ? groupedPieces.get(source[0].wordId) : undefined;
    const groupedLast = source.length ? groupedPieces.get(source.at(-1)!.wordId) : undefined;
    const groupedText = groupedFirst && groupedLast ? groupedProjection!.text.slice(groupedFirst.start, groupedLast.end) : observedText;
    return { indices, source, splitToken, validWords, observedText, groupedText, bindingHash: groupBinding(group.groupId) };
  });
  return { bindingFor: groupBinding, resolve(currentAuthorities: readonly NumericAcousticAuthority[] | undefined): AcousticReferenceResult {
    const issues: NumericReferenceIssue[] = [], groups: AcousticReferenceGroup[] = [];
    const seen = new Set<string>();
    const consumedAuthority = new Set<NumericAcousticAuthority>();
    const consumedCandidate = new Set<NumericCandidateEvidence>();
    let approvedEnd = 0, lastWord = -1;
    for (const [groupIndex, group] of input.groups.entries()) {
      const { bindingHash, indices, source, splitToken, validWords, observedText, groupedText } = support[groupIndex];
      const groupText = input.approvedText.slice(group.approvedRange.start, group.approvedRange.end);
      const issue = (code: NumericReferenceIssue["code"], message: string, expression?: NumericExpression, reviewedRange?: NumericRange) => {
        issues.push({ code, message, segmentId: input.segmentId, groupId: group.groupId,
          expression: reviewedRange ? input.approvedText.slice(reviewedRange.start, reviewedRange.end)
            : expression?.text ?? (group.supportKind === "removed" ? group.displayText : groupText),
          ...(expression ? { expressionId: expression.expressionId } : {}), range: reviewedRange ?? expression?.range ?? group.approvedRange,
          bindingHash, sourceWordIds: group.sourceWordIds, sourcePhraseIds: group.sourcePhraseIds,
          startSeconds: group.startSeconds, endSeconds: group.endSeconds });
      };
      const gap = group.supportKind === "approved-gap", removal = group.supportKind === "removed";
      const validGroup = finite(input.durationSeconds) && input.durationSeconds > 0 && input.inputAudioHash && input.rawTimingHash
        && uniqueWords && uniqueGroupIds && group.groupId && validRange(group.approvedRange, input.approvedText.length)
        && !splitToken && (removal || (group.approvedRange.start >= approvedEnd && !pacingLexicalTokens(input.approvedText.slice(approvedEnd, group.approvedRange.start)).length))
        && finite(group.startSeconds) && finite(group.endSeconds) && group.startSeconds >= 0 && group.endSeconds > group.startSeconds && group.endSeconds <= input.durationSeconds
        && validWords && group.sourcePhraseIds.length > 0 && group.sourcePhraseIds.every(id => wordsByPhrase.has(id))
        && (!removal || group.approvedRange.start === group.approvedRange.end)
        && (gap ? !source.length && !group.sourceWordIds.length && input.sourceWords.every(w => w.endSeconds <= group.startSeconds || w.startSeconds >= group.endSeconds)
          : source.length > 0 && source.length === indices.length && indices.every((n, i) => n >= 0 && n > lastWord && (!i || n === indices[i - 1] + 1))
            && !group.sourceWordIds.some(id => seen.has(id)) && key([...new Set(source.map(w => w.phraseId))]) === key(group.sourcePhraseIds)
            && Math.min(...source.map(w => w.startSeconds)) === group.startSeconds && Math.max(...source.map(w => w.endSeconds)) === group.endSeconds);
      if (!validGroup || !validPhraseProof) { issue("numeric-choice-stale", "Incomplete, overlapping, stale or invalid original reference-group support."); continue; }
      for (const id of group.sourceWordIds) seen.add(id);
      if (indices.length) lastWord = indices.at(-1)!;
      if (!removal) approvedEnd = group.approvedRange.end;
      if (group.equivalentNumberConfirmed && !equivalentCaptionNumber(groupText, observedText)) {
        issue("numeric-semantic-conflict", "The confirmed number or its surrounding wording no longer matches the original measurement.");
        continue;
      }
      const observed = parseNumericSpeech(group.equivalentNumberConfirmed ? captionNumberReviewText(observedText) : observedText,
        { ...parseOptions, sourceId: input.segmentId + ":raw" }).expressions;
      const expressions = removal ? observed : approved.filter(e => e.range.start >= group.approvedRange.start && e.range.end <= group.approvedRange.end);
      if (!removal && approved.some(e => e.range.start < group.approvedRange.end && e.range.end > group.approvedRange.start && !expressions.includes(e))) {
        issue("numeric-choice-stale", "A reference group splits a complete numeric expression."); continue;
      }
      if (saved && saved.schemaVersion >= 2 && !reviewedPlan) {
        issue("numeric-choice-stale", "Audio-bound reviewed speech plan is invalid for current source."); continue;
      }
      const mapping = !removal && reviewedMappings.find(row => expressions.some(e => e.expressionId === row.expressionId));
      if (mapping && reviewedPlan) {
        const expression = expressions.find(e => e.expressionId === mapping.expressionId)!;
        if (gap || expressions.length !== 1 || mapping.displayRange.start !== group.approvedRange.start
          || mapping.displayRange.end > group.approvedRange.end
          || !/^[\s.,!?;:]*$/u.test(input.approvedText.slice(mapping.displayRange.end, group.approvedRange.end))) {
          issue("numeric-choice-stale", "Reviewed wording requires its complete approved range and original measured support.", expression, mapping.displayRange); continue;
        }
        if (!(mapping.selectionReason === "grouped" ? matchesGroupedMeasuredWording(mapping.groupedPhrase, groupedText)
          : matchesReviewedMeasuredWording(mapping.spokenText, observedText))) {
          issue("numeric-semantic-conflict", "Original measured words do not support the complete reviewed wording.", expression, mapping.displayRange); continue;
        }
        const authority: NumericAcousticAuthority = { schemaVersion: 1, policy: NUMERIC_SPEECH_POLICY, kind: "speech-plan",
          expressionId: mapping.expressionId, bindingHash, authorityId: reviewedPlan.planHash, spokenText: mapping.spokenText };
        const referenceWording = mapping.selectionReason === "grouped" ? groupedPhraseReferenceWording(mapping.groupedPhrase) : mapping.spokenText;
        groups.push({ ...group, segmentId: input.segmentId, bindingHash, spokenText: mapping.spokenText,
          referenceText: englishAcousticLexicalReference(referenceWording),
          selections: [{ expressionId: mapping.expressionId, spokenText: mapping.spokenText, provenance: "speech-plan", authorities: [authority] }] });
        continue;
      }
      const possessive = group.equivalentNumberConfirmed && !gap && !removal && !expressions.length
        ? equivalentCaptionPossessiveSpeech(groupText, observedText) : undefined;
      if (possessive) {
        groups.push({ ...group, segmentId: input.segmentId, bindingHash, spokenText: possessive,
          referenceText: englishAcousticLexicalReference(possessive), selections: [] });
        continue;
      }
      if (!gap && expressions.length !== observed.length) { issue("numeric-semantic-conflict", "Approved and measured numeric expressions do not correspond completely.", expressions[0]); continue; }
      let selectedText = removal ? observedText : groupText;
      const selections: AcousticReferenceGroup["selections"][number][] = [];
      for (let index = expressions.length - 1; index >= 0; index--) {
        const original = expressions[index];
        const authorities = [...currentAuthorities?.filter(a => a.expressionId === original.expressionId) ?? []];
        for (const authority of authorities) consumedAuthority.add(authority);
        if (input.speechPlan && !removal) {
          const saved = input.speechPlan;
          if (!validateNumericAudioSpeechPlan(saved, { scriptApproval: saved.plan?.scriptApproval },
            { segmentId: input.segmentId, text: input.approvedText, providerId: saved.providerMetadata?.id,
              providerMetadata: saved.providerMetadata }, input.inputAudioHash)) {
            issue("numeric-choice-stale", "Audio-bound speech plan is invalid for current source.", original); continue;
          }
          const mapping = saved.plan.sourceMap.find(m => m.expressionId === original.expressionId);
          // A verified older plan can lack a whole-decade entry. In that case the
          // original text and measurements must establish correspondence below.
          const newExpression = !mapping && original.status === "parsed" && (original.meaning.kind === "decade" ||
            hyphenatedNumberSuffixEnd(input.approvedText, original.range) !== undefined);
          if (!newExpression && (!mapping || mapping.displayRange.start !== original.range.start || mapping.displayRange.end !== original.range.end)) {
            issue("numeric-choice-stale", "Speech plan lacks complete current expression ownership.", original); continue;
          }
          if (mapping) authorities.push({ schemaVersion: 1, policy: NUMERIC_SPEECH_POLICY, kind: "speech-plan", expressionId: original.expressionId,
            bindingHash, authorityId: saved.plan.planHash, spokenText: mapping.spokenText, interpretation: mapping.interpretation });
        }
        if (authorities.some(a => a.schemaVersion !== 1 || a.policy !== NUMERIC_SPEECH_POLICY || !a.authorityId || a.bindingHash !== bindingHash
          || (a.kind !== "speech-plan" && (a.kind !== "existing-audio-choice" || a.listeningConfirmed !== true || !Number.isInteger(a.revision) || a.revision < 1)))) {
          issue("numeric-choice-stale", "Pronunciation authority is stale, unsupported or lacks current listening confirmation.", original); continue;
        }
        let expression = original;
        let mode = authorities[0]?.interpretation ?? (original.status === "parsed" && original.meaning.kind === "year" ? { numberMode: "year" as const } : undefined);
        const raw = observed[index];
        // A uniquely established year counterpart supplies interpretation, while
        // an unmarked digit-only default supplies no historical evidence.
        if (!mode && raw) {
          expression = resolveNumericSpeechCounterpart(input.approvedText, original, raw, parseOptions);
          if (expression.status === "parsed" && expression.meaning.kind === "year") mode = { numberMode: "year" };
        }
        if (mode) {
          const reparsed = parseNumericSpeech(input.approvedText, { ...parseOptions,
            interpretations: [{ range: original.range, ...mode }] }).expressions.find(e => e.expressionId === original.expressionId);
          if (reparsed) expression = reparsed;
        }
        if (expression.status !== "parsed") { issue(expression.code, expression.reason, original); continue; }
        const candidateEvidence = input.candidateEvidence?.filter(e => e.expressionId === original.expressionId) ?? [];
        for (const candidate of candidateEvidence) consumedCandidate.add(candidate);
        let candidateReason: string | undefined;
        if (candidateEvidence.length) {
          const evidence = candidateEvidence[0];
          const complete = candidateEvidence.length === 1 && evidence.candidates.length === expression.readings.length
            && evidence.candidates.every(c => expression.readings.some(r => r.readingId === c.readingId && r.spokenText === c.spokenText));
          const evaluated = complete ? evaluateNumericCandidateEvidence({ expressionId: original.expressionId, bindingHash,
            family: expression.meaning.kind, startSeconds: group.startSeconds, endSeconds: group.endSeconds }, evidence) : undefined;
          if (!evaluated || evaluated.status === "blocked") {
            issue("numeric-choice-stale", "Candidate evidence is stale, partial or not bound to the complete current reading set.", original); continue;
          }
          candidateReason = evaluated.reason;
        }
        const rawExpression = mode && raw ? parseOne(raw.text, mode) : raw;
        if (!gap && (rawExpression?.status !== "parsed" || !sameMeaning(expression.meaning, rawExpression.meaning))) {
          issue("numeric-semantic-conflict", "Measured numeric meaning differs from approved expression or selected interpretation.", original); continue;
        }
        const counterparts = [expression, rawExpression].filter((e): e is NumericExpression & { status: "parsed" } => !!e && e.status === "parsed" && spoken(e));
        const readings = [...counterparts.map(e => e.text), ...authorities.map(a => a.spokenText)];
        const normalized = readings.map(englishAcousticLexicalReference);
        if (new Set(normalized).size > 1) { issue("numeric-semantic-conflict", "Current spoken authorities disagree; pronunciation cannot override established speech.", original); continue; }
        const reading = readings[0];
        if (!reading) { issue("numeric-pronunciation-required", "Listen and select a compatible reading; historical defaults and unevaluated candidate scores are not speech evidence."
          + (candidateReason ? ` Candidate evaluation: ${candidateReason}.` : ""), original); continue; }
        const checked = parseOne(reading, mode ?? (expression.meaning.kind === "year" ? { numberMode: "year" } : undefined));
        if (checked?.status !== "parsed" || !sameMeaning(checked.meaning, expression.meaning)) { issue("numeric-semantic-conflict", "Selected speech does not preserve complete numeric meaning.", original); continue; }
        const offset = removal ? 0 : group.approvedRange.start;
        selectedText = selectedText.slice(0, original.range.start - offset) + reading + selectedText.slice(original.range.end - offset);
        selections.unshift({ expressionId: original.expressionId, spokenText: reading,
          provenance: authorities.some(a => a.kind === "existing-audio-choice") ? "existing-audio-choice" : authorities.length ? "speech-plan" : "counterpart", authorities });
      }
      const referenceText = englishAcousticLexicalReference(selectedText);
      if (!/^[A-Z]+(?:[' ][A-Z]+)*$/.test(referenceText)) {
        if (!issues.some(i => i.groupId === group.groupId)) issue("numeric-expression-unsupported", "Acoustic model requires supported English lexical material; speech cannot be stripped.");
        continue;
      }
      groups.push({ ...group, segmentId: input.segmentId, bindingHash, referenceText, spokenText: selectedText, selections });
    }
    if (seen.size !== rawIds.length || pacingLexicalTokens(input.approvedText.slice(approvedEnd)).length || currentAuthorities?.some(a => !consumedAuthority.has(a))
      || input.candidateEvidence?.some(e => !consumedCandidate.has(e))) {
      const group = input.groups[0];
      if (group) issues.push({ code: "numeric-choice-stale", segmentId: input.segmentId, groupId: group.groupId,
        expression: input.approvedText, range: { start: 0, end: input.approvedText.length }, bindingHash: hashText(key(sourceBinding)),
        sourceWordIds: rawIds, sourcePhraseIds: [...new Set(input.sourceWords.map(w => w.phraseId))], startSeconds: 0,
        endSeconds: input.durationSeconds, message: "Incomplete source coverage or pronunciation authority targets an unknown expression." });
    }
    if (!input.groups.length) return { status: "blocked", policy: NUMERIC_REFERENCE_POLICY, issues: [{ code: "numeric-choice-stale", segmentId: input.segmentId,
      groupId: "", expression: input.approvedText, range: { start: 0, end: input.approvedText.length }, bindingHash: hashText(key(sourceBinding)),
      sourceWordIds: rawIds, sourcePhraseIds: [...new Set(input.sourceWords.map(w => w.phraseId))], startSeconds: 0,
      endSeconds: input.durationSeconds, message: "Complete validated reference groups are required." }] };
    return issues.length ? { status: "blocked", policy: NUMERIC_REFERENCE_POLICY, issues }
      : { status: "resolved", policy: NUMERIC_REFERENCE_POLICY, groups, authorityHash: hashText(key({ policy: NUMERIC_REFERENCE_POLICY, groups })) };
  } };
}
