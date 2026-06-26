/**
 * Verifies the source discovery and capture service factory boundary. These
 * tests do not own discovery or capture behavior; they protect dependency
 * injection so later tests can run without live providers, network, or browser
 * automation.
 */
import { describe, expect, it } from "vitest";

import { createSourceDiscoveryCaptureService } from "../../src/sources/source-discovery-capture-service.js";
import type {
  SourceDiscoveryCaptureDependencies,
  SourceDiscoveryProvider,
  SourceExtractor,
  SourceFetcher,
  SourceScreenshotter
} from "../../src/sources/source-discovery-capture-service.js";

describe("source discovery capture service foundation", () => {
  it("constructs a source service with injected workspace, provider, discovery, fetch, extraction, and screenshot dependencies", () => {
    const dependencies: SourceDiscoveryCaptureDependencies = {
      createId: () => "source-1",
      now: () => "2026-06-26T12:00:00.000Z",
      workspace: {
        capability: "project-workspace-manifest"
      },
      providerConfiguration: {
        loadSelections: async () => ({
          discovery: "brave-search",
          tts: "local-tts"
        }),
        selectProvider: async () => {
          throw new Error("not used by this test");
        },
        validateConfiguration: async () => ({
          providers: []
        })
      },
      discovery: {
        discover: async () => []
      } satisfies SourceDiscoveryProvider,
      fetcher: {
        fetch: async () => ({
          finalUrl: "https://example.com/article",
          html: "<article>Readable text</article>",
          fetchedAt: "2026-06-26T12:00:00.000Z"
        })
      } satisfies SourceFetcher,
      extractor: {
        extract: async () => ({
          text: "Readable text",
          title: "Example Article"
        })
      } satisfies SourceExtractor,
      screenshotter: {
        capture: async () => ({
          contentType: "image/png",
          data: new Uint8Array([1, 2, 3])
        })
      } satisfies SourceScreenshotter
    };

    const service = createSourceDiscoveryCaptureService(dependencies);

    expect(service.capability).toBe("source-discovery-capture");
    expect(service.dependencies.now()).toBe("2026-06-26T12:00:00.000Z");
    expect(service.dependencies.createId()).toBe("source-1");
    expect(typeof service.discoverSources).toBe("function");
    expect(typeof service.addManualUrl).toBe("function");
    expect(typeof service.captureSources).toBe("function");
    expect(typeof service.retrySource).toBe("function");
    expect(typeof service.removeSource).toBe("function");
    expect(typeof service.markIssue).toBe("function");
    expect(typeof service.attachFallback).toBe("function");
    expect(typeof service.continueWithoutSource).toBe("function");
    expect(typeof service.readReadiness).toBe("function");
    expect(typeof service.approveReadiness).toBe("function");
  });
});
