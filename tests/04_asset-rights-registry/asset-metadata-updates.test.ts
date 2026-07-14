/**
 * Verifies asset metadata and rights updates through the public asset service.
 * These tests do not own render-readiness warnings, usage checks, or command
 * entrypoints; later phases cover those surfaces.
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { createAssetRightsRegistryService } from "../../src/assets/asset-rights-registry-service.js";
import { serializeAssetRegistry } from "../../src/assets/asset-registry.js";
import type { AssetRecord } from "../../src/assets/index.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";
import { createAssetRegistryFixture } from "./fixtures/asset-fixtures.js";
import { createTempAssetProject } from "./helpers/temp-asset-project.js";

describe("asset metadata updates", () => {
  it("updates rights metadata, attribution, approval state, and clip length while preserving unrelated fields", async () => {
    const workspace = await createTempWorkspace();
    let now = "2026-06-28T13:00:00.000Z";
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-assets",
        now: () => "2026-06-28T12:00:00.000Z"
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "asset metadata"
        }
      });
      const service = createAssetRightsRegistryService({
        createId: () => "asset-video-1",
        now: () => now,
        workspace: workspaceService,
        fileReferences: {
          exists: async () => true
        }
      });
      const registered = await service.registerAsset({
        projectId: project.projectId,
        type: "user-provided-clip",
        reference: {
          kind: "project-file",
          path: "assets/user/interview.mp4"
        },
        contentHash: `sha256:${"a".repeat(64)}`,
        byteSize: 4_096,
        mediaType: "video/mp4",
        intendedUsages: [{ sceneId: "scene-1", requirementId: "visual-scene-1" }],
        attribution: {
          text: "Original uploader"
        },
        rightsStatus: "unknown",
        rightsNotes: "Initial operator note.",
        approvalStatus: "needs-review",
        clipLengthSeconds: 5
      });
      if (registered.status !== "registered") {
        throw new Error("expected setup asset to register");
      }

      now = "2026-06-28T14:00:00.000Z";
      const rightsResult = await service.updateRights({
        projectId: project.projectId,
        assetId: registered.asset.assetId,
        rightsStatus: "licensed",
        rightsNotes: "Licensed for this project.",
        attribution: {
          text: "Licensed archive",
          url: "https://example.test/archive",
          license: "CC BY 4.0",
          licenseUrl: "https://creativecommons.org/licenses/by/4.0/"
        },
        approvalStatus: "approved"
      });

      expect(rightsResult.status).toBe("updated");
      if (rightsResult.status !== "updated") {
        throw new Error("expected rights update to succeed");
      }
      expect(rightsResult.asset).toEqual({
        ...registered.asset,
        rightsStatus: "licensed",
        rightsNotes: "Licensed for this project.",
        attribution: {
          text: "Licensed archive",
          url: "https://example.test/archive",
          license: "CC BY 4.0",
          licenseUrl: "https://creativecommons.org/licenses/by/4.0/"
        },
        approvalStatus: "approved",
        updatedAt: "2026-06-28T14:00:00.000Z"
      });

      now = "2026-06-28T15:00:00.000Z";
      const metadataResult = await service.updateAssetMetadata({
        projectId: project.projectId,
        assetId: registered.asset.assetId,
        clipLengthSeconds: 7.25
      });

      expect(metadataResult.status).toBe("updated");
      if (metadataResult.status !== "updated") {
        throw new Error("expected metadata update to succeed");
      }
      expect(metadataResult.asset).toEqual({
        ...rightsResult.asset,
        clipLengthSeconds: 7.25,
        updatedAt: "2026-06-28T15:00:00.000Z"
      });
      expect(metadataResult.asset.reference).toEqual(registered.asset.reference);
      expect(metadataResult.asset.type).toBe("user-provided-clip");
      expect(metadataResult.asset.createdAt).toBe("2026-06-28T13:00:00.000Z");

      const persisted = JSON.parse(
        await readFile(join(project.projectPath, "assets", "asset-registry.json"), "utf8")
      ) as { readonly assets: Record<string, AssetRecord> };
      expect(persisted.assets[registered.asset.assetId]).toEqual(metadataResult.asset);
    } finally {
      await workspace.cleanup();
    }
  });

  it("rejects invalid update values and unknown asset IDs without changing existing records", async () => {
    const registry = createAssetRegistryFixture();
    const project = await createTempAssetProject({ registry });
    try {
      const service = createAssetRightsRegistryService({
        createId: () => "asset-unused",
        now: () => "2026-06-28T16:00:00.000Z",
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
                  value: "asset updates"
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
                  value: "asset updates"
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
                value: "asset updates"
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

      await expect(
        service.updateRights({
          projectId: registry.projectId,
          assetId: "asset-1",
          rightsStatus: "licensed-ish" as never,
          approvalStatus: "rubber-stamped" as never
        })
      ).resolves.toEqual({
        status: "invalid",
        issues: [
          {
            field: "rightsStatus",
            code: "invalid-rights-status",
            message: "rightsStatus must be a supported rights status"
          },
          {
            field: "approvalStatus",
            code: "invalid-approval-status",
            message: "approvalStatus must be a supported approval status"
          }
        ]
      });

      await expect(
        service.updateAssetMetadata({
          projectId: registry.projectId,
          assetId: "asset-1",
          clipLengthSeconds: Number.NaN
        })
      ).resolves.toEqual({
        status: "invalid",
        issues: [
          {
            field: "clipLengthSeconds",
            code: "invalid-clip-length",
            message: "clipLengthSeconds must be a non-negative finite number"
          }
        ]
      });

      await expect(
        service.updateAssetMetadata({
          projectId: registry.projectId,
          assetId: "missing-asset",
          clipLengthSeconds: 2
        })
      ).resolves.toEqual({
        status: "invalid",
        issues: [
          {
            field: "assetId",
            code: "unknown-asset",
            message: "assetId must identify an existing asset"
          }
        ]
      });

      await expect(readFile(join(project.projectPath, "assets", "asset-registry.json"), "utf8")).resolves.toBe(
        serializeAssetRegistry(registry)
      );
    } finally {
      await project.cleanup();
    }
  });
});
