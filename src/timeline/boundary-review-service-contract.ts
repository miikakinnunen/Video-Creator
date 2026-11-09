/** Injectable Phase-2 review/storage seams. Task 4.2 implements the direct-import
 * factories; task 4.3 extends the real timeline service/default startup. */
import type { BoundaryReviewOperations, BoundaryReviewDocument, BoundaryReviewDocumentV2, BoundaryReviewBlocked, MutateBoundaryReviewResult } from "../shared/boundary-review-contracts.js";
import type { BoundaryPreviewReader } from "./boundary-preview-reader.js";
import type { ProductionTimelineService } from "./production-timeline-service.js";

export type ReviewAwareProductionTimelineService = ProductionTimelineService & BoundaryReviewOperations;
export interface BoundaryReviewServiceDependencies {
  /** Rebuilds native eligibility and exact previews from independently current
   * sources. Explicit operations only; never injected into inspection workers. */
  readonly previewReader: BoundaryPreviewReader;
  readonly storage: BoundaryReviewStorage;
  readonly now: () => string;
  readonly createId: () => string;
}
export interface BoundaryReviewStorage {
  /** Explicit mutation only: recover, then prepare/revalidate/append under one
   * existing narration transaction. Acknowledgment follows final commit. */
  withMutation(projectId: string, operation: () => Promise<MutateBoundaryReviewResult>): Promise<MutateBoundaryReviewResult>;
  /** Read-only, including when missing; no initialization/recovery write lease. */
  read(projectId: string): Promise<BoundaryReviewBlocked | {
    readonly status: "read"; readonly document: BoundaryReviewDocument | undefined;
    readonly documentBytesHash: string | undefined;
  }>;
  /** Exactly one append inside the matching withMutation scope. Re-read current
   * sources and actual prior bytes before publication and final commit. */
  append(input: { readonly projectId: string; readonly expectedRevision: number;
    readonly expectedDocumentBytesHash: string | undefined;
    readonly document: BoundaryReviewDocumentV2;
    readonly revalidate: () => Promise<boolean> }): Promise<BoundaryReviewBlocked | { readonly status: "saved"; readonly documentBytesHash: string }>;
}
