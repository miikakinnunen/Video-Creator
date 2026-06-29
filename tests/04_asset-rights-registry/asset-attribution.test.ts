/**
 * Verifies attribution reads through the public asset service. These tests do
 * not own warning generation, usage checks, or command entrypoints; they cover
 * the stable read contract later renderer and frontend callers will consume.
 */
import { describe, expect, it } from "vitest";

import { createAssetRightsRegistryService } from "../../src/assets/asset-rights-registry-service.js";
import type { AssetRegistry } from "../../src/assets/index.js";
import { createAssetRecordFixture, createAssetRegistryFixture } from "./fixtures/asset-fixtures.js";
import { createTempAssetProject } from "./helpers/temp-asset-project.js";

describe("asset attribution reads", () => {
  it("returns source references, attribution URLs, license fields, and rights notes", async () => {
    const asset = createAssetRecordFixture({
      assetId: "asset-attribution",
      type: "source-page-capture",
      reference: {
        kind: "project-file",
        path: "assets/source-captures/story.png"
      },
      sourceReference: {
        sourceId: "source-1",
        url: "https://example.test/story",
        title: "Source Story",
        publisher: "Example Publisher"
      },
      attribution: {
        text: "Example Publisher",
        url: "https://example.test/story",
        license: "CC BY 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by/4.0/"
      },
      rightsStatus: "licensed",
      rightsNotes: "Attribution must stay visible in rendered credits.",
      approvalStatus: "approved"
    });
    const registry = createAssetRegistryFixture({
      assets: {
        [asset.assetId]: asset
      }
    });
    const project = await createAttributionProject(registry);

    try {
      const result = await project.service.readAttribution({
        projectId: registry.projectId,
        assetId: asset.assetId
      });

      expect(result).toEqual({
        status: "read",
        attribution: {
          assetId: "asset-attribution",
          assetType: "source-page-capture",
          sourceReference: {
            sourceId: "source-1",
            url: "https://example.test/story",
            title: "Source Story",
            publisher: "Example Publisher"
          },
          attribution: {
            text: "Example Publisher",
            url: "https://example.test/story",
            license: "CC BY 4.0",
            licenseUrl: "https://creativecommons.org/licenses/by/4.0/"
          },
          rightsNotes: "Attribution must stay visible in rendered credits."
        }
      });
    } finally {
      await project.cleanup();
    }
  });
});

async function createAttributionProject(registry: AssetRegistry) {
  const project = await createTempAssetProject({ registry });
  const service = createAssetRightsRegistryService({
    createId: () => "asset-unused",
    now: () => "2026-06-28T19:00:00.000Z",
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
              value: "asset attribution"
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
              value: "asset attribution"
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
            value: "asset attribution"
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
      exists: async () => true
    }
  });

  return {
    service,
    cleanup: project.cleanup
  };
}
