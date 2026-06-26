/**
 * Exercises source operations through the scriptable entrypoint with injected
 * dependencies only. This integration-style test proves the source flow works
 * without browser UI, live search providers, or network access.
 */
import { describe, expect, it } from "vitest";

import { runSourceCommand } from "../../src/entrypoint/source-command.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";

describe("source entrypoint integration", () => {
  it("runs discovery, manual intake, capture, retry, recovery, readiness, and approval through commands", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-source-integration",
        now: () => "2026-06-26T12:00:00.000Z"
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "entrypoint integration"
        }
      });
      const ids = ["source-discovered", "source-manual", "source-remove", "source-skip", "source-fallback"];
      const dependencies = {
        createId: () => ids.shift() ?? "source-extra",
        now: () => "2026-06-26T12:30:00.000Z",
        workspace: workspaceService,
        providerConfiguration: {
          loadSelections: async () => ({
            discovery: "brave-search" as const,
            tts: "local-tts" as const
          }),
          selectProvider: async () => {
            throw new Error("not used by this test");
          },
          validateConfiguration: async () => ({
            providers: [
              {
                providerId: "brave-search" as const,
                stage: "discovery" as const,
                configured: true,
                requiredSettings: [],
                issues: []
              }
            ]
          })
        },
        discovery: {
          discover: async () => [
            {
              url: "https://example.com/discovered",
              title: "Discovered Source"
            }
          ]
        },
        fetcher: {
          fetch: async (input: { readonly url: string }) => {
            if (input.url.includes("manual")) {
              throw new Error("temporary manual failure");
            }
            return {
              finalUrl: input.url,
              html: "<article>Entrypoint source text with enough detail.</article>",
              fetchedAt: "2026-06-26T12:31:00.000Z"
            };
          }
        },
        extractor: {
          extract: async () => ({
            text: "Entrypoint source text with enough detail.",
            title: "Entrypoint Source"
          })
        }
      };

      await expect(
        runSourceCommand({
          command: "discover",
          dependencies,
          projectId: project.projectId
        })
      ).resolves.toEqual(expect.objectContaining({ ok: true, code: "sources-discovered" }));
      await runSourceCommand({ command: "add-url", dependencies, projectId: project.projectId, url: "https://example.com/manual" });
      await runSourceCommand({ command: "add-url", dependencies, projectId: project.projectId, url: "https://example.com/remove" });
      await runSourceCommand({ command: "add-url", dependencies, projectId: project.projectId, url: "https://example.com/skip" });
      await runSourceCommand({ command: "add-url", dependencies, projectId: project.projectId, url: "https://example.com/fallback" });
      await expect(
        runSourceCommand({
          command: "capture",
          dependencies,
          projectId: project.projectId
        })
      ).resolves.toEqual(expect.objectContaining({ ok: true, code: "sources-captured" }));
      await expect(
        runSourceCommand({
          command: "retry",
          dependencies: {
            ...dependencies,
            fetcher: {
              fetch: async (input: { readonly url: string }) => ({
                finalUrl: input.url,
                html: "<article>Recovered source text with enough detail.</article>",
                fetchedAt: "2026-06-26T12:40:00.000Z"
              })
            }
          },
          projectId: project.projectId,
          sourceId: "source-manual"
        })
      ).resolves.toEqual(expect.objectContaining({ ok: true, code: "source-retried" }));
      await runSourceCommand({ command: "remove", dependencies, projectId: project.projectId, sourceId: "source-remove" });
      await runSourceCommand({
        command: "continue-without-source",
        dependencies,
        projectId: project.projectId,
        sourceId: "source-skip"
      });
      await runSourceCommand({
        command: "attach-text",
        dependencies,
        projectId: project.projectId,
        sourceId: "source-fallback",
        text: "Fallback entrypoint source text with enough detail."
      });
      await runSourceCommand({
        command: "mark-issue",
        dependencies,
        projectId: project.projectId,
        sourceId: "source-discovered",
        status: "low-quality",
        message: "Operator marked low quality."
      });

      await expect(
        runSourceCommand({ command: "approve-readiness", dependencies, projectId: project.projectId, approver: "test" })
      ).resolves.toEqual(expect.objectContaining({ ok: true, code: "source-readiness-approved" }));
      await expect(runSourceCommand({ command: "readiness", dependencies, projectId: project.projectId })).resolves.toEqual(
        expect.objectContaining({
          ok: true,
          code: "source-readiness-read",
          data: expect.objectContaining({
            readiness: expect.objectContaining({
              ready: expect.arrayContaining(["source-manual", "source-fallback"]),
              removed: ["source-remove"],
              skipped: ["source-skip"],
              lowQuality: ["source-discovered"],
              approval: expect.objectContaining({
                status: "approved"
              })
            })
          })
        })
      );
    } finally {
      await workspace.cleanup();
    }
  });
});
