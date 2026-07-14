/**
 * Verifies supported asset registration through the public asset service. These
 * tests do not own warning generation, usage checks, or command entrypoints;
 * later phases cover those caller surfaces.
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { createAssetRightsRegistryService } from "../../src/assets/asset-rights-registry-service.js";
import { serializeAssetRegistry } from "../../src/assets/asset-registry.js";
import type { AssetRecord, AssetType } from "../../src/assets/index.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";
import { createAssetRegistryFixture } from "./fixtures/asset-fixtures.js";
import { createTempAssetProject } from "./helpers/temp-asset-project.js";

const supportedRegistrationCases: readonly {
  readonly type: AssetType;
  readonly path: string;
  readonly extraInput?: Partial<AssetRecord>;
}[] = [
  {
    type: "screenshot",
    path: "assets/screenshots/home.png",
    extraInput: {
      attribution: {
        text: "Captured from source page"
      }
    }
  },
  {
    type: "uploaded-asset",
    path: "assets/uploads/logo.png",
    extraInput: {
      attribution: {
        text: "Uploaded by operator"
      }
    }
  },
  {
    type: "source-page-capture",
    path: "assets/source-captures/source-1.png",
    extraInput: {
      sourceReference: {
        sourceId: "source-1",
        url: "https://example.test/story",
        title: "Source Story",
        publisher: "Example Publisher"
      },
      attribution: {
        text: "Example Publisher",
        url: "https://example.test/story"
      }
    }
  },
  {
    type: "generated-visual",
    path: "assets/generated/chart.png",
    extraInput: {
      rightsStatus: "licensed",
      approvalStatus: "approved",
      attribution: {
        text: "Generated in project"
      }
    }
  },
  {
    type: "stock-open-license-media",
    path: "assets/stock/clip.mp4",
    extraInput: {
      rightsStatus: "licensed",
      approvalStatus: "approved",
      attribution: {
        text: "Open media library",
        url: "https://example.test/open-media",
        license: "CC BY 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by/4.0/"
      },
      clipLengthSeconds: 4.5
    }
  },
  {
    type: "user-provided-clip",
    path: "assets/user/interview.mp4",
    extraInput: {
      rightsStatus: "user-provided",
      approvalStatus: "approved",
      rightsNotes: "User confirmed permission to use this clip.",
      clipLengthSeconds: 6
    }
  },
  {
    type: "official-source-clip",
    path: "assets/official/press-clip.mp4",
    extraInput: {
      rightsStatus: "unclear",
      rightsNotes: "Official source clip requires review.",
      sourceReference: {
        url: "https://agency.example.test/video",
        title: "Official statement",
        publisher: "Agency"
      },
      clipLengthSeconds: 3
    }
  }
];

const validRegistrationIdentity = {
  contentHash: `sha256:${"a".repeat(64)}`,
  byteSize: 4_096,
  mediaType: "image/png",
  intendedUsages: [{ sceneId: "scene-1", requirementId: "visual-scene-1" }]
} as const;

describe("asset registration", () => {
  it("stores supported asset records with stable IDs, timestamps, references, rights state, and attribution", async () => {
    const workspace = await createTempWorkspace();
    const ids = supportedRegistrationCases.map((assetCase, index) => `asset-${index + 1}-${assetCase.type}`);
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-assets",
        now: () => "2026-06-28T12:00:00.000Z"
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "asset registration"
        }
      });
      const service = createAssetRightsRegistryService({
        createId: () => ids.shift() ?? "asset-overflow",
        now: () => "2026-06-28T13:00:00.000Z",
        workspace: workspaceService,
        fileReferences: {
          exists: async () => true
        }
      });

      const registeredAssets: AssetRecord[] = [];
      for (const assetCase of supportedRegistrationCases) {
        const result = await service.registerAsset({
          projectId: project.projectId,
          type: assetCase.type,
          reference: {
            kind: "project-file",
            path: assetCase.path
          },
          rightsStatus: "unknown",
          approvalStatus: "needs-review",
          ...assetCase.extraInput,
          contentHash: assetCase.extraInput?.contentHash ?? validRegistrationIdentity.contentHash,
          byteSize: assetCase.extraInput?.byteSize ?? validRegistrationIdentity.byteSize,
          mediaType: assetCase.extraInput?.mediaType ?? (assetCase.path.endsWith(".mp4") ? "video/mp4" : "image/png"),
          intendedUsages: assetCase.extraInput?.intendedUsages ?? [
            { sceneId: `scene-${assetCase.type}`, requirementId: `visual-${assetCase.type}` }
          ]
        });

        expect(result.status).toBe("registered");
        if (result.status !== "registered") {
          throw new Error(`expected ${assetCase.type} to register`);
        }
        registeredAssets.push(result.asset);
      }

      expect(registeredAssets).toEqual(
        supportedRegistrationCases.map((assetCase, index) =>
          expect.objectContaining({
            assetId: `asset-${index + 1}-${assetCase.type}`,
            type: assetCase.type,
            reference: {
              kind: "project-file",
              path: assetCase.path
            },
            rightsStatus: assetCase.extraInput?.rightsStatus ?? "unknown",
            approvalStatus: assetCase.extraInput?.approvalStatus ?? "needs-review",
            createdAt: "2026-06-28T13:00:00.000Z",
            updatedAt: "2026-06-28T13:00:00.000Z",
            warnings: []
          })
        )
      );
      expect(registeredAssets[2].sourceReference).toEqual(supportedRegistrationCases[2].extraInput?.sourceReference);
      expect(registeredAssets[4].attribution).toEqual(supportedRegistrationCases[4].extraInput?.attribution);
      expect(registeredAssets[5].rightsNotes).toBe("User confirmed permission to use this clip.");
      expect(registeredAssets[6].clipLengthSeconds).toBe(3);

      const persisted = JSON.parse(
        await readFile(join(project.projectPath, "assets", "asset-registry.json"), "utf8")
      ) as { readonly assets: Record<string, AssetRecord> };
      expect(Object.keys(persisted.assets)).toEqual(registeredAssets.map((asset) => asset.assetId));
      expect(persisted.assets[registeredAssets[4].assetId]?.attribution).toEqual(
        supportedRegistrationCases[4].extraInput?.attribution
      );
    } finally {
      await workspace.cleanup();
    }
  });

  it("rejects invalid registration requests without changing the existing registry", async () => {
    const existingRegistry = createAssetRegistryFixture();
    const project = await createTempAssetProject({
      registry: existingRegistry,
      artifacts: [
        {
          path: "assets/source-captures/source-2.png",
          content: "source capture"
        }
      ]
    });
    const service = createAssetRightsRegistryService({
      createId: () => "asset-should-not-persist",
      now: () => "2026-06-28T14:00:00.000Z",
      workspace: {
        capability: "project-workspace-manifest",
        loadProject: async () => ({
          status: "loaded",
          snapshot: {
            projectPath: project.projectPath,
            manifest: {
              schemaVersion: 1,
              projectId: existingRegistry.projectId,
              title: "Asset Project",
              source: {
                kind: "topic",
                value: "asset registration"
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
              projectId: existingRegistry.projectId,
              title: "Asset Project",
              source: {
                kind: "topic",
                value: "asset registration"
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
            projectId: existingRegistry.projectId,
            title: "Asset Project",
            source: {
              kind: "topic",
              value: "asset registration"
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
        exists: async ({ path }) => path !== "assets/missing.png"
      }
    });
    const registryPath = join(project.projectPath, "assets", "asset-registry.json");

    await expect(
      service.registerAsset({
        projectId: existingRegistry.projectId,
        type: "unsupported-media" as AssetType,
        reference: {
          kind: "project-file",
          path: "assets/source-captures/source-2.png"
        },
        ...validRegistrationIdentity
      })
    ).resolves.toEqual({
      status: "invalid",
      issues: [
        {
          field: "type",
          code: "unsupported-asset-type",
          message: "type must be a supported asset type"
        }
      ]
    });

    await expect(
      service.registerAsset({
        projectId: existingRegistry.projectId,
        type: "uploaded-asset",
        reference: {
          kind: "project-file",
          path: "assets/missing.png"
        },
        ...validRegistrationIdentity
      })
    ).resolves.toEqual({
      status: "invalid",
      issues: [
        {
          field: "reference.path",
          code: "missing-reference",
          message: "reference path must exist in the project"
        }
      ]
    });

    await expect(
      service.registerAsset({
        projectId: existingRegistry.projectId,
        type: "source-page-capture",
        reference: {
          kind: "project-file",
          path: "assets/source-captures/source-2.png"
        },
        ...validRegistrationIdentity
      })
    ).resolves.toEqual({
      status: "invalid",
      issues: [
        {
          field: "sourceReference",
          code: "missing-source-reference",
          message: "source-page-capture assets must include a source reference"
        }
      ]
    });

    await expect(readFile(registryPath, "utf8")).resolves.toBe(serializeAssetRegistry(existingRegistry));
    await project.cleanup();
  });
});
