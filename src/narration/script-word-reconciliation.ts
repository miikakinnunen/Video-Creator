/** Version dispatch for intended caption wording against immutable recognition. No I/O. */
import type { CaptionCorrespondenceConflict, EffectiveCaptionSegment, SpeechTimingFile, SpeechTimingSegment } from "./index.js";
import { reconcileScriptSpeechTimingV1 } from "./script-word-reconciliation-v1.js";
import { reconcileScriptSpeechTimingV2 } from "./script-word-reconciliation-v2.js";
import { reconcileScriptSpeechTimingV3 } from "./script-word-reconciliation-v3.js";
import { hashSpeechTiming } from "./speech-timing.js";

export interface ScriptSpeechTimingInput {
  readonly timing: SpeechTimingFile;
  readonly approvedSegments: readonly { readonly segmentId: string; readonly text: string }[];
}
export type ReconcileScriptSpeechTimingResult =
  | { readonly status: "resolved"; readonly timing: SpeechTimingFile; readonly segments: readonly SpeechTimingSegment[]; readonly effectiveSegments?: readonly EffectiveCaptionSegment[] }
  | { readonly status: "blocked"; readonly issues: readonly { readonly segmentId?: string; readonly message: string; readonly conflict?: CaptionCorrespondenceConflict }[] };

const blocked = (segmentId: string | undefined, detail: string): ReconcileScriptSpeechTimingResult => ({
  status: "blocked", issues: [{ segmentId, message: `${detail} Review approved text and measured alignment; refresh source captions from current alignment or regenerate unsafe alignment.` }]
});

/** Explicit generation uses current policy; persisted reads dispatch frozen policies. */
export function reconcileScriptSpeechTiming(input: ScriptSpeechTimingInput): ReconcileScriptSpeechTimingResult {
  return reconcileScriptSpeechTimingV3(input);
}

/** Validates persisted provenance against raw timing/current approved text before applying it. */
export function resolveReconciledSpeechTiming(input: ScriptSpeechTimingInput): ReconcileScriptSpeechTimingResult {
  const envelope = input.timing.reconciliation;
  if (envelope?.schemaVersion === 2 && envelope.algorithmVersion === 3) {
    const result = reconcileScriptSpeechTimingV3(input, { bundleMissingArticles: envelope.policy?.missingArticleSupport === "following-measured-word-v1" });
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
