/**
 * Verifies failed and partial capture states through the public source service.
 * These tests mock only source boundary failures while asserting source records
 * preserve recoverable issue state for later operator actions.
 */
import { describe, expect, it } from "vitest";

import { createProviderConfigurationService } from "../../src/providers/provider-configuration-service.js";
import { createSourceDiscoveryCaptureService } from "../../src/sources/source-discovery-capture-service.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";

describe("source capture issue states", () => {
  it("marks fetch failures as failed with recovery actions", async () => {
    const fixture = await createPendingSourceFixture("project-fetch-failure", "source-fetch-failure", {
      fetcher: {
        fetch: async () => {
          throw new Error("network unavailable");
        }
      }
    });
    try {
      const result = await fixture.service.captureSources({
        projectId: fixture.projectId
      });

      expect(result.status).toBe("captured");
      if (result.status !== "captured") {
        throw new Error("expected capture operation to return source states");
      }
      expect(result.sources[0]).toEqual(
        expect.objectContaining({
          status: "failed",
          issues: [
            expect.objectContaining({
              code: "failed",
              message: "network unavailable",
              actions: ["retry", "remove", "paste-text", "attach-screenshot", "continue-without-source"]
            })
          ]
        })
      );
    } finally {
      await fixture.cleanup();
    }
  });

  it("retains fetch metadata when readable extraction fails", async () => {
    const fixture = await createPendingSourceFixture("project-extract-failure", "source-extract-failure", {
      extractor: {
        extract: async () => {
          throw new Error("readable text missing");
        }
      }
    });
    try {
      const result = await fixture.service.captureSources({
        projectId: fixture.projectId
      });

      expect(result.status).toBe("captured");
      if (result.status !== "captured") {
        throw new Error("expected capture operation to return source states");
      }
      expect(result.sources[0]).toEqual(
        expect.objectContaining({
          status: "partial",
          attribution: expect.objectContaining({
            resolvedUrl: "https://example.com/resolved",
            fetchedAt: "2026-06-26T12:31:00.000Z"
          }),
          issues: [
            expect.objectContaining({
              code: "partial",
              message: "readable text missing"
            })
          ]
        })
      );
    } finally {
      await fixture.cleanup();
    }
  });

  it("keeps readable content when screenshot capture fails", async () => {
    const fixture = await createPendingSourceFixture("project-screenshot-failure", "source-screenshot-failure", {
      screenshotter: {
        capture: async () => {
          throw new Error("screenshot unavailable");
        }
      }
    });
    try {
      const result = await fixture.service.captureSources({
        projectId: fixture.projectId
      });

      expect(result.status).toBe("captured");
      if (result.status !== "captured") {
        throw new Error("expected capture operation to return source states");
      }
      expect(result.sources[0]).toEqual(
        expect.objectContaining({
          status: "partial",
          artifacts: expect.arrayContaining([
            expect.objectContaining({
              kind: "content"
            }),
            expect.objectContaining({
              kind: "metadata"
            })
          ]),
          issues: [
            expect.objectContaining({
              code: "partial",
              message: "screenshot unavailable"
            })
          ]
        })
      );
    } finally {
      await fixture.cleanup();
    }
  });

  it("records blocked, paywalled, and low-quality capture states", async () => {
    const blocked = await createPendingSourceFixture("project-blocked", "source-blocked", {
      fetcher: {
        fetch: async () => {
          throw Object.assign(new Error("automation blocked"), { sourceStatus: "blocked" });
        }
      }
    });
    const paywalled = await createPendingSourceFixture("project-paywalled", "source-paywalled", {
      fetcher: {
        fetch: async () => {
          throw Object.assign(new Error("subscription required"), { sourceStatus: "paywalled" });
        }
      }
    });
    const lowQuality = await createPendingSourceFixture("project-low-quality", "source-low-quality", {
      extractor: {
        extract: async () => ({
          text: "thin",
          title: "Thin Source"
        })
      }
    });
    try {
      await expectSourceStatus(blocked, "blocked", "automation blocked");
      await expectSourceStatus(paywalled, "paywalled", "subscription required");
      await expectSourceStatus(lowQuality, "low-quality", "Source content is too short for downstream use.");
    } finally {
      await blocked.cleanup();
      await paywalled.cleanup();
      await lowQuality.cleanup();
    }
  });
});

async function expectSourceStatus(
  fixture: Awaited<ReturnType<typeof createPendingSourceFixture>>,
  status: "blocked" | "paywalled" | "low-quality",
  message: string
): Promise<void> {
  const result = await fixture.service.captureSources({
    projectId: fixture.projectId
  });
  expect(result.status).toBe("captured");
  if (result.status !== "captured") {
    throw new Error("expected capture operation to return source states");
  }
  expect(result.sources[0]).toEqual(
    expect.objectContaining({
      status,
      issues: [
        expect.objectContaining({
          code: status,
          message
        })
      ]
    })
  );
}

async function createPendingSourceFixture(
  projectId: string,
  sourceId: string,
  overrides: Partial<Parameters<typeof createSourceDiscoveryCaptureService>[0]> = {}
) {
  const workspace = await createTempWorkspace();
  const workspaceService = createWorkspaceService({
    workspaceRoot: workspace.rootPath,
    idGenerator: () => projectId,
    now: () => "2026-06-26T12:00:00.000Z"
  });
  const project = await workspaceService.createProject({
    source: {
      kind: "topic",
      value: "capture issues"
    }
  });
  const service = createSourceDiscoveryCaptureService({
    createId: () => sourceId,
    now: () => "2026-06-26T12:30:00.000Z",
    workspace: workspaceService,
    providerConfiguration: createProviderConfigurationService(),
    discovery: {
      discover: async () => []
    },
    fetcher: {
      fetch: async () => ({
        finalUrl: "https://example.com/resolved",
        html: "<article>Readable source text with enough detail.</article>",
        fetchedAt: "2026-06-26T12:31:00.000Z"
      })
    },
    extractor: {
      extract: async () => ({
        text: "Readable source text with enough detail.",
        title: "Readable Source",
        publisher: "Example Publisher"
      })
    },
    screenshotter: {
      capture: async () => ({
        contentType: "image/png",
        data: new Uint8Array([1, 2, 3])
      })
    },
    ...overrides
  });
  await service.addManualUrl({
    projectId: project.projectId,
    url: "https://example.com/article"
  });

  return {
    projectId: project.projectId,
    service,
    cleanup: workspace.cleanup
  };
}
