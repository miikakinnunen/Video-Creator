/**
 * Verifies local runtime source adapters through their public factories. These
 * tests mock only external network boundaries and avoid inspecting adapter
 * internals.
 */
import { describe, expect, it, vi } from "vitest";

import {
  createBraveSearchDiscoveryProvider,
  createReadableSourceExtractor,
  createRuntimeSourceFetcher
} from "../../src/sources/runtime-adapters.js";

describe("source runtime adapters", () => {
  it("constructs a Brave Search request and parses web result candidates", async () => {
    const fetch = vi.fn(async () => new Response(JSON.stringify({
      web: {
        results: [
          {
            url: "https://example.com/article",
            title: "Example Article"
          },
          {
            url: "https://example.com/without-title"
          }
        ]
      }
    })));
    const discovery = createBraveSearchDiscoveryProvider({
      apiKey: "secret-brave-key",
      fetch
    });

    await expect(discovery.discover({ providerId: "brave-search", query: "AI video tools" })).resolves.toEqual([
      {
        url: "https://example.com/article",
        title: "Example Article"
      },
      {
        url: "https://example.com/without-title"
      }
    ]);
    expect(fetch).toHaveBeenCalledWith(
      "https://api.search.brave.com/res/v1/web/search?q=AI+video+tools",
      {
        headers: {
          Accept: "application/json",
          "X-Subscription-Token": "secret-brave-key"
        }
      }
    );
  });

  it("rejects malformed Brave Search responses with a safe message", async () => {
    const fetch = vi.fn(async () => new Response(JSON.stringify({
      query: {
        original: "AI video tools"
      }
    })));
    const discovery = createBraveSearchDiscoveryProvider({
      apiKey: "secret-brave-key",
      fetch
    });

    const failure = discovery.discover({ providerId: "brave-search", query: "AI video tools" });

    await expect(failure).rejects.toThrow("Brave Search returned an unusable discovery response.");
    await expect(failure).rejects.not.toThrow("secret-brave-key");
  });

  it("rejects failed Brave Search responses without leaking secrets or provider bodies", async () => {
    const fetch = vi.fn(async () => new Response("secret-brave-key upstream detail", { status: 401 }));
    const discovery = createBraveSearchDiscoveryProvider({
      apiKey: "secret-brave-key",
      fetch
    });
    const failure = discovery.discover({ providerId: "brave-search", query: "AI video tools" });

    await expect(failure).rejects.toThrow("Brave Search discovery failed with HTTP 401.");
    await expect(failure).rejects.not.toThrow("secret-brave-key");
    await expect(failure).rejects.not.toThrow("upstream detail");
  });

  it("rejects invalid Brave Search JSON with the same safe malformed-response message", async () => {
    const discovery = createBraveSearchDiscoveryProvider({
      apiKey: "secret-brave-key",
      fetch: async () => new Response("not-json")
    });

    await expect(discovery.discover({ providerId: "brave-search", query: "AI video tools" })).rejects.toThrow(
      "Brave Search returned an unusable discovery response."
    );
  });

  it("fetches source pages with final URL and fetched timestamp metadata", async () => {
    const fetch = vi.fn(async () => new Response("<article>Readable page</article>", {
      headers: {
        "content-type": "text/html; charset=utf-8"
      }
    }));
    const fetcher = createRuntimeSourceFetcher({
      fetch,
      now: () => "2026-07-07T16:45:00.000Z"
    });

    await expect(fetcher.fetch({ url: "https://example.com/source" })).resolves.toEqual({
      finalUrl: "https://example.com/source",
      html: "<article>Readable page</article>",
      fetchedAt: "2026-07-07T16:45:00.000Z"
    });
    expect(fetch).toHaveBeenCalledWith("https://example.com/source", {
      redirect: "follow"
    });
  });

  it("rejects unsuccessful source fetch responses with recoverable messages", async () => {
    const fetcher = createRuntimeSourceFetcher({
      fetch: async () => new Response("not found", { status: 404 }),
      now: () => "2026-07-07T16:45:00.000Z"
    });

    await expect(fetcher.fetch({ url: "https://example.com/missing" })).rejects.toThrow(
      "Source fetch failed with HTTP 404."
    );
  });

  it("rejects source fetch network failures with recoverable messages", async () => {
    const fetcher = createRuntimeSourceFetcher({
      fetch: async () => {
        throw new Error("ECONNRESET secret provider detail");
      },
      now: () => "2026-07-07T16:45:00.000Z"
    });
    const failure = fetcher.fetch({ url: "https://example.com/network-failure" });

    await expect(failure).rejects.toThrow("Source fetch failed before a response was received.");
    await expect(failure).rejects.not.toThrow("secret provider detail");
  });

  it("rejects unsupported source fetch response content types", async () => {
    const fetcher = createRuntimeSourceFetcher({
      fetch: async () => new Response("%PDF", {
        headers: {
          "content-type": "application/pdf"
        }
      }),
      now: () => "2026-07-07T16:45:00.000Z"
    });

    await expect(fetcher.fetch({ url: "https://example.com/file.pdf" })).rejects.toThrow(
      "Source fetch returned an unsupported content type."
    );
  });

  it("extracts readable source text, title, and publisher from HTML", async () => {
    const extractor = createReadableSourceExtractor();

    await expect(extractor.extract({
      url: "https://example.com/article",
      html: `
        <html>
          <head>
            <title> Example Article </title>
            <meta property="og:site_name" content="Example Publisher">
            <style>.hidden { display: none; }</style>
            <script>window.secret = true;</script>
          </head>
          <body>
            <nav>Navigation links should disappear.</nav>
            <article>
              <h1>Example Article</h1>
              <p>Readable source text with enough detail for downstream use.</p>
              <p>Additional context is normalized into plain text.</p>
            </article>
          </body>
        </html>
      `
    })).resolves.toEqual({
      title: "Example Article",
      publisher: "Example Publisher",
      text: "Example Article\nReadable source text with enough detail for downstream use.\nAdditional context is normalized into plain text."
    });
  });

  it("rejects empty or too-short readable source content", async () => {
    const extractor = createReadableSourceExtractor();

    await expect(extractor.extract({
      url: "https://example.com/thin",
      html: "<html><body><script>ignored()</script><article>Too short.</article></body></html>"
    })).rejects.toThrow("Source content is too short for downstream use.");
  });
});
