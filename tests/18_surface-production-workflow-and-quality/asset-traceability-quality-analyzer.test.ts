import { describe, expect, it } from "vitest";
import {
  createAssetTraceabilityQualityAnalyzer,
  defaultPublishCandidateQualityPolicy,
  type QualityAssessment,
  type QualityPackageEvidence
} from "../../src/index.js";
import { createCurrentQualityPackageEvidenceFixture } from "./fixtures/quality-fixtures.js";

describe("asset traceability quality analyzer", () => {
  it("returns exact member/registry attribution while preserving rights-sensitive warnings", async () => {
    const analyzer = createAssetTraceabilityQualityAnalyzer({ inputReader: reader({
      requiredMembers: [{ memberPath: "media/map.png", assetId: "asset-map", contentHash: hash("a") }],
      materializations: [{ memberPath: "media/map.png", assetId: "asset-map", contentHash: hash("a") }],
      assets: [{ assetId: "asset-map", sourceLabel: "Path of Exile map reference", rightsStatus: "review-required", attributionHash: hash("b") }]
    }) });
    await expect(analyzer.analyze({ assessment: assessment(), policy: defaultPublishCandidateQualityPolicy })).resolves.toMatchObject({
      status: "completed",
      measurements: [{
        checkId: "asset-traceability",
        status: "passed",
        value: { requiredAssets: 1, tracedAssets: 1, unresolvedAssets: [] },
        tool: { name: "package-traceability-analyzer", version: "1" }
      }],
      findings: [{ code: "rights-review-required", severity: "warning", assetId: "asset-map", message: expect.not.stringMatching(/legally cleared/i) }],
      attribution: [{
        attributionId: "attribution-asset-map",
        assetId: "asset-map",
        memberPath: "media/map.png",
        sourceLabel: "Path of Exile map reference",
        rightsStatus: "review-required",
        attributionHash: hash("b")
      }]
    });
  });

  it("blocks missing, mismatched, and unregistered package/member evidence", async () => {
    const analyzer = createAssetTraceabilityQualityAnalyzer({ inputReader: reader({
      requiredMembers: [
        { memberPath: "media/missing.png", assetId: "asset-missing", contentHash: hash("1") },
        { memberPath: "media/mismatch.png", assetId: "asset-mismatch", contentHash: hash("2") },
        { memberPath: "media/unregistered.png", assetId: "asset-unregistered", contentHash: hash("3") }
      ],
      materializations: [
        { memberPath: "media/mismatch.png", assetId: "asset-mismatch", contentHash: hash("9") },
        { memberPath: "media/unregistered.png", assetId: "asset-unregistered", contentHash: hash("3") }
      ],
      assets: [{ assetId: "asset-mismatch", sourceLabel: "Mismatch", rightsStatus: "approved", attributionHash: hash("4") }]
    }) });
    await expect(analyzer.analyze({ assessment: assessment(), policy: defaultPublishCandidateQualityPolicy })).resolves.toMatchObject({
      status: "completed",
      measurements: [{ status: "failed", value: { requiredAssets: 3, tracedAssets: 0, unresolvedAssets: ["asset-missing", "asset-mismatch", "asset-unregistered"] } }],
      findings: expect.arrayContaining([
        expect.objectContaining({ code: "asset-member-untraceable", assetId: "asset-missing", severity: "blocking" }),
        expect.objectContaining({ code: "asset-member-hash-mismatch", assetId: "asset-mismatch", severity: "blocking" }),
        expect.objectContaining({ code: "asset-registry-missing", assetId: "asset-unregistered", severity: "blocking" })
      ]),
      attribution: []
    });
  });
});

function reader(value: {
  requiredMembers: readonly { memberPath: string; assetId: string; contentHash: string }[];
  materializations: readonly { memberPath: string; assetId: string; contentHash: string }[];
  assets: readonly { assetId: string; sourceLabel: string; rightsStatus: string; attributionHash: string }[];
}) {
  return { read: async () => ({ status: "available" as const, value }) };
}

function assessment(): QualityAssessment {
  return {
    schemaVersion: 1,
    projectId: "project-quality-test",
    assessmentId: "assessment-traceability",
    status: "running",
    input: createCurrentQualityPackageEvidenceFixture() as unknown as QualityPackageEvidence,
    policyId: "publish-candidate-quality-policy.v1",
    queuedAt: "2026-07-17T12:00:00.000Z",
    issues: []
  };
}

function hash(character: string): string {
  return `sha256:${character.repeat(64)}`;
}
