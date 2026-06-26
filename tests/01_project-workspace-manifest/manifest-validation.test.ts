/**
 * Verifies manifest validation behavior through the public workspace loading
 * API. These tests do not inspect parser internals; they assert the recovery
 * contract callers receive when metadata is valid, unsupported, malformed, or
 * missing.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { workspaceManifestFileName } from "../../src/filesystem/workspace-files.js";
import { loadProjectManifest } from "../../src/workspace/project-loader.js";
import { createValidManifestFixture } from "./fixtures/manifest-fixtures.js";
import { createTempWorkspace } from "./helpers/temp-workspace.js";

describe("project manifest validation", () => {
  it("loads a supported manifest and records version metadata", async () => {
    const workspace = await createTempWorkspace();
    try {
      const projectPath = join(workspace.rootPath, "supported-project");
      await mkdir(projectPath);
      await writeFile(
        join(projectPath, workspaceManifestFileName),
        JSON.stringify(createValidManifestFixture(), null, 2),
        "utf8"
      );

      const result = await loadProjectManifest(projectPath);

      expect(result.status).toBe("loaded");
      if (result.status !== "loaded") {
        throw new Error("expected manifest to load");
      }
      expect(result.manifest.schemaVersion).toBe(1);
      expect(result.loadedVersion.schemaVersion).toBe(1);
      expect(result.loadedVersion.manifestHash).toMatch(/^sha256:/);
    } finally {
      await workspace.cleanup();
    }
  });

  it("rejects unsupported manifest versions with recovery options", async () => {
    const workspace = await createTempWorkspace();
    try {
      const projectPath = join(workspace.rootPath, "unsupported-project");
      await mkdir(projectPath);
      await writeFile(
        join(projectPath, workspaceManifestFileName),
        JSON.stringify({ ...createValidManifestFixture(), schemaVersion: 999 }, null, 2),
        "utf8"
      );

      const result = await loadProjectManifest(projectPath);

      expect(result.status).toBe("invalid");
      if (result.status !== "invalid") {
        throw new Error("expected manifest to be invalid");
      }
      expect(result.reason).toBe("unsupported-schema-version");
      expect(result.recoveryOptions).toEqual(["repair", "import-backup", "create-repaired-copy"]);
    } finally {
      await workspace.cleanup();
    }
  });

  it("rejects malformed metadata without overwriting the manifest", async () => {
    const workspace = await createTempWorkspace();
    try {
      const projectPath = join(workspace.rootPath, "malformed-project");
      const manifestPath = join(projectPath, workspaceManifestFileName);
      await mkdir(projectPath);
      await writeFile(manifestPath, "{ not-json", "utf8");

      const result = await loadProjectManifest(projectPath);

      expect(result.status).toBe("invalid");
      if (result.status !== "invalid") {
        throw new Error("expected manifest to be invalid");
      }
      expect(result.reason).toBe("malformed-metadata");
      expect(result.recoveryOptions).toEqual(["repair", "import-backup", "create-repaired-copy"]);
      await expect(readFile(manifestPath, "utf8")).resolves.toBe("{ not-json");
    } finally {
      await workspace.cleanup();
    }
  });

  it("rejects invalid schema metadata without overwriting the manifest", async () => {
    const workspace = await createTempWorkspace();
    try {
      const projectPath = join(workspace.rootPath, "invalid-schema-project");
      const manifestPath = join(projectPath, workspaceManifestFileName);
      const invalidManifest = JSON.stringify(
        {
          ...createValidManifestFixture(),
          title: ""
        },
        null,
        2
      );
      await mkdir(projectPath);
      await writeFile(manifestPath, invalidManifest, "utf8");

      const result = await loadProjectManifest(projectPath);

      expect(result.status).toBe("invalid");
      if (result.status !== "invalid") {
        throw new Error("expected manifest to be invalid");
      }
      expect(result.reason).toBe("invalid-schema");
      expect(result.issues).toContain("title must be a non-empty string");
      await expect(readFile(manifestPath, "utf8")).resolves.toBe(invalidManifest);
    } finally {
      await workspace.cleanup();
    }
  });

  it("reports missing metadata with backup import and repaired copy options", async () => {
    const workspace = await createTempWorkspace();
    try {
      const projectPath = join(workspace.rootPath, "missing-project");
      await mkdir(projectPath);

      const result = await loadProjectManifest(projectPath);

      expect(result.status).toBe("invalid");
      if (result.status !== "invalid") {
        throw new Error("expected manifest to be invalid");
      }
      expect(result.reason).toBe("missing-metadata");
      expect(result.recoveryOptions).toEqual(["import-backup", "create-repaired-copy"]);
    } finally {
      await workspace.cleanup();
    }
  });
});
