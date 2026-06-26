/**
 * Verifies the minimal scriptable source command entrypoint. These tests do
 * not parse process argv; they protect the shared API future CLI and backend
 * callers can use without browser UI.
 */
import { describe, expect, it } from "vitest";

import { createProviderConfigurationService } from "../../src/providers/provider-configuration-service.js";
import { runSourceCommand } from "../../src/entrypoint/source-command.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";

describe("source command", () => {
  it("runs source add-url and readiness commands through injected dependencies", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-source-command",
        now: () => "2026-06-26T12:00:00.000Z"
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "source command"
        }
      });
      const dependencies = {
        createId: () => "source-command-1",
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
      };

      await expect(
        runSourceCommand({
          command: "add-url",
          dependencies,
          projectId: project.projectId,
          url: "https://example.com/command"
        })
      ).resolves.toEqual(
        expect.objectContaining({
          ok: true,
          code: "source-url-added"
        })
      );
      await expect(
        runSourceCommand({
          command: "readiness",
          dependencies,
          projectId: project.projectId
        })
      ).resolves.toEqual(
        expect.objectContaining({
          ok: true,
          code: "source-readiness-read",
          data: expect.objectContaining({
            readiness: expect.objectContaining({
              partial: ["source-command-1"]
            })
          })
        })
      );
    } finally {
      await workspace.cleanup();
    }
  });
});
