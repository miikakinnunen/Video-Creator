/**
 * Verifies source retry behavior through the public source service. These tests
 * protect per-source replacement so retrying failed sources does not recapture
 * or downgrade unrelated ready sources.
 */
import { describe, expect, it } from "vitest";

import { createProviderConfigurationService } from "../../src/providers/provider-configuration-service.js";
import { createSourceDiscoveryCaptureService } from "../../src/sources/source-discovery-capture-service.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";

describe("source retry", () => {
  it("retries one failed source without changing unrelated ready sources", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-retry",
        now: () => "2026-06-26T12:00:00.000Z"
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "retry source"
        }
      });
      const sourceIds = ["source-ready", "source-failed"];
      const initialService = createSourceDiscoveryCaptureService({
        createId: () => sourceIds.shift() ?? "source-extra",
        now: () => "2026-06-26T12:30:00.000Z",
        workspace: workspaceService,
        providerConfiguration: createProviderConfigurationService(),
        discovery: {
          discover: async () => []
        },
        fetcher: {
          fetch: async (input) => {
            if (input.url.includes("failed")) {
              throw new Error("temporary failure");
            }
            return {
              finalUrl: input.url,
              html: "<article>Ready source text with enough detail.</article>",
              fetchedAt: "2026-06-26T12:31:00.000Z"
            };
          }
        },
        extractor: {
          extract: async () => ({
            text: "Ready source text with enough detail.",
            title: "Ready Source"
          })
        }
      });
      await initialService.addManualUrl({
        projectId: project.projectId,
        url: "https://example.com/ready"
      });
      await initialService.addManualUrl({
        projectId: project.projectId,
        url: "https://example.com/failed"
      });
      const initialCapture = await initialService.captureSources({
        projectId: project.projectId
      });
      expect(initialCapture.status).toBe("captured");
      if (initialCapture.status !== "captured") {
        throw new Error("expected initial capture result");
      }
      const readyBeforeRetry = initialCapture.collection.sources["source-ready"];

      const retryService = createSourceDiscoveryCaptureService({
        ...initialService.dependencies,
        now: () => "2026-06-26T13:00:00.000Z",
        fetcher: {
          fetch: async (input) => ({
            finalUrl: input.url,
            html: "<article>Recovered source text with enough detail.</article>",
            fetchedAt: "2026-06-26T13:01:00.000Z"
          })
        },
        extractor: {
          extract: async () => ({
            text: "Recovered source text with enough detail.",
            title: "Recovered Source"
          })
        }
      });

      const retry = await retryService.retrySource({
        projectId: project.projectId,
        sourceId: "source-failed"
      });

      expect(retry.status).toBe("retried");
      if (retry.status !== "retried") {
        throw new Error("expected retry result");
      }
      expect(retry.source).toEqual(
        expect.objectContaining({
          sourceId: "source-failed",
          status: "ready",
          title: "Recovered Source",
          captureAttempts: [
            {
              attemptedAt: "2026-06-26T13:00:00.000Z"
            }
          ]
        })
      );
      expect(retry.collection.sources["source-ready"]).toEqual(readyBeforeRetry);
    } finally {
      await workspace.cleanup();
    }
  });
});
