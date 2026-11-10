/** Historical schema-4 and revised schema-5 publication contracts. Runtime
 * generation and activation remain later owners; active writers are unchanged. */
import type { AcousticBoundaryEvidenceV3, BoundaryCutDecision, BoundaryRecoveryOutcome } from "../shared/acoustic-boundary-contracts.js";
import type { PacingBoundaryDecision, LegacyScenePacingPlan as ScenePacingPlan } from "./scene-pacing-plan.js";

export interface ReviewAwareScenePacingPlanV4 extends Omit<ScenePacingPlan,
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

type RecoveryBoundaryClock = Omit<PacingBoundaryDecision, "acousticDecision" | "quietEvidence"
  | "existingSilenceSeconds" | "insertedSilenceId" | "derivedSourceSpeechEndSeconds" | "derivedSourceNextSpeechSeconds">;
export type RecoveryPacingBoundary = RecoveryBoundaryClock & (
  | { readonly recovery: Extract<BoundaryRecoveryOutcome, { outcome: "pause-omitted" }>;
    readonly insertedSilenceId?: never }
  | { readonly recovery: Exclude<BoundaryRecoveryOutcome, { outcome: "pause-omitted" }>;
    readonly insertedSilenceId?: string });
/** Staged schema-5 contract. Runtime coverage/currentness/publication stay with
 * tasks 4.4–4.5; portable readers grant no render or native cut authority. */
export interface ReviewAwareScenePacingPlan extends Omit<ReviewAwareScenePacingPlanV4,
  "schemaVersion" | "policy" | "acousticEvidence" | "boundaries"> {
  readonly schemaVersion: 5;
  readonly policy: Omit<ScenePacingPlan["policy"], "algorithmVersion"> & { readonly algorithmVersion: 5 };
  readonly acceptancePolicy: "boundary-recovery-v2";
  readonly acousticEvidence?: never;
  readonly boundaries: readonly RecoveryPacingBoundary[];
}
