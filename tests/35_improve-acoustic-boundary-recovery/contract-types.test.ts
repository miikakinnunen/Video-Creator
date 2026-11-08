import { describe, expect, expectTypeOf, it } from "vitest";
import { acousticBoundaryVersions } from "../../src/shared/acoustic-boundary-contracts.js";
import type { BoundaryCutDecision } from "../../src/shared/acoustic-boundary-contracts.js";
import type { BoundaryAudioQuery, BoundaryReviewOperations, ConfirmBoundaryReviewBody, ConfirmBoundaryReviewInput,
  ReadBoundaryReviewResult } from "../../src/shared/boundary-review-contracts.js";
import type { ReviewAwareProductionTimelineService } from "../../src/timeline/boundary-review-service-contract.js";
import type { BoundaryReviewCommandInput } from "../../src/entrypoint/boundary-review-command-contract.js";

describe("staged public boundary review contracts", () => {
  it("keeps new evidence versions distinct from current formats", () => {
    expect(acousticBoundaryVersions).toMatchObject({ evidenceSchema: 3, evidenceAlgorithm: 4,
      pacingSchema: 4, pacingAlgorithm: 4, reviewSchema: 1 });
    expectTypeOf<Extract<BoundaryCutDecision, { method: "operator-reviewed" }> >()
      .toHaveProperty("reviewDocumentHash");
  });
  it("shares service types and requires explicit listening, revision and source guards", () => {
    expectTypeOf<ConfirmBoundaryReviewInput["listeningConfirmed"]>().toEqualTypeOf<true>();
    expectTypeOf<ConfirmBoundaryReviewBody>().toEqualTypeOf<Omit<ConfirmBoundaryReviewInput, "projectId" | "boundaryId" | "signal">>();
    expectTypeOf<BoundaryAudioQuery>().toEqualTypeOf<{ readonly expectedBindingHash: string; readonly previewId: string }>();
    expectTypeOf<ReviewAwareProductionTimelineService>().toExtend<BoundaryReviewOperations>();
    expectTypeOf<ReturnType<BoundaryReviewOperations["readBoundaryReview"]>>().toEqualTypeOf<Promise<ReadBoundaryReviewResult>>();
    expectTypeOf<Extract<BoundaryReviewCommandInput, { command: "confirm" }> >().toExtend<ConfirmBoundaryReviewInput>();
    expectTypeOf<Extract<"path" | "frame" | "force", keyof ConfirmBoundaryReviewBody>>().toEqualTypeOf<never>();
  });
});
