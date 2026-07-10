/**
 * Verifies runtime validation and stable serialization for source collection
 * artifacts. These tests do not own filesystem persistence; they protect the
 * project-local JSON contract that services will later read and write.
 */
import { describe, expect, it } from "vitest";

import {
  hashSourceCollection,
  hashSourceCollectionContent,
  serializeSourceCollection,
  validateSourceCollection
} from "../../src/sources/source-collection.js";
import type { SourceCollection } from "../../src/sources/index.js";

describe("source collection runtime validation", () => {
  it("validates supported source collections and rejects invalid lifecycle state", () => {
    const collection: SourceCollection = {
      schemaVersion: 1,
      projectId: "project-test",
      sources: {
        "source-1": {
          sourceId: "source-1",
          url: "https://example.com/article",
          normalizedUrl: "https://example.com/article",
          origin: {
            kind: "manual"
          },
          status: "pending",
          issues: [],
          artifacts: [],
          createdAt: "2026-06-26T12:00:00.000Z",
          updatedAt: "2026-06-26T12:00:00.000Z"
        }
      },
      createdAt: "2026-06-26T12:00:00.000Z",
      updatedAt: "2026-06-26T12:00:00.000Z"
    };

    expect(validateSourceCollection(collection)).toEqual({
      valid: true,
      collection
    });
    expect(serializeSourceCollection(collection)).toContain('"source-1"');
    expect(hashSourceCollection(collection)).toMatch(/^sha256:/);
    expect(
      hashSourceCollectionContent({
        ...collection,
        approval: {
          status: "approved",
          collectionHash: "sha256:approved-snapshot",
          approver: "operator",
          approvedAt: "2026-06-26T12:30:00.000Z"
        }
      })
    ).toBe(hashSourceCollectionContent(collection));
    expect(
      validateSourceCollection({
        ...collection,
        sources: {
          "source-1": {
            ...collection.sources["source-1"],
            status: "unknown"
          }
        }
      })
    ).toEqual(
      expect.objectContaining({
        valid: false,
        issues: expect.arrayContaining(["sources.source-1.status must be a supported source status"])
      })
    );
  });
});
