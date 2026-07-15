/** Proves semantic package identity through the root public boundary. */
import { describe, expect, it } from "vitest";

import {
  createRenderPackageSemanticProjection,
  hashRenderPackageManifest
} from "../../src/index.js";

import { createValidRenderPackageManifestFixture } from "./fixtures/render-package-fixtures.js";

describe("render-package semantic hashing", () => {
  it("removes persistence metadata from the canonical projection", () => {
    const manifest = createValidRenderPackageManifestFixture();
    const projection = createRenderPackageSemanticProjection(manifest as never) as Record<string, unknown>;

    expect(projection).not.toHaveProperty("packageHash");
    expect(projection).not.toHaveProperty("packageVersion");
    expect(projection).not.toHaveProperty("createdAt");
    expect(projection).not.toHaveProperty("updatedAt");
  });

  it("does not create false successors for persistence metadata or inventory ordering", () => {
    const manifest = createValidRenderPackageManifestFixture();
    const members = manifest.members as Record<string, unknown>[];
    const persistedSuccessor = {
      ...manifest,
      packageVersion: 42,
      packageHash: `sha256:${"f".repeat(64)}`,
      createdAt: "2026-07-15T10:00:00.000Z",
      updatedAt: "2026-07-15T11:00:00.000Z",
      members: [...members].reverse()
    };

    expect(hashRenderPackageManifest(persistedSuccessor as never)).toBe(
      hashRenderPackageManifest(manifest as never)
    );
  });

  it.each([
    ["render settings", (manifest: Record<string, unknown>) => {
      manifest.renderSettings = { ...(manifest.renderSettings as object), background: "#ffffff" };
    }],
    ["member bytes", (manifest: Record<string, unknown>) => {
      const members = manifest.members as Record<string, unknown>[];
      manifest.members = members.map((member, index) =>
        index === 0 ? { ...member, contentHash: `sha256:${"e".repeat(64)}` } : member
      );
    }],
    ["upstream identity", (manifest: Record<string, unknown>) => {
      const upstream = manifest.upstream as Record<string, unknown>;
      upstream.productionTimeline = {
        ...(upstream.productionTimeline as object),
        artifactHash: `sha256:${"d".repeat(64)}`
      };
    }]
  ])("creates a successor identity after meaningful %s changes", (_label, mutate) => {
    const manifest = createValidRenderPackageManifestFixture();
    const changed = createValidRenderPackageManifestFixture();
    mutate(changed);

    expect(hashRenderPackageManifest(changed as never)).not.toBe(hashRenderPackageManifest(manifest as never));
  });

  it("returns a stable SHA-256 identity", () => {
    expect(hashRenderPackageManifest(createValidRenderPackageManifestFixture() as never)).toMatch(
      /^sha256:[a-f0-9]{64}$/u
    );
  });
});
