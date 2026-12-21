/** Owns the portable reference snapshot used by context/evidence consumers.
 * Source readers still verify audio, persisted choices and worker identity;
 * this module neither performs I/O nor turns reference wording into cut proof. */
import { hashText } from "../schemas/manifest-serialization.js";
import { traceSynchronousDiagnostic } from "../diagnostics/read-inspection.js";
import { NUMERIC_SPEECH_POLICY } from "../shared/numeric-speech.js";
import { canonicalIdentity } from "../visual-materialization/scene-image-authority.js";
import { ENGLISH_ACOUSTIC_ENCODER_POLICY } from "./acoustic-reference.js";
import { NUMERIC_REFERENCE_POLICY, type AcousticReferenceGroup } from "./numeric-acoustic-references.js";
import { numericCandidatePolicy, type NumericCandidateEvidence } from "./numeric-candidate-policy.js";
import { resolveTimelineAcousticReferenceGroups, type MeasuredAcousticReferenceInputs } from "./timeline-acoustic-reference-groups.js";
import type { ProductionTimelineCurrentInputs } from "./timeline-input-reader.js";

export interface NumericReferenceAuthority {
  readonly schemaVersion: 1;
  readonly normalizationPolicy: typeof NUMERIC_SPEECH_POLICY;
  readonly referencePolicy: typeof NUMERIC_REFERENCE_POLICY;
  readonly candidatePolicy: typeof numericCandidatePolicy.policy;
  readonly encoderPolicy: typeof ENGLISH_ACOUSTIC_ENCODER_POLICY;
  /** Full original ownership and selected plan/choice identities, not words alone. */
  readonly groups: readonly AcousticReferenceGroup[];
  readonly candidateEvidence: Readonly<Record<string, readonly NumericCandidateEvidence[]>>;
  readonly authorityHash: string;
}

const record = (v: unknown): v is Record<string, any> => typeof v === "object" && v !== null && !Array.isArray(v);
const text = (v: unknown): v is string => typeof v === "string" && v.length > 0;
const texts = (v: unknown): v is string[] => Array.isArray(v) && v.every(text);
const finite = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const range = (v: unknown) => record(v) && Number.isSafeInteger(v.start) && v.start >= 0 && Number.isSafeInteger(v.end) && v.end >= v.start;
const interpretation = (v: unknown) => v === undefined || record(v)
  && (v.numberMode === undefined || ["cardinal", "year", "digits"].includes(v.numberMode))
  && (v.currency === undefined || ["USD", "EUR", "GBP", "JPY"].includes(v.currency))
  && (v.dateOrder === undefined || ["month-day", "day-month"].includes(v.dateOrder));
const boundAuthority = (v: unknown) => record(v) && v.schemaVersion === 1 && v.policy === NUMERIC_SPEECH_POLICY
  && text(v.expressionId) && text(v.bindingHash) && text(v.authorityId) && text(v.spokenText) && interpretation(v.interpretation)
  && (v.kind === "speech-plan" || v.kind === "existing-audio-choice" && Number.isSafeInteger(v.revision) && v.revision > 0 && v.listeningConfirmed === true);

/** Portable shape/hash validation is intentionally weaker than source validation.
 * Current consumers must also compare to freshly resolved original support. */
export function isNumericReferenceAuthority(value: unknown): value is NumericReferenceAuthority {
  if (!record(value) || value.schemaVersion !== 1 || value.normalizationPolicy !== NUMERIC_SPEECH_POLICY
    || value.referencePolicy !== NUMERIC_REFERENCE_POLICY || value.candidatePolicy !== numericCandidatePolicy.policy
    || value.encoderPolicy !== ENGLISH_ACOUSTIC_ENCODER_POLICY || !text(value.authorityHash)
    || !Array.isArray(value.groups) || !record(value.candidateEvidence)) return false;
  if (!value.groups.every((g: unknown) => record(g) && text(g.segmentId) && text(g.groupId) && typeof g.displayText === "string"
    && range(g.approvedRange) && texts(g.sourceWordIds) && texts(g.sourcePhraseIds)
    && finite(g.startSeconds) && g.startSeconds >= 0 && finite(g.endSeconds) && g.endSeconds > g.startSeconds
    && (g.supportKind === undefined || ["measured", "approved-gap", "removed"].includes(g.supportKind))
    && text(g.bindingHash) && text(g.spokenText) && text(g.referenceText) && Array.isArray(g.selections)
    && g.selections.every((s: unknown) => record(s) && text(s.expressionId) && text(s.spokenText)
      && ["counterpart", "speech-plan", "existing-audio-choice"].includes(s.provenance)
      && Array.isArray(s.authorities) && s.authorities.every(boundAuthority)))) return false;
  if (!Object.values(value.candidateEvidence).every(entries => Array.isArray(entries) && entries.every(e => record(e)
    && e.policy === numericCandidatePolicy.policy && text(e.expressionId) && text(e.bindingHash) && Array.isArray(e.candidates)
    && e.candidates.length > 0 && e.candidates.length <= 8 && e.candidates.every((c: unknown) => record(c)
      && text(c.readingId) && text(c.spokenText) && c.spokenText.length <= 512 && Array.isArray(c.crops) && c.crops.length === 2
      && c.crops.every((crop: unknown, i: number) => record(crop) && crop.paddingSeconds === [.1, .18][i]
        && finite(crop.startSeconds) && crop.startSeconds >= 0 && finite(crop.endSeconds) && crop.endSeconds > crop.startSeconds
        && Array.isArray(crop.characterProbabilities) && crop.characterProbabilities.length > 0
        && crop.characterProbabilities.every((p: unknown) => finite(p) && p >= 0 && p <= 1)))))) return false;
  const { authorityHash, ...base } = value;
  return authorityHash === hashText(canonicalIdentity(base));
}

/** Recomputes complete reference authority, including empty-policy snapshots.
 * Blocked results bind diagnostics but can never supply a renderable context. */
export function resolveNumericReferenceAuthority(inputs: MeasuredAcousticReferenceInputs) {
  return traceSynchronousDiagnostic("pacing.reference.resolve", () => resolveReference(inputs));
}

function resolveReference(inputs: MeasuredAcousticReferenceInputs) {
  const resolved = resolveTimelineAcousticReferenceGroups(inputs);
  if (resolved.status === "blocked") return resolved;
  const base = { schemaVersion: 1 as const, normalizationPolicy: NUMERIC_SPEECH_POLICY,
    referencePolicy: NUMERIC_REFERENCE_POLICY, candidatePolicy: numericCandidatePolicy.policy,
    encoderPolicy: ENGLISH_ACOUSTIC_ENCODER_POLICY, groups: resolved.groups,
    candidateEvidence: inputs.numericSpeechCandidateEvidence ?? {} };
  // Detach the snapshot: caller-owned input mutation must not alter recorded proof.
  const authority: NumericReferenceAuthority = structuredClone({ ...base, authorityHash: hashText(canonicalIdentity(base)) });
  return { status: "resolved" as const, authority };
}

/** Recovery owns the detached source and keeps this preparation within one pass. */
export function prepareNumericReference(source: ProductionTimelineCurrentInputs) {
  const inputs = structuredClone(source);
  let reference: ReturnType<typeof resolveNumericReferenceAuthority> | undefined;
  return {
    inputs,
    resolve(current: MeasuredAcousticReferenceInputs) {
      if (current !== inputs) throw new Error("Prepared pronunciation reference belongs to a different source snapshot.");
      return reference ??= resolveNumericReferenceAuthority(inputs);
    }
  };
}
export type PreparedNumericReference = ReturnType<typeof prepareNumericReference>;

/** Freshness also binds unresolved references: strict native-PCM pacing can be
 * valid without model refinement, but later pronunciation changes must still
 * invalidate that saved plan. A blocked reference hash never authorizes a cut. */
export function hashNumericProductionAuthority(inputs: MeasuredAcousticReferenceInputs, prepared?: PreparedNumericReference): string {
  return hashText(canonicalIdentity({ normalizationPolicy: NUMERIC_SPEECH_POLICY,
    referencePolicy: NUMERIC_REFERENCE_POLICY, candidatePolicy: numericCandidatePolicy.policy,
    encoderPolicy: ENGLISH_ACOUSTIC_ENCODER_POLICY, narration: inputs.narration,
    speechTiming: inputs.speechTiming, authorities: inputs.numericSpeechAuthorities ?? {},
    candidateEvidence: inputs.numericSpeechCandidateEvidence ?? {}, reference: prepared?.resolve(inputs) ?? resolveNumericReferenceAuthority(inputs) }));
}
