/**
 * Verifies stable manifest serialization and hashing through the public schema
 * utilities. These tests do not depend on JSON.stringify insertion order.
 */
import { describe, expect, it } from "vitest";

import { hashManifest, serializeManifest } from "../../src/schemas/manifest-serialization.js";
import { createValidManifestFixture } from "./fixtures/manifest-fixtures.js";

describe("manifest serialization", () => {
  it("serializes equivalent manifests with stable key ordering", () => {
    const manifest = createValidManifestFixture({
      artifacts: {
        b: {
          artifactId: "b",
          stageId: "source",
          path: "b.json",
          type: "research",
          version: 1,
          hash: "sha256:b",
          createdAt: "2026-06-25T00:00:00.000Z",
          updatedAt: "2026-06-25T00:00:00.000Z"
        },
        a: {
          artifactId: "a",
          stageId: "source",
          path: "a.json",
          type: "research",
          version: 1,
          hash: "sha256:a",
          createdAt: "2026-06-25T00:00:00.000Z",
          updatedAt: "2026-06-25T00:00:00.000Z"
        }
      }
    });

    expect(serializeManifest(manifest)).toContain('"a"');
    expect(serializeManifest(manifest).indexOf('"a"')).toBeLessThan(
      serializeManifest(manifest).indexOf('"b"')
    );
  });

  it("hashes equivalent manifests identically despite object insertion order", () => {
    const left = createValidManifestFixture({
      stages: {
        source: {
          status: "ready",
          updatedAt: "2026-06-25T00:00:00.000Z"
        },
        script: {
          status: "blocked",
          updatedAt: "2026-06-25T00:00:00.000Z",
          issue: {
            code: "needs-source",
            message: "Source artifact is missing"
          }
        }
      }
    });
    const right = createValidManifestFixture({
      stages: {
        script: {
          issue: {
            message: "Source artifact is missing",
            code: "needs-source"
          },
          updatedAt: "2026-06-25T00:00:00.000Z",
          status: "blocked"
        },
        source: {
          updatedAt: "2026-06-25T00:00:00.000Z",
          status: "ready"
        }
      }
    });

    expect(hashManifest(left)).toBe(hashManifest(right));
  });
});
