/** Verifies that later behavior tests receive deterministic, isolated inputs. */
import { describe, expect, it } from "vitest";

import {
  createInconsistentRenderPackageManifestFixture,
  createMalformedRenderPackageManifestFixture,
  createUnsupportedRenderPackageManifestFixture,
  createValidRenderPackageManifestFixture,
  representativePackageFiles
} from "./fixtures/render-package-fixtures.js";

describe("render-package test fixtures", () => {
  it("provides a complete representative video-render-package.v1 manifest", () => {
    const manifest = createValidRenderPackageManifestFixture();

    expect(manifest).toMatchObject({
      schemaId: "video-render-package.v1",
      schemaVersion: 1,
      packageRoot: "render-package",
      renderSettings: { durationMs: 2_000 },
      upstream: { productionTimeline: { durationMs: 2_000 } }
    });
    expect(manifest.members).toHaveLength(Object.keys(representativePackageFiles).length);
  });

  it("returns a fresh fixture for each caller", () => {
    const first = createValidRenderPackageManifestFixture();
    const second = createValidRenderPackageManifestFixture();

    (first.renderSettings as Record<string, unknown>).durationMs = 1;
    expect(second.renderSettings).toMatchObject({ durationMs: 2_000 });
  });

  it("provides unsupported, malformed, and cross-field-inconsistent variants", () => {
    expect(createUnsupportedRenderPackageManifestFixture()).toMatchObject({
      schemaId: "video-render-package.v2",
      schemaVersion: 2
    });
    expect(createMalformedRenderPackageManifestFixture()).not.toHaveProperty("packageRoot");
    expect(createInconsistentRenderPackageManifestFixture()).toMatchObject({
      renderSettings: { durationMs: 2_500 },
      upstream: { productionTimeline: { durationMs: 2_000 } }
    });
  });
});
