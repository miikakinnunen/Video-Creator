import type { EffectiveCaptionUnit } from "../narration/index.js";
import type { DerivedPacingWordTiming } from "./pacing-derived-timing.js";
import type { ScenePacingPlan, PacingUnitTiming } from "./scene-pacing-plan.js";
import { mapPacingSourceTime } from "./scene-pacing-planner.js";

/** One clock mapping for publication and read-time provenance validation. */
export function mapEffectiveUnitTiming(segmentId: string, unit: EffectiveCaptionUnit, plan: ScenePacingPlan,
  derived: ReadonlyMap<string, DerivedPacingWordTiming>): PacingUnitTiming {
  const first = derived.get(`${segmentId}\0${unit.sourceWordIds[0]}`);
  const last = derived.get(`${segmentId}\0${unit.sourceWordIds.at(-1)}`);
  const derivedStartSeconds = first?.evidenceHash ? first.derivedStartSeconds : unit.startSeconds;
  const derivedEndSeconds = last?.evidenceHash ? last.derivedEndSeconds : unit.endSeconds;
  return { unitId: unit.unitId, kind: unit.kind, sourceWordIds: unit.sourceWordIds,
    originalStartSeconds: unit.startSeconds, originalEndSeconds: unit.endSeconds, derivedStartSeconds, derivedEndSeconds,
    productionStartSeconds: mapPacingSourceTime(plan, { segmentId, sourceSeconds: derivedStartSeconds, edge: "start" }) ?? NaN,
    productionEndSeconds: mapPacingSourceTime(plan, { segmentId, sourceSeconds: derivedEndSeconds, edge: "end" }) ?? NaN };
}
