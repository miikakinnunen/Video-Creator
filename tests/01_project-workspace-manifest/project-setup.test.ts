/**
 * Verifies the repository-level TypeScript test harness for the workspace
 * service. This file does not own workspace behavior; it only checks that
 * public modules can be imported by Vitest.
 */
import { describe, expect, it } from "vitest";

import { workspaceModuleName } from "../../src/index.js";

describe("project workspace module setup", () => {
  it("exposes the workspace module through the public entry point", () => {
    expect(workspaceModuleName).toBe("project-workspace-manifest");
  });
});
