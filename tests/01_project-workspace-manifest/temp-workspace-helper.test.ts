/**
 * Verifies temporary workspace helpers used by behavior tests. This file does
 * not own workspace service behavior; it protects test isolation guarantees.
 */
import { access, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { createTempWorkspace } from "./helpers/temp-workspace.js";

describe("temporary workspace helper", () => {
  it("creates an isolated writable folder and removes it during cleanup", async () => {
    const workspace = await createTempWorkspace();
    const markerPath = join(workspace.rootPath, "marker.txt");

    await writeFile(markerPath, "ok", "utf8");
    await expect(access(markerPath)).resolves.toBeUndefined();

    await workspace.cleanup();

    await expect(access(markerPath)).rejects.toThrow();
  });
});
