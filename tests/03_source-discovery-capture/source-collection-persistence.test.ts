/**
 * Verifies source collection persistence through the public source service.
 * These tests do not own discovery or capture behavior; they protect the
 * project-local source-list artifact contract used by later operations.
 */
import { access } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { createProviderConfigurationService } from "../../src/providers/provider-configuration-service.js";
import { createSourceDiscoveryCaptureService } from "../../src/sources/source-discovery-capture-service.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";

describe("source collection persistence", () => {
  it("creates, loads, and registers a project-local source collection artifact", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-source",
        now: () => "2026-06-26T12:00:00.000Z"
      });
      await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "source persistence"
        }
      });
      const service = createSourceDiscoveryCaptureService({
        createId: () => "source-1",
        now: () => "2026-06-26T12:00:00.000Z",
        workspace: workspaceService,
        providerConfiguration: createProviderConfigurationService(),
        discovery: {
          discover: async () => []
        },
        fetcher: {
          fetch: async () => {
            throw new Error("not used by this test");
          }
        },
        extractor: {
          extract: async () => {
            throw new Error("not used by this test");
          }
        }
      });

      const result = await service.ensureSourceCollection({
        projectId: "project-source"
      });

      expect(result.status).toBe("ready");
      if (result.status !== "ready") {
        throw new Error("expected source collection to be ready");
      }
      expect(result.collection.projectId).toBe("project-source");
      expect(result.path).toBe("sources/source-list.json");
      await expect(access(join(result.projectPath, result.path))).resolves.toBeUndefined();
      expect(result.manifest.artifacts["source-list"]).toEqual(
        expect.objectContaining({
          artifactId: "source-list",
          stageId: "source",
          path: "sources/source-list.json",
          type: "source-collection"
        })
      );
    } finally {
      await workspace.cleanup();
    }
  });
});
