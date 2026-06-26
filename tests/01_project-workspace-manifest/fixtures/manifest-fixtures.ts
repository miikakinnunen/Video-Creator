/**
 * Owns reusable manifest fixture builders for tests. It does not validate
 * manifests; production schema code remains the source of truth.
 */

import type { ProjectManifest } from "../../../src/schemas/manifest.js";

/** Minimal valid manifest-like fixture used before production builders exist. */
export interface ManifestFixture {
  /** Schema version represented by this fixture. */
  readonly schemaVersion: number;
  /** Stable project identity used by tests. */
  readonly projectId: string;
  /** Human-friendly project title used by tests. */
  readonly title: string;
}

/**
 * Creates a minimal manifest-shaped fixture for tests.
 *
 * @returns A fresh manifest fixture object that individual tests may extend.
 */
export function createManifestFixture(): ManifestFixture {
  return {
    schemaVersion: 1,
    projectId: "project-test",
    title: "Test Project"
  };
}

/**
 * Creates a complete version-1 manifest fixture accepted by runtime validation.
 *
 * @returns A fresh valid project manifest for workspace tests.
 */
export function createValidManifestFixture(overrides: Partial<ProjectManifest> = {}): ProjectManifest {
  const now = "2026-06-25T00:00:00.000Z";
  return {
    schemaVersion: 1,
    projectId: "project-test",
    title: "Test Project",
    source: {
      kind: "topic",
      value: "A concise test topic"
    },
    manifestVersion: 1,
    createdAt: now,
    updatedAt: now,
    stages: {
      source: {
        status: "ready",
        updatedAt: now
      }
    },
    artifacts: {},
    approvals: {},
    ...overrides
  };
}
