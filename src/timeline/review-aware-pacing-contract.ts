/** Staged schema-4 publication contract. Phase 2 owns version-aware readers,
 * generation and activation; this type does not change the active schema. */
import type { AcousticBoundaryEvidenceV3, BoundaryCutDecision } from "../shared/acoustic-boundary-contracts.js";
import type { PacingBoundaryDecision, ScenePacingPlan } from "./scene-pacing-plan.js";

export interface ReviewAwareScenePacingPlan extends Omit<ScenePacingPlan,
  "schemaVersion" | "policy" | "numericAuthorityHash" | "acousticEvidence" | "boundaries"> {
  readonly schemaVersion: 4;
  readonly policy: Omit<ScenePacingPlan["policy"], "algorithmVersion"> & { readonly algorithmVersion: 4 };
  readonly numericAuthorityHash: string;
  readonly acousticEvidence: readonly AcousticBoundaryEvidenceV3[];
  readonly boundaries: readonly (Omit<PacingBoundaryDecision, "acousticDecision"> & {
    readonly boundaryId: string;
    readonly acousticDecision: BoundaryCutDecision;
  })[];
  /** Hash actual bytes read at each authority barrier, not the document's
   * self-reported hash. Absent only when no operator decision is consumed. */
  readonly reviewAuthority?: { readonly revision: number; readonly documentBytesHash: string };
}
