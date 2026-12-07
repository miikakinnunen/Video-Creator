import { traceInspection } from "../diagnostics/read-inspection.js";
/** Revisioned pronunciation intent and historical-audio decisions. Default
 * startup and playable preview adapters are separate integration owners. */
import type { NumericExpression, NumericInterpretation, NumericMeaning, NumericParseCompatibility, ReviewedWording } from "../shared/numeric-speech.js";
import type { NarrationScriptApprovalMetadata, NarrationValidationIssue } from "./index.js";
import type { AcousticReferenceInput } from "../timeline/numeric-acoustic-references.js";
import type { NumericSpeechCurrentReader } from "./numeric-speech-current.js";
import type { NumericSpeechPlanResult } from "./numeric-speech-plan.js";
import { isReviewedWording, legacyNumericParseOptions, NUMERIC_SPEECH_POLICY, parseNumericSpeech, validateReviewedWording } from "../shared/numeric-speech.js";
import { composeNumericSpeechPlan, validateNumericReading, type NumericSpeechPlanChoice } from "./numeric-speech-plan.js";
import { numericAcousticGroupBinding, prepareAcousticReferenceResolver, resolveAcousticReferenceGroups, type NumericAcousticAuthority } from "../timeline/numeric-acoustic-references.js";
import { canonicalIdentity } from "../visual-materialization/scene-image-authority.js";
import { hashText } from "../schemas/manifest-serialization.js";
import { containedProjectFile, readContainedProjectFile } from "../filesystem/contained-project-files.js";
import { writeProjectDocument } from "../filesystem/project-document-write.js";
import { activateNarration, narrationActivationStamp } from "./narration-activation.js";
import { numericSpeechRecovery } from "../shared/numeric-speech-issues.js";
import type { NumericPronunciationPreviewInput, ReadNumericPronunciationPreviewResult } from "./numeric-pronunciation-preview.js";

export const numericSpeechDocumentPath = "artifacts/narration/numeric-speech.json";
export type NumericPronunciationMode = "new-synthesis" | "existing-audio";
export interface NumericSpeechSource {
  readonly projectId: string;
  readonly projectPath: string;
  readonly scriptApproval: NarrationScriptApprovalMetadata;
  /** Audio inputs are prepared from independently verified current WAV/raw
   * identities and complete original support by the source-reader adapter. */
  readonly segments: readonly { readonly segmentId: string; readonly text: string; readonly audio?: AcousticReferenceInput }[];
}
export interface NumericSpeechSourceReader {
  readCurrent(input: { readonly projectId: string }): Promise<NumericSpeechSource | undefined>;
}
export interface NumericPronunciationPreviewAvailability {
  /** Real adapters validate the same current registered media for read and save.
   * An absent adapter blocks confirmation, never creates a silent fallback. */
  verify(input: { readonly source: NumericSpeechSource; readonly segmentId: string; readonly expressionId: string;
    readonly binding: string }): Promise<boolean>;
  readNumericPronunciationPreview?(input: NumericPronunciationPreviewInput): Promise<ReadNumericPronunciationPreviewResult>;
}
export interface NumericSpeechServiceDependencies {
  readonly sourceReader: NumericSpeechSourceReader;
  readonly previewAvailability?: NumericPronunciationPreviewAvailability;
  readonly now: () => string;
  readonly createId: () => string;
}
export interface NumericPronunciationSetInput {
  readonly projectId: string; readonly expectedRevision: number;
  readonly expressionId: string; readonly binding: string; readonly mode: NumericPronunciationMode;
  readonly readingId?: string; readonly customText?: string;
  readonly interpretation?: Omit<NumericInterpretation, "range">;
  readonly reviewedWording?: ReviewedWording;
  readonly listeningConfirmed?: boolean; readonly actor: string;
}
export interface NumericPronunciationRevokeInput {
  readonly projectId: string; readonly expectedRevision: number;
  readonly expressionId: string; readonly binding: string; readonly actor: string; readonly reason: string;
}
export interface NumericPronunciationDecision {
  readonly schemaVersion: 1 | 2; readonly decisionId: string; readonly revision: number;
  readonly action: "set" | "revoke"; readonly mode: NumericPronunciationMode;
  readonly segmentId: string; readonly expression: NumericExpression;
  readonly source: { readonly scriptApproval: NarrationScriptApprovalMetadata; readonly text: string; readonly audio?: AcousticReferenceInput };
  readonly binding: string; readonly referenceBinding?: string;
  readonly readingId?: string; readonly customText?: string;
  readonly interpretation?: Omit<NumericInterpretation, "range">;
  readonly reviewedWording?: ReviewedWording;
  readonly spokenText?: string; readonly meaning?: NumericMeaning; readonly listeningConfirmed?: true;
  readonly targetDecisionId?: string; readonly reason?: string;
  readonly revocationSourceHash?: string; readonly revocationBinding?: string;
  readonly actor: string; readonly createdAt: string; readonly previousHash: string; readonly hash: string;
}
export interface NumericSpeechReadState {
  readonly status: "ready"; readonly revision: number;
  readonly expressions: readonly { readonly segmentId: string; readonly expression: NumericExpression;
    readonly displayText: string;
    /** Derived alternatives at this exact original occurrence; unsupported
     * interpretations remain explicit. Neither projection is persisted. */
    readonly interpretationOptions: readonly { readonly interpretation: Omit<NumericInterpretation, "range">; readonly expression: NumericExpression }[];
    readonly reviewedWording?: { readonly asWritten: string };
    readonly bindings: { readonly "new-synthesis": string; readonly "existing-audio"?: string } }[];
  readonly decisions: readonly { readonly decision: NumericPronunciationDecision; readonly status: "saved" | "stale" | "revoked";
    readonly revokeBinding?: string }[];
  readonly history: readonly NumericPronunciationDecision[];
  readonly plans: Readonly<Record<string, NumericSpeechPlanResult>>;
}
export interface NumericSpeechBlocked {
  readonly status: "blocked";
  readonly reason: "invalid-request" | "not-found" | "conflict" | "unavailable" | "domain";
  readonly issues: readonly NarrationValidationIssue[];
}
export type ReadNumericSpeechResult = NumericSpeechReadState | NumericSpeechBlocked;
export type MutateNumericSpeechResult = NumericSpeechBlocked | {
  readonly status: "saved" | "revoked"; readonly revision: number; readonly decision: NumericPronunciationDecision;
  readonly nextAction: "regenerate-audio" | "refresh-cached-captions"; readonly state: NumericSpeechReadState;
};
export interface NumericSpeechService extends NumericSpeechCurrentReader {
  readNumericPronunciationPreview(input: NumericPronunciationPreviewInput): Promise<ReadNumericPronunciationPreviewResult>;
  readNumericSpeech(input: { readonly projectId: string }): Promise<ReadNumericSpeechResult>;
  setNumericPronunciation(input: NumericPronunciationSetInput): Promise<MutateNumericSpeechResult>;
  revokeNumericPronunciation(input: NumericPronunciationRevokeInput): Promise<MutateNumericSpeechResult>;
}

interface NumericSpeechDocument {
  readonly schemaVersion: 1 | 2; readonly policy: typeof NUMERIC_SPEECH_POLICY;
  readonly projectId: string; readonly revision: number;
  readonly history: readonly NumericPronunciationDecision[];
  readonly plans: Readonly<Record<string, NumericSpeechPlanResult>>;
  readonly hash: string;
}
type Segment = NumericSpeechSource["segments"][number];
const same = (a: unknown, b: unknown) => canonicalIdentity(a) === canonicalIdentity(b);
const digest = (v: unknown) => hashText(canonicalIdentity(v));
const record = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const text = (v: unknown): v is string => typeof v === "string" && v.length > 0;
const hash = (v: unknown): v is string => typeof v === "string" && /^sha256:[a-f0-9]{64}$/.test(v);
const id = (v: unknown): v is string => typeof v === "string" && /^numeric-expression-v1:[a-f0-9]{64}$/.test(v);
const revision = (v: unknown): v is number => Number.isSafeInteger(v) && (v as number) >= 0;
const key = (d: Pick<NumericPronunciationDecision, "mode" | "expression">) => `${d.mode}:${d.expression.expressionId}`;
const maximumDocumentBytes = 4 * 1024 * 1024;

function block(reason: NumericSpeechBlocked["reason"], code: NarrationValidationIssue["code"], message: string,
  expression?: NumericExpression, segmentId?: string): NumericSpeechBlocked {
  return { status: "blocked", reason, issues: [{ code, message,
    ...(segmentId ? { segmentId } : {}), ...(expression ? { expression: expression.text, expressionId: expression.expressionId, range: expression.range } : {}),
    remediation: code.startsWith("numeric-") && code !== "numeric-preview-unavailable" ? numericSpeechRecovery(code as Parameters<typeof numericSpeechRecovery>[0])
      : "Restore current registered audio and complete measured support before confirming pronunciation." }] };
}
const storage = () => block("unavailable", "numeric-storage-failed", "Numeric speech state could not be read or atomically saved. Restore writable narration storage and valid recovery journals; preserve unsupported or damaged files for inspection.");
const stale = (message = "Pronunciation revision or source changed; reload current pronunciation state before retrying.") => block("conflict", "numeric-choice-stale", message);
const sourceHash = (source: NumericSpeechSource) => digest(source);
/** Shared occurrence/source binding for persisted choices and original audio previews. */
export function numericPronunciationBinding(projectId: string, approval: NarrationScriptApprovalMetadata, segment: Segment, expression: NumericExpression, mode: NumericPronunciationMode): string {
  return digest({ policy: NUMERIC_SPEECH_POLICY, projectId, scriptApproval: approval, segmentId: segment.segmentId,
    text: segment.text, expressionId: expression.expressionId, range: expression.range, mode,
    ...(mode === "existing-audio" ? { audio: segment.audio } : {}) });
}
const binding = numericPronunciationBinding;
function revokeBinding(source: NumericSpeechSource, decision: NumericPronunciationDecision): string {
  return digest({ operation: "revoke", sourceHash: sourceHash(source), decisionHash: decision.hash });
}
function currentSets(history: readonly NumericPronunciationDecision[]) {
  const states = new Map<string, { decision: NumericPronunciationDecision; revoked: boolean }>();
  for (const d of history) {
    if (d.action === "set") states.set(key(d), { decision: d, revoked: false });
    else { const state = states.get(key(d)); if (state) state.revoked = true; }
  }
  return [...states.values()];
}
function expressionAt(segment: Segment, expressionId: string, options: NumericParseCompatibility = {}): NumericExpression | undefined {
  return parseNumericSpeech(segment.text, { policy: NUMERIC_SPEECH_POLICY, sourceId: segment.segmentId, ...options }).expressions.find(e => e.expressionId === expressionId);
}
function isCurrent(source: NumericSpeechSource, d: NumericPronunciationDecision): boolean {
  const segment = source.segments.find(s => s.segmentId === d.segmentId), expression = segment && expressionAt(segment, d.expression.expressionId);
  return !!segment && !!expression && d.binding === binding(source.projectId, source.scriptApproval, segment, expression, d.mode);
}
function asChoice(d: NumericPronunciationDecision): NumericSpeechPlanChoice {
  return { choiceId: d.decisionId, revision: d.revision, expressionId: d.expression.expressionId,
    ...(d.reviewedWording ? { reviewedWording: d.reviewedWording }
      : d.readingId !== undefined ? { readingId: d.readingId } : { customText: d.customText! }),
    ...(d.interpretation ? { interpretation: d.interpretation } : {}) };
}
function plansFor(source: NumericSpeechSource, history: readonly NumericPronunciationDecision[], documentRevision: number) {
  const decisions = currentSets(history).filter(s => !s.revoked && s.decision.mode === "new-synthesis" && isCurrent(source, s.decision));
  return Object.fromEntries(source.segments.map(segment => [segment.segmentId, composeNumericSpeechPlan({ segmentId: segment.segmentId,
    displayText: segment.text, scriptApproval: source.scriptApproval, documentRevision,
    choices: decisions.filter(s => s.decision.segmentId === segment.segmentId).map(s => asChoice(s.decision)) })]));
}
function envelope(projectId: string, history: readonly NumericPronunciationDecision[], plans: NumericSpeechDocument["plans"]): NumericSpeechDocument {
  const base = { schemaVersion: history.some(d => d.schemaVersion === 2) ? 2 as const : 1 as const,
    policy: NUMERIC_SPEECH_POLICY, projectId, revision: history.length, history, plans };
  return { ...base, hash: digest(base) };
}
function readState(source: NumericSpeechSource, doc: NumericSpeechDocument): NumericSpeechReadState {
  return { status: "ready", revision: doc.revision, history: doc.history, plans: plansFor(source, doc.history, doc.revision),
    expressions: source.segments.flatMap(segment => parseNumericSpeech(segment.text, { policy: NUMERIC_SPEECH_POLICY, sourceId: segment.segmentId }).expressions.map(expression => {
      const literal = expression.status === "unsupported" ? validateReviewedWording(expression, { kind: "as-written" }) : undefined;
      return {
        segmentId: segment.segmentId, expression, displayText: segment.text,
        interpretationOptions: expression.status === "choice-required" ? expression.interpretationChoices.map(interpretation => ({
          interpretation,
          expression: parseNumericSpeech(segment.text, { policy: NUMERIC_SPEECH_POLICY, sourceId: segment.segmentId,
            interpretations: [{ ...interpretation, range: expression.range }] }).expressions.find(e => e.expressionId === expression.expressionId)!
        })) : [],
        ...(literal?.status === "valid" ? { reviewedWording: { asWritten: literal.spokenText } } : {}),
        bindings: { "new-synthesis": binding(source.projectId, source.scriptApproval, segment, expression, "new-synthesis"),
          ...(segment.audio ? { "existing-audio": binding(source.projectId, source.scriptApproval, segment, expression, "existing-audio") } : {}) },
      };
    })),
    decisions: currentSets(doc.history).map(({ decision, revoked }) => ({ decision, status: revoked ? "revoked" as const : isCurrent(source, decision) ? "saved" as const : "stale" as const,
      ...(!revoked ? { revokeBinding: revokeBinding(source, decision) } : {}) })) };
}

/** Replays historical decisions against their recorded source and exact policy,
 * independently of current sources. Unknown versions remain blocked history. */
function validDocument(doc: NumericSpeechDocument, projectId: string): boolean {
  try {
    if (!record(doc) || (doc.schemaVersion !== 1 && doc.schemaVersion !== 2) || doc.policy !== NUMERIC_SPEECH_POLICY || doc.projectId !== projectId
      || !revision(doc.revision) || !Array.isArray(doc.history) || doc.history.length !== doc.revision || !record(doc.plans)) return false;
    const { hash: savedHash, ...base } = doc;
    if (savedHash !== digest(base)) return false;
    const previous: NumericPronunciationDecision[] = [], decisionIds = new Set<string>();
    // Equality of complete recorded evidence, never event hashes/revisions, owns
    // this operation-local reuse. Decision/chain/listening checks still replay.
    const recordedEvidence = new Map<string, ReturnType<typeof prepareAcousticReferenceResolver>>();
    for (const rawDecision of doc.history) {
      const d = rawDecision as NumericPronunciationDecision;
      if (!record(d) || (d.schemaVersion !== 1 && (d.schemaVersion !== 2 || doc.schemaVersion !== 2))
        || d.revision !== previous.length + 1 || !text(d.decisionId) || decisionIds.has(d.decisionId)
        || !["new-synthesis", "existing-audio"].includes(d.mode) || !text(d.segmentId) || !text(d.actor)
        || !text(d.createdAt) || !Number.isFinite(Date.parse(d.createdAt)) || !hash(d.binding) || !record(d.source)
        || !validApproval(d.source.scriptApproval) || typeof d.source.text !== "string" || !record(d.expression)) return false;
      const { hash: eventHash, ...event } = d;
      if (eventHash !== digest(event) || d.previousHash !== (previous.at(-1)?.hash ?? digest({ projectId, policy: NUMERIC_SPEECH_POLICY }))) return false;
      const segment: Segment = { segmentId: d.segmentId, text: d.source.text, audio: d.source.audio };
      const current = expressionAt(segment, d.expression.expressionId);
      const options = same(current, d.expression) ? undefined : legacyNumericParseOptions.find(option =>
        same(expressionAt(segment, d.expression.expressionId, option), d.expression));
      const expression = options ? expressionAt(segment, d.expression.expressionId, options) : current;
      if (!expression || !same(expression, d.expression) || d.binding !== binding(projectId, d.source.scriptApproval, segment, expression, d.mode)) return false;
      if (d.action === "set") {
        if ((d.schemaVersion === 2) !== (d.reviewedWording !== undefined) || !text(d.spokenText)) return false;
        if (d.reviewedWording !== undefined) {
          if (!validReviewedSelection(d) || d.listeningConfirmed !== undefined || d.referenceBinding !== undefined || d.source.audio !== undefined) return false;
        } else if (Number(d.readingId !== undefined) + Number(d.customText !== undefined) !== 1) return false;
        const composed = selection(segment, expression,
          { ...d, projectId, expressionId: d.expression.expressionId, expectedRevision: previous.length, binding: d.binding }, options);
        if (composed.status !== "valid" || composed.spokenText !== d.spokenText || !same(composed.meaning, d.meaning) || !same(composed.interpretation, d.interpretation)) return false;
        if (d.mode === "existing-audio") {
          if (d.listeningConfirmed !== true || !segment.audio) return false;
          const audio = segment.audio;
          const verifies = (replayOptions: NumericParseCompatibility = {}) => {
            const evidenceKey = canonicalIdentity({ audio, ...replayOptions });
            let prepared = recordedEvidence.get(evidenceKey);
            if (!prepared) {
              prepared = prepareAcousticReferenceResolver(audio, replayOptions);
              recordedEvidence.set(evidenceKey, prepared);
            }
            return validExistingChoice(segment, expression, d, prepared);
          };
          if (!verifies(options) && !legacyNumericParseOptions.some(verifies)) return false;
        }
      } else if (d.action === "revoke") {
        const target = currentSets(previous).find(s => key(s.decision) === key(d));
        if (!target || target.revoked || d.reviewedWording !== undefined || d.schemaVersion !== target.decision.schemaVersion
          || target.decision.decisionId !== d.targetDecisionId || !text(d.reason) || !hash(d.revocationSourceHash)
          || d.revocationBinding !== digest({ operation: "revoke", sourceHash: d.revocationSourceHash, decisionHash: target.decision.hash })) return false;
      } else return false;
      previous.push(d); decisionIds.add(d.decisionId);
    }
    if (doc.schemaVersion === 2 && !previous.some(d => d.schemaVersion === 2)) return false;
    for (const [segmentId, result] of Object.entries(doc.plans)) {
      if (result.status === "resolved") {
        const p = result.plan;
        if (!validApproval(p.scriptApproval) || p.documentRevision !== doc.revision) return false;
        const segment = { segmentId, text: p.displayText };
        const choices = currentSets(doc.history).filter(s => !s.revoked && s.decision.mode === "new-synthesis" && s.decision.segmentId === segmentId
          && s.decision.binding === binding(projectId, p.scriptApproval, segment, s.decision.expression, "new-synthesis")).map(s => asChoice(s.decision));
        const input = { segmentId, displayText: p.displayText, scriptApproval: p.scriptApproval, documentRevision: p.documentRevision, choices };
        if (p.segmentId !== segmentId || (!same(composeNumericSpeechPlan(input), result)
          && !legacyNumericParseOptions.some(option => same(composeNumericSpeechPlan(input, option), result)))) return false;
      } else if (result.status !== "blocked" || !Array.isArray(result.issues)) return false;
    }
    return true;
  } catch { return false; }
}
interface ValidatedDocumentRead {
  readonly bytes: Buffer | undefined;
  readonly document: NumericSpeechDocument;
}
async function loadDocument(source: NumericSpeechSource, previous?: ValidatedDocumentRead): Promise<ValidatedDocumentRead | NumericSpeechBlocked> {
  const bytes = await traceInspection("numeric.readContainedProjectFile", async () => readContainedProjectFile(source.projectPath, numericSpeechDocumentPath));
  // The second read is mandatory, including absence. Reuse validation only for
  // equal actual bytes; claimed hash/revision cannot establish this equality.
  if (previous && (bytes === undefined ? previous.bytes === undefined : previous.bytes?.equals(bytes))) return previous;
  if (!bytes) return { bytes, document: envelope(source.projectId, [], {}) };
  if (bytes.length > maximumDocumentBytes) return storage();
  let doc: NumericSpeechDocument;
  try { doc = JSON.parse(bytes.toString()); } catch { return storage(); }
  return validDocument(doc, source.projectId) ? { bytes, document: doc }
    : stale("Numeric speech history or schema/policy is unsupported or invalid. Preserve the document for inspection; restore a valid version before changing choices.");
}
async function load(source: NumericSpeechSource): Promise<NumericSpeechDocument | NumericSpeechBlocked> {
  const result = await loadDocument(source);
  return "status" in result ? result : result.document;
}

function validApproval(approval: NarrationScriptApprovalMetadata): boolean {
  return record(approval) && approval.stage === "script" && text(approval.artifactId) && Number.isSafeInteger(approval.artifactVersion)
    && approval.artifactVersion > 0 && text(approval.artifactHash) && text(approval.approvalId) && Number.isFinite(Date.parse(approval.approvedAt));
}
function validSource(source: NumericSpeechSource, projectId: string): boolean {
  return source.projectId === projectId && text(source.projectPath) && validApproval(source.scriptApproval)
    && Array.isArray(source.segments) && source.segments.every(s => text(s.segmentId) && typeof s.text === "string"
      && (!s.audio || s.audio.segmentId === s.segmentId && s.audio.approvedText === s.text)) && new Set(source.segments.map(s => s.segmentId)).size === source.segments.length;
}
function selection(segment: Segment, expression: NumericExpression, input: NumericPronunciationSetInput,
  options: NumericParseCompatibility = {}) {
  if (input.reviewedWording) {
    const reviewed = validateReviewedWording(expression, input.reviewedWording);
    return reviewed.status === "valid" ? { ...reviewed, meaning: undefined, interpretation: undefined } : reviewed;
  }
  if (expression.status === "unsupported") return { status: "blocked" as const, code: expression.code, message: expression.reason };
  const result = composeNumericSpeechPlan({ segmentId: segment.segmentId, displayText: segment.text,
    scriptApproval: {} as NarrationScriptApprovalMetadata, documentRevision: 0, choices: [{ choiceId: "selection", revision: 1,
      expressionId: expression.expressionId, readingId: input.readingId, customText: input.customText, interpretation: input.interpretation }] }, options);
  if (result.status === "resolved") {
    const mapping = result.plan.sourceMap.find(m => m.expressionId === expression.expressionId)!;
    return { status: "valid" as const, spokenText: mapping.spokenText, meaning: mapping.meaning, interpretation: mapping.interpretation };
  }
  // Other unresolved occurrences must not stop saving this exact occurrence.
  const own = result.issues.find(i => i.expressionId === expression.expressionId);
  if (own) return { status: "blocked" as const, code: own.code, message: own.message };
  if (input.customText !== undefined) return validateNumericReading(expression, input.customText, input.interpretation);
  const interpreted = parseNumericSpeech(segment.text, { policy: NUMERIC_SPEECH_POLICY, sourceId: segment.segmentId,
    interpretations: input.interpretation ? [{ ...input.interpretation, range: expression.range }] : [], ...options }).expressions.find(e => e.expressionId === expression.expressionId);
  const reading = interpreted?.status === "parsed" ? interpreted.readings.find(r => r.readingId === input.readingId) : undefined;
  return reading ? validateNumericReading(expression, reading.spokenText, input.interpretation ?? reading.interpretation)
    : { status: "blocked" as const, code: "numeric-choice-stale" as const, message: "Selected reading is not current." };
}
function authority(segment: Segment, expression: NumericExpression, decision: Pick<NumericPronunciationDecision, "decisionId" | "revision" | "spokenText" | "interpretation">, bindingFor?: (groupId: string) => string): NumericAcousticAuthority | undefined {
  const group = segment.audio?.groups.find(g => g.approvedRange.start <= expression.range.start && g.approvedRange.end >= expression.range.end);
  return group && { kind: "existing-audio-choice", schemaVersion: 1, policy: NUMERIC_SPEECH_POLICY, authorityId: decision.decisionId,
    expressionId: expression.expressionId, bindingHash: bindingFor ? bindingFor(group.groupId) : numericAcousticGroupBinding(segment.audio!, group.groupId), revision: decision.revision,
    listeningConfirmed: true, spokenText: decision.spokenText!, interpretation: decision.interpretation };
}
function validExistingChoice(segment: Segment, expression: NumericExpression, decision: Pick<NumericPronunciationDecision, "decisionId" | "revision" | "spokenText" | "interpretation" | "referenceBinding">, prepared?: ReturnType<typeof prepareAcousticReferenceResolver>): boolean {
  if (!segment.audio) return false;
  const a = authority(segment, expression, decision, prepared?.bindingFor);
  if (!a || decision.referenceBinding !== a.bindingHash) return false;
  const authorities = [...segment.audio.authorities ?? [], a];
  const result = prepared ? prepared.resolve(authorities) : resolveAcousticReferenceGroups({ ...segment.audio, authorities });
  return result.status === "resolved" || !result.issues.some(i => i.expressionId === expression.expressionId || !i.expressionId);
}
function validReviewedSelection(input: Pick<NumericPronunciationSetInput, "reviewedWording" | "mode" | "readingId" | "customText" | "interpretation" | "listeningConfirmed">): boolean {
  return input.mode === "new-synthesis" && input.readingId === undefined && input.customText === undefined
    && input.interpretation === undefined && input.listeningConfirmed === undefined && isReviewedWording(input.reviewedWording);
}
function validMutation(input: NumericPronunciationSetInput | NumericPronunciationRevokeInput, action: "set" | "revoke"): boolean {
  if (!record(input) || !text(input.projectId) || !revision(input.expectedRevision) || !id(input.expressionId) || !hash(input.binding)
    || !text(input.actor) || input.actor.length > 256) return false;
  if (action === "revoke") return text((input as NumericPronunciationRevokeInput).reason) && (input as NumericPronunciationRevokeInput).reason.length <= 1024;
  const set = input as NumericPronunciationSetInput;
  if (set.reviewedWording !== undefined) return validReviewedSelection(set);
  if (set.interpretation !== undefined && (!record(set.interpretation) || !Object.keys(set.interpretation).length
    || Object.entries(set.interpretation).some(([k, v]) => k === "currency" ? !["USD", "EUR", "GBP", "JPY"].includes(String(v))
      : k === "dateOrder" ? !["month-day", "day-month"].includes(String(v))
        : k === "numberMode" ? !["cardinal", "year", "digits"].includes(String(v)) : true))) return false;
  return ["new-synthesis", "existing-audio"].includes(set.mode) && Number(set.readingId !== undefined) + Number(set.customText !== undefined) === 1
    && (set.readingId === undefined || text(set.readingId)) && (set.customText === undefined || text(set.customText))
    && (set.listeningConfirmed === undefined || typeof set.listeningConfirmed === "boolean");
}

export function createNumericSpeechService(dependencies: NumericSpeechServiceDependencies): NumericSpeechService {
  const source = async (projectId: string) => {
    try {
      const value = await traceInspection("numeric.sourceReader.readCurrent", async () => dependencies.sourceReader.readCurrent({ projectId }));
      if (!value) return block("not-found", "numeric-choice-stale", "Project or current approved numeric speech source was not found.");
      return validSource(value, projectId) ? structuredClone(value) : block("unavailable", "numeric-runtime-unavailable", "Current approved numeric speech source is invalid. Restore approved script and verified source bindings.");
    } catch { return block("unavailable", "numeric-runtime-unavailable", "Current numeric speech sources are unavailable. Restore readable approved script, verified audio and raw timing before retrying."); }
  };
  const validatedRead = async (input: { readonly projectId: string }): Promise<{ source: NumericSpeechSource; document: NumericSpeechDocument } | NumericSpeechBlocked> => {
    try {
      const s = await traceInspection("numeric.source", async () => source(input.projectId)); if ("status" in s) return s;
      const before = await traceInspection("numeric.narrationActivationStamp", async () => narrationActivationStamp(s)); if (before.status === "blocked") return { ...before, reason: "unavailable" };
      const first = await traceInspection("numeric.loadDocument", async () => loadDocument(s)); if ("status" in first) return first;
      const identity = sourceHash(s), next = await traceInspection("numeric.source", async () => source(input.projectId));
      const latest = await traceInspection("numeric.loadDocument", async () => loadDocument(s, first)), after = await traceInspection("numeric.narrationActivationStamp", async () => narrationActivationStamp(s));
      if ("status" in next || "status" in latest || after.status !== "ready" || before.identity !== after.identity
        || identity !== sourceHash(next) || first.document.hash !== latest.document.hash) return stale();
      return { source: s, document: first.document };
    } catch { return storage(); }
  };
  const read = async (input: { readonly projectId: string }): Promise<ReadNumericSpeechResult> => {
    try {
      const result = await validatedRead(input);
      return "status" in result ? result : readState(result.source, result.document);
    } catch { return storage(); }
  };
  const mutate = async (input: NumericPronunciationSetInput | NumericPronunciationRevokeInput, action: "set" | "revoke"): Promise<MutateNumericSpeechResult> => {
    if (!validMutation(input, action)) return block("invalid-request", "numeric-choice-stale", "Supply the expected revision, exact expression binding, actor and one supported reading or reviewed wording choice. Revocation requires a reason.");
    try {
      const initial = await source(input.projectId); if ("status" in initial) return initial;
      let sourceChanged = false;
      const result = await activateNarration(initial, async activation => {
        const s = await source(input.projectId); if ("status" in s) return s;
        if (s.projectPath !== initial.projectPath || sourceHash(s) !== sourceHash(initial)) return stale();
        const doc = await load(s); if ("status" in doc) return doc;
        if (doc.revision !== input.expectedRevision) return stale();
        const identity = sourceHash(s);
        let expectedDocumentHash = doc.hash;
        let previewCheck = async () => true;
        activation.setSourceRecheck(async () => {
          const previewCurrent = await previewCheck();
          const current = await source(input.projectId);
          const currentDocument = await load(s);
          const valid = !("status" in current) && !("status" in currentDocument) && currentDocument.hash === expectedDocumentHash
            && sourceHash(current) === identity && previewCurrent;
          if (!valid) sourceChanged = true;
          return valid;
        });
        const common = { decisionId: dependencies.createId(), revision: doc.revision + 1,
          actor: input.actor, createdAt: dependencies.now(), previousHash: doc.history.at(-1)?.hash ?? digest({ projectId: input.projectId, policy: NUMERIC_SPEECH_POLICY }) };
        let event: Omit<NumericPronunciationDecision, "hash">;
        if (action === "set") {
          const set = input as NumericPronunciationSetInput, segment = s.segments.find(seg => expressionAt(seg, input.expressionId));
          const expression = segment && expressionAt(segment, input.expressionId);
          if (!segment || !expression) return block("not-found", "numeric-choice-stale", "Unknown current numeric expression; reload the exact occurrence.");
          if (input.binding !== binding(s.projectId, s.scriptApproval, segment, expression, set.mode)) return stale();
          const selected = selection(segment, expression, set);
          if (selected.status === "blocked") return block("domain", selected.code, selected.message, expression, segment.segmentId);
          const candidate = { ...common, ...selected };
          const a = set.mode === "existing-audio" ? authority(segment, expression, candidate) : undefined;
          if (set.mode === "existing-audio") {
            if (set.listeningConfirmed !== true || !dependencies.previewAvailability || !a) return block("domain", "numeric-preview-unavailable", "Existing-audio choice requires complete current support, a verified preview and explicit listening confirmation.", expression, segment.segmentId);
            previewCheck = async () => dependencies.previewAvailability!.verify({ source: s, segmentId: segment.segmentId, expressionId: expression.expressionId, binding: input.binding });
            if (!await previewCheck()) return block("domain", "numeric-preview-unavailable", "Current registered audio preview is unavailable; pronunciation was not saved.", expression, segment.segmentId);
            if (!validExistingChoice(segment, expression, { ...candidate, referenceBinding: a.bindingHash })) return block("domain", "numeric-semantic-conflict", "Selected wording conflicts with original numeric speech or complete source support.", expression, segment.segmentId);
          }
          event = { ...common, schemaVersion: set.reviewedWording ? 2 : 1, action: "set", mode: set.mode, segmentId: segment.segmentId, expression,
            source: { scriptApproval: s.scriptApproval, text: segment.text, ...(set.mode === "existing-audio" ? { audio: segment.audio } : {}) },
            binding: input.binding, spokenText: selected.spokenText, meaning: selected.meaning,
            ...(set.reviewedWording ? { reviewedWording: { ...set.reviewedWording } }
              : set.readingId !== undefined ? { readingId: set.readingId } : { customText: set.customText }),
            ...(selected.interpretation ? { interpretation: selected.interpretation } : {}),
            ...(a ? { referenceBinding: a.bindingHash, listeningConfirmed: true } : {}) };
        } else {
          const target = currentSets(doc.history).find(state => !state.revoked && state.decision.expression.expressionId === input.expressionId && revokeBinding(s, state.decision) === input.binding);
          if (!target) return stale("Revocation targets an obsolete or already revoked decision. Reload current source-bound decisions.");
          const d = target.decision;
          event = { ...common, schemaVersion: d.schemaVersion, action: "revoke", mode: d.mode, segmentId: d.segmentId, expression: d.expression, source: d.source,
            binding: d.binding, targetDecisionId: d.decisionId, reason: (input as NumericPronunciationRevokeInput).reason,
            revocationSourceHash: identity, revocationBinding: input.binding };
        }
        const decision = { ...event, hash: digest(event) }, history = [...doc.history, decision];
        const next = envelope(input.projectId, history, plansFor(s, history, decision.revision));
        if (!validDocument(next, input.projectId)) return storage();
        const bytes = `${JSON.stringify(next, null, 2)}\n`;
        if (Buffer.byteLength(bytes) > maximumDocumentBytes) return block("unavailable", "numeric-storage-failed", "Numeric speech history exceeds its 4 MiB bound. Preserve it and resolve storage capacity before adding decisions.");
        await writeProjectDocument(await containedProjectFile(s.projectPath, numericSpeechDocumentPath, true), bytes);
        expectedDocumentHash = next.hash;
        return { status: "generated" as const, value: { status: action === "set" ? "saved" as const : "revoked" as const,
          revision: next.revision, decision, nextAction: decision.mode === "new-synthesis" ? "regenerate-audio" as const : "refresh-cached-captions" as const,
          state: readState(s, next) } };
      });
      if (result.status === "generated") return result.value;
      if (sourceChanged) return stale("Source or preview changed before commit; prior pronunciation state was retained. Reload current state.");
      return "reason" in result ? result : { ...result, reason: "unavailable" };
    } catch { return storage(); }
  };
  return { readNumericSpeech: read,
    async readNumericPronunciationPreview(input) {
      if (!dependencies.previewAvailability?.readNumericPronunciationPreview)
        return block("unavailable", "numeric-preview-unavailable", "Numeric audio preview is unavailable. Configure the registered-source preview adapter before confirming existing audio.");
      return dependencies.previewAvailability.readNumericPronunciationPreview(input);
    },
    setNumericPronunciation: input => mutate(input, "set"), revokeNumericPronunciation: input => mutate(input, "revoke"),
    async readCurrent(input) {
      try {
      const result = await traceInspection("numeric.validatedRead", async () => validatedRead(input)); if ("status" in result) return result;
      const { source: currentSource, document } = result;
      const sets = currentSets(document.history);
      const staleDecisions = sets.filter(s => !s.revoked && !isCurrent(currentSource, s.decision));
      if (staleDecisions.length) return { status: "blocked", issues: staleDecisions.map(({ decision }) => ({ code: "numeric-choice-stale" as const,
        message: "Saved pronunciation belongs to an obsolete source. Reload, reconfirm or revoke it before producing current outputs.",
        segmentId: decision.segmentId, expression: decision.expression.text, expressionId: decision.expression.expressionId, range: decision.expression.range })) };
      const selected = sets.filter(s => !s.revoked).map(s => s.decision);
      const newSynthesisChoices: Record<string, NumericSpeechPlanChoice[]> = {}, authorities: Record<string, NumericAcousticAuthority[]> = {};
      for (const d of selected) {
        if (d.mode === "new-synthesis") (newSynthesisChoices[d.segmentId] ??= []).push(asChoice(d));
        else (authorities[d.segmentId] ??= []).push({ kind: "existing-audio-choice", schemaVersion: 1, policy: NUMERIC_SPEECH_POLICY,
          authorityId: d.decisionId, revision: d.revision, expressionId: d.expression.expressionId, bindingHash: d.referenceBinding!,
          spokenText: d.spokenText!, interpretation: d.interpretation, listeningConfirmed: true });
      }
      return { status: "ready", snapshot: { policy: NUMERIC_SPEECH_POLICY, documentRevision: document.revision, newSynthesisChoices, authorities } };
      } catch { return storage(); }
    } };
}
