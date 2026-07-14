/**
 * Owns reusable asset registry fixture builders for tests. It does not
 * validate asset registries; production asset validation remains the source of
 * truth.
 */
import type { AssetRecord, AssetRegistry } from "../../../src/assets/index.js";

/** Stable timestamp used by asset registry fixtures for deterministic assertions. */
export const fixtureNow = "2026-06-28T12:00:00.000Z";

/** Overrides accepted when building an asset record fixture. */
export type AssetRecordFixtureOverrides = Partial<AssetRecord>;

/**
 * Creates a valid screenshot asset record fixture.
 *
 * @param overrides - Optional asset fields to replace in the default fixture.
 * @returns A fresh asset record accepted by asset registry validation.
 */
export function createAssetRecordFixture(overrides: AssetRecordFixtureOverrides = {}): AssetRecord {
  return {
    assetId: "asset-1",
    type: "screenshot",
    reference: {
      kind: "project-file",
      path: "assets/screenshots/asset-1.png"
    },
    contentHash: `sha256:${"a".repeat(64)}`,
    byteSize: 4_096,
    mediaType: "image/png",
    intendedUsages: [{ sceneId: "scene-1", requirementId: "visual-scene-1" }],
    rightsStatus: "unknown",
    approvalStatus: "needs-review",
    warnings: [],
    createdAt: fixtureNow,
    updatedAt: fixtureNow,
    ...overrides
  };
}

/** Overrides accepted when building an asset registry fixture. */
export type AssetRegistryFixtureOverrides = Partial<Omit<AssetRegistry, "assets">> & {
  /** Asset records to include in the registry, keyed by asset ID. */
  readonly assets?: Record<string, AssetRecord>;
};

/**
 * Creates a valid asset registry fixture with one screenshot asset.
 *
 * @param overrides - Optional registry fields to replace in the default fixture.
 * @returns A fresh asset registry accepted by asset registry validation.
 */
export function createAssetRegistryFixture(overrides: AssetRegistryFixtureOverrides = {}): AssetRegistry {
  const defaultAsset = createAssetRecordFixture();
  return {
    schemaVersion: 2,
    projectId: "project-test",
    assets: {
      [defaultAsset.assetId]: defaultAsset
    },
    createdAt: fixtureNow,
    updatedAt: fixtureNow,
    ...overrides
  };
}
