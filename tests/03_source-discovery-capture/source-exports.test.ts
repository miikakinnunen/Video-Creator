/**
 * Verifies package entry point exports for source discovery and capture APIs.
 * This keeps source capabilities public without changing workspace or provider
 * API contracts.
 */
import { describe, expect, it } from "vitest";

import {
  createBraveSearchDiscoveryProvider,
  createReadableSourceExtractor,
  createRuntimeSourceFetcher,
  createSourceDiscoveryCaptureService,
  runSourceCommand,
  sourceCaptureStatuses,
  sourceCollectionSchemaVersion
} from "../../src/index.js";
import type { SourceCollection, SourceRecord } from "../../src/index.js";

describe("source package exports", () => {
  it("exports source APIs and public source types from the package entry point", () => {
    const record: SourceRecord = {
      sourceId: "source-export",
      url: "https://example.com/export",
      normalizedUrl: "https://example.com/export",
      origin: {
        kind: "manual"
      },
      status: "pending",
      issues: [],
      artifacts: [],
      createdAt: "2026-06-26T12:00:00.000Z",
      updatedAt: "2026-06-26T12:00:00.000Z"
    };
    const collection: SourceCollection = {
      schemaVersion: 1,
      projectId: "project-export",
      sources: {
        [record.sourceId]: record
      },
      createdAt: "2026-06-26T12:00:00.000Z",
      updatedAt: "2026-06-26T12:00:00.000Z"
    };

    expect(sourceCollectionSchemaVersion).toBe(1);
    expect(sourceCaptureStatuses).toContain("blocked");
    expect(typeof createBraveSearchDiscoveryProvider).toBe("function");
    expect(typeof createReadableSourceExtractor).toBe("function");
    expect(typeof createRuntimeSourceFetcher).toBe("function");
    expect(typeof createSourceDiscoveryCaptureService).toBe("function");
    expect(typeof runSourceCommand).toBe("function");
    expect(collection.sources["source-export"]).toEqual(record);
  });
});
