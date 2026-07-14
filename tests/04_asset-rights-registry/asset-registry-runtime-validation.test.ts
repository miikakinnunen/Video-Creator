/**
 * Verifies runtime validation and stable serialization for asset registry
 * artifacts. These tests do not own filesystem persistence; they protect the
 * project-local JSON contract that services will later read and write.
 */
import { describe, expect, it } from "vitest";

import { hashAssetRegistry, serializeAssetRegistry, validateAssetRegistry } from "../../src/assets/asset-registry.js";
import type { AssetRegistry } from "../../src/assets/index.js";

describe("asset registry runtime validation", () => {
  it("validates supported asset registries and rejects invalid rights state", () => {
    const registry: AssetRegistry = {
      schemaVersion: 2,
      projectId: "project-test",
      assets: {
        "asset-1": {
          assetId: "asset-1",
          type: "screenshot",
          reference: {
            kind: "project-file",
            path: "assets/screenshots/asset-1.png"
          },
          contentHash: `sha256:${"a".repeat(64)}`,
          byteSize: 1_024,
          mediaType: "image/png",
          intendedUsages: [{ sceneId: "scene-1", requirementId: "visual-scene-1" }],
          rightsStatus: "unknown",
          approvalStatus: "needs-review",
          warnings: [],
          createdAt: "2026-06-28T12:00:00.000Z",
          updatedAt: "2026-06-28T12:00:00.000Z"
        }
      },
      createdAt: "2026-06-28T12:00:00.000Z",
      updatedAt: "2026-06-28T12:00:00.000Z"
    };

    expect(validateAssetRegistry(registry)).toEqual({
      valid: true,
      registry
    });
    expect(serializeAssetRegistry(registry)).toContain('"asset-1"');
    expect(hashAssetRegistry(registry)).toMatch(/^sha256:/);
    expect(
      validateAssetRegistry({
        ...registry,
        assets: {
          "asset-1": {
            ...registry.assets["asset-1"],
            rightsStatus: "permitted"
          }
        }
      })
    ).toEqual(
      expect.objectContaining({
        valid: false,
        issues: expect.arrayContaining(["assets.asset-1.rightsStatus must be a supported rights status"])
      })
    );
  });
});
