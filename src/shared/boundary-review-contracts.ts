/** Shared service/command/HTTP/client shapes. All IDs/ranges in responses are
 * server-derived; requests cannot supply file paths, cut points or force flags. */
import type { BoundaryDiagnostic, BoundaryQuietCandidate, BoundarySourceBinding, BoundarySourceBindingV2, BoundaryListeningJudgment, NativeBoundaryRange } from "./acoustic-boundary-contracts.js";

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
export type BoundaryReviewEventV1 =
  | (ReviewEventBase & { readonly action: "confirm"; readonly provenance: "operator-listening";
      readonly binding: BoundarySourceBinding; readonly candidate: BoundaryQuietCandidate;
      readonly listeningConfirmed: true; readonly previewId: string; readonly note: string })
  | (ReviewEventBase & { readonly action: "revoke"; readonly targetDecisionId: string; readonly reason: string });
export interface BoundaryReviewDocumentV1 {
  readonly schemaVersion: 1;
  readonly projectId: string;
  readonly revision: number;
  readonly history: readonly BoundaryReviewEventV1[];
  /** Integrity hash of the parsed envelope without hash. Current readiness also
   * hashes actual document bytes independently at each fresh authority barrier. */
  readonly hash: string;
}
/** V1 remains inspectable as history. V2 confirms both exact renderings and
 * records human speech-edge authority without synthesizing model observations. */
export type BoundaryReviewEventV2 =
  | (Omit<ReviewEventBase, "schemaVersion"> & { readonly schemaVersion: 2; readonly action: "confirm";
    readonly provenance: "operator-listening"; readonly listeningConfirmed: true;
    readonly binding: BoundarySourceBindingV2; readonly candidate: BoundaryQuietCandidate;
    readonly previews: BoundaryPreviewPair; readonly judgment: BoundaryListeningJudgment; readonly note: string })
  | (Omit<ReviewEventBase, "schemaVersion"> & { readonly schemaVersion: 2; readonly action: "revoke";
    readonly targetDecisionId: string; readonly reason: string });
export interface BoundaryReviewDocumentV2 extends Omit<BoundaryReviewDocumentV1, "schemaVersion" | "history"> {
  readonly schemaVersion: 2;
  readonly history: readonly BoundaryReviewEventV2[];
}
export type BoundaryReviewEvent = BoundaryReviewEventV1 | BoundaryReviewEventV2;
export type BoundaryReviewDocument = BoundaryReviewDocumentV1 | BoundaryReviewDocumentV2;

export interface BoundaryReviewTarget {
  readonly projectId: string;
  readonly boundaryId: string;
}
export interface ReadBoundaryReviewInput extends BoundaryReviewTarget { readonly signal?: AbortSignal }
export interface ConfirmBoundaryReviewInput extends BoundaryReviewTarget {
  readonly expectedBindingHash: string;
  readonly expectedRevision: number;
  readonly candidateId: string;
  readonly previewPairId: string;
  readonly listeningConfirmed: true;
  readonly note: string;
  readonly actor: string;
  readonly signal?: AbortSignal;
}
/** Frozen single-preview request declaration from the prior staged protocol. It
 * is not accepted by new mutations; persisted review-1 history stays literal. */
export type ConfirmBoundaryReviewInputV1 = Omit<ConfirmBoundaryReviewInput, "previewPairId"> & {
  readonly previewId: string;
};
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
/** The pair binds the same one/two-source excerpt and candidate. Proposed
 * playback is advisory: save activates neither media nor timeline. */
export interface BoundaryPreviewPair {
  readonly previewPairId: string;
  readonly bindingHash: string;
  readonly candidateId: string;
  readonly original: BoundaryPreviewDescriptor & { readonly kind: "original" };
  readonly proposed: BoundaryPreviewDescriptor & { readonly kind: "proposed-pause";
    readonly insertion: BoundaryQuietCandidate["insertion"];
    readonly insertedFrames: number; readonly targetSilenceSeconds: number };
}
export type BoundaryPlaybackDescriptor = BoundaryPreviewPair["original"] | BoundaryPreviewPair["proposed"];
export interface BoundaryReviewState extends BoundaryReviewTarget {
  readonly status: "ready";
  readonly revision: number;
  readonly binding: BoundarySourceBindingV2;
  readonly candidates: readonly BoundaryQuietCandidate[];
  readonly diagnostics: readonly BoundaryDiagnostic[];
  readonly previews: readonly BoundaryPreviewPair[];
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
  readonly decision: BoundaryReviewEventV2;
  readonly nextAction: "generate-timeline";
});
export type ReadBoundaryAudioResult = BoundaryReviewBlocked | (BoundaryReviewTarget & {
  readonly status: "preview";
  readonly preview: BoundaryPlaybackDescriptor;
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
