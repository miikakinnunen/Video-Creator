/** Shared service/command/HTTP/client shapes. All IDs/ranges in responses are
 * server-derived; requests cannot supply file paths, cut points or force flags. */
import type { BoundaryDiagnostic, BoundaryQuietCandidate, BoundarySourceBinding, NativeBoundaryRange } from "./acoustic-boundary-contracts.js";

export const boundaryReviewDocumentPath = "artifacts/production-timeline/boundary-reviews.json";
interface ReviewEventBase {
  readonly schemaVersion: 1;
  readonly projectId: string;
  readonly boundaryId: string;
  readonly decisionId: string;
  /** Project-wide CAS revision; every successful append increments once. */
  readonly revision: number;
  readonly bindingHash: string;
  readonly actor: string;
  readonly createdAt: string;
  readonly previousHash: string;
  readonly hash: string;
}
export type BoundaryReviewEvent =
  | (ReviewEventBase & { readonly action: "confirm"; readonly provenance: "operator-listening";
      readonly binding: BoundarySourceBinding; readonly candidate: BoundaryQuietCandidate;
      readonly listeningConfirmed: true; readonly previewId: string; readonly note: string })
  | (ReviewEventBase & { readonly action: "revoke"; readonly targetDecisionId: string; readonly reason: string });
export interface BoundaryReviewDocument {
  readonly schemaVersion: 1;
  readonly projectId: string;
  readonly revision: number;
  readonly history: readonly BoundaryReviewEvent[];
  /** Integrity hash of the parsed envelope without hash. Current readiness also
   * hashes actual document bytes independently at each fresh authority barrier. */
  readonly hash: string;
}
export interface BoundaryReviewTarget {
  readonly projectId: string;
  readonly boundaryId: string;
}
export interface ReadBoundaryReviewInput extends BoundaryReviewTarget { readonly signal?: AbortSignal }
export interface ConfirmBoundaryReviewInput extends BoundaryReviewTarget {
  readonly expectedBindingHash: string;
  readonly expectedRevision: number;
  readonly candidateId: string;
  readonly previewId: string;
  readonly listeningConfirmed: true;
  readonly note: string;
  readonly actor: string;
  readonly signal?: AbortSignal;
}
export interface RevokeBoundaryReviewInput extends BoundaryReviewTarget {
  /** Current source binding, even when withdrawing a historical stale decision. */
  readonly expectedBindingHash: string;
  readonly expectedRevision: number;
  readonly decisionId: string;
  readonly reason: string;
  readonly actor: string;
  readonly signal?: AbortSignal;
}
export interface ReadBoundaryAudioInput extends BoundaryReviewTarget {
  readonly expectedBindingHash: string;
  readonly previewId: string;
  readonly signal?: AbortSignal;
}
export interface BoundaryPreviewDescriptor {
  readonly previewId: string;
  readonly bindingHash: string;
  /** Server-selected one/two-source clip; the client maps playback time onto
   * this source ruler. No absolute path crosses the transport. */
  readonly ranges: readonly NativeBoundaryRange[];
  readonly durationSeconds: number;
}
export interface BoundaryReviewState extends BoundaryReviewTarget {
  readonly status: "ready";
  readonly revision: number;
  readonly binding: BoundarySourceBinding;
  readonly candidates: readonly BoundaryQuietCandidate[];
  readonly diagnostics: readonly BoundaryDiagnostic[];
  readonly preview?: BoundaryPreviewDescriptor;
  readonly decisions: readonly { readonly decision: BoundaryReviewEvent;
    readonly state: "saved" | "stale" | "revoked" }[];
  readonly history: readonly BoundaryReviewEvent[];
}
export interface BoundaryReviewBlocked {
  readonly status: "blocked";
  readonly reason: "invalid-request" | "not-found" | "conflict" | "unavailable" | "domain" | "cancelled";
  readonly issues: readonly BoundaryDiagnostic[];
}
export type ReadBoundaryReviewResult = BoundaryReviewState | BoundaryReviewBlocked;
/** Saved action identity is independent of any subsequent readiness refresh.
 * Save/revoke never activates a timeline or implies package/render eligibility. */
export type MutateBoundaryReviewResult = BoundaryReviewBlocked | (BoundaryReviewTarget & {
  readonly status: "saved" | "revoked";
  readonly bindingHash: string;
  readonly revision: number;
  readonly decision: BoundaryReviewEvent;
  readonly nextAction: "generate-timeline";
});
export type ReadBoundaryAudioResult = BoundaryReviewBlocked | (BoundaryReviewTarget & {
  readonly status: "preview";
  readonly preview: BoundaryPreviewDescriptor;
  readonly mimeType: "audio/wav";
  readonly bytes: Uint8Array;
});
export interface BoundaryReviewOperations {
  readBoundaryReview(input: ReadBoundaryReviewInput): Promise<ReadBoundaryReviewResult>;
  confirmBoundaryReview(input: ConfirmBoundaryReviewInput): Promise<MutateBoundaryReviewResult>;
  revokeBoundaryReview(input: RevokeBoundaryReviewInput): Promise<MutateBoundaryReviewResult>;
  readBoundaryAudio(input: ReadBoundaryAudioInput): Promise<ReadBoundaryAudioResult>;
}
export type ConfirmBoundaryReviewBody = Omit<ConfirmBoundaryReviewInput, keyof BoundaryReviewTarget | "signal">;
export type RevokeBoundaryReviewBody = Omit<RevokeBoundaryReviewInput, keyof BoundaryReviewTarget | "signal">;
export type BoundaryAudioQuery = Pick<ReadBoundaryAudioInput, "expectedBindingHash" | "previewId">;

/** Staged route declarations, not registration. Task 4.3 registers these on the
 * default Fastify server and implements the same shared DTOs in the client. */
export interface BoundaryReviewHttpContract {
  readonly reviewPath: "/api/projects/:projectId/narration/boundaries/:boundaryId/review";
  readonly audioPath: "/api/projects/:projectId/narration/boundaries/:boundaryId/audio";
  readonly GET: { readonly params: BoundaryReviewTarget; readonly response: ReadBoundaryReviewResult };
  readonly POST: { readonly params: BoundaryReviewTarget; readonly body: ConfirmBoundaryReviewBody; readonly response: MutateBoundaryReviewResult };
  readonly DELETE: { readonly params: BoundaryReviewTarget; readonly body: RevokeBoundaryReviewBody; readonly response: MutateBoundaryReviewResult };
  readonly audioGET: { readonly params: BoundaryReviewTarget; readonly query: BoundaryAudioQuery; readonly response: ReadBoundaryAudioResult };
}
export interface BoundaryReviewClient {
  readBoundaryReview(projectId: string, boundaryId: string, options?: { readonly signal?: AbortSignal }): Promise<ReadBoundaryReviewResult>;
  confirmBoundaryReview(projectId: string, boundaryId: string, body: ConfirmBoundaryReviewBody, options?: { readonly signal?: AbortSignal }): Promise<MutateBoundaryReviewResult>;
  revokeBoundaryReview(projectId: string, boundaryId: string, body: RevokeBoundaryReviewBody, options?: { readonly signal?: AbortSignal }): Promise<MutateBoundaryReviewResult>;
  readBoundaryAudio(projectId: string, boundaryId: string, query: BoundaryAudioQuery, options?: { readonly signal?: AbortSignal }): Promise<ReadBoundaryAudioResult>;
}
