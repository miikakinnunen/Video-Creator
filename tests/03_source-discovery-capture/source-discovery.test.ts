/**
 * Verifies source discovery behavior through the public source service. These
 * tests mock only provider, discovery, and workspace boundaries so project
 * source state is exercised through the real source collection file contract.
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { createSourceDiscoveryCaptureService } from "../../src/sources/source-discovery-capture-service.js";
import { validateSourceCollection } from "../../src/sources/source-collection.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";

describe("source discovery", () => {
  it("uses the selected discovery provider and stores pending candidate sources with provider attribution", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-discovery",
        now: () => "2026-06-26T12:00:00.000Z"
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "recent-news",
          value: "AI video tools"
        }
      });
      const service = createSourceDiscoveryCaptureService({
        createId: () => "source-1",
        now: () => "2026-06-26T12:30:00.000Z",
        workspace: workspaceService,
        providerConfiguration: {
          loadSelections: async () => ({
            discovery: "brave-search",
            tts: "local-tts"
          }),
          selectProvider: async () => {
            throw new Error("not used by this test");
          },
          validateConfiguration: async () => ({
            providers: [
              {
                providerId: "brave-search",
                stage: "discovery",
                configured: true,
                requiredSettings: [],
                issues: []
              }
            ]
          })
        },
        discovery: {
          discover: async (input) => [
            {
              url: `https://example.com/${input.providerId}/article`,
              title: input.query
            }
          ]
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

      const result = await service.discoverSources({
        projectId: project.projectId,
        query: "AI video tools"
      });

      expect(result.status).toBe("discovered");
      if (result.status !== "discovered") {
        throw new Error("expected discovery to succeed");
      }
      expect(result.sources).toEqual([
        expect.objectContaining({
          sourceId: "source-1",
          status: "pending",
          title: "AI video tools",
          origin: {
            kind: "provider",
            providerId: "brave-search",
            query: "AI video tools"
          }
        })
      ]);
    } finally {
      await workspace.cleanup();
    }
  });

  it("returns a provider issue without adding sources when selected discovery provider is not configured", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-provider-invalid",
        now: () => "2026-06-26T12:00:00.000Z"
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "provider validation"
        }
      });
      const service = createSourceDiscoveryCaptureService({
        createId: () => "source-should-not-exist",
        now: () => "2026-06-26T12:30:00.000Z",
        workspace: workspaceService,
        providerConfiguration: {
          loadSelections: async () => ({
            discovery: "brave-search",
            tts: "local-tts"
          }),
          selectProvider: async () => {
            throw new Error("not used by this test");
          },
          validateConfiguration: async () => ({
            providers: [
              {
                providerId: "brave-search",
                stage: "discovery",
                configured: false,
                requiredSettings: [
                  {
                    settingName: "BRAVE_SEARCH_API_KEY",
                    present: false,
                    secret: true
                  }
                ],
                issues: [
                  {
                    code: "missing-configuration",
                    settingName: "BRAVE_SEARCH_API_KEY",
                    message: "Missing required provider setting BRAVE_SEARCH_API_KEY.",
                    remediationHint: "Set BRAVE_SEARCH_API_KEY before discovery."
                  }
                ]
              }
            ]
          })
        },
        discovery: {
          discover: async () => {
            throw new Error("discovery should not run");
          }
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

      const result = await service.discoverSources({
        projectId: project.projectId,
        query: "provider validation"
      });

      expect(result).toEqual(
        expect.objectContaining({
          status: "provider-invalid",
          providerId: "brave-search"
        })
      );
      const persisted = validateSourceCollection(
        JSON.parse(await readFile(join(project.projectPath, "sources", "source-list.json"), "utf8"))
      );
      expect(persisted).toEqual(
        expect.objectContaining({
          valid: true,
          collection: expect.objectContaining({
            sources: {}
          })
        })
      );
    } finally {
      await workspace.cleanup();
    }
  });

  it("preserves existing sources when discovery provider execution fails", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-discovery-failure",
        now: () => "2026-06-26T12:00:00.000Z"
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "failure preservation"
        }
      });
      const service = createSourceDiscoveryCaptureService({
        createId: () => "source-existing",
        now: () => "2026-06-26T12:30:00.000Z",
        workspace: workspaceService,
        providerConfiguration: {
          loadSelections: async () => ({
            discovery: "brave-search",
            tts: "local-tts"
          }),
          selectProvider: async () => {
            throw new Error("not used by this test");
          },
          validateConfiguration: async () => ({
            providers: [
              {
                providerId: "brave-search",
                stage: "discovery",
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
              url: "https://example.com/existing",
              title: "Existing"
            }
          ]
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
      await service.discoverSources({
        projectId: project.projectId,
        query: "failure preservation"
      });
      const sourceListPath = join(project.projectPath, "sources", "source-list.json");
      const beforeFailure = await readFile(sourceListPath, "utf8");
      const failingService = createSourceDiscoveryCaptureService({
        ...service.dependencies,
        createId: () => "source-new",
        discovery: {
          discover: async () => {
            throw new Error("provider unavailable");
          }
        }
      });

      const result = await failingService.discoverSources({
        projectId: project.projectId,
        query: "failure preservation"
      });

      expect(result).toEqual({
        status: "discovery-failed",
        providerId: "brave-search",
        message: "provider unavailable"
      });
      await expect(readFile(sourceListPath, "utf8")).resolves.toBe(beforeFailure);
    } finally {
      await workspace.cleanup();
    }
  });
});
