import { representativeSampleProfileSchemaId } from "../../../src/index.js";
import { createValidRenderPackageManifestFixture } from "../../15_render-package-handoff-lifecycle/fixtures/render-package-fixtures.js";

export type MutableRecord = Record<string, any>;
export type SampleInputs = {
  profile: MutableRecord;
  manifest: MutableRecord;
  assetRegistry: MutableRecord;
};

export function createRepresentativeSampleInputs(): SampleInputs {
  const manifest = createValidRenderPackageManifestFixture() as MutableRecord;
  const frozenMember = manifest.members.find((member: MutableRecord) => member.role === "frozen-media");
  manifest.projectId = "6c366483-1251-446e-be40-80c7788c9978";
  manifest.upstream.productionTimeline.durationMs = 24_800;
  manifest.renderSettings.durationMs = 24_800;
  manifest.qualityReview = {
    captionRegions: [{
      regionId: "captions-main",
      captionId: "captions-en",
      bounds: { x: 0.08, y: 0.75, width: 0.84, height: 0.16 }
    }],
    sceneRoles: [
      { sceneId: "sample-title", role: "kinetic-typography" },
      { sceneId: "sample-timeline", role: "generated-diagram-or-timeline" },
      { sceneId: "sample-map", role: "approved-frozen-media" }
    ],
    visualRequirementRoles: [
      { visualRequirementId: "sample-title-visual", sceneId: "sample-title", role: "kinetic-typography" },
      { visualRequirementId: "sample-timeline-visual", sceneId: "sample-timeline", role: "generated-diagram-or-timeline" },
      { visualRequirementId: "sample-map-visual", sceneId: "sample-map", role: "approved-frozen-media" }
    ],
    attributions: [{
      attributionId: "sample-map-attribution",
      memberPath: "render-package/attribution.md",
      assetIds: ["asset-sample-map"]
    }],
    reviewPoints: [
      reviewPoint("title", 4_000, "sample-title", "sample-title-visual"),
      reviewPoint("timeline", 12_000, "sample-timeline", "sample-timeline-visual"),
      reviewPoint("map", 20_000, "sample-map", "sample-map-visual", ["sample-map-attribution"])
    ]
  };
  manifest.frozenMedia = [{ assetId: "asset-sample-map", path: frozenMember.path }];

  const profile = {
    schemaId: representativeSampleProfileSchemaId,
    schemaVersion: 1,
    profileId: "path-of-exile-production-proof",
    projectId: manifest.projectId,
    title: "Path of Exile 2: Return of the Ancients production proof",
    durationMs: 24_800,
    expectedUpstream: structuredClone(manifest.upstream),
    scenes: [
      sampleScene("sample-title", "sample-title-visual", "kinetic-typography", 0, 8_000, 4_000),
      sampleScene("sample-timeline", "sample-timeline-visual", "generated-diagram-or-timeline", 8_000, 16_000, 12_000),
      {
        ...sampleScene("sample-map", "sample-map-visual", "approved-frozen-media", 16_000, 24_800, 20_000),
        frozenAssetIds: ["asset-sample-map"]
      }
    ],
    frozenAssets: [{
      assetId: "asset-sample-map",
      contentHash: frozenMember.contentHash,
      attributionId: "sample-map-attribution"
    }]
  };

  const assetRegistry = {
    schemaVersion: 2,
    projectId: manifest.projectId,
    assets: {
      "asset-sample-map": {
        assetId: "asset-sample-map",
        type: "generated-visual",
        reference: { kind: "project-file", path: "assets/representative-sample-map.svg" },
        contentHash: frozenMember.contentHash,
        byteSize: frozenMember.byteSize,
        mediaType: "image/svg+xml",
        intendedUsages: [{ sceneId: "sample-map", requirementId: "sample-map-visual" }],
        sourceReference: { sourceId: "local-shell-9", title: "Path of Exile 2: Return of the Ancients source notes" },
        attribution: { text: "Project-authored map motif based on source local-shell-9", license: "project-owned" },
        rightsStatus: "user-provided",
        rightsNotes: "Synthetic project-authored sample visual; no legal clearance claim is implied.",
        approvalStatus: "approved",
        warnings: [],
        createdAt: "2026-07-18T09:00:00.000Z",
        updatedAt: "2026-07-18T09:00:00.000Z"
      }
    },
    createdAt: "2026-07-18T09:00:00.000Z",
    updatedAt: "2026-07-18T09:00:00.000Z"
  };

  return { profile, manifest, assetRegistry };
}

function sampleScene(
  sceneId: string,
  visualRequirementId: string,
  role: string,
  startMs: number,
  endMs: number,
  reviewTimestampMs: number
): MutableRecord {
  return { sceneId, visualRequirementId, role, startMs, endMs, reviewTimestampMs, frozenAssetIds: [] };
}

export function reviewPoint(
  suffix: string,
  timestampMs: number,
  sceneId: string,
  visualRequirementId: string,
  attributionIds: string[] = ["sample-map-attribution"]
): MutableRecord {
  return {
    reviewPointId: `sample-${suffix}-review`,
    timestampMs,
    sceneId,
    visualRequirementId,
    role: "representative-frame",
    expectedEvidenceMemberPaths: ["render-package/previews/frame-0001.svg"],
    attributionIds
  };
}
