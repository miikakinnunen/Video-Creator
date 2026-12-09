/** Portable contracts for the next acoustic/review protocol. These declarations
 * do not enable new writers or grant cut authority; runtime adapters must derive
 * and revalidate them from current editorial, raw timing and native media. */
import type { ScriptSectionKind } from "../artifacts/index.js";
import type { NumericReferenceAuthority } from "../timeline/numeric-reference-authority.js";
import type { sceneAcousticLimits, sceneSpeechEdgeModel, sceneSpeechEdgeRuntime } from "../timeline/scene-acoustic-boundaries.js";

/** Staged versions. Existing schema-2/algorithm-3 readers and writers stay active
 * until Phase 2 supplies version-aware validation and coordinated publication. */
export const legacyAcousticBoundaryVersions = Object.freeze({
  evidenceSchema: 3, evidenceAlgorithm: 4, pacingSchema: 4, pacingAlgorithm: 4,
  reviewSchema: 1, referencePolicy: "english-acoustic-nfkd-v1",
  acceptancePolicy: "contextual-boundary-v1",
} as const);
/** Reader-first recovery revision. Worker measurements remain schema 2 / algorithm
 * 3; these are decision/publication versions, never replacement measurements. */
export const acousticBoundaryVersions = Object.freeze({
  evidenceSchema: 4, evidenceAlgorithm: 5, pacingSchema: 5, pacingAlgorithm: 5,
  reviewSchema: 2, referencePolicy: "english-acoustic-nfkd-v1",
  acceptancePolicy: "boundary-recovery-v2",
} as const);

export type BoundarySide = "outgoing" | "incoming";
export interface BoundaryWordOwner {
  readonly side: BoundarySide;
  readonly sceneId: string;
  readonly scriptSectionId: ScriptSectionKind;
  readonly segmentId: string;
  readonly phraseId: string;
  /** All original measured IDs in the indivisible group, in source order. */
  readonly wordIds: readonly string[];
  readonly observedText: string;
  readonly effectiveText: string;
}
export interface NativeBoundaryPoint { readonly segmentId: string; readonly frame: number }
/** Half-open native sample-frame support; frame counts include all channels. */
export interface NativeBoundaryRange {
  readonly segmentId: string;
  readonly startFrame: number;
  readonly endFrame: number;
}
export interface AcousticSupportInterval { readonly startSeconds: number; readonly endSeconds: number }
export interface AuditedAcousticWord {
  readonly owner: BoundaryWordOwner;
  readonly referenceText: string;
  /** Model time before and after <=25 ms + 1e-7 s source intersection. Never
   * replace raw recognition support with either of these derived intervals. */
  readonly originalSupport: AcousticSupportInterval;
  readonly intersectedSupport: AcousticSupportInterval;
  readonly characterProbabilities: readonly number[];
  /** Independent timed onset/tail evidence, not inferred from word means. */
  readonly endpointSupport?: {
    readonly onset: AcousticSupportInterval;
    readonly tail: AcousticSupportInterval;
    readonly onsetProbability: number;
    readonly tailProbability: number;
  };
}
export interface AuditedAcousticCrop {
  readonly paddingSeconds: 0.1 | 0.18;
  readonly contextHash: string;
  readonly outgoing: AuditedAcousticWord;
  readonly incoming: AuditedAcousticWord;
  /** Complete independently timed flanking groups. Absence remains visible:
   * only distinct explicit human judgment can supply the missing edge proof. */
  readonly anchors: readonly AuditedAcousticWord[];
}
export interface BoundarySourceBinding {
  readonly projectId: string;
  readonly boundaryId: string;
  /** Canonical hash of all fields other than bindingHash; excludes pause/visual
   * tuning, derived captions, previews and the review document itself. */
  readonly bindingHash: string;
  readonly scriptApprovalHash: string;
  readonly storyboardApprovalHash: string;
  readonly narrationHash: string;
  readonly speechTimingHash: string;
  readonly sources: readonly {
    readonly segmentId: string;
    readonly audioHash: string;
    readonly sampleRate: number;
    readonly channels: number;
    readonly frameCount: number;
    readonly rawTimingHash: string;
    /** Historical schema/algorithm are retained literally; no invented v4
     * reconciliation provenance when consuming an older supported artifact. */
    readonly reconciliation: { readonly schemaVersion: number; readonly algorithmVersion: number; readonly hash: string };
  }[];
  readonly outgoing: BoundaryWordOwner;
  readonly incoming: BoundaryWordOwner;
  readonly referenceAuthority: NumericReferenceAuthority;
  readonly model: typeof sceneSpeechEdgeModel;
  readonly runtime: typeof sceneSpeechEdgeRuntime;
  /** Full detector/score/displacement limits are bound, not only a policy name. */
  readonly limits: typeof sceneAcousticLimits;
  readonly referencePolicy: typeof acousticBoundaryVersions.referencePolicy;
  readonly acceptancePolicy: typeof legacyAcousticBoundaryVersions.acceptancePolicy;
  readonly evidenceAlgorithm: 4;
}

/** New authority must bind the revised policy; old bindings stay literal. */
export interface BoundarySourceBindingV2 extends Omit<BoundarySourceBinding, "acceptancePolicy" | "evidenceAlgorithm"> {
  readonly acceptancePolicy: typeof acousticBoundaryVersions.acceptancePolicy;
  readonly evidenceAlgorithm: 5;
}
export type SupportedBoundarySourceBinding = BoundarySourceBinding | BoundarySourceBindingV2;

/** Explicit human responsibility, separate from model observations. These missing
 * proofs may be supplied by listening; positive contradictions remain ineligible. */
export interface BoundaryListeningJudgment {
  readonly speechEdgeAuthority: "operator-listening";
  readonly modelUncertainty: readonly ("lexical-confidence" | "model-endpoints" | "model-anchors")[];
}
export type BoundaryCutDecisionV2 = Exclude<BoundaryCutDecision, { method: "operator-reviewed" }>
  | (Extract<BoundaryCutDecision, { method: "operator-reviewed" }> & {
    readonly previewPairId: string;
    readonly judgment: BoundaryListeningJudgment;
  });
export interface AcousticBoundaryEvidenceV4 extends Omit<AcousticBoundaryEvidenceV3, "schemaVersion" | "algorithmVersion" | "binding" | "decision"> {
  readonly schemaVersion: 4;
  readonly algorithmVersion: 5;
  readonly binding: BoundarySourceBindingV2;
  readonly decision: BoundaryCutDecisionV2;
}

export const boundaryPauseOmissionReasons = ["lexical-uncertainty", "weak-endpoint-support", "crop-disagreement",
  "detected-speech", "ambiguous-quiet-intervals", "excessive-displacement", "incoming-quiet-too-far", "no-quiet-interval",
  "review-unconfirmed", "review-declined"] as const;
export type BoundaryPauseOmissionReason = typeof boundaryPauseOmissionReasons[number];
interface BoundaryOutcomeBase {
  readonly boundaryId: string;
  readonly binding: BoundarySourceBindingV2;
  readonly targetSilenceSeconds: number;
  /** Native frames in the insertion source format. Omission inserts exactly zero. */
  readonly insertedFrames: number;
}
/** Omission is original-clock mapping, not acoustic evidence or a safe cut. No
 * candidate, derived speech edge, verified quiet duration or review authority. */
export type BoundaryRecoveryOutcome =
  | (BoundaryOutcomeBase & { readonly outcome: "automatic" | "operator-reviewed";
    readonly evidence: AcousticBoundaryEvidenceV4; readonly existingSilenceSeconds: number })
  | (BoundaryOutcomeBase & { readonly outcome: "pause-omitted"; readonly insertedFrames: 0;
    readonly reason: BoundaryPauseOmissionReason;
    readonly original: { readonly outgoingEndSeconds: number; readonly incomingStartSeconds: number } });

export type BoundaryDiagnosticCode =
  | "runtime-unavailable" | "unsupported-reference" | "invalid-measurements"
  | "lexical-uncertainty" | "weak-endpoint-support" | "crop-disagreement"
  | "detected-speech" | "no-quiet-interval" | "ambiguous-quiet-intervals" | "invalid-ownership" | "incoming-quiet-too-far"
  | "excessive-displacement" | "invalid-source-coverage" | "stale-review"
  | "unsupported-evidence" | "storage-failed" | "preview-unavailable";
export interface BoundaryDiagnostic {
  /** Identity binds code, affected owners, source range and source binding;
   * presentation deduplicates only this complete identity. */
  readonly diagnosticId: string;
  readonly code: BoundaryDiagnosticCode;
  readonly affected: readonly BoundaryWordOwner[];
  readonly sourceRange?: NativeBoundaryRange;
  readonly message: string;
  readonly remediation: string;
}
export interface BoundaryQuietCandidate {
  readonly candidateId: string;
  readonly bindingHash: string;
  /** One native range, or two ordered ranges when quiet spans a source join. */
  readonly quietRanges: readonly NativeBoundaryRange[];
  readonly insertion: NativeBoundaryPoint;
  readonly outgoingEndSeconds: number;
  readonly incomingStartSeconds: number;
  readonly evidenceHash: string;
}
interface BoundCut {
  readonly candidate: BoundaryQuietCandidate;
}
/** Strict refinement retains its complete-word confidence rule. Contextual
 * automatic acceptance has no qualified family under contextual-boundary-v1. */
export type BoundaryCutDecision =
  | (BoundCut & { readonly method: "aligned-quiet" })
  | (BoundCut & { readonly method: "ctc-refined" })
  | (BoundCut & { readonly method: "automatic-contextual"; readonly family: string })
  | (BoundCut & { readonly method: "operator-reviewed"; readonly decisionId: string;
      readonly reviewRevision: number; readonly reviewDocumentHash: string });
export interface AcousticBoundaryEvidenceV3 {
  readonly schemaVersion: 3;
  readonly algorithmVersion: 4;
  readonly binding: BoundarySourceBinding;
  /** Both crops are mandatory for model-refined evidence. Strict full-gap PCM
   * needs no inference, so its observation list may be empty. */
  readonly crops: readonly AuditedAcousticCrop[];
  readonly decision: BoundaryCutDecision;
  readonly evidenceHash: string;
}
