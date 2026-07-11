/**
 * Verifies the minimal scriptable provider command entry point. These tests
 * exercise public commands without a browser UI or provider network calls.
 */
import { describe, expect, it } from "vitest";
import { join } from "node:path";

import { runProviderCommand } from "../../src/entrypoint/provider-command.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";

describe("provider command entry point", () => {
  it("lists providers, reads selections, selects providers, and validates configuration", async () => {
    const workspace = await createTempWorkspace();
    try {
      const configPath = join(workspace.rootPath, "provider-config.json");

      await expect(runProviderCommand({ command: "list-providers", stage: "discovery" })).resolves.toEqual(
        expect.objectContaining({
          ok: true,
          code: "providers-listed",
          data: expect.arrayContaining([
            expect.objectContaining({
              id: "brave-search"
            })
          ])
        })
      );
      await expect(runProviderCommand({ command: "read-selections", configPath })).resolves.toEqual(
        expect.objectContaining({
          ok: true,
          code: "selections-read",
          data: {
            discovery: "brave-search",
            tts: "kokoro-local"
          }
        })
      );
      await expect(
        runProviderCommand({
          command: "select-provider",
          configPath,
          stage: "discovery",
          providerId: "openrouter-perplexity-sonar"
        })
      ).resolves.toEqual(
        expect.objectContaining({
          ok: true,
          code: "provider-selected",
          data: expect.objectContaining({
            status: "selected"
          })
        })
      );
      await expect(runProviderCommand({ command: "validate", configPath, environment: {} })).resolves.toEqual(
        expect.objectContaining({
          ok: true,
          code: "configuration-validated",
          data: expect.objectContaining({
            providers: expect.arrayContaining([
              expect.objectContaining({
                providerId: "openrouter-perplexity-sonar",
                configured: false
              })
            ])
          })
        })
      );
    } finally {
      await workspace.cleanup();
    }
  });
});
