/**
 * Verifies the minimal scriptable asset command entrypoint. These tests do
 * not parse process argv or inspect real media; they protect the shared API
 * future CLI and backend callers can use without browser UI.
 */
import { describe, expect, it } from "vitest";

import { runAssetCommand } from "../../src/entrypoint/asset-command.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";

describe("asset command", () => {
  it("runs register, update, attribution, usage, and warning commands through injected dependencies", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-asset-command",
        now: () => "2026-06-28T12:00:00.000Z"
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "asset command"
        }
      });
      const dependencies = {
        createId: () => "asset-command-1",
        now: () => "2026-06-28T13:00:00.000Z",
        workspace: workspaceService,
        fileReferences: {
          exists: async () => true
        }
      };

      const registered = await runAssetCommand({
        command: "register",
        dependencies,
        projectId: project.projectId,
        type: "official-source-clip",
        reference: {
          kind: "project-file",
          path: "assets/official/clip.mp4"
        },
        contentHash: `sha256:${"a".repeat(64)}`,
        byteSize: 4_096,
        mediaType: "video/mp4",
        intendedUsages: [{ sceneId: "scene-1", requirementId: "visual-scene-1" }],
        sourceReference: {
          url: "https://agency.example.test/clip",
          title: "Official clip",
          publisher: "Agency"
        },
        rightsStatus: "unclear",
        rightsNotes: "Needs operator review.",
        clipLengthSeconds: 4
      });

      expect(registered).toEqual(
        expect.objectContaining({
          ok: true,
          code: "asset-registered",
          data: expect.objectContaining({
            status: "registered",
            asset: expect.objectContaining({
              assetId: "asset-command-1",
              approvalStatus: "needs-review",
              contentHash: `sha256:${"a".repeat(64)}`,
              byteSize: 4_096,
              mediaType: "video/mp4",
              intendedUsages: [{ sceneId: "scene-1", requirementId: "visual-scene-1" }]
            })
          })
        })
      );

      await expect(
        runAssetCommand({
          command: "update-metadata",
          dependencies,
          projectId: project.projectId,
          assetId: "asset-command-1",
          clipLengthSeconds: 5,
          intendedUsages: [
            { sceneId: "scene-1", requirementId: "visual-scene-1" },
            { sceneId: "scene-2", requirementId: "visual-scene-2" }
          ]
        })
      ).resolves.toEqual(
        expect.objectContaining({
          ok: true,
          code: "asset-metadata-updated",
          data: expect.objectContaining({
            status: "updated",
            asset: expect.objectContaining({
              clipLengthSeconds: 5,
              intendedUsages: [
                { sceneId: "scene-1", requirementId: "visual-scene-1" },
                { sceneId: "scene-2", requirementId: "visual-scene-2" }
              ]
            })
          })
        })
      );

      await expect(
        runAssetCommand({
          command: "update-rights",
          dependencies,
          projectId: project.projectId,
          assetId: "asset-command-1",
          rightsStatus: "licensed",
          approvalStatus: "approved",
          attribution: {
            text: "Agency",
            license: "Public license"
          }
        })
      ).resolves.toEqual(
        expect.objectContaining({
          ok: true,
          code: "asset-rights-updated",
          data: expect.objectContaining({
            status: "updated",
            asset: expect.objectContaining({
              rightsStatus: "licensed",
              approvalStatus: "approved"
            })
          })
        })
      );

      await expect(
        runAssetCommand({
          command: "read-attribution",
          dependencies,
          projectId: project.projectId,
          assetId: "asset-command-1"
        })
      ).resolves.toEqual(
        expect.objectContaining({
          ok: true,
          code: "asset-attribution-read",
          data: expect.objectContaining({
            status: "read",
            attribution: expect.objectContaining({
              assetId: "asset-command-1",
              assetType: "official-source-clip",
              attribution: expect.objectContaining({
                text: "Agency"
              })
            })
          })
        })
      );

      await expect(
        runAssetCommand({
          command: "check-usage",
          dependencies,
          projectId: project.projectId,
          requiredAssetIds: ["asset-command-1"]
        })
      ).resolves.toEqual(
        expect.objectContaining({
          ok: true,
          code: "asset-usage-checked",
          data: {
            status: "checked",
            result: {
              blockingIssues: [],
              warnings: []
            }
          }
        })
      );

      await expect(
        runAssetCommand({
          command: "read-warnings",
          dependencies,
          projectId: project.projectId
        })
      ).resolves.toEqual(
        expect.objectContaining({
          ok: true,
          code: "asset-warnings-read",
          data: {
            status: "read",
            warnings: []
          }
        })
      );
    } finally {
      await workspace.cleanup();
    }
  });
});
