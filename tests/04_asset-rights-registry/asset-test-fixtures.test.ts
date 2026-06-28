/**
 * Verifies asset-specific test fixtures and temporary project helpers. These
 * tests do not define production asset behavior; they keep later registry
 * service tests concise and filesystem-isolated.
 */
import { access, readFile } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { createAssetRegistryFixture } from "./fixtures/asset-fixtures.js";
import { createTempAssetProject } from "./helpers/temp-asset-project.js";

describe("asset test fixtures", () => {
  it("creates asset registries and referenced files inside an isolated project", async () => {
    const registry = createAssetRegistryFixture({
      projectId: "project-asset-test"
    });
    const project = await createTempAssetProject({
      registry,
      artifacts: [
        {
          path: "assets/screenshots/asset-1.png",
          content: "fake screenshot bytes"
        }
      ]
    });

    try {
      const registryPath = join(project.projectPath, "assets", "asset-registry.json");

      await expect(access(registryPath)).resolves.toBeUndefined();
      await expect(readFile(join(project.projectPath, "assets", "screenshots", "asset-1.png"), "utf8")).resolves.toBe(
        "fake screenshot bytes"
      );
      expect(project.registry.assets["asset-1"]?.type).toBe("screenshot");
    } finally {
      await project.cleanup();
    }
  });
});
