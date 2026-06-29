/**
 * Verifies asset usage checks through the public asset service. These tests do
 * not own command entrypoints or UI policy; they only cover the service-level
 * split between blocking missing assets and non-blocking rights warnings.
 */
import { describe, expect, it } from "vitest";

import { createAssetRightsRegistryService } from "../../src/assets/asset-rights-registry-service.js";
import type { AssetRegistry } from "../../src/assets/index.js";
import { createAssetRecordFixture, createAssetRegistryFixture } from "./fixtures/asset-fixtures.js";
import { createTempAssetProject } from "./helpers/temp-asset-project.js";

describe("asset usage checks", () => {
  it("distinguishes blocking missing assets from non-blocking rights warnings", async () => {
    const unclear = createAssetRecordFixture({
      assetId: "asset-unclear",
      rightsStatus: "unclear",
      rightsNotes: "License source still needs review.",
      approvalStatus: "approved"
    });
    const licensed = createAssetRecordFixture({
      assetId: "asset-licensed",
      type: "stock-open-license-media",
      reference: {
        kind: "project-file",
        path: "assets/stock/licensed.mp4"
      },
      rightsStatus: "licensed",
      approvalStatus: "approved",
      attribution: {
        text: "Open archive",
        license: "CC BY 4.0"
      }
    });
    const registry = createAssetRegistryFixture({
      assets: {
        [unclear.assetId]: unclear,
        [licensed.assetId]: licensed
      }
    });
    const project = await createUsageProject(registry, ["assets/screenshots/asset-1.png", "assets/stock/licensed.mp4"]);

    try {
      const result = await project.service.checkUsage({
        projectId: registry.projectId,
        requiredAssetIds: ["asset-unclear", "asset-licensed", "asset-missing"]
      });

      expect(result).toEqual({
        status: "checked",
        result: {
          blockingIssues: [
            {
              code: "missing-asset",
              assetId: "asset-missing",
              message: "required asset is missing from the registry: asset-missing"
            }
          ],
          warnings: [
            {
              code: "rights-unclear",
              assetId: "asset-unclear",
              message: "asset rights status is unclear: License source still needs review.",
              severity: "warning"
            }
          ]
        }
      });
    } finally {
      await project.cleanup();
    }
  });

  it("returns one usage issue or warning per asset ID and warning code", async () => {
    const sensitive = createAssetRecordFixture({
      assetId: "asset-sensitive",
      rightsStatus: "rights-sensitive",
      rightsNotes: "Third-party material requires review.",
      approvalStatus: "approved"
    });
    const registry = createAssetRegistryFixture({
      assets: {
        [sensitive.assetId]: sensitive
      }
    });
    const project = await createUsageProject(registry, ["assets/screenshots/asset-1.png"]);

    try {
      const result = await project.service.checkUsage({
        projectId: registry.projectId,
        requiredAssetIds: ["asset-sensitive", "asset-sensitive", "asset-missing", "asset-missing"]
      });

      expect(result).toEqual({
        status: "checked",
        result: {
          blockingIssues: [
            {
              code: "missing-asset",
              assetId: "asset-missing",
              message: "required asset is missing from the registry: asset-missing"
            }
          ],
          warnings: [
            {
              code: "rights-sensitive",
              assetId: "asset-sensitive",
              message: "asset is marked rights-sensitive: Third-party material requires review.",
              severity: "warning"
            }
          ]
        }
      });
    } finally {
      await project.cleanup();
    }
  });
});

async function createUsageProject(registry: AssetRegistry, existingPaths: readonly string[]) {
  const project = await createTempAssetProject({
    registry,
    artifacts: existingPaths.map((path) => ({
      path,
      content: "asset"
    }))
  });
  const service = createAssetRightsRegistryService({
    createId: () => "asset-unused",
    now: () => "2026-06-28T18:00:00.000Z",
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
              value: "asset usage"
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
              value: "asset usage"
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
            value: "asset usage"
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
