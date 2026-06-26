/**
 * Owns temporary source project setup for source service tests. It does not
 * create production workspace manifests or run capture dependencies.
 */
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { serializeSourceCollection } from "../../../src/sources/source-collection.js";
import type { SourceCollection } from "../../../src/sources/index.js";

import { createSourceCollectionFixture } from "../fixtures/source-fixtures.js";

/** Captured source artifact file to create in a temporary source project. */
export interface TempSourceArtifactFile {
  /** Project-relative artifact path under the temporary project root. */
  readonly path: string;
  /** Text content to write at the artifact path. */
  readonly content: string;
}

/** Input accepted when creating a temporary source project. */
export interface TempSourceProjectInput {
  /** Source collection to persist as sources/source-list.json. */
  readonly collection?: SourceCollection;
  /** Captured source artifact files to create under the project root. */
  readonly artifacts?: readonly TempSourceArtifactFile[];
}

/** Isolated project folder populated with source test data. */
export interface TempSourceProject {
  /** Absolute path to the temporary workspace root. */
  readonly rootPath: string;
  /** Absolute path to the temporary project folder. */
  readonly projectPath: string;
  /** Source collection written to sources/source-list.json. */
  readonly collection: SourceCollection;
  /** Removes the temporary workspace and all files beneath it. */
  cleanup(): Promise<void>;
}

/**
 * Creates a temporary project folder with a source collection and artifacts.
 *
 * @param input - Optional source collection and project-local artifact files.
 * @returns Paths, collection data, and an idempotent cleanup callback.
 */
export async function createTempSourceProject(input: TempSourceProjectInput = {}): Promise<TempSourceProject> {
  const rootPath = await mkdtemp(join(tmpdir(), "video-creator-sources-"));
  const projectPath = join(rootPath, "source-project");
  const collection = input.collection ?? createSourceCollectionFixture();
  let cleaned = false;

  await mkdir(join(projectPath, "sources"), { recursive: true });
  await writeFile(join(projectPath, "sources", "source-list.json"), serializeSourceCollection(collection), "utf8");

  for (const artifact of input.artifacts ?? []) {
    const artifactPath = join(projectPath, artifact.path);
    await mkdir(dirname(artifactPath), { recursive: true });
    await writeFile(artifactPath, artifact.content, "utf8");
  }

  return {
    rootPath,
    projectPath,
    collection,
    async cleanup(): Promise<void> {
      if (cleaned) {
        return;
      }

      cleaned = true;
      await rm(rootPath, { force: true, recursive: true });
    }
  };
}
