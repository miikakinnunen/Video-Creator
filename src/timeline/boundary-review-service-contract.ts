/** Phase-2 service extension and injectable seams. No factory is delivered by
 * this contract: task 4.3 must extend the real timeline service/default startup. */
import type { BoundarySourceBinding, AuditedAcousticCrop, BoundaryDiagnostic } from "../shared/acoustic-boundary-contracts.js";
import type { BoundaryReviewOperations, BoundaryReviewDocument, BoundaryReviewBlocked, ReadBoundaryAudioInput, ReadBoundaryAudioResult } from "../shared/boundary-review-contracts.js";
import type { ProductionTimelineService } from "./production-timeline-service.js";

export type ReviewAwareProductionTimelineService = ProductionTimelineService & BoundaryReviewOperations;
export interface BoundaryReviewServiceDependencies {
  /** Must re-read source bytes and approved original/reconciled ownership. */
  readonly readCurrent: (input: { readonly projectId: string; readonly boundaryId: string }) => Promise<BoundarySourceBinding | BoundaryReviewBlocked>;
  /** Explicit operations only; inspection readers must never receive this executor. */
  readonly verifyAcoustics: (binding: BoundarySourceBinding, signal?: AbortSignal) => Promise<BoundaryReviewBlocked | {
    readonly status: "measured"; readonly crops: readonly AuditedAcousticCrop[];
    readonly evidenceHash: string; readonly diagnostics: readonly BoundaryDiagnostic[];
  }>;
  readonly readPreview: (input: ReadBoundaryAudioInput) => Promise<ReadBoundaryAudioResult>;
  readonly storage: BoundaryReviewStorage;
  readonly now: () => string;
  readonly createId: () => string;
}
export interface BoundaryReviewStorage {
  /** Read-only, including when missing; no initialization/recovery write lease. */
  read(projectId: string): Promise<BoundaryReviewBlocked | {
    readonly status: "read"; readonly document: BoundaryReviewDocument | undefined;
    readonly documentBytesHash: string | undefined;
  }>;
  /** Atomic project-scoped compare/append under existing mutation coordination.
   * Re-read current sources immediately before commit; no partial history write. */
  append(input: { readonly projectId: string; readonly expectedRevision: number;
    readonly expectedDocumentBytesHash: string | undefined;
    readonly document: BoundaryReviewDocument;
    readonly revalidate: () => Promise<boolean> }): Promise<BoundaryReviewBlocked | { readonly status: "saved"; readonly documentBytesHash: string }>;
}
