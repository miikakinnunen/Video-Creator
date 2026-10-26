/** Version dispatch for intended caption wording against immutable recognition. No I/O. */
import type { EffectiveCaptionSegment, SpeechTimingFile, SpeechTimingSegment } from "./index.js";
import { reconcileScriptSpeechTimingV1 } from "./script-word-reconciliation-v1.js";
import { reconcileScriptSpeechTimingV2 } from "./script-word-reconciliation-v2.js";
import { hashSpeechTiming } from "./speech-timing.js";

export interface ScriptSpeechTimingInput {
  readonly timing: SpeechTimingFile;
  readonly approvedSegments: readonly { readonly segmentId: string; readonly text: string }[];
}
export type ReconcileScriptSpeechTimingResult =
  | { readonly status: "resolved"; readonly timing: SpeechTimingFile; readonly segments: readonly SpeechTimingSegment[]; readonly effectiveSegments?: readonly EffectiveCaptionSegment[] }
  | { readonly status: "blocked"; readonly issues: readonly { readonly segmentId?: string; readonly message: string }[] };

const blocked = (segmentId: string | undefined, detail: string): ReconcileScriptSpeechTimingResult => ({
  status: "blocked", issues: [{ segmentId, message: `${detail} Review approved text and measured alignment; refresh source captions from current alignment or regenerate unsafe alignment.` }]
});

/** Current producer stays on v2 until the v3 behavior tasks are verified. */
export function reconcileScriptSpeechTiming(input: ScriptSpeechTimingInput): ReconcileScriptSpeechTimingResult {
  return reconcileScriptSpeechTimingV2(input);
}

/** Validates persisted provenance against raw timing/current approved text before applying it. */
export function resolveReconciledSpeechTiming(input: ScriptSpeechTimingInput): ReconcileScriptSpeechTimingResult {
  const envelope = input.timing.reconciliation;
  if (envelope !== undefined && (envelope?.schemaVersion !== 1 || (envelope.algorithmVersion !== 1 && envelope.algorithmVersion !== 2)))
    return blocked(undefined, "Unsupported script-word reconciliation version.");
  const result = envelope?.algorithmVersion === 2 ? reconcileScriptSpeechTimingV2(input) : reconcileScriptSpeechTimingV1(input);
  if (result.status === "blocked") return result;
  if (hashSpeechTiming(input.timing) !== hashSpeechTiming(result.timing))
    return blocked(undefined, "Missing, stale or invalid script-word reconciliation provenance.");
  return result;
}
