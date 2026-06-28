/**
 * Owns temporary asset project setup for asset registry service tests. It does
 * not create production workspace manifests or inspect real media files.
 */
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { serializeAssetRegistry } from "../../../src/assets/asset-registry.js";
import type { AssetRegistry } from "../../../src/assets/index.js";

import { createAssetRegistryFixture } from "../fixtures/asset-fixtures.js";

/** Referenced asset file to create in a temporary asset project. */
export interface TempAssetArtifactFile {
  /** Project-relative artifact path under the temporary project root. */
  readonly path: string;
  /** Text content to write at the artifact path. */
  readonly content: string;
}

/** Input accepted when creating a temporary asset project. */
export interface TempAssetProjectInput {
  /** Asset registry to persist as assets/asset-registry.json. */
  readonly registry?: AssetRegistry;
  /** Asset files to create under the project root. */
  readonly artifacts?: readonly TempAssetArtifactFile[];
}

/** Isolated project folder populated with asset test data. */
export interface TempAssetProject {
  /** Absolute path to the temporary workspace root. */
  readonly rootPath: string;
  /** Absolute path to the temporary project folder. */
  readonly projectPath: string;
  /** Asset registry written to assets/asset-registry.json. */
  readonly registry: AssetRegistry;
  /** Removes the temporary workspace and all files beneath it. */
  cleanup(): Promise<void>;
}

/**
 * Creates a temporary project folder with an asset registry and artifacts.
 *
 * @param input - Optional asset registry and project-local artifact files.
 * @returns Paths, registry data, and an idempotent cleanup callback.
 */
export async function createTempAssetProject(input: TempAssetProjectInput = {}): Promise<TempAssetProject> {
  const rootPath = await mkdtemp(join(tmpdir(), "video-creator-assets-"));
  const projectPath = join(rootPath, "asset-project");
  const registry = input.registry ?? createAssetRegistryFixture();
  let cleaned = false;

  await mkdir(join(projectPath, "assets"), { recursive: true });
  await writeFile(join(projectPath, "assets", "asset-registry.json"), serializeAssetRegistry(registry), "utf8");

  for (const artifact of input.artifacts ?? []) {
    const artifactPath = join(projectPath, artifact.path);
    await mkdir(dirname(artifactPath), { recursive: true });
    await writeFile(artifactPath, artifact.content, "utf8");
  }

  return {
    rootPath,
    projectPath,
    registry,
    async cleanup(): Promise<void> {
      if (cleaned) {
        return;
      }

      cleaned = true;
      await rm(rootPath, { force: true, recursive: true });
    }
  };
}
