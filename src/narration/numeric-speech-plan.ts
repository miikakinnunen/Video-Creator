/** Pure synthesis planning over an approved source snapshot. Owns exact request
 * text/source mapping and semantic custom validation, not provider/audio writes,
 * approval verification, decision storage or historical pronunciation evidence. */
import { describeRejectedNumericPhrase, isReviewedWording, NUMERIC_SPEECH_POLICY, NUMERIC_SPOKEN_LIMIT, parseNumericSpeech, validateReviewedWording,
  type NumericExpression, type NumericInterpretation, type NumericMeaning, type NumericRange, type NumericReading, type NumericParseCompatibility,
  type ReviewedNumericPhrase, type ReviewedWording } from "../shared/numeric-speech.js";
import { canonicalIdentity } from "../visual-materialization/scene-image-authority.js";
import { hashText } from "../schemas/manifest-serialization.js";
import type { NarrationScriptApprovalMetadata } from "./index.js";

type Interpretation = Omit<NumericInterpretation, "range">;
type NumericPlanIssueCode = "numeric-pronunciation-required" | "numeric-expression-unsupported" | "numeric-semantic-conflict" | "numeric-choice-stale";
export type NumericReadingValidation =
  | { readonly status: "valid"; readonly spokenText: string; readonly meaning: NumericMeaning; readonly interpretation?: Interpretation }
  | { readonly status: "blocked"; readonly code: NumericPlanIssueCode; readonly message: string };
const same = (a: unknown, b: unknown) => canonicalIdentity(a) === canonicalIdentity(b);
const blocked = (code: NumericPlanIssueCode, message: string): NumericReadingValidation => ({ status: "blocked", code, message });
function parseExpression(text: string, interpretation?: Interpretation): NumericExpression | undefined {
  const expressions = parseNumericSpeech(text, { policy: NUMERIC_SPEECH_POLICY, sourceId: "custom", interpretations: interpretation ? [{ range: { start: 0, end: text.length }, ...interpretation }] : [] }).expressions;
  return expressions.length === 1 && expressions[0].range.start === 0 && expressions[0].range.end === text.length ? expressions[0] : undefined;
}
function nativeInterpretation(expression: NumericExpression): Interpretation | undefined {
  return expression.status === "parsed" && (expression.meaning.kind === "year" || expression.meaning.kind === "digits")
    ? { numberMode: expression.meaning.kind } : undefined;
}
/** Accept complete English wording only under the expression's current semantics
 * or an explicitly eligible interpretation. Surrounding words are never overrides. */
export function validateNumericReading(expression: NumericExpression, customText: string, interpretation?: Interpretation): NumericReadingValidation {
  if (!expression || expression.status === "unsupported") return blocked("numeric-expression-unsupported", "The original complete expression is unsupported.");
  if (typeof customText !== "string" || !customText.length || customText.length > NUMERIC_SPOKEN_LIMIT)
    return blocked("numeric-expression-unsupported", "Enter a complete English reading within 512 UTF-16 code units.");
  const spokenText = customText.trim();
  if (!/^[A-Za-z]+(?:[\s-]+[A-Za-z]+)*$/.test(spokenText)) return blocked("numeric-semantic-conflict", "Enter English numeric speech words, preserving complete meaning.");
  let target = expression;
  let selected = interpretation ?? nativeInterpretation(expression);
  if (expression.status === "choice-required") {
    if (!interpretation || !expression.interpretationChoices.some(choice => same(choice, interpretation)))
      return blocked("numeric-pronunciation-required", expression.reason);
    const reparsed = parseExpression(expression.text, interpretation);
    if (!reparsed || reparsed.status !== "parsed") return blocked("numeric-expression-unsupported", "The selected interpretation is not supported for this expression.");
    target = reparsed;
  } else if (interpretation) {
    const eligible = expression.readings.some(r => same(r.interpretation, interpretation))
      || (expression.meaning.kind === "money" && same(interpretation, { currency: expression.meaning.currency }));
    if (!eligible) return blocked("numeric-semantic-conflict", "This interpretation is not eligible for the source expression/context.");
    const reparsed = parseExpression(expression.text, interpretation);
    if (!reparsed || reparsed.status !== "parsed") return blocked("numeric-semantic-conflict", "Interpretation changes an unsupported part of the expression.");
    target = reparsed;
  }
  if (target.status !== "parsed") return blocked("numeric-pronunciation-required", "Select an explicit interpretation first.");
  selected ??= nativeInterpretation(target);
  const parsed = parseExpression(spokenText, selected);
  if (parsed?.status !== "parsed" || !same(parsed.meaning, target.meaning))
    return blocked("numeric-semantic-conflict", "Reading must preserve complete value, sign, precision, unit, ordinal, calendar date and digit sequence.");
  return { status: "valid", spokenText, meaning: { ...target.meaning }, ...(selected ? { interpretation: { ...selected } } : {}) };
}

/** Normalized new-synthesis intent from a revisioned reader, not a disk format. */
export interface NumericSpeechPlanChoice {
  readonly choiceId: string; readonly revision: number; readonly expressionId: string;
  readonly readingId?: string; readonly customText?: string; readonly interpretation?: Interpretation;
  readonly reviewedWording?: ReviewedWording;
  readonly groupedPhrase?: ReviewedNumericPhrase;
  /** Current source binding derived from the immutable decision and current approval. */
  readonly effectiveBinding?: string;
}
export interface NumericSpeechPlanInput {
  readonly segmentId: string; readonly displayText: string;
  readonly scriptApproval: NarrationScriptApprovalMetadata;
  readonly documentRevision: number;
  readonly choices?: readonly NumericSpeechPlanChoice[];
}
interface NumericSpeechSourceSpan {
  readonly expressionId: string; readonly displayRange: NumericRange; readonly spokenRange: NumericRange;
  readonly spokenText: string;
}
type NumericSpeechSelection = {
  readonly meaning: NumericMeaning;
  readonly selectionReason: "default" | "selected" | "custom";
  readonly readingId?: string; readonly interpretation?: Interpretation;
  readonly choice?: { readonly choiceId: string; readonly revision: number };
  readonly reviewedWording?: never;
} | {
  readonly selectionReason: "reviewed";
  readonly reviewedWording: ReviewedWording;
  readonly choice: { readonly choiceId: string; readonly revision: number };
  readonly readingId?: never; readonly interpretation?: never; readonly meaning?: never;
} | {
  readonly selectionReason: "grouped";
  readonly groupedPhrase: ReviewedNumericPhrase;
  readonly effectiveBinding: string;
  readonly choice: { readonly choiceId: string; readonly revision: number };
  readonly readingId?: never; readonly interpretation?: never; readonly meaning?: never;
};
export type NumericSpeechSourceMap = NumericSpeechSourceSpan & NumericSpeechSelection;
/** A plan records synthesis intent. Audio/provider binding is a separate atomic
 * producer obligation and cannot be inferred from this hash or script approval. */
export interface NumericSpeechPlan {
  readonly schemaVersion: 1 | 2 | 3; readonly policy: typeof NUMERIC_SPEECH_POLICY;
  readonly segmentId: string; readonly scriptApproval: NarrationScriptApprovalMetadata;
  readonly documentRevision: number; readonly displayText: string; readonly displayTextHash: string;
  readonly spokenText: string; readonly spokenTextHash: string;
  readonly sourceMap: readonly NumericSpeechSourceMap[]; readonly planHash: string;
}
export interface NumericSpeechPlanIssue {
  readonly code: NumericPlanIssueCode; readonly segmentId: string; readonly message: string;
  readonly expressionId?: string; readonly range?: NumericRange; readonly expression?: string;
}
export type NumericSpeechPlanResult =
  | { readonly status: "resolved"; readonly plan: NumericSpeechPlan }
  | { readonly status: "blocked"; readonly issues: readonly NumericSpeechPlanIssue[] };

/** Only mapped numeric ranges expand. Unchanged source slices are appended
 * verbatim; an unresolved expression returns no partial plan or provider action. */
export function composeNumericSpeechPlan(input: NumericSpeechPlanInput, options: NumericParseCompatibility = {}): NumericSpeechPlanResult {
  const issues: NumericSpeechPlanIssue[] = [], sourceMap: NumericSpeechSourceMap[] = [];
  const expressions = parseNumericSpeech(input.displayText, { policy: NUMERIC_SPEECH_POLICY, sourceId: input.segmentId, ...options }).expressions;
  const issue = (code: NumericPlanIssueCode, message: string, expression?: NumericExpression) => issues.push({ code, message, segmentId: input.segmentId,
    ...(expression ? { expressionId: expression.expressionId, range: expression.range, expression: expression.text } : {}) });
  if (!Number.isInteger(input.documentRevision) || input.documentRevision < 0) issue("numeric-choice-stale", "Numeric document revision must be a nonnegative integer.");
  for (const choice of input.choices ?? []) {
    if (!expressions.some(e => e.expressionId === choice.expressionId)) issue("numeric-choice-stale", "Saved pronunciation targets a different original source expression.");
  }
  let cursor = 0, spokenText = "";
  const append = (expression: NumericExpression, wording: string, selection: NumericSpeechSelection, displayRange = expression.range) => {
    spokenText += input.displayText.slice(cursor, displayRange.start);
    const start = spokenText.length;
    spokenText += wording;
    sourceMap.push({ expressionId: expression.expressionId, displayRange,
      spokenRange: { start, end: spokenText.length }, spokenText: wording, ...selection });
    cursor = displayRange.end;
  };
  for (const expression of expressions) {
    const choices = input.choices?.filter(c => c.expressionId === expression.expressionId) ?? [];
    if (choices.length > 1) { issue("numeric-choice-stale", "Multiple current choices target one exact expression.", expression); continue; }
    const choice = choices[0];
    if (choice && (!choice.choiceId || !Number.isInteger(choice.revision) || choice.revision < 1
      || (Number(choice.readingId !== undefined) + Number(choice.customText !== undefined)
        + Number(choice.reviewedWording !== undefined) + Number(choice.groupedPhrase !== undefined) !== 1))) {
      issue("numeric-choice-stale", "Choose exactly one supported reading, reviewed wording or grouping with a valid choice revision.", expression); continue;
    }
    if (choice?.groupedPhrase !== undefined) {
      const verified = describeRejectedNumericPhrase(input.displayText, expression, expressions, [])?.suggestion;
      if (!verified || !same(verified, choice.groupedPhrase) || verified.range.start < cursor
        || choice.interpretation !== undefined || !choice.effectiveBinding || !/^sha256:[a-f0-9]{64}$/.test(choice.effectiveBinding)) {
        issue("numeric-choice-stale", "Review the complete grouping for this exact approved occurrence before generation.", expression); continue;
      }
      append(expression, verified.spokenText, { selectionReason: "grouped", groupedPhrase: verified, effectiveBinding: choice.effectiveBinding,
        choice: { choiceId: choice.choiceId, revision: choice.revision } }, verified.range);
      continue;
    }
    if (choice?.reviewedWording !== undefined) {
      if (choice.interpretation !== undefined || !isReviewedWording(choice.reviewedWording)) {
        issue("numeric-choice-stale", "Reviewed wording requires a single supported choice for the complete rejected source range.", expression); continue;
      }
      const validation = validateReviewedWording(expression, choice.reviewedWording);
      if (validation.status === "blocked") { issue(validation.code, validation.message, expression); continue; }
      append(expression, validation.spokenText, { selectionReason: "reviewed", reviewedWording: { ...choice.reviewedWording },
        choice: { choiceId: choice.choiceId, revision: choice.revision } });
      continue;
    }
    if (expression.status === "unsupported") { issue(expression.code, expression.reason, expression); continue; }
    let reading: NumericReading | undefined;
    let interpretation = choice?.interpretation;
    if (choice?.readingId !== undefined) {
      if (expression.status === "parsed") reading = expression.readings.find(r => r.readingId === choice.readingId);
      if (!reading && interpretation) {
        const interpreted = parseExpression(expression.text, interpretation);
        if (interpreted?.status === "parsed") reading = interpreted.readings.find(r => r.readingId === choice.readingId);
      }
      if (!reading || (interpretation && reading.interpretation && !same(interpretation, reading.interpretation))) {
        issue("numeric-choice-stale", "Reading identity or interpretation is not current for this expression.", expression); continue;
      }
      interpretation ??= reading.interpretation;
    } else if (!choice && expression.status === "parsed") reading = expression.readings.find(r => r.readingId === expression.defaultReadingId);
    if (!choice && reading) interpretation = reading.interpretation;
    const wording = choice?.customText ?? reading?.spokenText;
    if (wording === undefined) { issue("numeric-pronunciation-required", expression.status === "choice-required" ? expression.reason : "Select an eligible reading first.", expression); continue; }
    const validation = validateNumericReading(expression, wording, interpretation);
    if (validation.status !== "valid") { issue(validation.code, validation.message, expression); continue; }
    append(expression, validation.spokenText, { meaning: validation.meaning,
      selectionReason: choice ? choice.customText !== undefined ? "custom" : "selected" : "default",
      ...(reading ? { readingId: reading.readingId } : {}), ...(validation.interpretation ? { interpretation: validation.interpretation } : {}),
      ...(choice ? { choice: { choiceId: choice.choiceId, revision: choice.revision } } : {}) });
  }
  if (issues.length) return { status: "blocked", issues };
  spokenText += input.displayText.slice(cursor);
  const schemaVersion = sourceMap.some(span => span.selectionReason === "grouped") ? 3
    : sourceMap.some(span => span.selectionReason === "reviewed") ? 2 : 1;
  const plan: Omit<NumericSpeechPlan, "planHash"> = { schemaVersion,
    policy: NUMERIC_SPEECH_POLICY, segmentId: input.segmentId,
    scriptApproval: { ...input.scriptApproval }, documentRevision: input.documentRevision,
    displayText: input.displayText, displayTextHash: hashText(input.displayText), spokenText, spokenTextHash: hashText(spokenText), sourceMap };
  return { status: "resolved", plan: { ...plan, planHash: hashText(canonicalIdentity(plan)) } };
}
