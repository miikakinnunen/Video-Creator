/**
 * Owns reusable source collection fixture builders for tests. It does not
 * validate source collections; production source validation remains the source
 * of truth.
 */
import type { SourceCollection, SourceRecord } from "../../../src/sources/index.js";

const fixtureNow = "2026-06-26T12:00:00.000Z";

/** Overrides accepted when building a source record fixture. */
export type SourceRecordFixtureOverrides = Partial<SourceRecord>;

/**
 * Creates a valid pending source record fixture.
 *
 * @param overrides - Optional source fields to replace in the default fixture.
 * @returns A fresh source record accepted by source collection validation.
 */
export function createSourceRecordFixture(overrides: SourceRecordFixtureOverrides = {}): SourceRecord {
  return {
    sourceId: "source-1",
    url: "https://example.com/article",
    normalizedUrl: "https://example.com/article",
    title: "Example Article",
    origin: {
      kind: "manual"
    },
    status: "pending",
    issues: [],
    artifacts: [],
    createdAt: fixtureNow,
    updatedAt: fixtureNow,
    ...overrides
  };
}

/** Overrides accepted when building a source collection fixture. */
export type SourceCollectionFixtureOverrides = Partial<Omit<SourceCollection, "sources">> & {
  /** Source records to include in the collection, keyed by source ID. */
  readonly sources?: Record<string, SourceRecord>;
};

/**
 * Creates a valid source collection fixture with one pending source.
 *
 * @param overrides - Optional collection fields to replace in the default fixture.
 * @returns A fresh source collection accepted by source collection validation.
 */
export function createSourceCollectionFixture(
  overrides: SourceCollectionFixtureOverrides = {}
): SourceCollection {
  const defaultSource = createSourceRecordFixture();
  return {
    schemaVersion: 1,
    projectId: "project-test",
    sources: {
      [defaultSource.sourceId]: defaultSource
    },
    createdAt: fixtureNow,
    updatedAt: fixtureNow,
    ...overrides
  };
}
