/**
 * Owns temporary filesystem workspace setup for tests. It does not create
 * real project manifests or encode production workspace behavior.
 */
import { mkdtemp, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";

/** Isolated temporary workspace returned to a single test case. */
export interface TempWorkspace {
  /** Absolute path to the writable temporary workspace root. */
  readonly rootPath: string;
  /** Removes the temporary workspace and all files created beneath it. */
  cleanup(): Promise<void>;
}

/**
 * Creates a unique temporary workspace folder for an isolated test.
 *
 * @returns The workspace path and an idempotent cleanup callback.
 */
export async function createTempWorkspace(): Promise<TempWorkspace> {
  const rootPath = await mkdtemp(join(tmpdir(), "video-creator-workspace-"));
  let cleaned = false;

  return {
    rootPath,
    async cleanup(): Promise<void> {
      if (cleaned) {
        return;
      }

      cleaned = true;
      await rm(rootPath, { force: true, recursive: true });
    }
  };
}
