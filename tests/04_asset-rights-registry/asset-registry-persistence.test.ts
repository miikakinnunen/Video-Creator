/**
 * Verifies asset registry persistence through the public asset service. These
 * tests do not own registration or update behavior; they protect the
 * project-local registry artifact contract used by later operations.
 */
import { access } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { createAssetRightsRegistryService } from "../../src/assets/asset-rights-registry-service.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";

describe("asset registry persistence", () => {
  it("creates, loads, and registers a project-local asset registry artifact", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-assets",
        now: () => "2026-06-28T12:00:00.000Z"
      });
      await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "asset persistence"
        }
      });
      const service = createAssetRightsRegistryService({
        createId: () => "asset-1",
        now: () => "2026-06-28T12:00:00.000Z",
        workspace: workspaceService,
        fileReferences: {
          exists: async () => true
        }
      });

      const result = await service.ensureAssetRegistry({
        projectId: "project-assets"
      });

      expect(result.status).toBe("ready");
      if (result.status !== "ready") {
        throw new Error("expected asset registry to be ready");
      }
      expect(result.registry.projectId).toBe("project-assets");
      expect(result.path).toBe("assets/asset-registry.json");
      await expect(access(join(result.projectPath, result.path))).resolves.toBeUndefined();
      expect(result.manifest.artifacts["asset-registry"]).toEqual(
        expect.objectContaining({
          artifactId: "asset-registry",
          stageId: "assets",
          path: "assets/asset-registry.json",
          type: "asset-registry"
        })
      );
    } finally {
      await workspace.cleanup();
    }
  });
});
