/**
 * Verifies provider selection behavior through the public provider service API.
 * These tests keep operator selections outside project manifests and use
 * temporary paths instead of any real user configuration.
 */
import { describe, expect, it } from "vitest";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { workspaceManifestFileName } from "../../src/filesystem/workspace-files.js";
import { createProviderConfigurationService } from "../../src/providers/provider-configuration-service.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";

describe("provider selection", () => {
  it("uses Brave Search for discovery and production Kokoro when no saved selection exists", async () => {
    const service = createProviderConfigurationService();

    const selections = await service.loadSelections();

    expect(selections).toEqual({
      discovery: "brave-search",
      tts: "kokoro-local"
    });
  });

  it("persists OpenRouter discovery selection outside project artifact folders and reads it back", async () => {
    const workspace = await createTempWorkspace();
    try {
      const projectPath = join(workspace.rootPath, "video-project");
      const configPath = join(workspace.rootPath, "operator-provider-config.json");
      const service = createProviderConfigurationService({ configPath });

      const result = await service.selectProvider({
        stage: "discovery",
        providerId: "openrouter-perplexity-sonar"
      });

      expect(result).toEqual({
        status: "selected",
        selections: {
          discovery: "openrouter-perplexity-sonar",
          tts: "kokoro-local"
        }
      });
      await expect(readFile(join(projectPath, "operator-provider-config.json"), "utf8")).rejects.toThrow();
      await expect(service.loadSelections()).resolves.toEqual({
        discovery: "openrouter-perplexity-sonar",
        tts: "kokoro-local"
      });
    } finally {
      await workspace.cleanup();
    }
  });

  it("rejects wrong-stage and unknown selections with actionable messages while preserving the previous selection", async () => {
    const workspace = await createTempWorkspace();
    try {
      const service = createProviderConfigurationService({
        configPath: join(workspace.rootPath, "provider-config.json")
      });
      await service.selectProvider({
        stage: "discovery",
        providerId: "openrouter-perplexity-sonar"
      });

      await expect(
        service.selectProvider({
          stage: "discovery",
          providerId: "local-tts"
        })
      ).resolves.toEqual({
        status: "invalid",
        issue: expect.objectContaining({
          code: "provider-stage-mismatch",
          providerId: "local-tts",
          stage: "discovery",
          message: expect.stringContaining("tts"),
          remediationHint: expect.stringContaining("discovery")
        }),
        selections: {
          discovery: "openrouter-perplexity-sonar",
          tts: "kokoro-local"
        }
      });
      await expect(
        service.selectProvider({
          stage: "discovery",
          providerId: "missing-provider"
        })
      ).resolves.toEqual({
        status: "invalid",
        issue: expect.objectContaining({
          code: "unknown-provider",
          providerId: "missing-provider",
          stage: "discovery",
          message: expect.stringContaining("missing-provider"),
          remediationHint: expect.stringContaining("registered provider")
        }),
        selections: {
          discovery: "openrouter-perplexity-sonar",
          tts: "kokoro-local"
        }
      });
      await expect(service.loadSelections()).resolves.toEqual({
        discovery: "openrouter-perplexity-sonar",
        tts: "kokoro-local"
      });
    } finally {
      await workspace.cleanup();
    }
  });

  it("does not require provider settings or selections inside a project manifest or artifact folder", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "provider-separation",
        now: () => "2026-06-26T02:00:00.000Z"
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "Provider separation"
        }
      });
      const configPath = join(workspace.rootPath, "operator", "provider-config.json");
      const providerService = createProviderConfigurationService({ configPath });

      await providerService.selectProvider({
        stage: "discovery",
        providerId: "openrouter-perplexity-sonar"
      });
      const manifestText = await readFile(join(project.projectPath, workspaceManifestFileName), "utf8");

      expect(manifestText).not.toContain("openrouter-perplexity-sonar");
      expect(manifestText).not.toContain("BRAVE_SEARCH_API_KEY");
      expect(manifestText).not.toContain("OPENROUTER_API_KEY");
      await expect(readFile(configPath, "utf8")).resolves.toContain("openrouter-perplexity-sonar");
    } finally {
      await workspace.cleanup();
    }
  });
});
