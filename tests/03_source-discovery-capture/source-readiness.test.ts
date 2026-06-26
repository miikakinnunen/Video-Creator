/**
 * Verifies source readiness calculations through the public source service.
 * These tests protect the AI-handoff summary contract without depending on UI
 * issue-card rendering.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { createProviderConfigurationService } from "../../src/providers/provider-configuration-service.js";
import { createSourceDiscoveryCaptureService } from "../../src/sources/source-discovery-capture-service.js";
import { serializeSourceCollection } from "../../src/sources/source-collection.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";
import { createSourceCollectionFixture, createSourceRecordFixture } from "./fixtures/source-fixtures.js";

describe("source readiness", () => {
  it("returns source IDs and issue buckets across all readiness states", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-readiness",
        now: () => "2026-06-26T12:00:00.000Z"
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "readiness"
        }
      });
      const statuses = ["ready", "partial", "failed", "skipped", "removed", "duplicate", "low-quality", "paywalled", "blocked"] as const;
      const collection = createSourceCollectionFixture({
        projectId: project.projectId,
        sources: Object.fromEntries(
          statuses.map((status) => [
            `source-${status}`,
            createSourceRecordFixture({
              sourceId: `source-${status}`,
              url: `https://example.com/${status}`,
              normalizedUrl: `https://example.com/${status}`,
              status,
              issues:
                status === "ready"
                  ? []
                  : [
                      {
                        code: status,
                        message: `${status} issue`,
                        actions: [],
                        recordedAt: "2026-06-26T12:00:00.000Z"
                      }
                    ]
            })
          ])
        )
      });
      await mkdir(join(project.projectPath, "sources"), { recursive: true });
      await writeFile(join(project.projectPath, "sources", "source-list.json"), serializeSourceCollection(collection), "utf8");
      const service = createSourceDiscoveryCaptureService({
        createId: () => "unused",
        now: () => "2026-06-26T12:30:00.000Z",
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

      const readiness = await service.readReadiness({
        projectId: project.projectId
      });

      expect(readiness.status).toBe("ready");
      if (readiness.status !== "ready") {
        throw new Error("expected readiness result");
      }
      expect(readiness.readiness).toEqual(
        expect.objectContaining({
          ready: ["source-ready"],
          partial: ["source-partial"],
          failed: ["source-failed"],
          skipped: ["source-skipped"],
          removed: ["source-removed"],
          duplicate: ["source-duplicate"],
          lowQuality: ["source-low-quality"],
          paywalled: ["source-paywalled"],
          blocked: ["source-blocked"],
          activeSourceIds: [
            "source-ready",
            "source-partial",
            "source-failed",
            "source-duplicate",
            "source-low-quality",
            "source-paywalled",
            "source-blocked"
          ],
          issueBuckets: expect.objectContaining({
            failed: ["source-failed"],
            paywalled: ["source-paywalled"]
          })
        })
      );
    } finally {
      await workspace.cleanup();
    }
  });
});
