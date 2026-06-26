/**
 * Verifies source recovery actions through the public source service. These
 * tests protect explicit operator lifecycle transitions without requiring UI
 * cards or live capture dependencies.
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { createProviderConfigurationService } from "../../src/providers/provider-configuration-service.js";
import { createSourceDiscoveryCaptureService } from "../../src/sources/source-discovery-capture-service.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";

describe("source recovery actions", () => {
  it("removes sources and continues without failed sources without deleting unrelated records", async () => {
    const fixture = await createRecoveryFixture();
    try {
      const removed = await fixture.service.removeSource({
        projectId: fixture.projectId,
        sourceId: "source-remove"
      });
      const skipped = await fixture.service.continueWithoutSource({
        projectId: fixture.projectId,
        sourceId: "source-skip"
      });

      expect(removed.status).toBe("updated");
      expect(skipped.status).toBe("updated");
      if (removed.status !== "updated" || skipped.status !== "updated") {
        throw new Error("expected lifecycle updates");
      }
      expect(removed.source.status).toBe("removed");
      expect(skipped.source.status).toBe("skipped");
      expect(skipped.collection.sources["source-remove"].status).toBe("removed");
    } finally {
      await fixture.cleanup();
    }
  });

  it("stores pasted text fallback as project-local content and marks source ready", async () => {
    const fixture = await createRecoveryFixture();
    try {
      const result = await fixture.service.attachFallback({
        projectId: fixture.projectId,
        sourceId: "source-remove",
        kind: "pasted-text",
        text: "Fallback readable text with enough detail."
      });

      expect(result.status).toBe("updated");
      if (result.status !== "updated") {
        throw new Error("expected fallback update");
      }
      expect(result.source.status).toBe("ready");
      expect(result.source.artifacts).toEqual([
        expect.objectContaining({
          kind: "content",
          path: "sources/content/source-remove-fallback.md"
        })
      ]);
      await expect(readFile(join(fixture.projectPath, "sources", "content", "source-remove-fallback.md"), "utf8")).resolves.toBe(
        "Fallback readable text with enough detail.\n"
      );
    } finally {
      await fixture.cleanup();
    }
  });

  it("stores screenshot fallback and explicit issue state", async () => {
    const fixture = await createRecoveryFixture();
    try {
      const screenshot = await fixture.service.attachFallback({
        projectId: fixture.projectId,
        sourceId: "source-remove",
        kind: "screenshot",
        data: new Uint8Array([1, 2, 3])
      });
      const marked = await fixture.service.markIssue({
        projectId: fixture.projectId,
        sourceId: "source-remove",
        status: "paywalled",
        message: "Operator confirmed paywall."
      });

      expect(screenshot.status).toBe("updated");
      expect(marked.status).toBe("updated");
      if (screenshot.status !== "updated" || marked.status !== "updated") {
        throw new Error("expected fallback and issue updates");
      }
      expect(screenshot.source.artifacts).toEqual([
        expect.objectContaining({
          kind: "screenshot",
          path: "sources/screenshots/source-remove-fallback.png"
        })
      ]);
      expect(marked.source).toEqual(
        expect.objectContaining({
          status: "paywalled",
          issues: [
            expect.objectContaining({
              code: "paywalled",
              message: "Operator confirmed paywall."
            })
          ]
        })
      );
    } finally {
      await fixture.cleanup();
    }
  });
});

async function createRecoveryFixture() {
  const workspace = await createTempWorkspace();
  const workspaceService = createWorkspaceService({
    workspaceRoot: workspace.rootPath,
    idGenerator: () => "project-recovery",
    now: () => "2026-06-26T12:00:00.000Z"
  });
  const project = await workspaceService.createProject({
    source: {
      kind: "topic",
      value: "source recovery"
    }
  });
  const ids = ["source-remove", "source-skip"];
  const service = createSourceDiscoveryCaptureService({
    createId: () => ids.shift() ?? "source-extra",
    now: () => "2026-06-26T12:30:00.000Z",
    workspace: workspaceService,
    providerConfiguration: createProviderConfigurationService(),
    discovery: {
      discover: async () => []
    },
    fetcher: {
      fetch: async () => {
        throw new Error("initial failure");
      }
    },
    extractor: {
      extract: async () => {
        throw new Error("not used by this test");
      }
    }
  });
  await service.addManualUrl({
    projectId: project.projectId,
    url: "https://example.com/remove"
  });
  await service.addManualUrl({
    projectId: project.projectId,
    url: "https://example.com/skip"
  });
  await service.captureSources({
    projectId: project.projectId
  });

  return {
    projectId: project.projectId,
    projectPath: project.projectPath,
    service,
    cleanup: workspace.cleanup
  };
}
