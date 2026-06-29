/**
 * Verifies official-source sensitivity and render-readiness warning reads
 * through the public asset service. These tests do not own usage check or
 * attribution read contracts; Section 6 covers those caller surfaces.
 */
import { describe, expect, it } from "vitest";

import { createAssetRightsRegistryService } from "../../src/assets/asset-rights-registry-service.js";
import type { AssetRegistry } from "../../src/assets/index.js";
import { createAssetRecordFixture, createAssetRegistryFixture } from "./fixtures/asset-fixtures.js";
import { createTempAssetProject } from "./helpers/temp-asset-project.js";

describe("asset render-readiness warnings", () => {
  it("reports unlicensed official-source clips as rights-sensitive by default", async () => {
    const asset = createAssetRecordFixture({
      assetId: "official-clip-1",
      type: "official-source-clip",
      reference: {
        kind: "project-file",
        path: "assets/official/press-clip.mp4"
      },
      sourceReference: {
        url: "https://agency.example.test/press-clip",
        title: "Official press clip",
        publisher: "Agency"
      },
      rightsStatus: "unknown",
      approvalStatus: "approved",
      clipLengthSeconds: 3
    });
    const registry = createAssetRegistryFixture({
      assets: {
        [asset.assetId]: asset
      }
    });
    const project = await createWarningReadProject(registry, ["assets/official/press-clip.mp4"]);

    try {
      const result = await project.service.readWarnings({
        projectId: registry.projectId
      });

      expect(result).toEqual({
        status: "read",
        warnings: [
          {
            code: "rights-sensitive",
            assetId: "official-clip-1",
            message: "official-source-clip assets require explicit license, user-provided origin, or manual fair-use candidate review",
            severity: "warning"
          }
        ]
      });
    } finally {
      await project.cleanup();
    }
  });

  it("does not report official-source clips as sensitive when license, user origin, or manual review state is explicit", async () => {
    const licensed = createAssetRecordFixture({
      assetId: "official-licensed",
      type: "official-source-clip",
      reference: {
        kind: "project-file",
        path: "assets/official/licensed.mp4"
      },
      rightsStatus: "unknown",
      approvalStatus: "approved",
      attribution: {
        text: "Agency media portal",
        url: "https://agency.example.test/media",
        license: "Public domain",
        licenseUrl: "https://agency.example.test/license"
      }
    });
    const userProvided = createAssetRecordFixture({
      assetId: "official-user-provided",
      type: "official-source-clip",
      reference: {
        kind: "project-file",
        path: "assets/official/user-provided.mp4"
      },
      rightsStatus: "user-provided",
      rightsNotes: "Uploaded by the interview subject from their own archive.",
      approvalStatus: "approved"
    });
    const manualFairUseCandidate = createAssetRecordFixture({
      assetId: "official-manual-review",
      type: "official-source-clip",
      reference: {
        kind: "project-file",
        path: "assets/official/manual-review.mp4"
      },
      rightsStatus: "unclear",
      rightsNotes: "Short clip retained for documented fair-use review.",
      approvalStatus: "manual-fair-use-candidate"
    });
    const registry = createAssetRegistryFixture({
      assets: {
        [licensed.assetId]: licensed,
        [userProvided.assetId]: userProvided,
        [manualFairUseCandidate.assetId]: manualFairUseCandidate
      }
    });
    const project = await createWarningReadProject(registry, [
      "assets/official/licensed.mp4",
      "assets/official/user-provided.mp4",
      "assets/official/manual-review.mp4"
    ]);

    try {
      const result = await project.service.readWarnings({
        projectId: registry.projectId
      });

      expect(result).toEqual({
        status: "read",
        warnings: []
      });
    } finally {
      await project.cleanup();
    }
  });

  it("records manual fair-use candidate approval while preserving rights notes for later review", async () => {
    const asset = createAssetRecordFixture({
      assetId: "official-review-candidate",
      type: "official-source-clip",
      reference: {
        kind: "project-file",
        path: "assets/official/review-candidate.mp4"
      },
      rightsStatus: "unclear",
      rightsNotes: "Short excerpt for editorial context; legal review remains external.",
      approvalStatus: "needs-review"
    });
    const registry = createAssetRegistryFixture({
      assets: {
        [asset.assetId]: asset
      }
    });
    const project = await createWarningReadProject(registry, ["assets/official/review-candidate.mp4"]);

    try {
      const result = await project.service.updateRights({
        projectId: registry.projectId,
        assetId: asset.assetId,
        approvalStatus: "manual-fair-use-candidate"
      });

      expect(result.status).toBe("updated");
      if (result.status !== "updated") {
        throw new Error("expected manual fair-use candidate update to succeed");
      }
      expect(result.asset).toEqual({
        ...asset,
        approvalStatus: "manual-fair-use-candidate",
        rightsNotes: "Short excerpt for editorial context; legal review remains external.",
        updatedAt: "2026-06-28T17:00:00.000Z"
      });

      const warnings = await project.service.readWarnings({
        projectId: registry.projectId
      });
      expect(warnings).toEqual({
        status: "read",
        warnings: []
      });
    } finally {
      await project.cleanup();
    }
  });

  it("generates render-readiness warnings for unclear rights, sensitive rights, unapproved assets, and missing references", async () => {
    const unclear = createAssetRecordFixture({
      assetId: "unclear-asset",
      rightsStatus: "unclear",
      rightsNotes: "License source still needs review.",
      approvalStatus: "approved"
    });
    const sensitive = createAssetRecordFixture({
      assetId: "sensitive-asset",
      type: "uploaded-asset",
      reference: {
        kind: "project-file",
        path: "assets/uploads/sensitive.png"
      },
      rightsStatus: "rights-sensitive",
      rightsNotes: "Contains third-party material.",
      approvalStatus: "approved"
    });
    const unapproved = createAssetRecordFixture({
      assetId: "unapproved-asset",
      type: "generated-visual",
      reference: {
        kind: "project-file",
        path: "assets/generated/chart.png"
      },
      rightsStatus: "licensed",
      approvalStatus: "needs-review"
    });
    const missingReference = createAssetRecordFixture({
      assetId: "missing-reference-asset",
      type: "stock-open-license-media",
      reference: {
        kind: "project-file",
        path: "assets/stock/missing.mp4"
      },
      rightsStatus: "licensed",
      approvalStatus: "approved"
    });
    const registry = createAssetRegistryFixture({
      assets: {
        [unclear.assetId]: unclear,
        [sensitive.assetId]: sensitive,
        [unapproved.assetId]: unapproved,
        [missingReference.assetId]: missingReference
      }
    });
    const project = await createWarningReadProject(registry, [
      "assets/screenshots/asset-1.png",
      "assets/uploads/sensitive.png",
      "assets/generated/chart.png"
    ]);

    try {
      const result = await project.service.readWarnings({
        projectId: registry.projectId
      });

      expect(result).toEqual({
        status: "read",
        warnings: [
          {
            code: "missing-reference",
            assetId: "missing-reference-asset",
            message: "asset reference does not exist in the project: assets/stock/missing.mp4",
            severity: "warning"
          },
          {
            code: "rights-sensitive",
            assetId: "sensitive-asset",
            message: "asset is marked rights-sensitive: Contains third-party material.",
            severity: "warning"
          },
          {
            code: "unapproved",
            assetId: "unapproved-asset",
            message: "asset still needs review before rendering",
            severity: "warning"
          },
          {
            code: "rights-unclear",
            assetId: "unclear-asset",
            message: "asset rights status is unclear: License source still needs review.",
            severity: "warning"
          }
        ]
      });
    } finally {
      await project.cleanup();
    }
  });

  it("returns persisted asset warnings through the stable render-readiness read operation", async () => {
    const asset = createAssetRecordFixture({
      assetId: "asset-with-warning",
      rightsStatus: "licensed",
      approvalStatus: "approved",
      warnings: [
        {
          code: "unapproved",
          assetId: "asset-with-warning",
          message: "Imported warning from a previous review pass.",
          severity: "warning"
        }
      ]
    });
    const registry = createAssetRegistryFixture({
      assets: {
        [asset.assetId]: asset
      }
    });
    const project = await createWarningReadProject(registry, ["assets/screenshots/asset-1.png"]);

    try {
      const result = await project.service.readWarnings({
        projectId: registry.projectId
      });

      expect(result).toEqual({
        status: "read",
        warnings: [
          {
            code: "unapproved",
            assetId: "asset-with-warning",
            message: "Imported warning from a previous review pass.",
            severity: "warning"
          }
        ]
      });
    } finally {
      await project.cleanup();
    }
  });
});

async function createWarningReadProject(registry: AssetRegistry, existingPaths: readonly string[]) {
  const project = await createTempAssetProject({
    registry,
    artifacts: existingPaths.map((path) => ({
      path,
      content: "asset"
    }))
  });
  const service = createAssetRightsRegistryService({
    createId: () => "asset-unused",
    now: () => "2026-06-28T17:00:00.000Z",
    workspace: {
      capability: "project-workspace-manifest",
      loadProject: async () => ({
        status: "loaded",
        snapshot: {
          projectPath: project.projectPath,
          manifest: {
            schemaVersion: 1,
            projectId: registry.projectId,
            title: "Asset Project",
            source: {
              kind: "topic",
              value: "asset warnings"
            },
            manifestVersion: 1,
            createdAt: "2026-06-28T12:00:00.000Z",
            updatedAt: "2026-06-28T12:00:00.000Z",
            stages: {},
            artifacts: {},
            approvals: {}
          },
          loadedVersion: {
            schemaVersion: 1,
            manifestHash: "sha256:manifest",
            serializedManifest: "{}"
          },
          lastValidManifest: {
            schemaVersion: 1,
            projectId: registry.projectId,
            title: "Asset Project",
            source: {
              kind: "topic",
              value: "asset warnings"
            },
            manifestVersion: 1,
            createdAt: "2026-06-28T12:00:00.000Z",
            updatedAt: "2026-06-28T12:00:00.000Z",
            stages: {},
            artifacts: {},
            approvals: {}
          }
        }
      }),
      registerArtifact: async () => ({
        status: "registered",
        artifact: {
          artifactId: "asset-registry",
          stageId: "assets",
          path: "assets/asset-registry.json",
          type: "asset-registry",
          version: 1,
          hash: "sha256:registry",
          createdAt: "2026-06-28T12:00:00.000Z",
          updatedAt: "2026-06-28T12:00:00.000Z"
        },
        manifest: {
          schemaVersion: 1,
          projectId: registry.projectId,
          title: "Asset Project",
          source: {
            kind: "topic",
            value: "asset warnings"
          },
          manifestVersion: 1,
          createdAt: "2026-06-28T12:00:00.000Z",
          updatedAt: "2026-06-28T12:00:00.000Z",
          stages: {},
          artifacts: {},
          approvals: {}
        }
      })
    },
    fileReferences: {
      exists: async ({ path }) => existingPaths.includes(path)
    }
  });

  return {
    service,
    cleanup: project.cleanup
  };
}
