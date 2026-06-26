/**
 * Verifies the intended public module layout for the workspace slice. These
 * tests do not own implementation behavior; they protect import boundaries
 * that future frontend, backend, and CLI callers will share.
 */
import { describe, expect, it } from "vitest";

import { manifestSchemaVersion } from "../../src/schemas/manifest.js";
import { workspaceManifestFileName } from "../../src/filesystem/workspace-files.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { runWorkspaceCommand } from "../../src/entrypoint/workspace-command.js";

describe("workspace module layout", () => {
  it("exposes schema, filesystem, service, and command entry modules", () => {
    expect(manifestSchemaVersion).toBe(1);
    expect(workspaceManifestFileName).toBe("project.json");
    expect(typeof createWorkspaceService).toBe("function");
    expect(typeof runWorkspaceCommand).toBe("function");
  });
});
