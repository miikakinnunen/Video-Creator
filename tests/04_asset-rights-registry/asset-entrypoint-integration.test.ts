/**
 * Exercises asset registry operations through the package-level scriptable
 * entrypoint with injected dependencies only. This integration-style test
 * proves the asset flow works without browser UI, network, or external media
 * services.
 */
import { access, mkdir, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

import { describe, expect, it } from "vitest";

import { runAssetCommand } from "../../src/index.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";

describe("asset entrypoint integration", () => {
  it("runs registry operations through root exports using only local injected dependencies", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-asset-entrypoint",
        now: () => "2026-06-28T12:00:00.000Z"
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "asset entrypoint"
        }
      });
      const artifactPath = "assets/official/press-briefing.mp4";
      const absoluteArtifactPath = join(project.projectPath, artifactPath);
      await mkdir(dirname(absoluteArtifactPath), { recursive: true });
      await writeFile(absoluteArtifactPath, "local test media", "utf8");

      const dependencies = {
        createId: () => "asset-entrypoint-1",
        now: () => "2026-06-28T13:00:00.000Z",
        workspace: workspaceService,
        fileReferences: {
          exists: async (input: { readonly projectPath: string; readonly path: string }) => {
            try {
              await access(join(input.projectPath, input.path));
              return true;
            } catch {
              return false;
            }
          }
        }
      };

      await expect(
        runAssetCommand({
          command: "register",
          dependencies,
          projectId: project.projectId,
          type: "official-source-clip",
          reference: {
            kind: "project-file",
            path: artifactPath
          },
          contentHash: `sha256:${"a".repeat(64)}`,
          byteSize: 16,
          mediaType: "video/mp4",
          intendedUsages: [{ sceneId: "scene-1", requirementId: "visual-scene-1" }],
          sourceReference: {
            url: "https://agency.example.test/briefing",
            title: "Press briefing",
            publisher: "Agency"
          },
          rightsStatus: "unclear",
          rightsNotes: "Review before use.",
          clipLengthSeconds: 3
        })
      ).resolves.toEqual(expect.objectContaining({ ok: true, code: "asset-registered" }));

      await expect(
        runAssetCommand({
          command: "check-usage",
          dependencies,
          projectId: project.projectId,
          requiredAssetIds: ["asset-entrypoint-1", "asset-missing"]
        })
      ).resolves.toEqual(
        expect.objectContaining({
          ok: true,
          code: "asset-usage-checked",
          data: {
            status: "checked",
            result: {
              blockingIssues: [
                expect.objectContaining({
                  code: "missing-asset",
                  assetId: "asset-missing"
                })
              ],
              warnings: [
                expect.objectContaining({
                  code: "rights-sensitive",
                  assetId: "asset-entrypoint-1"
                }),
                expect.objectContaining({
                  code: "unapproved",
                  assetId: "asset-entrypoint-1"
                })
              ]
            }
          }
        })
      );

      await expect(
        runAssetCommand({
          command: "update-rights",
          dependencies,
          projectId: project.projectId,
          assetId: "asset-entrypoint-1",
          rightsStatus: "licensed",
          approvalStatus: "approved",
          attribution: {
            text: "Agency",
            license: "Open government license"
          }
        })
      ).resolves.toEqual(expect.objectContaining({ ok: true, code: "asset-rights-updated" }));

      await expect(
        runAssetCommand({
          command: "read-attribution",
          dependencies,
          projectId: project.projectId,
          assetId: "asset-entrypoint-1"
        })
      ).resolves.toEqual(
        expect.objectContaining({
          ok: true,
          code: "asset-attribution-read",
          data: expect.objectContaining({
            status: "read",
            attribution: expect.objectContaining({
              attribution: {
                text: "Agency",
                license: "Open government license"
              }
            })
          })
        })
      );

      await rm(absoluteArtifactPath);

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
            warnings: [
              expect.objectContaining({
                code: "missing-reference",
                assetId: "asset-entrypoint-1"
              })
            ]
          }
        })
      );
    } finally {
      await workspace.cleanup();
    }
  });
});
