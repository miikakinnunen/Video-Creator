/**
 * Owns temporary project filesystem helpers for renderer tests. It does not
 * assert renderer behavior or encode production file layout; tests use it to
 * create isolated workspace roots for public service operations.
 */
import { mkdtemp, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";

import { renderFixtureProjectId } from "../fixtures/render-fixtures.js";

/** Temporary renderer project created for one test. */
export interface TempRenderProject {
  /** Stable project identifier associated with the temporary folder. */
  readonly projectId: string;
  /** Absolute project path created under the OS temp directory. */
  readonly projectPath: string;
  /**
   * Removes the temporary project folder.
   *
   * @returns Promise that resolves after recursive cleanup completes.
   */
  cleanup(): Promise<void>;
}

/**
 * Creates an isolated temporary renderer project folder.
 *
 * @param projectId - Optional project ID to associate with the temp folder.
 * @returns Temporary project metadata and cleanup callback.
 */
export async function createTempRenderProject(projectId = renderFixtureProjectId): Promise<TempRenderProject> {
  const projectPath = await mkdtemp(join(tmpdir(), "storyboard-renderer-output-"));
  return {
    projectId,
    projectPath,
    async cleanup() {
      await rm(projectPath, { recursive: true, force: true });
    }
  };
}
