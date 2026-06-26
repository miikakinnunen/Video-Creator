/**
 * Verifies successful source capture through the public source service. These
 * tests mock only fetch, extraction, and screenshot boundaries while asserting
 * the real project-local artifact files and source collection state.
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { createProviderConfigurationService } from "../../src/providers/provider-configuration-service.js";
import { createSourceDiscoveryCaptureService } from "../../src/sources/source-discovery-capture-service.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";

describe("source capture success", () => {
  it("stores readable content, metadata, attribution, and screenshot references for pending sources", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-capture",
        now: () => "2026-06-26T12:00:00.000Z"
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "capture success"
        }
      });
      const service = createSourceDiscoveryCaptureService({
        createId: () => "source-capture-1",
        now: () => "2026-06-26T12:30:00.000Z",
        workspace: workspaceService,
        providerConfiguration: createProviderConfigurationService(),
        discovery: {
          discover: async () => []
        },
        fetcher: {
          fetch: async () => ({
            finalUrl: "https://example.com/resolved-article",
            html: "<html><title>Resolved Article</title><article>Readable capture text.</article></html>",
            fetchedAt: "2026-06-26T12:31:00.000Z"
          })
        },
        extractor: {
          extract: async () => ({
            text: "Readable capture text.",
            title: "Resolved Article",
            publisher: "Example Publisher"
          })
        },
        screenshotter: {
          capture: async () => ({
            contentType: "image/png",
            data: new Uint8Array([137, 80, 78, 71])
          })
        }
      });
      await service.addManualUrl({
        projectId: project.projectId,
        url: "https://example.com/article"
      });

      const result = await service.captureSources({
        projectId: project.projectId,
        sourceIds: ["source-capture-1"]
      });

      expect(result.status).toBe("captured");
      if (result.status !== "captured") {
        throw new Error("expected source capture to succeed");
      }
      expect(result.sources).toEqual([
        expect.objectContaining({
          sourceId: "source-capture-1",
          status: "ready",
          attribution: {
            originalUrl: "https://example.com/article",
            resolvedUrl: "https://example.com/resolved-article",
            title: "Resolved Article",
            publisher: "Example Publisher",
            fetchedAt: "2026-06-26T12:31:00.000Z",
            origin: {
              kind: "manual"
            }
          },
          artifacts: expect.arrayContaining([
            expect.objectContaining({
              kind: "content",
              path: "sources/content/source-capture-1.md"
            }),
            expect.objectContaining({
              kind: "metadata",
              path: "sources/metadata/source-capture-1.json"
            }),
            expect.objectContaining({
              kind: "screenshot",
              path: "sources/screenshots/source-capture-1.png"
            })
          ])
        })
      ]);
      await expect(readFile(join(project.projectPath, "sources", "content", "source-capture-1.md"), "utf8")).resolves.toBe(
        "Readable capture text.\n"
      );
      await expect(
        readFile(join(project.projectPath, "sources", "metadata", "source-capture-1.json"), "utf8")
      ).resolves.toContain('"publisher": "Example Publisher"');
    } finally {
      await workspace.cleanup();
    }
  });
});
