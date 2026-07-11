/**
 * Verifies provider registry behavior through the public provider module API.
 * These tests assert stable provider metadata without depending on storage,
 * network clients, or project workspace manifest internals.
 */
import { describe, expect, it } from "vitest";

import { createProviderRegistry } from "../../src/providers/provider-registry.js";

describe("provider registry", () => {
  it("lists discovery providers with stable IDs, stages, cost profile, and required configuration metadata", () => {
    const registry = createProviderRegistry();

    const discoveryProviders = registry.listProviders({ stage: "discovery" });

    expect(discoveryProviders).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: "brave-search",
          stage: "discovery",
          displayName: "Brave Search",
          costProfile: "paid-api",
          selectable: true,
          requiredSettings: [
            expect.objectContaining({
              name: "BRAVE_SEARCH_API_KEY",
              source: "environment",
              secret: true
            })
          ]
        }),
        expect.objectContaining({
          id: "openrouter-perplexity-sonar",
          stage: "discovery",
          displayName: "OpenRouter Perplexity/Sonar",
          costProfile: "paid-api",
          selectable: true,
          requiredSettings: [
            expect.objectContaining({
              name: "OPENROUTER_API_KEY",
              source: "environment",
              secret: true
            })
          ]
        })
      ])
    );
  });

  it("lists production, development, and legacy local TTS providers through the shared registry interface", () => {
    const registry = createProviderRegistry();

    const ttsProviders = registry.listProviders({ stage: "tts" });

    expect(ttsProviders.map((provider) => provider.id)).toEqual(["kokoro-local", "mock-tts", "local-tts"]);
  });

  it("lists a future registered provider without requiring project workspace manifest changes", () => {
    const registry = createProviderRegistry({
      providers: [
        {
          id: "future-discovery",
          stage: "discovery",
          displayName: "Future Discovery",
          costProfile: "free-local",
          selectable: true,
          renderability: "not-applicable",
          requiredSettings: []
        }
      ]
    });

    const discoveryProviders = registry.listProviders({ stage: "discovery" });

    expect(discoveryProviders).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: "future-discovery",
          stage: "discovery",
          displayName: "Future Discovery",
          costProfile: "free-local",
          selectable: true,
          requiredSettings: []
        })
      ])
    );
  });
});
