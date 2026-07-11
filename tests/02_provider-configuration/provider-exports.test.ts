/**
 * Verifies package entry point exports for provider configuration APIs. This
 * keeps provider capabilities public without changing workspace manifest API
 * contracts.
 */
import { describe, expect, it } from "vitest";

import {
  createProviderConfigurationService,
  createProviderRegistry,
  runProviderCommand,
  workspaceManifestFileName
} from "../../src/index.js";

describe("provider package exports", () => {
  it("exports provider APIs without changing workspace manifest APIs", async () => {
    expect(workspaceManifestFileName).toBe("project.json");
    expect(createProviderRegistry().listProviders({ stage: "discovery" })).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: "brave-search"
        })
      ])
    );
    await expect(createProviderConfigurationService().loadSelections()).resolves.toEqual({
      discovery: "brave-search",
      tts: "kokoro-local"
    });
    await expect(runProviderCommand({ command: "read-selections" })).resolves.toEqual(
      expect.objectContaining({
        ok: true,
        code: "selections-read"
      })
    );
  });
});
