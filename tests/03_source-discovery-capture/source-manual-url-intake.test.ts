/**
 * Verifies manual URL intake through the public source service. These tests do
 * not own automated discovery behavior; they protect operator-supplied source
 * intake, validation, and duplicate handling.
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { createProviderConfigurationService } from "../../src/providers/provider-configuration-service.js";
import { createSourceDiscoveryCaptureService } from "../../src/sources/source-discovery-capture-service.js";
import { validateSourceCollection } from "../../src/sources/source-collection.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";

describe("manual URL source intake", () => {
  it("stores a valid manual URL as a pending project source", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-manual",
        now: () => "2026-06-26T12:00:00.000Z"
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "manual intake"
        }
      });
      const service = createManualUrlService(workspaceService, "source-manual-1");

      const result = await service.addManualUrl({
        projectId: project.projectId,
        url: "https://Example.com/Article#section"
      });

      expect(result.status).toBe("added");
      if (result.status !== "added") {
        throw new Error("expected manual URL to be added");
      }
      expect(result.source).toEqual(
        expect.objectContaining({
          sourceId: "source-manual-1",
          url: "https://Example.com/Article#section",
          normalizedUrl: "https://example.com/Article",
          origin: {
            kind: "manual"
          },
          status: "pending",
          createdAt: "2026-06-26T12:30:00.000Z"
        })
      );
    } finally {
      await workspace.cleanup();
    }
  });

  it("rejects malformed manual URLs without changing the previous source list", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-invalid-manual",
        now: () => "2026-06-26T12:00:00.000Z"
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "invalid manual intake"
        }
      });
      const service = createManualUrlService(workspaceService, "source-manual-invalid");
      await service.ensureSourceCollection({
        projectId: project.projectId
      });
      const sourceListPath = join(project.projectPath, "sources", "source-list.json");
      const beforeInvalid = await readFile(sourceListPath, "utf8");

      const result = await service.addManualUrl({
        projectId: project.projectId,
        url: "not-a-url"
      });

      expect(result).toEqual(
        expect.objectContaining({
          status: "invalid-url",
          issue: expect.objectContaining({
            code: "failed"
          })
        })
      );
      await expect(readFile(sourceListPath, "utf8")).resolves.toBe(beforeInvalid);
    } finally {
      await workspace.cleanup();
    }
  });

  it("returns a duplicate issue without overwriting an existing normalized URL", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-duplicate-manual",
        now: () => "2026-06-26T12:00:00.000Z"
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "duplicate manual intake"
        }
      });
      const service = createManualUrlService(workspaceService, "source-original");
      await service.addManualUrl({
        projectId: project.projectId,
        url: "https://example.com/article#first"
      });
      const duplicateService = createManualUrlService(workspaceService, "source-duplicate");

      const result = await duplicateService.addManualUrl({
        projectId: project.projectId,
        url: "https://EXAMPLE.com/article#second"
      });

      expect(result).toEqual(
        expect.objectContaining({
          status: "duplicate",
          existingSourceId: "source-original",
          issue: expect.objectContaining({
            code: "duplicate"
          })
        })
      );
      const persisted = validateSourceCollection(
        JSON.parse(await readFile(join(project.projectPath, "sources", "source-list.json"), "utf8"))
      );
      expect(persisted.valid).toBe(true);
      if (!persisted.valid) {
        throw new Error("expected persisted collection to be valid");
      }
      expect(Object.keys(persisted.collection.sources)).toEqual(["source-original"]);
    } finally {
      await workspace.cleanup();
    }
  });
});

function createManualUrlService(workspace: ReturnType<typeof createWorkspaceService>, sourceId: string) {
  return createSourceDiscoveryCaptureService({
    createId: () => sourceId,
    now: () => "2026-06-26T12:30:00.000Z",
    workspace,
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
}
