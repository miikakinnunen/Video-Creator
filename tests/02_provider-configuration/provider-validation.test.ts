/**
 * Verifies provider validation through the public provider service API. These
 * tests assert structured, actionable results while avoiding real provider
 * network calls and never exposing configured secret values.
 */
import { describe, expect, it } from "vitest";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { createProviderConfigurationService } from "../../src/providers/provider-configuration-service.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";

describe("provider validation", () => {
  it("reports Brave Search as configured when its required credential is present", async () => {
    const service = createProviderConfigurationService({
      environment: {
        BRAVE_SEARCH_API_KEY: "brave-secret"
      }
    });

    const result = await service.validateConfiguration();

    expect(result.providers).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          providerId: "brave-search",
          stage: "discovery",
          configured: true,
          issues: []
        })
      ])
    );
  });

  it("reports an actionable missing Brave Search credential issue", async () => {
    const service = createProviderConfigurationService({ environment: {} });

    const result = await service.validateConfiguration();

    expect(result.providers).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          providerId: "brave-search",
          stage: "discovery",
          configured: false,
          issues: [
            expect.objectContaining({
              code: "missing-configuration",
              settingName: "BRAVE_SEARCH_API_KEY",
              message: expect.stringContaining("BRAVE_SEARCH_API_KEY"),
              remediationHint: expect.stringContaining("BRAVE_SEARCH_API_KEY")
            })
          ]
        })
      ])
    );
  });

  it("reports an actionable missing OpenRouter credential issue for the selected discovery provider", async () => {
    const workspace = await createTempWorkspace();
    try {
      const service = createProviderConfigurationService({
        configPath: join(workspace.rootPath, "provider-config.json"),
        environment: {}
      });
      await service.selectProvider({
        stage: "discovery",
        providerId: "openrouter-perplexity-sonar"
      });

      const result = await service.validateConfiguration();

      expect(result.providers).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            providerId: "openrouter-perplexity-sonar",
            stage: "discovery",
            configured: false,
            issues: [
              expect.objectContaining({
                code: "missing-configuration",
                settingName: "OPENROUTER_API_KEY",
                message: expect.stringContaining("OPENROUTER_API_KEY"),
                remediationHint: expect.stringContaining("OPENROUTER_API_KEY")
              })
            ]
          })
        ])
      );
    } finally {
      await workspace.cleanup();
    }
  });

  it("identifies required setting names without returning configured secret values", async () => {
    const secretValue = "brave-secret-that-must-not-appear";
    const service = createProviderConfigurationService({
      environment: {
        BRAVE_SEARCH_API_KEY: secretValue
      }
    });

    const result = await service.validateConfiguration();

    expect(JSON.stringify(result)).toContain("BRAVE_SEARCH_API_KEY");
    expect(JSON.stringify(result)).not.toContain(secretValue);
  });

  it("reports missing machine-local settings for the production Kokoro default", async () => {
    const service = createProviderConfigurationService({ environment: {} });

    const result = await service.validateConfiguration();

    expect(result.providers).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          providerId: "kokoro-local",
          stage: "tts",
          configured: false,
          requiredSettings: expect.arrayContaining([
            expect.objectContaining({ settingName: "NARRATION_PYTHON", present: false }),
            expect.objectContaining({ settingName: "KOKORO_MODEL_PATH", present: false })
          ]),
          issues: expect.arrayContaining([
            expect.objectContaining({ code: "missing-configuration", settingName: "NARRATION_PYTHON" })
          ])
        })
      ])
    );
  });

  it("loads provider settings from an external config path when environment values are absent", async () => {
    const workspace = await createTempWorkspace();
    try {
      const configPath = join(workspace.rootPath, "operator", "provider-config.json");
      await mkdir(join(workspace.rootPath, "operator"));
      await writeFile(
        configPath,
        JSON.stringify({
          settings: {
            BRAVE_SEARCH_API_KEY: "brave-secret-from-config"
          }
        }),
        "utf8"
      );
      const service = createProviderConfigurationService({
        configPath,
        environment: {}
      });

      const result = await service.validateConfiguration();

      expect(result.providers).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            providerId: "brave-search",
            configured: true,
            requiredSettings: [
              expect.objectContaining({
                settingName: "BRAVE_SEARCH_API_KEY",
                present: true,
                secret: true
              })
            ],
            issues: []
          })
        ])
      );
      expect(JSON.stringify(result)).not.toContain("brave-secret-from-config");
    } finally {
      await workspace.cleanup();
    }
  });
});
