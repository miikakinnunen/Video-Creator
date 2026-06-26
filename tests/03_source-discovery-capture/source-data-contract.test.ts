/**
 * Verifies the public source data contract for source discovery and capture.
 * These tests do not own persistence or capture behavior; they protect the
 * shape later service and entrypoint tests will consume.
 */
import { describe, expect, it } from "vitest";

import { sourceCaptureStatuses, sourceCollectionSchemaVersion } from "../../src/sources/index.js";
import type {
  SourceArtifactReference,
  SourceCaptureStatus,
  SourceCollection,
  SourceIssue,
  SourceReadinessResult,
  SourceRecord
} from "../../src/sources/index.js";

describe("source data contract", () => {
  it("represents source lifecycle records, issues, artifacts, and readiness results", () => {
    const status: SourceCaptureStatus = "pending";
    const issue: SourceIssue = {
      code: "paywalled",
      message: "Source requires subscription access.",
      actions: ["retry", "remove", "paste-text", "continue-without-source"],
      recordedAt: "2026-06-26T12:00:00.000Z"
    };
    const contentReference: SourceArtifactReference = {
      artifactId: "source-content-1",
      kind: "content",
      path: "sources/content/source-1.md",
      hash: "sha256-content",
      createdAt: "2026-06-26T12:00:00.000Z"
    };
    const record: SourceRecord = {
      sourceId: "source-1",
      url: "https://example.com/article",
      normalizedUrl: "https://example.com/article",
      title: "Example Article",
      origin: {
        kind: "manual"
      },
      status,
      issues: [issue],
      artifacts: [contentReference],
      createdAt: "2026-06-26T12:00:00.000Z",
      updatedAt: "2026-06-26T12:00:00.000Z"
    };
    const collection: SourceCollection = {
      schemaVersion: 1,
      projectId: "project-test",
      sources: {
        [record.sourceId]: record
      },
      createdAt: "2026-06-26T12:00:00.000Z",
      updatedAt: "2026-06-26T12:00:00.000Z"
    };
    const readiness: SourceReadinessResult = {
      ready: [],
      partial: [],
      failed: [],
      skipped: [],
      removed: [],
      duplicate: [],
      lowQuality: [],
      paywalled: ["source-1"],
      blocked: [],
      activeSourceIds: ["source-1"],
      issueBuckets: {
        paywalled: ["source-1"]
      },
      approval: {
        status: "missing"
      }
    };

    expect(sourceCollectionSchemaVersion).toBe(1);
    expect(sourceCaptureStatuses).toContain("paywalled");
    expect(collection.sources["source-1"]).toEqual(record);
    expect(readiness.paywalled).toEqual(["source-1"]);
  });
});
