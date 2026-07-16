import { describe, expect, it } from "vitest";
import {
  deriveRenderPackageReadiness,
  validateRenderPackageManifest
} from "../../src/index.js";
import { createValidRenderPackageManifestFixture } from "../15_render-package-handoff-lifecycle/fixtures/render-package-fixtures.js";

function createQualityReviewDeclaration(): Record<string, unknown> {
  return {
    captionRegions: [{
      regionId: "caption-region-main",
      captionId: "captions-en",
      bounds: { x: 0.1, y: 0.72, width: 0.8, height: 0.2 }
    }],
    sceneRoles: [
      { sceneId: "scene-intro", role: "kinetic-typography" },
      { sceneId: "scene-map", role: "frozen-media" }
    ],
    visualRequirementRoles: [
      { visualRequirementId: "visual-title", sceneId: "scene-intro", role: "kinetic-typography" },
      { visualRequirementId: "visual-map", sceneId: "scene-map", role: "frozen-media" }
    ],
    attributions: [{
      attributionId: "attribution-hero",
      memberPath: "render-package/attribution.md",
      assetIds: ["asset-hero"]
    }],
    reviewPoints: [{
      reviewPointId: "review-intro",
      timestampMs: 1_000,
      sceneId: "scene-intro",
      visualRequirementId: "visual-title",
      role: "representative-frame",
      expectedEvidenceMemberPaths: ["render-package/previews/frame-0001.svg"],
      attributionIds: ["attribution-hero"]
    }]
  };
}

function createManifestWithQualityReview(): Record<string, unknown> {
  return { ...createValidRenderPackageManifestFixture(), qualityReview: createQualityReviewDeclaration() };
}

describe("render-package structured quality-review declaration", () => {
  it("accepts complete timeline-bound declarations and exposes canonical public evidence", () => {
    const manifest = createManifestWithQualityReview();
    const validation = validateRenderPackageManifest(manifest);
    expect(validation).toMatchObject({ valid: true });
    if (!validation.valid) throw new Error("fixture should validate");

    const readiness = deriveRenderPackageReadiness({
      identity: {
        projectId: validation.manifest.projectId,
        packageId: validation.manifest.packageId,
        packageVersion: validation.manifest.packageVersion,
        packageHash: validation.manifest.packageHash
      },
      manifest: validation.manifest,
      currentUpstream: validation.manifest.upstream,
      memberValidation: {
        valid: true,
        issues: [],
        members: validation.manifest.members.map((member) => ({ ...member, resolvedProjectPath: `/private/${member.path}` }))
      }
    });

    expect(readiness).toMatchObject({
      status: "ready",
      qualityReview: {
        status: "available",
        declaration: {
          captionRegions: [{ regionId: "caption-region-main" }],
          reviewPoints: [{ sceneId: "scene-intro", visualRequirementId: "visual-title" }]
        }
      }
    });
    if (readiness.status !== "ready") throw new Error("quality-review package should be ready");
    expect(JSON.stringify(readiness.qualityReview)).not.toContain("/private/");
  });

  it.each([
    ["qualityReview.reviewPoints.0.timestampMs", (qualityReview: Record<string, unknown>) => {
      (qualityReview.reviewPoints as Record<string, unknown>[])[0].timestampMs = 2_001;
    }],
    ["qualityReview.reviewPoints.0.sceneId", (qualityReview: Record<string, unknown>) => {
      (qualityReview.reviewPoints as Record<string, unknown>[])[0].sceneId = "scene-unknown";
    }],
    ["qualityReview.reviewPoints.0.visualRequirementId", (qualityReview: Record<string, unknown>) => {
      (qualityReview.reviewPoints as Record<string, unknown>[])[0].visualRequirementId = "visual-unknown";
    }],
    ["qualityReview.captionRegions.0.bounds", (qualityReview: Record<string, unknown>) => {
      ((qualityReview.captionRegions as Record<string, unknown>[])[0].bounds as Record<string, unknown>).width = 1.1;
    }],
    ["qualityReview.reviewPoints.0.expectedEvidenceMemberPaths.0", (qualityReview: Record<string, unknown>) => {
      (qualityReview.reviewPoints as Record<string, unknown>[])[0].expectedEvidenceMemberPaths = ["render-package/missing.png"];
    }],
    ["qualityReview.reviewPoints.0.attributionIds.0", (qualityReview: Record<string, unknown>) => {
      (qualityReview.reviewPoints as Record<string, unknown>[])[0].attributionIds = ["attribution-unknown"];
    }]
  ])("rejects inconsistent declarations at %s", (field, mutate) => {
    const manifest = createManifestWithQualityReview();
    mutate(manifest.qualityReview as Record<string, unknown>);
    expect(validateRenderPackageManifest(manifest)).toMatchObject({
      valid: false,
      issues: expect.arrayContaining([expect.objectContaining({ field })])
    });
  });

  it("keeps legacy packages technically ready with explicit regeneration guidance", () => {
    const validation = validateRenderPackageManifest(createValidRenderPackageManifestFixture());
    expect(validation).toMatchObject({ valid: true });
    if (!validation.valid) throw new Error("legacy fixture should remain valid");

    const readiness = deriveRenderPackageReadiness({
      identity: {
        projectId: validation.manifest.projectId,
        packageId: validation.manifest.packageId,
        packageVersion: validation.manifest.packageVersion,
        packageHash: validation.manifest.packageHash
      },
      manifest: validation.manifest,
      currentUpstream: validation.manifest.upstream,
      memberValidation: { valid: true, issues: [], members: [] }
    });

    expect(readiness).toMatchObject({
      status: "ready",
      qualityReview: {
        status: "unavailable",
        reason: "quality-review-declaration-missing",
        recovery: "regenerate-render-package",
        targetSkill: "video-render-package"
      }
    });
  });
});
