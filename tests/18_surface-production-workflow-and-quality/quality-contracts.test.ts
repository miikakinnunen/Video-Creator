import { describe, expect, it } from "vitest";
import {
  publishCandidateQualityPolicyId,
  publishCandidateQualityReportSchemaId,
  qualityAssessmentStatuses,
  qualityCandidateClassifications,
  validatePublishCandidateQualityPolicy,
  validatePublishCandidateQualityReport,
  validateQualityBaseline,
  validateQualityReviewDecision
} from "../../src/index.js";
import {
  createPublishReviewDecisionFixture,
  createQualityBaselineFixture,
  createQualityPolicyFixture,
  createQualityReportFixture
} from "./fixtures/quality-fixtures.js";

describe("public publish-candidate quality contracts", () => {
  it("root-exports stable v1 discriminants and validates complete values", () => {
    expect(publishCandidateQualityPolicyId).toBe("publish-candidate-quality-policy.v1");
    expect(publishCandidateQualityReportSchemaId).toBe("publish-candidate-quality-report.v1");
    expect(qualityAssessmentStatuses).toEqual(["queued", "running", "succeeded", "failed", "interrupted"]);
    expect(qualityCandidateClassifications).toEqual(["technical-render", "review-candidate", "publish-candidate"]);

    expect(validatePublishCandidateQualityPolicy(createQualityPolicyFixture())).toMatchObject({ valid: true });
    expect(validatePublishCandidateQualityReport(createQualityReportFixture())).toMatchObject({ valid: true });
    expect(validateQualityBaseline(createQualityBaselineFixture())).toMatchObject({ valid: true });
    expect(validateQualityReviewDecision(createPublishReviewDecisionFixture())).toMatchObject({ valid: true });
  });

  it.each([
    ["policy", validatePublishCandidateQualityPolicy, { ...createQualityPolicyFixture(), maximumTruePeakDbtp: 2 }, "maximumTruePeakDbtp"],
    ["report", validatePublishCandidateQualityReport, { ...createQualityReportFixture(), reportHash: "not-a-hash" }, "reportHash"],
    ["baseline", validateQualityBaseline, { ...createQualityBaselineFixture(), frames: [] }, "frames"],
    ["decision", validateQualityReviewDecision, {
      ...createPublishReviewDecisionFixture(),
      checklist: { narrationIntelligible: true }
    }, "checklist"]
  ])("rejects malformed %s evidence with a field-specific issue", (_name, validate, value, field) => {
    expect(validate(value)).toMatchObject({
      valid: false,
      issues: expect.arrayContaining([expect.objectContaining({ field })])
    });
  });
});
