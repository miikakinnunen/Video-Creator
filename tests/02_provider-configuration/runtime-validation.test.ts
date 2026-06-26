/**
 * Verifies Node.js runtime signaling used by future provider and rendering
 * slices. These tests read repo metadata but inject active versions so they do
 * not depend on the shell running the test suite.
 */
import { describe, expect, it } from "vitest";

import { validateNodeRuntime } from "../../src/providers/runtime-validation.js";

describe("Node.js runtime validation", () => {
  it("recognizes repo metadata requiring Node.js 22 or newer", async () => {
    const result = await validateNodeRuntime({
      repoRoot: process.cwd(),
      activeVersion: "v22.3.0"
    });

    expect(result.metadata).toEqual({
      nvmrcMinimumMajor: 22,
      packageEngineMinimumMajor: 22
    });
    expect(result.ok).toBe(true);
    expect(result.issues).toEqual([]);
  });

  it("reports an actionable issue for active Node.js versions below 22", async () => {
    const result = await validateNodeRuntime({
      repoRoot: process.cwd(),
      activeVersion: "v20.19.5"
    });

    expect(result.ok).toBe(false);
    expect(result.issues).toEqual([
      expect.objectContaining({
        code: "node-version-too-old",
        message: expect.stringContaining("Node.js 22 or newer"),
        remediationHint: expect.stringContaining(".nvmrc")
      })
    ]);
  });
});
