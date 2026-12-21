/** Version dispatch for intended caption wording against immutable recognition. No I/O. */
import type { NumericSpeechIssueDetails, NumericSpeechIssueCode } from "../shared/numeric-speech-issues.js";
import { numericSpeechRecovery } from "../shared/numeric-speech-issues.js";
import type { CaptionCorrespondenceConflict, EffectiveCaptionSegment, SpeechTimingFile, SpeechTimingSegment } from "./index.js";
import { reconcileScriptSpeechTimingV1 } from "./script-word-reconciliation-v1.js";
import { reconcileScriptSpeechTimingV2 } from "./script-word-reconciliation-v2.js";
import { reconcileScriptSpeechTimingV3 } from "./script-word-reconciliation-v3.js";
import { hashSpeechTiming } from "./speech-timing.js";
import { reconcileScriptSpeechTimingV4 } from "./script-word-reconciliation-v4.js";
import type { CaptionWordingAcceptance } from "./caption-wording-acceptance.js";
import type { PartitionFailureReason } from "./caption-correspondence-windows.js";

export interface ScriptSpeechTimingInput {
  readonly timing: SpeechTimingFile;
  readonly approvedSegments: readonly { readonly segmentId: string; readonly text: string }[];
  readonly wordingAcceptances?: readonly CaptionWordingAcceptance[];
  /** Explicit current-policy generation/reader inputs, supplied by source-bound
   * provenance readers. Legacy reads ignore them and preserve recorded semantics. */
  readonly numericSpeech?: {
    /** Independently audio/source-verified narration plans, never pending synthesis intent. */
    readonly audioPlans?: Readonly<Record<string, import("./numeric-speech-current.js").NumericAudioSpeechPlan>>;
    readonly authorities?: import("../timeline/timeline-input-reader.js").ProductionTimelineCurrentInputs["numericSpeechAuthorities"];
    readonly candidateEvidence?: import("../timeline/timeline-input-reader.js").ProductionTimelineCurrentInputs["numericSpeechCandidateEvidence"];
  };
}
export type ReconcileScriptSpeechTimingResult =
  | { readonly status: "resolved"; readonly timing: SpeechTimingFile; readonly segments: readonly SpeechTimingSegment[]; readonly effectiveSegments?: readonly EffectiveCaptionSegment[] }
  | { readonly status: "blocked"; readonly issues: readonly (NumericSpeechIssueDetails & { readonly code?: NumericSpeechIssueCode; readonly segmentId?: string; readonly message: string; readonly conflict?: CaptionCorrespondenceConflict;
    readonly partitionFailure?: PartitionFailureReason })[] };

const blocked = (segmentId: string | undefined, detail: string): ReconcileScriptSpeechTimingResult => ({
  status: "blocked", issues: [{ segmentId, message: `${detail} Review approved text and measured alignment; refresh source captions from current alignment or regenerate unsafe alignment.` }]
});

/** Explicit generation uses current policy; persisted reads dispatch frozen policies. */
export function reconcileScriptSpeechTiming(input: ScriptSpeechTimingInput, options: { readonly windowed?: boolean } = {}): ReconcileScriptSpeechTimingResult {
  return input.numericSpeech ? reconcileScriptSpeechTimingV4(input, {
    ...options,
    bundleMeasuredSubstitutions: true, lookPastNumericEquivalences: true, combineNearbyConflicts: true, inferSentenceBreaks: true,
    removeSentenceEdgeExtraWords: true, joinGroupedHyphens: true
  }) : reconcileScriptSpeechTimingV3(input, {
    ...options, bundleMeasuredSubstitutions: true, combineNearbyConflicts: true, inferSentenceBreaks: true, removeSentenceEdgeExtraWords: true
  });
}

/** Validates persisted provenance against raw timing/current approved text before applying it. */
export function resolveReconciledSpeechTiming(input: ScriptSpeechTimingInput): ReconcileScriptSpeechTimingResult {
  const envelope = input.timing.reconciliation;
  const windowed = envelope && envelope.schemaVersion !== 1 ? envelope.windowedCorrespondence : undefined;
  if (windowed !== undefined && windowed?.schemaVersion !== 1) return blocked(undefined, "Unsupported windowed caption correspondence proof.");
  if (envelope?.schemaVersion === 3 && envelope.algorithmVersion === 4) {
    const result = reconcileScriptSpeechTimingV4(input, {
      windowed: windowed !== undefined,
      bundleMeasuredSubstitutions: envelope.policy?.bundledSubstitutionSupport === "whole-measured-word-v1",
      lookPastNumericEquivalences: envelope.policy?.numericAnchorContext === "verified-expression-v1",
      combineNearbyConflicts: envelope.policy?.nearbyConflictSupport === "exact-connector-v1",
      inferSentenceBreaks: envelope.policy?.sentenceBreakSupport === "original-measured-context-v1",
      removeSentenceEdgeExtraWords: envelope.policy?.sentenceEdgeRemovalSupport === "original-measured-word-v1",
      joinGroupedHyphens: envelope.policy?.groupedHyphenSupport === "original-phrase-v1"
    });
    if (result.status === "blocked") return result;
    return hashSpeechTiming(input.timing) === hashSpeechTiming(result.timing) ? result
      : { status: "blocked", issues: [{ code: "numeric-choice-stale", message: "Missing, stale or invalid numeric reconciliation authority.",
          remediation: numericSpeechRecovery("numeric-choice-stale") }] };
  }
  if (envelope?.schemaVersion === 2 && envelope.algorithmVersion === 3) {
    const result = reconcileScriptSpeechTimingV3(input, {
      windowed: windowed !== undefined,
      bundleMissingArticles: envelope.policy?.missingArticleSupport === "following-measured-word-v1",
      bundleMeasuredSubstitutions: envelope.policy?.bundledSubstitutionSupport === "whole-measured-word-v1",
      combineNearbyConflicts: envelope.policy?.nearbyConflictSupport === "exact-connector-v1",
      inferSentenceBreaks: envelope.policy?.sentenceBreakSupport === "original-measured-context-v1",
      removeSentenceEdgeExtraWords: envelope.policy?.sentenceEdgeRemovalSupport === "original-measured-word-v1"
    });
    if (result.status === "blocked") return result;
    return hashSpeechTiming(input.timing) === hashSpeechTiming(result.timing) ? result
      : blocked(undefined, "Missing, stale or invalid anchored-span reconciliation provenance.");
  }
  if (envelope !== undefined && (envelope?.schemaVersion !== 1 || (envelope.algorithmVersion !== 1 && envelope.algorithmVersion !== 2)))
    return blocked(undefined, "Unsupported script-word reconciliation version.");
  const result = envelope?.algorithmVersion === 2 ? reconcileScriptSpeechTimingV2(input) : reconcileScriptSpeechTimingV1(input);
  if (result.status === "blocked") return result;
  if (hashSpeechTiming(input.timing) !== hashSpeechTiming(result.timing))
    return blocked(undefined, "Missing, stale or invalid script-word reconciliation provenance.");
  return result;
}
