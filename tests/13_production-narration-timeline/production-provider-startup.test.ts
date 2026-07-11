/**
 * Verifies production narration provider validation/factory wiring through the
 * real local startup graph. It injects runtime checks and never launches models.
 */
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { createLocalShellServerDependencies } from "../../src/backend/start.js";
import { createMockTtsProvider } from "../../src/narration/mock-tts-provider.js";
import { createProductionNarrationProviderFactory } from "../../src/narration/production-provider-factory.js";

describe("production narration provider startup", () => {
  it("surfaces actionable runtime issues through the startup-wired factory without mock fallback", async () => {
    const workspaceRoot = await mkdtemp(join(tmpdir(), "video-creator-provider-startup-"));
    const factory = createProductionNarrationProviderFactory({
      runtimeVerifier: {
        verify: async () => ({
          status: "blocked",
          issues: [
            { code: "narration-python-missing", message: "Pinned Python is missing.", remediation: "Run uv sync.", setupDocument: "docs/narration-runtime.md" },
            { code: "kokoro-model-missing", message: "Kokoro model is missing.", remediation: "Download the pinned model.", setupDocument: "docs/narration-runtime.md" },
            { code: "kokoro-voice-missing", message: "Configured voice is missing.", remediation: "Install af_heart.", setupDocument: "docs/narration-runtime.md" },
            { code: "language-tooling-missing", message: "English tooling is missing.", remediation: "Run uv sync.", setupDocument: "docs/narration-runtime.md" },
            { code: "ffprobe-missing", message: "FFprobe is missing.", remediation: "Install FFprobe.", setupDocument: "docs/narration-runtime.md" }
          ]
        })
      },
      createKokoroAdapter: () => {
        throw new Error("blocked runtime must not construct Kokoro");
      }
    });

    try {
      const dependencies = createLocalShellServerDependencies({ workspaceRoot, narrationProviderFactory: factory });
      const startupFactory = dependencies.narration?.dependencies?.providerFactory;
      expect(startupFactory).toBeDefined();
      if (startupFactory === undefined) throw new Error("startup narration provider factory is missing");

      await expect(startupFactory.create("kokoro-local")).resolves.toMatchObject({
        status: "unavailable",
        providerId: "kokoro-local",
        issues: expect.arrayContaining([
          expect.objectContaining({ code: "narration-python-missing", setupDocument: "docs/narration-runtime.md" }),
          expect.objectContaining({ code: "ffprobe-missing", remediation: expect.stringContaining("FFprobe") })
        ])
      });
      await expect(startupFactory.create("mock-tts")).resolves.toMatchObject({
        providerId: "mock-tts"
      });
      await expect(startupFactory.create("local-tts")).resolves.toMatchObject({
        status: "unavailable",
        providerId: "local-tts"
      });
    } finally {
      await rm(workspaceRoot, { recursive: true, force: true });
    }
  });

  it("constructs Kokoro only after the verifier reports every prerequisite usable", async () => {
    const adapter = createMockTtsProvider();
    const factory = createProductionNarrationProviderFactory({
      runtimeVerifier: { verify: async () => ({ status: "usable", issues: [] }) },
      createKokoroAdapter: () => ({ ...adapter, providerId: "kokoro-local" })
    });

    await expect(factory.create("kokoro-local")).resolves.toMatchObject({ providerId: "kokoro-local" });
  });
});
