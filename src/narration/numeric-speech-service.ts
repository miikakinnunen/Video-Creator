import { traceInspection } from "../diagnostics/read-inspection.js";
/** Revisioned pronunciation intent and historical-audio decisions. Default
 * startup and playable preview adapters are separate integration owners. */
import type { NumericExpression, NumericInterpretation, NumericMeaning, NumericParseCompatibility, NumericPhraseGrouping, NumericRange, ReviewedNumericPhrase, ReviewedWording } from "../shared/numeric-speech.js";
import type { NarrationScriptApprovalMetadata, NarrationValidationIssue } from "./index.js";
import type { AcousticReferenceInput } from "../timeline/numeric-acoustic-references.js";
import type { NumericSpeechCurrentReader } from "./numeric-speech-current.js";
import type { NumericSpeechPlanResult } from "./numeric-speech-plan.js";
import { describeRejectedNumericPhrase, isReviewedWording, legacyNumericParseOptions, NUMERIC_SPEECH_POLICY, numericSpeechOccurrenceContext,
  parseNumericSpeech, reviewRejectedNumericPhrase, validateReviewedWording, type RejectedNumericPhraseReview } from "../shared/numeric-speech.js";
import { composeNumericSpeechPlan, validateNumericReading, type NumericSpeechPlanChoice } from "./numeric-speech-plan.js";
import { numericAcousticGroupBinding, prepareAcousticReferenceResolver, resolveAcousticReferenceGroups, type NumericAcousticAuthority } from "../timeline/numeric-acoustic-references.js";
import { canonicalIdentity } from "../visual-materialization/scene-image-authority.js";
import { hashText } from "../schemas/manifest-serialization.js";
import { containedProjectFile, readContainedProjectFile } from "../filesystem/contained-project-files.js";
import { writeProjectDocument } from "../filesystem/project-document-write.js";
import { activateNarration, narrationActivationStamp, type NarrationActivation } from "./narration-activation.js";
import { numericSpeechRecovery } from "../shared/numeric-speech-issues.js";
import type { NumericPronunciationPreviewInput, ReadNumericPronunciationPreviewResult } from "./numeric-pronunciation-preview.js";

export const numericSpeechDocumentPath = "artifacts/narration/numeric-speech.json";
export type NumericPronunciationMode = "new-synthesis" | "existing-audio";
interface NumericSpeechLocation {
  readonly projectId: string;
  readonly projectPath: string;
}
interface NumericSpeechSection {
  readonly segmentId: string;
  readonly text: string;
}
export interface NumericSpeechSource extends NumericSpeechLocation {
  readonly scriptApproval: NarrationScriptApprovalMetadata;
  /** Audio inputs are prepared from independently verified current WAV/raw
   * identities and complete original support by the source-reader adapter. */
  readonly segments: readonly (NumericSpeechSection & { readonly audio?: AcousticReferenceInput })[];
}
interface NumericSpeechScriptVersion {
  readonly artifactId: string;
  readonly artifactVersion: number;
  readonly artifactHash: string;
  readonly artifactSetHash: string;
}
/** Exact active editorial text for new-synthesis preparation. No measured audio
 * evidence is reconstructed on this path. */
export interface NumericSpeechPreparationSource extends NumericSpeechLocation, NumericSpeechScriptVersion {
  readonly scriptApproval?: NarrationScriptApprovalMetadata;
  readonly segments: readonly NumericSpeechSection[];
  /** Active Storyboard evidence used only for editorial navigation. */
  readonly editorialScenes?: readonly {
    readonly sceneId: string;
    readonly segmentIds: readonly string[];
    readonly narration: string;
  }[];
}
export interface NumericSpeechPreparationSnapshot extends NumericSpeechScriptVersion {
  /** Opaque identity of the complete active source and its approval state. */
  readonly snapshotToken: string;
  readonly approval: "current" | "pending";
  readonly segments: readonly NumericSpeechSection[];
}
export interface NumericSpeechSourceReader {
  readCurrent(input: { readonly projectId: string }): Promise<NumericSpeechSource | undefined>;
  readPreparation?(input: { readonly projectId: string }): Promise<NumericSpeechPreparationSource | undefined>;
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
export type NumericSpeechReviewChoice =
  | { readonly kind: "grouped"; readonly range: NumericRange; readonly grouping: NumericPhraseGrouping }
  | { readonly kind: "wording"; readonly wording: ReviewedWording }
  | { readonly kind: "reading"; readonly readingId: string; readonly interpretation?: Omit<NumericInterpretation, "range"> }
  | { readonly kind: "custom"; readonly customText: string; readonly interpretation?: Omit<NumericInterpretation, "range"> };
export interface NumericSpeechReviewItem {
  readonly segmentId: string;
  readonly expressionId: string;
  readonly choice: NumericSpeechReviewChoice;
}
export interface NumericSpeechReviewBatchInput {
  readonly projectId: string;
  readonly actor: string;
  readonly expectedRevision: number;
  readonly snapshotToken: string;
  /** Reuse the ID only for a retry of the identical ordered request. */
  readonly mutationId: string;
  readonly items: readonly NumericSpeechReviewItem[];
}
export interface NumericPronunciationBatchDecision extends Pick<NumericPronunciationDecision,
  "decisionId" | "revision" | "segmentId" | "expression" | "binding" | "meaning" | "interpretation" | "actor" | "createdAt" | "previousHash" | "hash"> {
  readonly schemaVersion: 3;
  readonly action: "set";
  readonly mode: "new-synthesis";
  /** The envelope stores each reviewed section once for the whole batch. */
  readonly source: { readonly mutationId: string };
  readonly choice: NumericSpeechReviewChoice;
  readonly spokenText: string;
  readonly groupedPhrase?: ReviewedNumericPhrase;
}
export interface NumericPronunciationReviewRevocation extends Pick<NumericPronunciationDecision,
  "decisionId" | "revision" | "segmentId" | "expression" | "binding" | "actor" | "createdAt" | "previousHash" | "hash"> {
  readonly schemaVersion: 3;
  readonly action: "revoke";
  readonly mode: "new-synthesis";
  readonly source: { readonly snapshotToken: string };
  readonly targetDecisionId: string;
  readonly reason: string;
}
export type NumericPronunciationHistoryEvent = NumericPronunciationDecision | NumericPronunciationBatchDecision | NumericPronunciationReviewRevocation;
type NumericReviewDecision = NumericPronunciationDecision | NumericPronunciationBatchDecision;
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
export interface NumericSpeechPreparationState {
  readonly status: "ready"; readonly revision: number; readonly snapshot: NumericSpeechPreparationSnapshot;
  readonly decisions: readonly NumericSpeechPreparationDecision[];
  readonly unresolved: readonly { readonly segmentId: string; readonly expression: NumericExpression }[];
  /** Server-validated display options for current blockers, indexed by exact expression ID. */
  readonly reviewOptions: Readonly<Record<string, NumericSpeechPreparationReviewOptions>>;
}
export interface NumericSpeechPreparationReviewOptions {
  readonly grouping?: RejectedNumericPhraseReview;
  readonly reviewedWording?: { readonly asWritten: string };
  readonly interpretationOptions?: NumericSpeechReadState["expressions"][number]["interpretationOptions"];
  readonly editorialRecovery?: NumericSpeechEditorialRecovery;
}
export type NumericSpeechEditorialRecovery =
  | { readonly stageId: "storyboard"; readonly sceneId: string }
  | { readonly stageId: "script" };
export interface NumericSpeechPreparationDecision {
  readonly decision: NumericReviewDecision;
  readonly status: "saved" | "stale" | "revoked";
  readonly effective?: { readonly expression: NumericExpression; readonly binding?: string; readonly groupedPhrase?: ReviewedNumericPhrase };
  readonly issue?: NarrationValidationIssue;
}
export type ReadNumericSpeechPreparationResult = NumericSpeechBlocked | NumericSpeechPreparationState;
export type SaveNumericSpeechReviewBatchResult = NumericSpeechBlocked | {
  readonly status: "saved";
  readonly mutationId: string;
  readonly committedRevision: number;
  readonly decisions: readonly NumericPronunciationBatchDecision[];
  readonly state: NumericSpeechPreparationState;
};
export interface RevokeNumericSpeechReviewInput {
  readonly projectId: string;
  readonly actor: string;
  readonly reason: string;
  readonly expectedRevision: number;
  readonly snapshotToken: string;
  readonly expressionId: string;
  readonly decisionId: string;
}
export type RevokeNumericSpeechReviewResult = NumericSpeechBlocked | {
  readonly status: "revoked";
  readonly state: NumericSpeechPreparationState;
};
export type MutateNumericSpeechResult = NumericSpeechBlocked | {
  readonly status: "saved" | "revoked"; readonly revision: number; readonly decision: NumericPronunciationDecision;
  readonly nextAction: "regenerate-audio" | "refresh-cached-captions"; readonly state: NumericSpeechReadState;
};
export interface NumericSpeechService extends NumericSpeechCurrentReader {
  readNumericPronunciationPreview(input: NumericPronunciationPreviewInput): Promise<ReadNumericPronunciationPreviewResult>;
  readNumericSpeech(input: { readonly projectId: string }): Promise<ReadNumericSpeechResult>;
  readNumericSpeechPreparation(input: { readonly projectId: string }): Promise<ReadNumericSpeechPreparationResult>;
  saveNumericSpeechReviewBatch(input: NumericSpeechReviewBatchInput): Promise<SaveNumericSpeechReviewBatchResult>;
  revokeNumericSpeechReview(input: RevokeNumericSpeechReviewInput): Promise<RevokeNumericSpeechReviewResult>;
  setNumericPronunciation(input: NumericPronunciationSetInput): Promise<MutateNumericSpeechResult>;
  revokeNumericPronunciation(input: NumericPronunciationRevokeInput): Promise<MutateNumericSpeechResult>;
}

interface NumericSpeechBatchRecord {
  readonly mutationId: string;
  readonly requestHash: string;
  readonly expectedRevision: number;
  readonly committedRevision: number;
  readonly source: Omit<NumericSpeechPreparationSource, keyof NumericSpeechLocation | "editorialScenes">;
  readonly snapshotToken: string;
}
interface NumericSpeechDocument {
  readonly schemaVersion: 1 | 2 | 3; readonly policy: typeof NUMERIC_SPEECH_POLICY;
  readonly projectId: string; readonly revision: number;
  readonly history: readonly NumericPronunciationHistoryEvent[];
  readonly batches?: readonly NumericSpeechBatchRecord[];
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
const maximumBatchItems = 128;
const validMutationId = (value: unknown): value is string => typeof value === "string" && /^[a-z0-9._-]{1,128}$/iu.test(value);

function block(reason: NumericSpeechBlocked["reason"], code: NarrationValidationIssue["code"], message: string,
  expression?: NumericExpression, segmentId?: string): NumericSpeechBlocked {
  return { status: "blocked", reason, issues: [{ code, message,
    ...(segmentId ? { segmentId } : {}), ...(expression ? { expression: expression.text, expressionId: expression.expressionId, range: expression.range } : {}),
    remediation: code.startsWith("numeric-") && code !== "numeric-preview-unavailable" ? numericSpeechRecovery(code as Parameters<typeof numericSpeechRecovery>[0])
      : "Restore current registered audio and complete measured support before confirming pronunciation." }] };
}
const storage = () => block("unavailable", "numeric-storage-failed", "Numeric speech state could not be read or atomically saved. Restore writable narration storage and valid recovery journals; preserve unsupported or damaged files for inspection.");
const stale = (message = "Pronunciation revision or source changed; reload current pronunciation state before retrying.") => block("conflict", "numeric-choice-stale", message);
const sourceHash = (source: NumericSpeechLocation) => digest(source);
/** Shared occurrence/source binding for persisted choices and original audio previews. */
export function numericPronunciationBinding(projectId: string, approval: NarrationScriptApprovalMetadata, segment: Segment, expression: NumericExpression, mode: NumericPronunciationMode): string {
  return digest({ policy: NUMERIC_SPEECH_POLICY, projectId, scriptApproval: approval, segmentId: segment.segmentId,
    text: segment.text, expressionId: expression.expressionId, range: expression.range, mode,
    ...(mode === "existing-audio" ? { audio: segment.audio } : {}) });
}
const binding = numericPronunciationBinding;
function revokeBinding(source: NumericSpeechSource, decision: Pick<NumericPronunciationHistoryEvent, "hash">): string {
  return digest({ operation: "revoke", sourceHash: sourceHash(source), decisionHash: decision.hash });
}
function currentSets(history: readonly NumericPronunciationHistoryEvent[]) {
  const states = new Map<string, { decision: NumericReviewDecision; revoked: boolean; actionRevision: number }>();
  for (const d of history) {
    if (d.action === "set") states.set(key(d), { decision: d, revoked: false, actionRevision: d.revision });
    else {
      const state = states.get(key(d));
      if (state) { state.revoked = true; state.actionRevision = d.revision; }
    }
  }
  return [...states.values()];
}
function expressionAt(segment: Segment, expressionId: string, options: NumericParseCompatibility = {}): NumericExpression | undefined {
  return parseNumericSpeech(segment.text, { policy: NUMERIC_SPEECH_POLICY, sourceId: segment.segmentId, ...options }).expressions.find(e => e.expressionId === expressionId);
}
function isCurrent(source: NumericSpeechSource, d: NumericPronunciationHistoryEvent): boolean {
  if (d.schemaVersion === 3) return false;
  const segment = source.segments.find(s => s.segmentId === d.segmentId), expression = segment && expressionAt(segment, d.expression.expressionId);
  return !!segment && !!expression && d.binding === binding(source.projectId, source.scriptApproval, segment, expression, d.mode);
}
function asChoice(d: NumericPronunciationDecision): NumericSpeechPlanChoice {
  return { choiceId: d.decisionId, revision: d.revision, expressionId: d.expression.expressionId,
    ...(d.reviewedWording ? { reviewedWording: d.reviewedWording }
      : d.readingId !== undefined ? { readingId: d.readingId } : { customText: d.customText! }),
    ...(d.interpretation ? { interpretation: d.interpretation } : {}) };
}
function plansFor(source: NumericSpeechSource, history: readonly NumericPronunciationHistoryEvent[], documentRevision: number) {
  const decisions = currentSets(history).filter(s => !s.revoked && s.decision.mode === "new-synthesis" && isCurrent(source, s.decision));
  return Object.fromEntries(source.segments.map(segment => [segment.segmentId, composeNumericSpeechPlan({ segmentId: segment.segmentId,
    displayText: segment.text, scriptApproval: source.scriptApproval, documentRevision,
    choices: decisions.flatMap(({ decision }) => decision.schemaVersion !== 3 && decision.segmentId === segment.segmentId ? [asChoice(decision)] : []) })]));
}
function envelope(projectId: string, history: readonly NumericPronunciationHistoryEvent[], plans: NumericSpeechDocument["plans"],
  batches?: readonly NumericSpeechBatchRecord[]): NumericSpeechDocument {
  const schemaVersion: NumericSpeechDocument["schemaVersion"] = history.some(d => d.schemaVersion === 3) ? 3 : history.some(d => d.schemaVersion === 2) ? 2 : 1;
  const base = { schemaVersion, policy: NUMERIC_SPEECH_POLICY, projectId, revision: history.length, history, plans,
    ...(batches?.length ? { batches } : {}) };
  return { ...base, hash: digest(base) };
}
function pronunciationOptions(segment: NumericSpeechSection, expression: NumericExpression) {
  const literal = expression.status === "unsupported" ? validateReviewedWording(expression, { kind: "as-written" }) : undefined;
  const interpretationOptions = expression.status === "choice-required" ? expression.interpretationChoices.map(interpretation => ({
    interpretation,
    expression: parseNumericSpeech(segment.text, { policy: NUMERIC_SPEECH_POLICY, sourceId: segment.segmentId,
      interpretations: [{ ...interpretation, range: expression.range }] }).expressions.find(e => e.expressionId === expression.expressionId)!
  })) : [];
  return { interpretationOptions, ...(literal?.status === "valid" ? { reviewedWording: { asWritten: literal.spokenText } } : {}) };
}
function readState(source: NumericSpeechSource, doc: NumericSpeechDocument): NumericSpeechReadState {
  const reviews = currentReviews({ ...source, artifactId: source.scriptApproval.artifactId }, doc);
  const byDecision = new Map(reviews.map(row => [row.decision.decisionId, row]));
  const plans = Object.fromEntries(source.segments.map(segment => [segment.segmentId, composeNumericSpeechPlan({
    segmentId: segment.segmentId, displayText: segment.text, scriptApproval: source.scriptApproval, documentRevision: doc.revision,
    choices: reviews.filter(row => row.status === "saved" && row.decision.segmentId === segment.segmentId).map(currentPlanChoice),
  })]));
  return { status: "ready", revision: doc.revision, history: doc.history.filter(event => event.schemaVersion !== 3), plans,
    expressions: source.segments.flatMap(segment => parseNumericSpeech(segment.text, { policy: NUMERIC_SPEECH_POLICY, sourceId: segment.segmentId }).expressions.map(expression => ({
      segmentId: segment.segmentId, expression, displayText: segment.text,
      ...pronunciationOptions(segment, expression),
      bindings: { "new-synthesis": binding(source.projectId, source.scriptApproval, segment, expression, "new-synthesis"),
        ...(segment.audio ? { "existing-audio": binding(source.projectId, source.scriptApproval, segment, expression, "existing-audio") } : {}) },
    }))),
    decisions: currentSets(doc.history).flatMap(({ decision, revoked }) => {
      if (decision.schemaVersion === 3) return [];
      const current = byDecision.get(decision.decisionId);
      if (decision.mode === "new-synthesis" && !current) return [];
      return [{ decision, status: current?.status ?? (revoked ? "revoked" as const : isCurrent(source, decision) ? "saved" as const : "stale" as const),
        ...(!revoked ? { revokeBinding: revokeBinding(source, decision) } : {}) }];
    }) };
}

/** Replays historical decisions against their recorded source and exact policy,
 * independently of current sources. Unknown versions remain blocked history. */
function validDocument(doc: NumericSpeechDocument, projectId: string): boolean {
  try {
    if (!record(doc) || ![1, 2, 3].includes(doc.schemaVersion) || doc.policy !== NUMERIC_SPEECH_POLICY || doc.projectId !== projectId
      || !revision(doc.revision) || !Array.isArray(doc.history) || doc.history.length !== doc.revision || !record(doc.plans)) return false;
    const { hash: savedHash, ...base } = doc;
    if (savedHash !== digest(base)) return false;
    const batches = validateBatchRecords(doc);
    if (!batches) return false;
    const previous: NumericPronunciationHistoryEvent[] = [], decisionIds = new Set<string>();
    // Equality of complete recorded evidence, never event hashes/revisions, owns
    // this operation-local reuse. Decision/chain/listening checks still replay.
    const recordedEvidence = new Map<string, ReturnType<typeof prepareAcousticReferenceResolver>>();
    for (const rawDecision of doc.history) {
      const d = rawDecision as NumericPronunciationHistoryEvent;
      if (!record(d) || ![1, 2, 3].includes(d.schemaVersion) || d.schemaVersion > doc.schemaVersion
        || d.revision !== previous.length + 1 || !text(d.decisionId) || decisionIds.has(d.decisionId)
        || !["new-synthesis", "existing-audio"].includes(d.mode) || !text(d.segmentId) || !text(d.actor)
        || !text(d.createdAt) || !Number.isFinite(Date.parse(d.createdAt)) || !hash(d.binding) || !record(d.source)
        || !record(d.expression)) return false;
      const { hash: eventHash, ...event } = d;
      if (eventHash !== digest(event) || d.previousHash !== (previous.at(-1)?.hash ?? digest({ projectId, policy: NUMERIC_SPEECH_POLICY }))) return false;
      if (d.schemaVersion === 3) {
        if (d.action === "set") {
          const batch = batches.get(d.source.mutationId);
          if (!batch || !validBatchEvent(projectId, batch, d)) return false;
        } else {
          const target = currentSets(previous).find(s => key(s.decision) === key(d));
          if (d.action !== "revoke" || d.mode !== "new-synthesis" || !target || target.revoked
            || target.decision.decisionId !== d.targetDecisionId || !same(target.decision.expression, d.expression)
            || target.decision.segmentId !== d.segmentId || !validRevokeReason(d.reason) || !hash(d.source.snapshotToken)
            || d.binding !== preparationRevocationBinding(d.source.snapshotToken, target.decision)) return false;
        }
        previous.push(d); decisionIds.add(d.decisionId);
        continue;
      }
      if (!validApproval(d.source.scriptApproval) || typeof d.source.text !== "string") return false;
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
    if (doc.schemaVersion === 3 && !previous.some(d => d.schemaVersion === 3)) return false;
    for (const [segmentId, result] of Object.entries(doc.plans)) {
      if (result.status === "resolved") {
        const p = result.plan;
        if (!validApproval(p.scriptApproval) || p.documentRevision !== doc.revision) return false;
        const segment = { segmentId, text: p.displayText };
        const choices = currentSets(doc.history).flatMap(({ decision, revoked }) => !revoked && decision.schemaVersion !== 3
          && decision.mode === "new-synthesis" && decision.segmentId === segmentId
          && decision.binding === binding(projectId, p.scriptApproval, segment, decision.expression, "new-synthesis") ? [asChoice(decision)] : []);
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
async function loadDocument(source: NumericSpeechLocation, previous?: ValidatedDocumentRead): Promise<ValidatedDocumentRead | NumericSpeechBlocked> {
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
async function load(source: NumericSpeechLocation): Promise<NumericSpeechDocument | NumericSpeechBlocked> {
  const result = await loadDocument(source);
  return "status" in result ? result : result.document;
}

function validApproval(approval: NarrationScriptApprovalMetadata): boolean {
  return record(approval) && approval.stage === "script" && text(approval.artifactId) && Number.isSafeInteger(approval.artifactVersion)
    && approval.artifactVersion > 0 && text(approval.artifactHash) && text(approval.approvalId) && Number.isFinite(Date.parse(approval.approvedAt));
}
function validSource(source: NumericSpeechSource, projectId: string): boolean {
  return source.projectId === projectId && text(source.projectPath) && validApproval(source.scriptApproval)
    && validSections(source.segments)
    && source.segments.every(s => !s.audio || s.audio.segmentId === s.segmentId && s.audio.approvedText === s.text);
}
function validSections(segments: readonly NumericSpeechSection[]): boolean {
  return Array.isArray(segments) && segments.every(s => s && text(s.segmentId) && typeof s.text === "string")
    && new Set(segments.map(s => s.segmentId)).size === segments.length;
}
function validPreparationSource(source: NumericSpeechPreparationSource, projectId: string): boolean {
  return source.projectId === projectId && text(source.projectPath) && validPreparationVersion(source);
}
function validPreparationVersion(source: NumericSpeechBatchRecord["source"]): boolean {
  const approval = source.scriptApproval;
  return text(source.artifactId) && revision(source.artifactVersion) && source.artifactVersion > 0 && hash(source.artifactHash) && hash(source.artifactSetHash)
    && validSections(source.segments)
    && (approval === undefined || validApproval(approval) && approval.artifactId === source.artifactId
      && approval.artifactVersion === source.artifactVersion && approval.artifactHash === source.artifactHash);
}
function preparationSnapshot(source: NumericSpeechPreparationSource): NumericSpeechPreparationSnapshot {
  const { artifactId, artifactVersion, artifactHash, artifactSetHash, segments, scriptApproval } = source;
  return { artifactId, artifactVersion, artifactHash, artifactSetHash, snapshotToken: sourceHash(source),
    approval: scriptApproval ? "current" : "pending",
    segments: segments.map(({ segmentId, text }) => ({ segmentId, text })) };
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
const validRevokeReason = (reason: unknown): reason is string => text(reason) && reason.length <= 1024;
const preparationRevocationBinding = (snapshotToken: string, decision: NumericReviewDecision) =>
  digest({ operation: "revoke-preparation", snapshotToken, decisionHash: decision.hash });
function validMutation(input: NumericPronunciationSetInput | NumericPronunciationRevokeInput, action: "set" | "revoke"): boolean {
  if (!record(input) || !text(input.projectId) || !revision(input.expectedRevision) || !id(input.expressionId) || !hash(input.binding)
    || !text(input.actor) || input.actor.length > 256) return false;
  if (action === "revoke") return validRevokeReason((input as NumericPronunciationRevokeInput).reason);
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

function batchFingerprint(input: NumericSpeechReviewBatchInput): string {
  const { projectId, actor, expectedRevision, snapshotToken, mutationId, items } = input;
  return digest({ projectId, actor, expectedRevision, snapshotToken, mutationId,
    items: items.map(({ segmentId, expressionId, choice }) => ({ segmentId, expressionId, choice })) });
}

function validBatchRequest(input: NumericSpeechReviewBatchInput): boolean {
  return record(input) && text(input.projectId) && text(input.actor) && input.actor.length <= 256
    && revision(input.expectedRevision) && hash(input.snapshotToken) && validMutationId(input.mutationId)
    && Array.isArray(input.items) && input.items.length > 0 && input.items.length <= maximumBatchItems
    && input.items.every(item => record(item) && text(item.segmentId) && id(item.expressionId) && record(item.choice));
}

function batchBinding(projectId: string, snapshotToken: string, expression: NumericExpression): string {
  return digest({ policy: NUMERIC_SPEECH_POLICY, projectId, snapshotToken, expressionId: expression.expressionId, range: expression.range });
}

type BatchSelection =
  | { readonly status: "valid"; readonly spokenText: string; readonly groupedPhrase?: ReviewedNumericPhrase;
      readonly meaning?: NumericMeaning; readonly interpretation?: Omit<NumericInterpretation, "range"> }
  | { readonly status: "blocked"; readonly code: NarrationValidationIssue["code"]; readonly message: string };
function batchSelection(input: Pick<NumericSpeechReviewBatchInput, "projectId" | "actor" | "expectedRevision" | "snapshotToken">,
  segment: Segment, expression: NumericExpression, choice: NumericSpeechReviewChoice, occupiedRanges: readonly NumericRange[] = []): BatchSelection {
  if (choice.kind === "grouped" && record(choice.range) && record(choice.grouping)) {
    const result = reviewRejectedNumericPhrase({ text: segment.text, options: { policy: NUMERIC_SPEECH_POLICY, sourceId: segment.segmentId },
      expressionId: expression.expressionId, selection: { range: choice.range, grouping: choice.grouping }, occupiedRanges });
    if (result.status === "valid") return { status: "valid", spokenText: result.phrase.spokenText, groupedPhrase: result.phrase };
    if (result.status === "blocked") return result;
  }
  const picked = choice.kind === "wording" ? { reviewedWording: choice.wording }
    : choice.kind === "reading" ? { readingId: choice.readingId, interpretation: choice.interpretation }
      : choice.kind === "custom" ? { customText: choice.customText, interpretation: choice.interpretation } : undefined;
  const legacy: NumericPronunciationSetInput = { projectId: input.projectId, actor: input.actor, mode: "new-synthesis",
    expressionId: expression.expressionId, expectedRevision: input.expectedRevision,
    binding: batchBinding(input.projectId, input.snapshotToken, expression), ...picked };
  if (picked && validMutation(legacy, "set")) return selection(segment, expression, legacy);
  return { status: "blocked", code: "numeric-semantic-conflict", message: "Choose one validated new-synthesis reading or complete phrase grouping." };
}

function batchEvents(doc: NumericSpeechDocument, batch: NumericSpeechBatchRecord): NumericPronunciationBatchDecision[] {
  return doc.history.slice(batch.expectedRevision, batch.committedRevision)
    .filter((d): d is NumericPronunciationBatchDecision => d?.schemaVersion === 3 && d.action === "set" && d.source?.mutationId === batch.mutationId);
}

function validateBatchRecords(doc: NumericSpeechDocument): Map<string, NumericSpeechBatchRecord> | undefined {
  const records = new Map<string, NumericSpeechBatchRecord>();
  if (doc.schemaVersion !== 3) return doc.batches === undefined ? records : undefined;
  if (doc.batches === undefined) return records;
  if (!Array.isArray(doc.batches) || !doc.batches.length) return;
  let end = 0;
  for (const raw of doc.batches) {
    const batch = raw as NumericSpeechBatchRecord;
    if (!record(batch) || !validMutationId(batch.mutationId) || records.has(batch.mutationId)
      || !hash(batch.requestHash) || !hash(batch.snapshotToken) || !revision(batch.expectedRevision)
      || !revision(batch.committedRevision) || batch.expectedRevision < end || batch.committedRevision <= batch.expectedRevision
      || batch.committedRevision > doc.revision || batch.committedRevision - batch.expectedRevision > maximumBatchItems
      || !record(batch.source) || !validPreparationVersion(batch.source)) return;
    const events = batchEvents(doc, batch);
    if (events.length !== batch.committedRevision - batch.expectedRevision
      || new Set(events.map(d => d.expression?.expressionId)).size !== events.length
      || new Set(events.map(d => d.segmentId)).size !== batch.source.segments.length) return;
    const actor = events[0].actor;
    const items = events.map(d => ({ segmentId: d.segmentId, expressionId: d.expression?.expressionId, choice: d.choice }));
    const request = { ...batch, projectId: doc.projectId, actor, items };
    if (events.some(d => d.actor !== actor) || !validBatchRequest(request) || batch.requestHash !== batchFingerprint(request)) return;
    records.set(batch.mutationId, batch);
    end = batch.committedRevision;
  }
  return records;
}

function validBatchEvent(projectId: string, batch: NumericSpeechBatchRecord, decision: NumericPronunciationBatchDecision): boolean {
  if (decision.action !== "set" || decision.mode !== "new-synthesis"
    || decision.revision <= batch.expectedRevision || decision.revision > batch.committedRevision) return false;
  const segment = batch.source.segments.find(s => s.segmentId === decision.segmentId);
  const expression = segment && expressionAt(segment, decision.expression.expressionId);
  if (!segment || !expression || !same(expression, decision.expression)
    || decision.binding !== batchBinding(projectId, batch.snapshotToken, expression)) return false;
  const selected = batchSelection({ ...batch, projectId, actor: decision.actor }, segment, expression, decision.choice);
  return selected.status === "valid" && selected.spokenText === decision.spokenText
    && same(selected.groupedPhrase, decision.groupedPhrase) && same(selected.meaning, decision.meaning)
    && same(selected.interpretation, decision.interpretation);
}

type ReviewSource = NumericSpeechLocation & Pick<NumericSpeechPreparationSource, "artifactId" | "scriptApproval" | "segments">;
type ReviewCandidate = {
  readonly row: NumericSpeechPreparationDecision;
  readonly originalText: string;
  readonly actionRevision: number;
};

function correspondingRange(previous: string, current: string, range: NumericRange): NumericRange | undefined {
  if (previous === current) return range;
  const context = numericSpeechOccurrenceContext(previous, range);
  if (!context.text || previous.indexOf(context.text) !== context.range.start || previous.lastIndexOf(context.text) !== context.range.start) return;
  const start = current.indexOf(context.text);
  if (start < 0 || current.lastIndexOf(context.text) !== start) return;
  const offset = start - context.range.start;
  const mapped = { start: range.start + offset, end: range.end + offset };
  const actual = numericSpeechOccurrenceContext(current, mapped);
  if (actual.range.start === start && actual.text === context.text) return mapped;
}

function reviewRecovery(decision: NumericReviewDecision, message: string): NumericSpeechPreparationDecision {
  return { decision, status: "stale", issue: { code: "numeric-choice-stale", message, segmentId: decision.segmentId,
    expression: decision.expression.text, expressionId: decision.expression.expressionId, range: decision.expression.range } };
}

function rebindReview(source: ReviewSource, doc: NumericSpeechDocument, decision: NumericReviewDecision,
  segment: NumericSpeechSection, expressions: readonly NumericExpression[]): Pick<ReviewCandidate, "originalText"> & {
    effective: NonNullable<NumericSpeechPreparationDecision["effective"]>;
  } | undefined {
  const batch = decision.schemaVersion === 3 ? doc.batches?.find(row => row.mutationId === decision.source.mutationId) : undefined;
  const originalText = decision.schemaVersion === 3 ? batch?.source.segments.find(row => row.segmentId === decision.segmentId)?.text : decision.source.text;
  const artifactId = decision.schemaVersion === 3 ? batch?.source.artifactId : decision.source.scriptApproval.artifactId;
  if (originalText === undefined || artifactId !== source.artifactId) return;
  const savedRange = decision.schemaVersion === 3 && decision.groupedPhrase ? decision.groupedPhrase.range : decision.expression.range;
  const range = correspondingRange(originalText, segment.text, savedRange);
  if (!range) return;
  const offset = range.start - savedRange.start;
  const expression = expressions.find(row => row.range.start === decision.expression.range.start + offset
    && row.range.end === decision.expression.range.end + offset && row.text === decision.expression.text);
  if (!expression) return;
  const selected: BatchSelection = decision.schemaVersion === 3
    ? batchSelection({ projectId: source.projectId, actor: decision.actor, expectedRevision: decision.revision - 1, snapshotToken: batch!.snapshotToken },
      segment, expression, decision.choice.kind === "grouped" ? { ...decision.choice, range } : decision.choice)
    : selection(segment, expression, { ...decision, projectId: source.projectId, expectedRevision: decision.revision - 1,
      expressionId: expression.expressionId });
  if (selected.status !== "valid" || selected.spokenText !== decision.spokenText || !same(selected.meaning, decision.meaning)
    || !same(selected.interpretation, decision.interpretation)
    || originalText.slice(savedRange.start, savedRange.end) !== segment.text.slice(range.start, range.end)) return;
  const groupedPhrase = selected.groupedPhrase;
  const effectiveBinding = source.scriptApproval ? digest({ decisionHash: decision.hash, groupedPhrase,
    source: binding(source.projectId, source.scriptApproval, segment, expression, "new-synthesis") }) : undefined;
  return { originalText, effective: { expression, ...(effectiveBinding ? { binding: effectiveBinding } : {}),
    ...(groupedPhrase ? { groupedPhrase } : {}) } };
}

/** Revalidates one-to-one current ownership before any preparation or approved
 * reader may use a historical new-synthesis choice. */
function currentReviews(source: ReviewSource, doc: NumericSpeechDocument): NumericSpeechPreparationDecision[] {
  const currentSections = new Map(source.segments.map(segment => [segment.segmentId, segment]));
  const parsed = new Map<string, readonly NumericExpression[]>();
  const candidates = new Map<string, ReviewCandidate[]>();
  const unresolved: NumericSpeechPreparationDecision[] = [];
  for (const { decision, revoked, actionRevision } of currentSets(doc.history)) {
    if (decision.mode !== "new-synthesis") continue;
    const segment = currentSections.get(decision.segmentId);
    if (segment && !parsed.has(segment.segmentId))
      parsed.set(segment.segmentId, parseNumericSpeech(segment.text, { policy: NUMERIC_SPEECH_POLICY, sourceId: segment.segmentId }).expressions);
    const match = segment && rebindReview(source, doc, decision, segment, parsed.get(segment.segmentId)!);
    if (!match) {
      unresolved.push(revoked ? { decision, status: "revoked" }
        : reviewRecovery(decision, "The reviewed occurrence or its context changed or is ambiguous. Review the current wording."));
      continue;
    }
    const row: NumericSpeechPreparationDecision = { decision, status: revoked ? "revoked" : "saved", effective: match.effective };
    const anchor = match.effective.expression.expressionId;
    const owners = candidates.get(anchor) ?? [];
    owners.push({ row, originalText: match.originalText, actionRevision });
    candidates.set(anchor, owners);
  }
  const matched: NumericSpeechPreparationDecision[] = [];
  for (const owners of candidates.values()) {
    const latest = owners.reduce((a, b) => a.actionRevision > b.actionRevision ? a : b);
    const expected = latest.row.decision.expression.range;
    const compatible = owners.every(other => {
      const range = correspondingRange(other.originalText, latest.originalText, other.row.decision.expression.range);
      return range?.start === expected.start && range.end === expected.end;
    });
    if (compatible) matched.push(latest.row);
    else unresolved.push(...owners.filter(owner => owner.row.status !== "revoked")
      .map(owner => reviewRecovery(owner.row.decision, "Several historical choices claim this occurrence. Review its current wording.")));
  }
  const active = matched.filter(row => row.status === "saved");
  return [...unresolved, ...matched.map(row => {
    if (row.status !== "saved") return row;
    const range = row.effective!.groupedPhrase?.range ?? row.effective!.expression.range;
    const overlaps = active.some(other => {
      if (other === row || other.decision.segmentId !== row.decision.segmentId) return false;
      const otherRange = other.effective!.groupedPhrase?.range ?? other.effective!.expression.range;
      return range.start < otherRange.end && otherRange.start < range.end;
    });
    return overlaps ? reviewRecovery(row.decision, "Current reviewed ranges overlap. Review the affected occurrences separately.") : row;
  })];
}

function currentPlanChoice(row: NumericSpeechPreparationDecision): NumericSpeechPlanChoice {
  const { decision, effective } = row;
  const choice = decision.schemaVersion !== 3 ? asChoice(decision)
    : { choiceId: decision.decisionId, revision: decision.revision, expressionId: decision.expression.expressionId,
      ...(decision.choice.kind === "wording" ? { reviewedWording: decision.choice.wording }
        : decision.choice.kind === "reading" ? { readingId: decision.choice.readingId }
          : decision.choice.kind === "custom" ? { customText: decision.choice.customText } : {}),
      ...(decision.interpretation ? { interpretation: decision.interpretation } : {}) };
  return { ...choice, expressionId: effective!.expression.expressionId, effectiveBinding: effective!.binding,
    ...(effective!.groupedPhrase ? { groupedPhrase: effective!.groupedPhrase } : {}) };
}

function preparationState(source: NumericSpeechPreparationSource, doc: NumericSpeechDocument): NumericSpeechPreparationState {
  const snapshot = preparationSnapshot(source);
  const decisions = currentReviews(source, doc);
  const resolved = decisions.filter(row => row.status === "saved");
  const reviewOptions: Record<string, NumericSpeechPreparationReviewOptions> = {};
  const unresolved = source.segments.flatMap(segment => {
    const expressions = parseNumericSpeech(segment.text, { policy: NUMERIC_SPEECH_POLICY, sourceId: segment.segmentId }).expressions;
    const occupied = resolved.flatMap(({ decision, effective }) => decision.segmentId === segment.segmentId && effective
      ? [{ id: effective.expression.expressionId, range: effective.groupedPhrase?.range ?? effective.expression.range }] : []);
    const savedIds = new Set(occupied.map(row => row.id));
    const occupiedRanges = occupied.map(row => row.range);
    return expressions.filter(expression => expression.status !== "parsed" && !savedIds.has(expression.expressionId)).map(expression => {
      const grouping = describeRejectedNumericPhrase(segment.text, expression, expressions, occupiedRanges);
      const options = pronunciationOptions(segment, expression);
      const canReview = grouping?.suggestion || options.reviewedWording ||
        options.interpretationOptions.some(option => option.expression.status === "parsed");
      reviewOptions[expression.expressionId] = { ...options, ...(grouping ? { grouping } : {}),
        ...(canReview ? {} : { editorialRecovery: editorialRecovery(source.editorialScenes, segment, expression) }) };
      return { segmentId: segment.segmentId, expression };
    });
  });
  return { status: "ready", revision: doc.revision, snapshot, decisions, unresolved, reviewOptions };
}

function editorialRecovery(scenes: NumericSpeechPreparationSource["editorialScenes"], segment: NumericSpeechSection,
  expression: NumericExpression): NumericSpeechEditorialRecovery {
  const candidates = scenes?.filter(scene => {
    if (!scene.segmentIds.includes(segment.segmentId)) return false;
    const narration = scene.narration.trim();
    if (!narration) return false;
    const start = segment.text.indexOf(narration);
    // The entire linked narration must anchor this range at one place in its section.
    return start >= 0 && start === segment.text.lastIndexOf(narration) &&
      expression.range.start >= start && expression.range.end <= start + narration.length;
  });
  return candidates?.length === 1 ? { stageId: "storyboard", sceneId: candidates[0].sceneId } : { stageId: "script" };
}

function stageReviewBatch(input: NumericSpeechReviewBatchInput, source: NumericSpeechPreparationSource, doc: NumericSpeechDocument,
  createId: () => string, now: () => string): NumericSpeechBlocked | {
    batch: NumericSpeechBatchRecord; decisions: NumericPronunciationBatchDecision[];
  } {
  const sections = new Map<string, NumericSpeechSection>();
  const targeted = new Set<string>();
  const current = currentReviews(source, doc).filter(row => row.status === "saved");
  const decisions: NumericPronunciationBatchDecision[] = [];
  for (const { segmentId, expressionId, choice } of input.items) {
    const segment = source.segments.find(section => section.segmentId === segmentId);
    const expression = segment && expressionAt(segment, expressionId);
    if (!segment || !expression) {
      const error = block("conflict", "numeric-choice-stale", "Reload the current source for this pronunciation occurrence.", undefined, segmentId);
      return { ...error, issues: error.issues.map(issue => ({ ...issue, expressionId })) };
    }
    if (targeted.has(expressionId))
      return block("domain", "numeric-semantic-conflict", "Submit only one choice per pronunciation occurrence.", expression, segmentId);
    const occupied = [
      ...current.filter(row => row.decision.segmentId === segmentId && row.effective!.expression.expressionId !== expressionId)
        .map(row => row.effective!.groupedPhrase?.range ?? row.effective!.expression.range),
      ...decisions.filter(row => row.segmentId === segmentId).map(row => row.groupedPhrase?.range ?? row.expression.range),
    ];
    const selected = batchSelection(input, segment, expression, choice, occupied);
    if (selected.status === "blocked") return block("domain", selected.code, selected.message, expression, segmentId);
    const range = selected.groupedPhrase?.range ?? expression.range;
    if (occupied.some(other => range.start < other.end && other.start < range.end))
      return block("domain", "numeric-semantic-conflict", "This range overlaps another saved or submitted pronunciation choice.", expression, segmentId);
    const event: Omit<NumericPronunciationBatchDecision, "hash"> = {
      schemaVersion: 3, mode: "new-synthesis", action: "set", decisionId: createId(),
      revision: doc.revision + decisions.length + 1, segmentId, expression,
      source: { mutationId: input.mutationId }, choice, binding: batchBinding(input.projectId, input.snapshotToken, expression),
      spokenText: selected.spokenText, meaning: selected.meaning, interpretation: selected.interpretation,
      groupedPhrase: selected.groupedPhrase, actor: input.actor, createdAt: now(),
      previousHash: decisions.at(-1)?.hash ?? doc.history.at(-1)?.hash ?? digest({ projectId: doc.projectId, policy: NUMERIC_SPEECH_POLICY }),
    };
    decisions.push({ ...event, hash: digest(event) });
    targeted.add(expressionId);
    sections.set(segmentId, { segmentId, text: segment.text });
  }
  const { artifactId, artifactVersion, artifactHash, artifactSetHash, scriptApproval } = source;
  return { decisions, batch: { mutationId: input.mutationId, requestHash: batchFingerprint(input),
    expectedRevision: doc.revision, committedRevision: doc.revision + decisions.length, snapshotToken: input.snapshotToken,
    source: { artifactId, artifactVersion, artifactHash, artifactSetHash, ...(scriptApproval ? { scriptApproval } : {}), segments: [...sections.values()] },
  } };
}

function savedReviewBatch(source: NumericSpeechPreparationSource, doc: NumericSpeechDocument, batch: NumericSpeechBatchRecord): SaveNumericSpeechReviewBatchResult {
  return { status: "saved", mutationId: batch.mutationId, committedRevision: batch.committedRevision,
    decisions: batchEvents(doc, batch), state: preparationState(source, doc) };
}

export function createNumericSpeechService(dependencies: NumericSpeechServiceDependencies): NumericSpeechService {
  const source = async (projectId: string) => {
    try {
      const value = await traceInspection("numeric.sourceReader.readCurrent", async () => dependencies.sourceReader.readCurrent({ projectId }));
      if (!value) return block("not-found", "numeric-choice-stale", "Project or current approved numeric speech source was not found.");
      return validSource(value, projectId) ? structuredClone(value) : block("unavailable", "numeric-runtime-unavailable", "Current approved numeric speech source is invalid. Restore approved script and verified source bindings.");
    } catch { return block("unavailable", "numeric-runtime-unavailable", "Current numeric speech sources are unavailable. Restore readable approved script, verified audio and raw timing before retrying."); }
  };
  const preparationSource = async (projectId: string): Promise<NumericSpeechPreparationSource | NumericSpeechBlocked> => {
    try {
      if (!dependencies.sourceReader.readPreparation)
        return block("unavailable", "numeric-runtime-unavailable", "Configure an active Script reader before preparing pronunciation reviews.");
      const current = await dependencies.sourceReader.readPreparation({ projectId });
      if (!current) return block("not-found", "numeric-choice-stale", "Open a project with an active readable Script before preparing pronunciation reviews.");
      if (validPreparationSource(current, projectId)) return structuredClone(current);
    } catch { /* Report the same recovery for an unreadable or invalid snapshot. */ }
    return block("unavailable", "numeric-runtime-unavailable", "Restore the active readable Script before preparing pronunciation reviews.");
  };
  const validatedRead = async <Source extends NumericSpeechLocation>(input: { readonly projectId: string },
    readSource: (projectId: string) => Promise<Source | NumericSpeechBlocked>): Promise<{ source: Source; document: NumericSpeechDocument } | NumericSpeechBlocked> => {
    try {
      const s = await traceInspection("numeric.source", async () => readSource(input.projectId)); if ("status" in s) return s;
      const before = await traceInspection("numeric.narrationActivationStamp", async () => narrationActivationStamp(s)); if (before.status === "blocked") return { ...before, reason: "unavailable" };
      const first = await traceInspection("numeric.loadDocument", async () => loadDocument(s)); if ("status" in first) return first;
      const identity = sourceHash(s), next = await traceInspection("numeric.source", async () => readSource(input.projectId));
      const latest = await traceInspection("numeric.loadDocument", async () => loadDocument(s, first)), after = await traceInspection("numeric.narrationActivationStamp", async () => narrationActivationStamp(s));
      if ("status" in next || "status" in latest || after.status !== "ready" || before.identity !== after.identity
        || identity !== sourceHash(next) || first.document.hash !== latest.document.hash) return stale();
      return { source: s, document: first.document };
    } catch { return storage(); }
  };
  const read = async (input: { readonly projectId: string }): Promise<ReadNumericSpeechResult> => {
    try {
      const result = await validatedRead(input, source);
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
          if (!target || target.decision.schemaVersion === 3) return stale("Revocation targets an obsolete or already revoked decision. Reload current source-bound decisions.");
          const d = target.decision;
          event = { ...common, schemaVersion: d.schemaVersion, action: "revoke", mode: d.mode, segmentId: d.segmentId, expression: d.expression, source: d.source,
            binding: d.binding, targetDecisionId: d.decisionId, reason: (input as NumericPronunciationRevokeInput).reason,
            revocationSourceHash: identity, revocationBinding: input.binding };
        }
        const decision = { ...event, hash: digest(event) }, history = [...doc.history, decision];
        const next = envelope(input.projectId, history, plansFor(s, history, decision.revision), doc.batches);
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
  const publishPreparation = async (activation: NarrationActivation, s: NumericSpeechPreparationSource, initial: ValidatedDocumentRead,
    next: NumericSpeechDocument, sourceChanged: () => void): Promise<NumericSpeechBlocked | undefined> => {
    const bytes = Buffer.from(`${JSON.stringify(next, null, 2)}\n`);
    if (bytes.length > maximumDocumentBytes)
      return block("unavailable", "numeric-storage-failed", "Numeric speech history exceeds its 4 MiB bound. Preserve it and resolve storage capacity before adding decisions.");
    if (!validDocument(next, s.projectId)) return storage();
    const token = sourceHash(s);
    let expected = initial;
    activation.setSourceRecheck(async () => {
      const current = await preparationSource(s.projectId);
      const stored = await loadDocument(s, expected);
      const valid = !("status" in current) && !("status" in stored) && sourceHash(current) === token
        && stored.document.hash === expected.document.hash;
      if (!valid) sourceChanged();
      return valid;
    });
    await writeProjectDocument(await containedProjectFile(s.projectPath, numericSpeechDocumentPath, true), bytes);
    expected = { bytes, document: next };
  };
  const saveReviewBatch = async (request: NumericSpeechReviewBatchInput): Promise<SaveNumericSpeechReviewBatchResult> => {
    if (!validBatchRequest(request))
      return block("invalid-request", "numeric-choice-stale", "Supply the active script snapshot, expected revision, mutation ID, and 1–128 exact review choices.");
    try {
      const input = structuredClone(request);
      const requestHash = batchFingerprint(input);
      const match = (doc: NumericSpeechDocument) => doc.batches?.find(batch => batch.mutationId === input.mutationId);
      const acknowledge = (s: NumericSpeechPreparationSource, doc: NumericSpeechDocument, batch: NumericSpeechBatchRecord) =>
        batch.requestHash === requestHash ? savedReviewBatch(s, doc, batch) : stale("This mutation ID already identifies a different saved review batch.");
      const initial = await preparationSource(input.projectId);
      if ("status" in initial) return initial;
      const observed = await load(initial);
      if ("status" in observed) return observed;
      if (match(observed)) {
        const current = await validatedRead(input, preparationSource);
        if ("status" in current) return current;
        const batch = match(current.document);
        return batch ? acknowledge(current.source, current.document, batch) : stale();
      }

      let sourceChanged = false;
      const result = await activateNarration({ projectId: initial.projectId, projectPath: initial.projectPath,
        ownedDocumentPaths: [numericSpeechDocumentPath] }, async activation => {
        const s = await preparationSource(input.projectId);
        if ("status" in s) return s;
        if (sourceHash(s) !== sourceHash(initial)) return stale();
        const loaded = await loadDocument(s);
        if ("status" in loaded) return loaded;
        const doc = loaded.document;
        const existing = match(doc);
        if (existing) {
          const outcome = acknowledge(s, doc, existing);
          return outcome.status === "saved" ? { status: "generated" as const, value: outcome } : outcome;
        }
        if (doc.revision !== input.expectedRevision || sourceHash(s) !== input.snapshotToken) return stale();
        const staged = stageReviewBatch(input, s, doc, dependencies.createId, dependencies.now);
        if ("status" in staged) return staged;
        const next = envelope(input.projectId, [...doc.history, ...staged.decisions], {}, [...doc.batches ?? [], staged.batch]);
        const failure = await publishPreparation(activation, s, loaded, next, () => { sourceChanged = true; });
        if (failure) return failure;
        return { status: "generated" as const, value: savedReviewBatch(s, next, staged.batch) };
      });
      if (result.status === "generated") return result.value;
      if (sourceChanged) return stale("The active source or decision revision changed before commit. Reload the current review state.");
      return "reason" in result ? result : { ...result, reason: "unavailable" };
    } catch { return storage(); }
  };
  const revokeReview = async (request: RevokeNumericSpeechReviewInput): Promise<RevokeNumericSpeechReviewResult> => {
    if (!record(request) || !text(request.projectId) || !text(request.actor) || request.actor.length > 256 || !validRevokeReason(request.reason)
      || !revision(request.expectedRevision) || !hash(request.snapshotToken) || !id(request.expressionId) || !text(request.decisionId))
      return block("invalid-request", "numeric-choice-stale", "Supply the active script snapshot, expected revision, exact reviewed occurrence, decision ID and reason.");
    try {
      const input = structuredClone(request);
      const initial = await preparationSource(input.projectId);
      if ("status" in initial) return initial;
      let sourceChanged = false;
      const result = await activateNarration({ projectId: initial.projectId, projectPath: initial.projectPath,
        ownedDocumentPaths: [numericSpeechDocumentPath] }, async activation => {
        const s = await preparationSource(input.projectId);
        if ("status" in s) return s;
        if (s.projectPath !== initial.projectPath || sourceHash(s) !== input.snapshotToken) return stale();
        const loaded = await loadDocument(s);
        if ("status" in loaded) return loaded;
        const doc = loaded.document;
        if (doc.revision !== input.expectedRevision) return stale();
        const target = currentReviews(s, doc).find(row => row.status !== "revoked" && row.decision.decisionId === input.decisionId
          && (row.effective?.expression ?? row.decision.expression).expressionId === input.expressionId);
        if (!target) return stale("Review state changed. Reload the exact occurrence before revoking its decision.");
        const d = target.decision;
        const event: Omit<NumericPronunciationReviewRevocation, "hash"> = {
          schemaVersion: 3, mode: "new-synthesis", action: "revoke", decisionId: dependencies.createId(),
          revision: doc.revision + 1, segmentId: d.segmentId, expression: d.expression, source: { snapshotToken: input.snapshotToken },
          binding: preparationRevocationBinding(input.snapshotToken, d), targetDecisionId: d.decisionId, reason: input.reason,
          actor: input.actor, createdAt: dependencies.now(),
          previousHash: doc.history.at(-1)?.hash ?? digest({ projectId: doc.projectId, policy: NUMERIC_SPEECH_POLICY }),
        };
        const next = envelope(input.projectId, [...doc.history, { ...event, hash: digest(event) }], {}, doc.batches);
        const failure = await publishPreparation(activation, s, loaded, next, () => { sourceChanged = true; });
        if (failure) return failure;
        return { status: "generated" as const, value: { status: "revoked" as const, state: preparationState(s, next) } };
      });
      if (result.status === "generated") return result.value;
      if (sourceChanged) return stale("The active source or decision revision changed before commit. Reload the current review state.");
      return "reason" in result ? result : { ...result, reason: "unavailable" };
    } catch { return storage(); }
  };
  return { readNumericSpeech: read,
    async readNumericSpeechPreparation(input) {
      const result = await validatedRead(input, preparationSource);
      return "status" in result ? result : preparationState(result.source, result.document);
    },
    saveNumericSpeechReviewBatch: saveReviewBatch,
    revokeNumericSpeechReview: revokeReview,
    async readNumericPronunciationPreview(input) {
      if (!dependencies.previewAvailability?.readNumericPronunciationPreview)
        return block("unavailable", "numeric-preview-unavailable", "Numeric audio preview is unavailable. Configure the registered-source preview adapter before confirming existing audio.");
      return dependencies.previewAvailability.readNumericPronunciationPreview(input);
    },
    setNumericPronunciation: input => mutate(input, "set"), revokeNumericPronunciation: input => mutate(input, "revoke"),
    async readCurrent(input) {
      try {
        const result = await traceInspection("numeric.validatedRead", async () => validatedRead(input, source)); if ("status" in result) return result;
        const { source: currentSource, document } = result;
        const reviews = currentReviews({ ...currentSource, artifactId: currentSource.scriptApproval.artifactId }, document);
        const audio = currentSets(document.history).flatMap(({ decision, revoked }) =>
          !revoked && decision.schemaVersion !== 3 && decision.mode === "existing-audio" ? [decision] : []);
        const issues = reviews.flatMap(row => row.issue ? [row.issue] : []);
        for (const d of audio) if (!isCurrent(currentSource, d)) issues.push({ code: "numeric-choice-stale",
          message: "Saved pronunciation belongs to an obsolete source. Reload, reconfirm or revoke it before producing current outputs.",
          segmentId: d.segmentId, expression: d.expression.text, expressionId: d.expression.expressionId, range: d.expression.range });
        if (issues.length) return { status: "blocked", issues };
        const newSynthesisChoices: Record<string, NumericSpeechPlanChoice[]> = {}, authorities: Record<string, NumericAcousticAuthority[]> = {};
        for (const row of reviews) if (row.status === "saved")
          (newSynthesisChoices[row.decision.segmentId] ??= []).push(currentPlanChoice(row));
        for (const d of audio) (authorities[d.segmentId] ??= []).push({ kind: "existing-audio-choice", schemaVersion: 1, policy: NUMERIC_SPEECH_POLICY,
          authorityId: d.decisionId, revision: d.revision, expressionId: d.expression.expressionId, bindingHash: d.referenceBinding!,
          spokenText: d.spokenText!, interpretation: d.interpretation, listeningConfirmed: true });
        return { status: "ready", snapshot: { policy: NUMERIC_SPEECH_POLICY, documentRevision: document.revision, newSynthesisChoices, authorities } };
      } catch { return storage(); }
    } };
}
