import { writeProjectFileAtomically } from "../filesystem/atomic-project-file.js";
import { readBoundedProjectFile } from "../filesystem/read-bounded-project-file.js";
import type { CaptionCorrespondenceConflict, NarrationStateFile, SpeechTimingFile } from "./index.js";
import { hashSpeechTiming } from "./speech-timing.js";
import { equivalentCaptionNumber, isSpeechDecadeToken, NUMERIC_SPEECH_POLICY, parseNumericSpeech } from "../shared/numeric-speech.js";
import { isSpeechNumericToken, pacingLexicalTokens } from "../shared/speech-lexical-equivalence.js";
import type { CaptionWordingDecision } from "../shared/shell-contracts.js";

export const insufficientCaptionContext = "Insufficient exact original context within this approved sentence.";
export const protectedCaptionMeaning = "Original conflict changes protected numeric or negation meaning.";
const path = "artifacts/narration/caption-wording-acceptances.json";
const maximumBytes = 1024 * 1024;
const hash = (value: unknown) => typeof value === "string" && /^sha256:[a-f0-9]{64}$/u.test(value);

interface CaptionWordingBinding {
  readonly acceptanceId: string;
  readonly projectId: string;
  readonly scriptApprovalId: string;
  readonly rawTimingHash: string;
  readonly segmentId: string;
  readonly acceptedAt: string;
  readonly conflict: CaptionCorrespondenceConflict;
}

export type CaptionWordingAcceptance = CaptionWordingBinding & (
  | { readonly decision?: undefined }
  | { readonly decision: CaptionWordingDecision; readonly audioHash: string }
);

export function captionWordingReviewKind(conflict: CaptionCorrespondenceConflict): "wording" | "equivalent-number" | undefined {
  if (!conflict.approvedText || !conflict.observedText || !conflict.sourceWordIds.length) return;
  if ((conflict.reason === insufficientCaptionContext || conflict.reason === protectedCaptionMeaning) &&
      equivalentCaptionNumber(conflict.approvedText, conflict.observedText)) return "equivalent-number";
  if (conflict.reason === insufficientCaptionContext && [conflict.approvedText, conflict.observedText].every(text =>
    !parseNumericSpeech(text, { sourceId: "caption-review", policy: NUMERIC_SPEECH_POLICY }).expressions.length &&
    !pacingLexicalTokens(text, NUMERIC_SPEECH_POLICY).some(token => isSpeechNumericToken(token) || isSpeechDecadeToken(token)
      || ["no", "not", "never", "without", "cannot", "neither", "nor"].includes(token) || token.endsWith("n't")))) return "wording";
}

export async function readCaptionWordingAcceptances(projectPath: string): Promise<readonly CaptionWordingAcceptance[]> {
  const bytes = await readBoundedProjectFile(projectPath, path, maximumBytes);
  if (!bytes) return [];
  const document = JSON.parse(bytes.toString("utf8"));
  if ((document?.schemaVersion !== 1 && document?.schemaVersion !== 2) ||
      !Array.isArray(document.acceptances) || !document.acceptances.every((row: CaptionWordingAcceptance) =>
    hash(row?.acceptanceId) && hash(row.rawTimingHash) && typeof row.projectId === "string" &&
    typeof row.scriptApprovalId === "string" && typeof row.segmentId === "string" && typeof row.acceptedAt === "string" &&
    Array.isArray(row.conflict?.sourceWordIds) && Array.isArray(row.conflict.sourcePhraseIds) &&
    Number.isInteger(row.conflict.approvedRange?.tokenStart) && Number.isInteger(row.conflict.approvedRange?.tokenEnd) &&
    (row.decision === undefined ? captionWordingReviewKind(row.conflict)
      : document.schemaVersion === 2 && row.decision === "wording-and-sentence-break" && hash(row.audioHash)
        && row.conflict.sentenceBreakCandidate))) throw new Error("Invalid saved caption wording reviews.");
  return document.acceptances;
}

/** Call under the project mutation lock so concurrent reviews cannot overwrite one another. */
export async function saveCaptionWordingAcceptance(projectPath: string, acceptance: CaptionWordingAcceptance): Promise<void> {
  const current = await readCaptionWordingAcceptances(projectPath);
  if (current.some(row => row.acceptanceId === acceptance.acceptanceId)) return;
  const acceptances = [...current, acceptance];
  const bytes = JSON.stringify({ schemaVersion: acceptances.some(row => row.decision) ? 2 : 1, acceptances });
  if (Buffer.byteLength(bytes) > maximumBytes) throw new Error("Caption wording review storage limit reached.");
  await writeProjectFileAtomically(projectPath, path, bytes);
}

export function currentCaptionWordingAcceptances(acceptances: readonly CaptionWordingAcceptance[],
  narration: NarrationStateFile, timing: SpeechTimingFile): readonly CaptionWordingAcceptance[] {
  if (acceptances.length === 0) return [];
  const { reconciliation, ...raw } = timing;
  const rawHash = hashSpeechTiming(raw);
  return acceptances.filter(row => row.projectId === narration.projectId &&
    row.scriptApprovalId === narration.scriptApproval.approvalId && row.rawTimingHash === rawHash &&
    (row.decision === undefined || raw.segments.some(segment => segment.segmentId === row.segmentId && segment.inputAudioHash === row.audioHash)));
}
