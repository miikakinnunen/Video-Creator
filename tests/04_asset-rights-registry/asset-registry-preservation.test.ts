/**
 * Verifies asset registry preservation when service dependencies fail. This
 * test does not own later registration or update behavior; it protects the
 * foundation rule that existing asset state is not rewritten on failed
 * operations.
 */
import { access, mkdir, mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { createAssetRightsRegistryService } from "../../src/assets/asset-rights-registry-service.js";
import { serializeAssetRegistry } from "../../src/assets/asset-registry.js";
import { serializeManifest } from "../../src/schemas/manifest-serialization.js";
import { createValidManifestFixture } from "../01_project-workspace-manifest/fixtures/manifest-fixtures.js";
import { createAssetRegistryFixture } from "./fixtures/asset-fixtures.js";
import { createTempAssetProject } from "./helpers/temp-asset-project.js";

describe("asset registry preservation", () => {
  it("does not leave a new asset registry file behind when manifest registration fails", async () => {
    const rootPath = await mkdtemp(join(tmpdir(), "video-creator-assets-preserve-"));
    const projectPath = join(rootPath, "asset-project");
    await mkdir(projectPath, { recursive: true });
    const registryPath = join(projectPath, "assets", "asset-registry.json");
    const service = createAssetRightsRegistryService({
      createId: () => "asset-1",
      now: () => "2026-06-28T12:00:00.000Z",
      workspace: {
        capability: "project-workspace-manifest",
        loadProject: async () => ({
          status: "loaded",
          snapshot: {
            projectPath,
            manifest: createValidManifestFixture(),
            loadedVersion: {
              schemaVersion: 1,
              manifestHash: "sha256:manifest",
              serializedManifest: serializeManifest(createValidManifestFixture())
            },
            lastValidManifest: createValidManifestFixture()
          }
        }),
        registerArtifact: async () => {
          throw new Error("manifest write failed");
        }
      },
      fileReferences: {
        exists: async () => true
      }
    });

    try {
      const result = await service.ensureAssetRegistry({
        projectId: "project-test"
      });

      expect(result).toEqual({
        status: "dependency-failed",
        dependency: "workspace.registerArtifact",
        message: "manifest write failed"
      });
      await expect(access(registryPath)).rejects.toMatchObject({
        code: "ENOENT"
      });
    } finally {
      await rm(rootPath, { force: true, recursive: true });
    }
  });

  it("does not rewrite an existing asset registry when manifest registration fails", async () => {
    const registry = createAssetRegistryFixture();
    const project = await createTempAssetProject({
      registry
    });
    const registryPath = join(project.projectPath, "assets", "asset-registry.json");
    const originalRegistry = await readFile(registryPath, "utf8");
    const service = createAssetRightsRegistryService({
      createId: () => "asset-2",
      now: () => "2026-06-28T13:00:00.000Z",
      workspace: {
        capability: "project-workspace-manifest",
        loadProject: async () => ({
          status: "loaded",
          snapshot: {
            projectPath: project.projectPath,
            manifest: createValidManifestFixture(),
            loadedVersion: {
              schemaVersion: 1,
              manifestHash: "sha256:manifest",
              serializedManifest: serializeManifest(createValidManifestFixture())
            },
            lastValidManifest: createValidManifestFixture()
          }
        }),
        registerArtifact: async () => {
          throw new Error("manifest write failed");
        }
      },
      fileReferences: {
        exists: async () => true
      }
    });

    const result = await service.ensureAssetRegistry({
      projectId: "project-test"
    });

    expect(result).toEqual({
      status: "dependency-failed",
      dependency: "workspace.registerArtifact",
      message: "manifest write failed"
    });
    await expect(readFile(registryPath, "utf8")).resolves.toBe(originalRegistry);
    expect(originalRegistry).toBe(serializeAssetRegistry(registry));

    await project.cleanup();
  });
});
