import { describe, expect, it } from "vitest";
import {
  createAnalyzerMeasurementsFixture,
  createCurrentQualityPackageEvidenceFixture,
  createPublishReviewDecisionFixture,
  createQualityAttributionFixture,
  createQualityBaselineFixture,
  createQualityFindingsFixture,
  createQualityPolicyFixture,
  createQualityReportFixture,
  createRepresentativeFramesFixture,
  createStaleQualityPackageEvidenceFixture,
  createTechnicalOutputIdentityFixture
} from "./fixtures/quality-fixtures.js";

describe("quality workflow fixtures", () => {
  it("cover every deterministic evidence family needed by the quality lifecycle", () => {
    expect(createTechnicalOutputIdentityFixture()).toMatchObject({ attemptId: "render-attempt-0007" });
    expect(createCurrentQualityPackageEvidenceFixture()).toMatchObject({ status: "current", packageVersion: 3 });
    expect(createStaleQualityPackageEvidenceFixture()).toMatchObject({ status: "stale", currentPackageVersion: 4 });
    expect(createQualityPolicyFixture()).toMatchObject({ policyId: "publish-candidate-quality-policy.v1" });
    expect(createAnalyzerMeasurementsFixture().map(({ checkId }) => checkId)).toEqual([
      "stream-properties",
      "black-spans",
      "frozen-spans",
      "caption-quality",
      "audio-levels",
      "asset-traceability"
    ]);
    expect(createQualityFindingsFixture()).toHaveLength(2);
    expect(createRepresentativeFramesFixture()).toHaveLength(2);
    expect(createQualityAttributionFixture()).toHaveLength(1);
    expect(createQualityReportFixture()).toMatchObject({ candidateClassification: "review-candidate" });
    expect(createQualityBaselineFixture()).toMatchObject({ schemaId: "publish-candidate-frame-baseline.v1" });
    expect(createPublishReviewDecisionFixture()).toMatchObject({ decision: "accepted" });
  });

  it("returns fresh values with byte-stable serialization", () => {
    const first = createQualityReportFixture();
    const second = createQualityReportFixture();

    expect(first).not.toBe(second);
    expect(JSON.stringify(first)).toBe(JSON.stringify(second));

    (first.measurements as Record<string, unknown>[])[0].status = "failed";
    expect(second).toEqual(createQualityReportFixture());
  });
});
