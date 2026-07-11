/**
 * Verifies production-local TTS provider configuration through public provider
 * APIs. It does not construct narration adapters or inspect project artifacts.
 */
import { describe, expect, it } from "vitest";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { createProviderConfigurationService } from "../../src/providers/provider-configuration-service.js";
import { createProviderRegistry } from "../../src/providers/provider-registry.js";

describe("production narration provider configuration", () => {
  it("lists production Kokoro and development mock providers and defaults to Kokoro", async () => {
    const providers = createProviderRegistry().listProviders({ stage: "tts" });

    expect(providers).toEqual([
      expect.objectContaining({
        id: "kokoro-local",
        selectable: true,
        renderability: "production-audio"
      }),
      expect.objectContaining({
        id: "mock-tts",
        selectable: true,
        renderability: "development-metadata"
      }),
      expect.objectContaining({
        id: "local-tts",
        selectable: false,
        renderability: "legacy-metadata"
      })
    ]);
    await expect(createProviderConfigurationService().loadSelections()).resolves.toEqual({
      discovery: "brave-search",
      tts: "kokoro-local"
    });
  });

  it("reads the legacy local-tts selection as mock-tts without rewriting operator configuration", async () => {
    const root = await mkdtemp(join(tmpdir(), "video-creator-provider-alias-"));
    const configPath = join(root, "providers.json");
    const original = JSON.stringify({ selections: { discovery: "brave-search", tts: "local-tts" } }, null, 2);
    await writeFile(configPath, original, "utf8");

    try {
      const service = createProviderConfigurationService({ configPath });

      await expect(service.loadSelections()).resolves.toEqual({ discovery: "brave-search", tts: "mock-tts" });
      await expect(readFile(configPath, "utf8")).resolves.toBe(original);
      await expect(service.selectProvider({ stage: "tts", providerId: "local-tts" })).resolves.toMatchObject({
        status: "invalid",
        issue: { code: "provider-not-selectable" }
      });
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it("validates machine-local Kokoro settings without returning their values", async () => {
    const root = await mkdtemp(join(tmpdir(), "video-creator-provider-redaction-"));
    const configPath = join(root, "providers.json");
    await writeFile(
      configPath,
      JSON.stringify({
        selections: { discovery: "brave-search", tts: "kokoro-local" },
        settings: {
          NARRATION_PYTHON: "/home/operator/video-creator/.venv/bin/python",
          KOKORO_MODEL_PATH: "/home/operator/.cache/private/kokoro.onnx",
          KOKORO_VOICES_PATH: "/home/operator/.cache/private/voices.bin",
          KOKORO_VOICE: "af_heart"
        }
      }),
      "utf8"
    );

    try {
      const result = await createProviderConfigurationService({
        configPath,
        environment: { BRAVE_SEARCH_API_KEY: "configured-secret" }
      }).validateConfiguration();
      const kokoro = result.providers.find((provider) => provider.providerId === "kokoro-local");

      expect(kokoro).toMatchObject({
        configured: true,
        requiredSettings: [
          { settingName: "NARRATION_PYTHON", present: true },
          { settingName: "KOKORO_MODEL_PATH", present: true },
          { settingName: "KOKORO_VOICES_PATH", present: true },
          { settingName: "KOKORO_VOICE", present: true }
        ]
      });
      expect(JSON.stringify(result)).not.toContain("/home/operator");
      expect(JSON.stringify(result)).not.toContain("configured-secret");
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });
});
