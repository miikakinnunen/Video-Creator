/** Validated source-reader handoff shared by semantic, acoustic and caption
 * consumers. Raw phrases remain the authority for original measurements. */
import type { EffectiveCaptionSegment } from "../narration/index.js";
import type { ProductionTimelineCurrentInputs } from "./timeline-input-reader.js";
import { canonicalIdentity } from "../visual-materialization/scene-image-authority.js";

type EffectiveSupportInputs = {
  readonly narration: { readonly segments: readonly unknown[] };
  readonly speechTiming: Pick<ProductionTimelineCurrentInputs["speechTiming"], "reconciliation" | "effectiveCaptionSegments">;
};
export function effectiveCaptionSupport(inputs: EffectiveSupportInputs, segmentId: string): EffectiveCaptionSegment | undefined {
  const proof = inputs.speechTiming.reconciliation;
  if (!(proof?.schemaVersion === 2 && proof.algorithmVersion === 3 || proof?.schemaVersion === 3 && proof.algorithmVersion === 4)) return undefined;
  const explicit = inputs.speechTiming.effectiveCaptionSegments;
  const selected = explicit?.filter(s => s.segmentId === segmentId);
  const recorded = proof.effectiveSegments.filter(s => s.segmentId === segmentId);
  if (explicit?.length !== inputs.narration.segments.length || selected?.length !== 1 || recorded.length !== 1
    || canonicalIdentity(selected[0]) !== canonicalIdentity(recorded[0]))
    throw new Error(`Missing or inconsistent validated effective caption coverage in ${segmentId}; refresh source captions.`);
  return selected[0];
}
