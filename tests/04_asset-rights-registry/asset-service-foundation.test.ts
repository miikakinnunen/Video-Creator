/**
 * Verifies the asset rights registry service factory boundary. These tests do
 * not own registry behavior; they protect dependency injection so later tests
 * can run without browser UI, network, or real media dependencies.
 */
import { describe, expect, it } from "vitest";

import { createAssetRightsRegistryService } from "../../src/assets/asset-rights-registry-service.js";
import type {
  AssetFileReferenceChecker,
  AssetRightsRegistryDependencies
} from "../../src/assets/asset-rights-registry-service.js";

describe("asset rights registry service foundation", () => {
  it("constructs an asset service with injected workspace and file-reference dependencies", () => {
    const fileReferences: AssetFileReferenceChecker = {
      exists: async () => true
    };
    const dependencies: AssetRightsRegistryDependencies = {
      createId: () => "asset-1",
      now: () => "2026-06-28T12:00:00.000Z",
      workspace: {
        capability: "project-workspace-manifest"
      },
      fileReferences
    };

    const service = createAssetRightsRegistryService(dependencies);

    expect(service.capability).toBe("asset-rights-registry");
    expect(service.dependencies.now()).toBe("2026-06-28T12:00:00.000Z");
    expect(service.dependencies.createId()).toBe("asset-1");
    expect(service.dependencies.fileReferences).toBe(fileReferences);
    expect(typeof service.ensureAssetRegistry).toBe("function");
    expect(typeof service.registerAsset).toBe("function");
    expect(typeof service.updateAssetMetadata).toBe("function");
    expect(typeof service.updateRights).toBe("function");
    expect(typeof service.readAttribution).toBe("function");
    expect(typeof service.checkUsage).toBe("function");
    expect(typeof service.readWarnings).toBe("function");
  });
});
