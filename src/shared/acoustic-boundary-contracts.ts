/** Portable contracts for the next acoustic/review protocol. These declarations
 * do not enable new writers or grant cut authority; runtime adapters must derive
 * and revalidate them from current editorial, raw timing and native media. */
import type { ScriptSectionKind } from "../artifacts/index.js";
import type { NumericReferenceAuthority } from "../timeline/numeric-reference-authority.js";
import type { sceneAcousticLimits, sceneSpeechEdgeModel, sceneSpeechEdgeRuntime } from "../timeline/scene-acoustic-boundaries.js";

/** Staged versions. Existing schema-2/algorithm-3 readers and writers stay active
 * until Phase 2 supplies version-aware validation and coordinated publication. */
export const acousticBoundaryVersions = Object.freeze({
  evidenceSchema: 3, evidenceAlgorithm: 4, pacingSchema: 4, pacingAlgorithm: 4,
  reviewSchema: 1, referencePolicy: "english-acoustic-nfkd-v1",
  acceptancePolicy: "contextual-boundary-v1",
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
  /** Complete independently timed flanking groups; absence cannot be upgraded
   * to a contextual/eligible-review proof by a score-only reader. */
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
  readonly acceptancePolicy: typeof acousticBoundaryVersions.acceptancePolicy;
  readonly evidenceAlgorithm: 4;
}

export type BoundaryDiagnosticCode =
  | "runtime-unavailable" | "unsupported-reference" | "invalid-measurements"
  | "lexical-uncertainty" | "weak-endpoint-support" | "crop-disagreement"
  | "detected-speech" | "ambiguous-quiet-intervals" | "invalid-ownership"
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
