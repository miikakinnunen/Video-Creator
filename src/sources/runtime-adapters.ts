/**
 * Owns local runtime adapter implementations for source discovery and capture.
 * It does not validate provider selections, persist source records, or register
 * project artifacts; the source service owns that orchestration.
 */
import type { SourceDiscoveryProvider, SourceExtractor, SourceFetcher } from "./source-discovery-capture-service.js";

/** Fetch-compatible function used by runtime adapters. */
export type RuntimeFetch = (url: string, init?: RequestInit) => Promise<Response>;

/** Options required to construct the Brave Search discovery adapter. */
export interface BraveSearchDiscoveryProviderOptions {
  /** Brave Search API key supplied by provider configuration or startup. */
  readonly apiKey: string;
  /** Fetch implementation used to call the external Brave Search API. */
  readonly fetch: RuntimeFetch;
}

/** Options required to construct the runtime page fetch adapter. */
export interface RuntimeSourceFetcherOptions {
  /** Fetch implementation used to retrieve source page content. */
  readonly fetch: RuntimeFetch;
  /** Supplies ISO timestamps for captured fetch metadata. */
  readonly now: () => string;
}

/**
 * Creates a Brave Search-backed source discovery provider.
 *
 * @param options - API key and fetch dependency used for external discovery.
 * @returns Source discovery provider that emits candidate URLs and titles.
 */
export function createBraveSearchDiscoveryProvider(options: BraveSearchDiscoveryProviderOptions): SourceDiscoveryProvider {
  return {
    async discover(input) {
      const url = new URL("https://api.search.brave.com/res/v1/web/search");
      url.searchParams.set("q", input.query);
      const response = await options.fetch(url.toString(), {
        headers: {
          Accept: "application/json",
          "X-Subscription-Token": options.apiKey
        }
      });
      if (!response.ok) {
        throw new Error(`Brave Search discovery failed with HTTP ${response.status}.`);
      }
      const parsed = await parseBraveSearchResponse(response);
      return parsed.web.results.map((result) => ({
        url: result.url,
        ...(result.title === undefined ? {} : { title: result.title })
      }));
    }
  };
}

/**
 * Creates a runtime source page fetcher backed by a Fetch API implementation.
 *
 * @param options - Fetch and timestamp dependencies used for page retrieval.
 * @returns Source fetcher that captures raw body text and fetch metadata.
 */
export function createRuntimeSourceFetcher(options: RuntimeSourceFetcherOptions): SourceFetcher {
  return {
    async fetch(input) {
      const response = await fetchSourceResponse(options.fetch, input.url);
      if (!response.ok) {
        throw new Error(`Source fetch failed with HTTP ${response.status}.`);
      }
      const contentType = response.headers.get("content-type") ?? "";
      if (!isSupportedPageContentType(contentType)) {
        throw new Error("Source fetch returned an unsupported content type.");
      }

      return {
        finalUrl: response.url === "" ? input.url : response.url,
        html: await response.text(),
        fetchedAt: options.now()
      };
    }
  };
}

/**
 * Creates a conservative readable-text extractor for fetched source pages.
 *
 * @returns Source extractor that emits plain text plus obvious title metadata.
 */
export function createReadableSourceExtractor(): SourceExtractor {
  return {
    async extract(input) {
      const title = firstNonEmpty([
        extractMetaContent(input.html, "property", "og:title"),
        extractTagText(input.html, "title")
      ]);
      const publisher = firstNonEmpty([
        extractMetaContent(input.html, "property", "og:site_name"),
        extractMetaContent(input.html, "name", "application-name"),
        hostFromUrl(input.url)
      ]);
      const contentHtml = extractFirstTagHtml(input.html, "article") ?? extractFirstTagHtml(input.html, "main") ?? input.html;
      const text = normalizeExtractedText(htmlToText(stripNonContentHtml(contentHtml)));
      if (text.length < minimumReadableTextLength) {
        throw new Error("Source content is too short for downstream use.");
      }

      return {
        text,
        ...(title === undefined ? {} : { title }),
        ...(publisher === undefined ? {} : { publisher })
      };
    }
  };
}

/** Minimum useful readable character count accepted by local extraction. */
const minimumReadableTextLength = 40;

function stripNonContentHtml(html: string): string {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<nav\b[^>]*>[\s\S]*?<\/nav>/gi, " ")
    .replace(/<header\b[^>]*>[\s\S]*?<\/header>/gi, " ")
    .replace(/<footer\b[^>]*>[\s\S]*?<\/footer>/gi, " ")
    .replace(/<aside\b[^>]*>[\s\S]*?<\/aside>/gi, " ");
}

function htmlToText(html: string): string {
  return decodeHtmlEntities(
    html
      .replace(/<\/(h[1-6]|p|div|li|section|article|main|br)>/gi, "\n")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<[^>]+>/g, " ")
  );
}

function normalizeExtractedText(text: string): string {
  return text
    .split(/\n+/)
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter((line) => line.length > 0)
    .join("\n");
}

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");
}

function extractTagText(html: string, tagName: string): string | undefined {
  const match = new RegExp(`<${tagName}\\b[^>]*>([\\s\\S]*?)<\\/${tagName}>`, "i").exec(html);
  return match === null ? undefined : normalizeWhitespace(decodeHtmlEntities(match[1]));
}

function extractFirstTagHtml(html: string, tagName: string): string | undefined {
  return new RegExp(`<${tagName}\\b[^>]*>([\\s\\S]*?)<\\/${tagName}>`, "i").exec(html)?.[1];
}

function extractMetaContent(html: string, attributeName: "name" | "property", attributeValue: string): string | undefined {
  const metaPattern = new RegExp(`<meta\\b(?=[^>]*\\b${attributeName}=["']${escapeRegExp(attributeValue)}["'])([^>]*)>`, "i");
  const metaAttributes = metaPattern.exec(html)?.[1];
  const content = metaAttributes === undefined ? undefined : /\bcontent=["']([^"']+)["']/i.exec(metaAttributes)?.[1];
  return content === undefined ? undefined : normalizeWhitespace(decodeHtmlEntities(content));
}

function firstNonEmpty(values: readonly (string | undefined)[]): string | undefined {
  return values.find((value) => value !== undefined && value.trim().length > 0);
}

function normalizeWhitespace(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function hostFromUrl(url: string): string | undefined {
  try {
    return new URL(url).hostname;
  } catch {
    return undefined;
  }
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function fetchSourceResponse(fetch: RuntimeFetch, url: string): Promise<Response> {
  try {
    return await fetch(url, {
      redirect: "follow"
    });
  } catch {
    throw new Error("Source fetch failed before a response was received.");
  }
}

function isSupportedPageContentType(contentType: string): boolean {
  const normalized = contentType.toLowerCase();
  return normalized === "" || normalized.includes("text/html") || normalized.includes("text/plain");
}

async function parseBraveSearchResponse(response: Response): Promise<BraveSearchResponse> {
  let parsed: unknown;
  try {
    parsed = await response.json();
  } catch {
    throw new Error("Brave Search returned an unusable discovery response.");
  }
  if (!isBraveSearchResponse(parsed)) {
    throw new Error("Brave Search returned an unusable discovery response.");
  }

  return parsed;
}

function isBraveSearchResponse(value: unknown): value is BraveSearchResponse {
  if (!isObject(value) || !isObject(value.web) || !Array.isArray(value.web.results)) {
    return false;
  }

  return value.web.results.every(
    (result) =>
      isObject(result) &&
      typeof result.url === "string" &&
      result.url.trim().length > 0 &&
      (result.title === undefined || typeof result.title === "string")
  );
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/** Subset of the Brave Search response shape used for candidate discovery. */
interface BraveSearchResponse {
  /** Web search payload returned by Brave Search. */
  readonly web: {
    /** Search result rows that can become pending source records. */
    readonly results: readonly BraveSearchResult[];
  };
}

/** One Brave Search result row consumed by source discovery. */
interface BraveSearchResult {
  /** Candidate source URL. */
  readonly url: string;
  /** Optional result title. */
  readonly title?: string;
}
