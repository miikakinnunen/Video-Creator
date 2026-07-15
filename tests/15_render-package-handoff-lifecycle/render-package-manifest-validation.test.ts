/** Exercises manifest trust decisions only through the public package API. */
import { describe, expect, it } from "vitest";

import { validateRenderPackageManifest } from "../../src/index.js";

import {
  createInconsistentRenderPackageManifestFixture,
  createMalformedRenderPackageManifestFixture,
  createUnsupportedRenderPackageManifestFixture,
  createValidRenderPackageManifestFixture
} from "./fixtures/render-package-fixtures.js";

describe("render-package manifest validation", () => {
  it("accepts the complete video-render-package.v1 contract", () => {
    const manifest = createValidRenderPackageManifestFixture();

    expect(validateRenderPackageManifest(manifest)).toEqual({ valid: true, manifest, issues: [] });
  });

  it("rejects unsupported schema versions with regeneration guidance", () => {
    expect(validateRenderPackageManifest(createUnsupportedRenderPackageManifestFixture())).toEqual({
      valid: false,
      issues: [
        expect.objectContaining({
          code: "unsupported-schema",
          field: "schemaId",
          recovery: "regenerate-render-package"
        })
      ]
    });
  });

  it("rejects structurally malformed and timeline-inconsistent contracts", () => {
    expect(validateRenderPackageManifest(createMalformedRenderPackageManifestFixture())).toEqual(
      expect.objectContaining({
        valid: false,
        issues: expect.arrayContaining([
          expect.objectContaining({ code: "malformed-field", field: "packageRoot" })
        ])
      })
    );
    expect(validateRenderPackageManifest(createInconsistentRenderPackageManifestFixture())).toEqual(
      expect.objectContaining({
        valid: false,
        issues: expect.arrayContaining([
          expect.objectContaining({
            code: "inconsistent-render-contract",
            field: "renderSettings.durationMs",
            recovery: "repair-render-package-manifest"
          })
        ])
      })
    );
  });

  it.each([
    [
      "duplicate member paths",
      (manifest: Record<string, unknown>) => {
        const members = manifest.members as Record<string, unknown>[];
        manifest.members = [...members, { ...members[0] }];
      },
      "duplicate-package-member",
      "members.6.path"
    ],
    [
      "duplicate audio track identities",
      (manifest: Record<string, unknown>) => {
        const tracks = manifest.audioTracks as Record<string, unknown>[];
        manifest.audioTracks = [...tracks, { ...tracks[0], order: 1 }];
      },
      "duplicate-track-identity",
      "audioTracks.1.trackId"
    ],
    [
      "non-contiguous audio ordering",
      (manifest: Record<string, unknown>) => {
        const tracks = manifest.audioTracks as Record<string, unknown>[];
        manifest.audioTracks = [{ ...tracks[0], order: 2 }];
      },
      "inconsistent-render-contract",
      "audioTracks.0.order"
    ],
    [
      "unusable render settings",
      (manifest: Record<string, unknown>) => {
        manifest.renderSettings = { ...(manifest.renderSettings as object), width: 0, fps: 0 };
      },
      "malformed-field",
      "renderSettings.width"
    ],
    [
      "an entrypoint absent from the member inventory",
      (manifest: Record<string, unknown>) => {
        manifest.renderSettings = {
          ...(manifest.renderSettings as object),
          entrypoint: "render-package/composition/missing.html"
        };
      },
      "missing-member-reference",
      "renderSettings.entrypoint"
    ]
  ])("rejects %s", (_label, mutate, code, field) => {
    const manifest = createValidRenderPackageManifestFixture();
    mutate(manifest);

    expect(validateRenderPackageManifest(manifest)).toEqual(
      expect.objectContaining({
        valid: false,
        issues: expect.arrayContaining([expect.objectContaining({ code, field })])
      })
    );
  });
});
