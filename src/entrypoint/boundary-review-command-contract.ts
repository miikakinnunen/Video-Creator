/** Typed command contract; dispatch/default injection belongs to task 4.3. */
import type { BoundaryReviewOperations, ReadBoundaryReviewInput, ConfirmBoundaryReviewInput,
  RevokeBoundaryReviewInput, ReadBoundaryAudioInput, ReadBoundaryReviewResult,
  MutateBoundaryReviewResult, ReadBoundaryAudioResult } from "../shared/boundary-review-contracts.js";

export type BoundaryReviewCommandInput = { readonly service: BoundaryReviewOperations } & (
  | ({ readonly command: "read" } & ReadBoundaryReviewInput)
  | ({ readonly command: "confirm" } & ConfirmBoundaryReviewInput)
  | ({ readonly command: "revoke" } & RevokeBoundaryReviewInput)
  | ({ readonly command: "preview" } & ReadBoundaryAudioInput));
export interface BoundaryReviewCommandResult {
  readonly ok: boolean;
  readonly code: "boundary-review-read" | "boundary-review-confirm" | "boundary-review-revoke"
    | "boundary-review-preview" | "boundary-review-invalid-command" | "boundary-review-unavailable";
  readonly data: ReadBoundaryReviewResult | MutateBoundaryReviewResult | ReadBoundaryAudioResult;
}
