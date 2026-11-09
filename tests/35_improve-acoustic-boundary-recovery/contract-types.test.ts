import { describe, expect, expectTypeOf, it } from "vitest";
import { acousticBoundaryVersions, legacyAcousticBoundaryVersions } from "../../src/shared/acoustic-boundary-contracts.js";
import type { BoundaryCutDecision, AcousticBoundaryEvidenceV4, BoundaryRecoveryOutcome } from "../../src/shared/acoustic-boundary-contracts.js";
import type { ReviewAwareScenePacingPlan, ReviewAwareScenePacingPlanV4 } from "../../src/timeline/review-aware-pacing-contract.js";
import type { BoundaryReviewDocumentV1, BoundaryReviewDocumentV2 } from "../../src/shared/boundary-review-contracts.js";
import type { BoundaryAudioQuery, BoundaryReviewOperations, ConfirmBoundaryReviewBody, ConfirmBoundaryReviewInput,
  ReadBoundaryReviewResult } from "../../src/shared/boundary-review-contracts.js";
import type { ReviewAwareProductionTimelineService } from "../../src/timeline/boundary-review-service-contract.js";
import type { BoundaryReviewCommandInput } from "../../src/entrypoint/boundary-review-command-contract.js";

describe("staged public boundary review contracts", () => {
  it("keeps new evidence versions distinct from current formats", () => {
    expect(legacyAcousticBoundaryVersions).toMatchObject({ evidenceSchema: 3, evidenceAlgorithm: 4,
      pacingSchema: 4, pacingAlgorithm: 4, reviewSchema: 1 });
    expect(acousticBoundaryVersions).toMatchObject({ evidenceSchema: 4, evidenceAlgorithm: 5,
      pacingSchema: 5, pacingAlgorithm: 5, reviewSchema: 2 });
    expectTypeOf<Extract<BoundaryCutDecision, { method: "operator-reviewed" }> >()
      .toHaveProperty("reviewDocumentHash");
    expectTypeOf<AcousticBoundaryEvidenceV4["algorithmVersion"]>().toEqualTypeOf<5>();
    expectTypeOf<ReviewAwareScenePacingPlan["schemaVersion"]>().toEqualTypeOf<5>();
    expectTypeOf<ReviewAwareScenePacingPlanV4["schemaVersion"]>().toEqualTypeOf<4>();
    expectTypeOf<BoundaryReviewDocumentV1["schemaVersion"]>().toEqualTypeOf<1>();
    expectTypeOf<BoundaryReviewDocumentV2["schemaVersion"]>().toEqualTypeOf<2>();
    type Omitted = Extract<BoundaryRecoveryOutcome, { outcome: "pause-omitted" }>;
    expectTypeOf<Omitted["insertedFrames"]>().toEqualTypeOf<0>();
    expectTypeOf<Extract<keyof Omitted, "candidate" | "insertion" | "evidence" | "reviewAuthority" | "quietEvidence">>().toEqualTypeOf<never>();
  });
  it("shares service types and requires explicit listening, revision and source guards", () => {
    expectTypeOf<ConfirmBoundaryReviewInput["listeningConfirmed"]>().toEqualTypeOf<true>();
    expectTypeOf<ConfirmBoundaryReviewInput>().toHaveProperty("previewPairId");
    expectTypeOf<ConfirmBoundaryReviewBody>().toEqualTypeOf<Omit<ConfirmBoundaryReviewInput, "projectId" | "boundaryId" | "signal">>();
    expectTypeOf<BoundaryAudioQuery>().toEqualTypeOf<{ readonly expectedBindingHash: string; readonly previewId: string }>();
    expectTypeOf<ReviewAwareProductionTimelineService>().toExtend<BoundaryReviewOperations>();
    expectTypeOf<ReturnType<BoundaryReviewOperations["readBoundaryReview"]>>().toEqualTypeOf<Promise<ReadBoundaryReviewResult>>();
    expectTypeOf<Extract<BoundaryReviewCommandInput, { command: "confirm" }> >().toExtend<ConfirmBoundaryReviewInput>();
    expectTypeOf<Extract<"path" | "frame" | "force", keyof ConfirmBoundaryReviewBody>>().toEqualTypeOf<never>();
  });
});
