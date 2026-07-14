/**
 * Protects the public schema-2 asset registry identity contract. Persistence,
 * file inspection, and legacy upgrade behavior are exercised by later tasks.
 */
import { describe, expect, it } from "vitest";

import { hashAssetRegistry, serializeAssetRegistry, validateAssetRegistry } from "../../src/index.js";

const now = "2026-07-14T09:00:00.000Z";
const contentHash = `sha256:${"a".repeat(64)}`;

function registryWithIdentity() {
  return {
    schemaVersion: 2,
    projectId: "project-test",
    assets: {
      "asset-1": {
        assetId: "asset-1",
        type: "screenshot",
        reference: { kind: "project-file", path: "assets/media/asset-1.png" },
        contentHash,
        byteSize: 4_096,
        mediaType: "image/png",
        intendedUsages: [
          { sceneId: "scene-2", requirementId: "visual-scene-2" },
          { sceneId: "scene-1", requirementId: "visual-scene-1" }
        ],
        rightsStatus: "unknown",
        approvalStatus: "needs-review",
        warnings: [],
        createdAt: now,
        updatedAt: now
      }
    },
    createdAt: now,
    updatedAt: now
  } as const;
}

describe("schema-2 frozen asset identity", () => {
  it("accepts exact frozen-file identity and preserves multiple distinct scene requirements", () => {
    const registry = registryWithIdentity();

    expect(validateAssetRegistry(registry)).toEqual({ valid: true, registry });
    expect(registry.assets["asset-1"].intendedUsages).toEqual([
      { sceneId: "scene-2", requirementId: "visual-scene-2" },
      { sceneId: "scene-1", requirementId: "visual-scene-1" }
    ]);
  });

  it.each([
    ["content hash", { contentHash: "sha256:not-a-digest" }, "contentHash must be a SHA-256 content hash"],
    ["byte size", { byteSize: -1 }, "byteSize must be a non-negative integer"],
    ["media type", { mediaType: "text/html" }, "mediaType must be a supported image or video MIME type"],
    ["intended usages", { intendedUsages: [] }, "intendedUsages must contain at least one usage"]
  ])("rejects invalid %s", (_label, replacement, issue) => {
    const registry = registryWithIdentity();
    const asset = { ...registry.assets["asset-1"], ...replacement };

    expect(validateAssetRegistry({ ...registry, assets: { "asset-1": asset } })).toEqual(
      expect.objectContaining({ valid: false, issues: expect.arrayContaining([`assets.asset-1.${issue}`]) })
    );
  });

  it("rejects duplicate scene and requirement usage identity", () => {
    const registry = registryWithIdentity();
    const duplicate = registry.assets["asset-1"].intendedUsages[0];

    expect(
      validateAssetRegistry({
        ...registry,
        assets: {
          "asset-1": {
            ...registry.assets["asset-1"],
            intendedUsages: [duplicate, duplicate]
          }
        }
      })
    ).toEqual(
      expect.objectContaining({
        valid: false,
        issues: expect.arrayContaining(["assets.asset-1.intendedUsages must not contain duplicate scene/requirement usage"])
      })
    );
  });

  it("serializes and hashes equivalent registry identities deterministically", () => {
    const registry = registryWithIdentity();
    const reversedUsages = {
      ...registry,
      assets: {
        "asset-1": {
          ...registry.assets["asset-1"],
          intendedUsages: [...registry.assets["asset-1"].intendedUsages].reverse()
        }
      }
    };

    expect(serializeAssetRegistry(registry as never)).toBe(serializeAssetRegistry(reversedUsages as never));
    expect(hashAssetRegistry(registry as never)).toBe(hashAssetRegistry(reversedUsages as never));
    expect(hashAssetRegistry(registry as never)).toMatch(/^sha256:[a-f0-9]{64}$/u);
  });
});
