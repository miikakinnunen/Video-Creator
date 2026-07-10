/**
 * Verifies local backend startup wiring for the source workflow. These tests
 * exercise the production dependency factory without opening a listening HTTP
 * server.
 */
import { describe, expect, it } from "vitest";

import { createLocalShellServerDependencies } from "../../src/backend/start.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";

describe("local source workflow startup", () => {
  it("constructs a real source service that can read readiness for a local project", async () => {
    const workspace = await createTempWorkspace();
    try {
      const dependencies = createLocalShellServerDependencies({
        workspaceRoot: workspace.rootPath,
        createId: () => "local-source-project",
        now: () => "2026-07-07T16:45:00.000Z"
      });
      const project = await dependencies.workspace.createProject?.({
        source: {
          kind: "topic",
          value: "local runtime source workflow"
        }
      });
      if (project === undefined) {
        throw new Error("expected startup workspace dependency to support project creation");
      }

      await expect(dependencies.sources?.readReadiness?.({ projectId: project.projectId })).resolves.toEqual({
        status: "ready",
        readiness: expect.objectContaining({
          activeSourceIds: [],
          approval: {
            status: "missing"
          }
        })
      });
    } finally {
      await workspace.cleanup();
    }
  });

  it("returns missing Brave Search configuration from local startup without calling discovery fetch", async () => {
    const workspace = await createTempWorkspace();
    try {
      const dependencies = createLocalShellServerDependencies({
        workspaceRoot: workspace.rootPath,
        environment: {},
        createId: () => "local-source-project",
        now: () => "2026-07-07T16:45:00.000Z",
        fetch: async () => {
          throw new Error("Brave Search fetch should not run without BRAVE_SEARCH_API_KEY");
        }
      });
      const project = await dependencies.workspace.createProject?.({
        source: {
          kind: "topic",
          value: "local runtime source workflow"
        }
      });
      if (project === undefined) {
        throw new Error("expected startup workspace dependency to support project creation");
      }

      await expect(dependencies.sources?.discoverSources?.({ projectId: project.projectId })).resolves.toEqual({
        status: "provider-invalid",
        providerId: "brave-search",
        issues: [
          {
            code: "failed",
            message: "Missing required provider setting BRAVE_SEARCH_API_KEY.",
            actions: ["retry"],
            recordedAt: "2026-07-07T16:45:00.000Z"
          }
        ]
      });
    } finally {
      await workspace.cleanup();
    }
  });

  it("wires artifact source validation to the real startup source collection", async () => {
    const workspace = await createTempWorkspace();
    try {
      const dependencies = createLocalShellServerDependencies({
        workspaceRoot: workspace.rootPath,
        createId: (() => {
          const ids = ["local-source-project", "source-startup-artifact"];
          return () => ids.shift() ?? "artifact-startup";
        })(),
        now: () => "2026-07-07T16:45:00.000Z"
      });
      const project = await dependencies.workspace.createProject?.({
        source: {
          kind: "topic",
          value: "startup artifact source wiring"
        }
      });
      if (project === undefined) {
        throw new Error("expected startup workspace dependency to support project creation");
      }

      await dependencies.sources?.addManualUrl?.({
        projectId: project.projectId,
        url: "https://example.com/artifact-source"
      });
      await dependencies.sources?.approveReadiness?.({
        projectId: project.projectId,
        approver: "local-operator"
      });

      if (dependencies.artifacts?.dependencies === undefined) {
        throw new Error("expected startup artifacts dependency to expose source collection reader");
      }
      const sourceState = await dependencies.artifacts?.dependencies.sourceCollectionReader.read({ projectId: project.projectId });

      expect(sourceState).toEqual(
        expect.objectContaining({
          status: "read",
          sourceIds: ["local-source-project"],
          sourceCollectionHash: expect.stringMatching(/^sha256:/),
          approvedSourceCollectionHash: expect.stringMatching(/^sha256:/)
        })
      );
      if (sourceState.status !== "read") {
        throw new Error("expected startup artifact source state to be readable");
      }
      expect(sourceState.sourceCollectionHash).toBe(sourceState.approvedSourceCollectionHash);
    } finally {
      await workspace.cleanup();
    }
  });

  it("captures a manually added source through startup runtime adapters without a screenshotter", async () => {
    const workspace = await createTempWorkspace();
    try {
      const dependencies = createLocalShellServerDependencies({
        workspaceRoot: workspace.rootPath,
        createId: (() => {
          const ids = ["local-source-project", "source-startup-capture"];
          return () => ids.shift() ?? "artifact-startup-capture";
        })(),
        now: () => "2026-07-07T16:45:00.000Z",
        fetch: async () => new Response(`
          <html>
            <head><title>Startup Capture</title></head>
            <body><article>Readable startup capture text with enough detail for downstream use.</article></body>
          </html>
        `, {
          headers: {
            "content-type": "text/html"
          }
        })
      });
      const project = await dependencies.workspace.createProject?.({
        source: {
          kind: "topic",
          value: "startup capture"
        }
      });
      if (project === undefined) {
        throw new Error("expected startup workspace dependency to support project creation");
      }

      await dependencies.sources?.addManualUrl?.({
        projectId: project.projectId,
        url: "https://example.com/startup-capture"
      });

      await expect(dependencies.sources?.captureSources?.({ projectId: project.projectId })).resolves.toEqual(
        expect.objectContaining({
          status: "captured",
          sources: [
            expect.objectContaining({
              status: "ready",
              artifacts: expect.arrayContaining([
                expect.objectContaining({ kind: "content" }),
                expect.objectContaining({ kind: "metadata" })
              ])
            })
          ]
        })
      );
    } finally {
      await workspace.cleanup();
    }
  });
});
