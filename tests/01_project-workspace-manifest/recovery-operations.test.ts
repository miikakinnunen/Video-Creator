/**
 * Verifies guided recovery operations for missing or corrupted project
 * metadata. These tests ensure recovery writes never destroy the only broken
 * metadata copy.
 */
import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { workspaceManifestFileName } from "../../src/filesystem/workspace-files.js";
import { serializeManifest } from "../../src/schemas/manifest-serialization.js";
import { loadProjectManifest } from "../../src/workspace/project-loader.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createValidManifestFixture } from "./fixtures/manifest-fixtures.js";
import { createTempWorkspace } from "./helpers/temp-workspace.js";

describe("recovery operations", () => {
  it("offers backup import and repaired copy options for a missing manifest", async () => {
    const workspace = await createTempWorkspace();
    try {
      const projectPath = join(workspace.rootPath, "missing");
      await mkdir(projectPath);

      const result = await loadProjectManifest(projectPath);

      expect(result.status).toBe("invalid");
      if (result.status !== "invalid") {
        throw new Error("expected missing manifest result");
      }
      expect(result.reason).toBe("missing-metadata");
      expect(result.recoveryOptions).toEqual(["import-backup", "create-repaired-copy"]);
    } finally {
      await workspace.cleanup();
    }
  });

  it("imports a valid backup manifest and preserves existing broken metadata", async () => {
    const workspace = await createTempWorkspace();
    try {
      const service = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        now: () => "2026-06-26T00:00:00.000Z"
      });
      const projectPath = join(workspace.rootPath, "broken");
      const backupPath = join(workspace.rootPath, "backup.json");
      const manifestPath = join(projectPath, workspaceManifestFileName);
      await mkdir(projectPath);
      await writeFile(manifestPath, "{ broken", "utf8");
      await writeFile(backupPath, serializeManifest(createValidManifestFixture({ projectId: "backup-project" })), "utf8");

      const result = await service.importBackup({ projectPath, backupManifestPath: backupPath });
      const loaded = await loadProjectManifest(projectPath);

      expect(result.status).toBe("imported");
      if (result.status !== "imported") {
        throw new Error("expected backup import");
      }
      expect(loaded.status).toBe("loaded");
      if (loaded.status !== "loaded") {
        throw new Error("expected imported manifest to load");
      }
      expect(loaded.manifest.projectId).toBe("backup-project");
      await expect(readFile(result.preservedBrokenManifestPath, "utf8")).resolves.toBe("{ broken");
    } finally {
      await workspace.cleanup();
    }
  });

  it("rejects invalid backup imports without replacing active broken metadata", async () => {
    const workspace = await createTempWorkspace();
    try {
      const service = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        now: () => "2026-06-26T00:15:00.000Z"
      });
      const projectPath = join(workspace.rootPath, "broken-backup");
      const backupPath = join(workspace.rootPath, "invalid-backup.json");
      const manifestPath = join(projectPath, workspaceManifestFileName);
      await mkdir(projectPath);
      await writeFile(manifestPath, "{ still-broken", "utf8");
      await writeFile(backupPath, "{ invalid-backup", "utf8");

      const result = await service.importBackup({ projectPath, backupManifestPath: backupPath });

      expect(result.status).toBe("invalid-backup");
      await expect(readFile(manifestPath, "utf8")).resolves.toBe("{ still-broken");
    } finally {
      await workspace.cleanup();
    }
  });

  it("creates a repaired project copy with valid metadata and copied recoverable artifacts", async () => {
    const workspace = await createTempWorkspace();
    try {
      const service = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-repaired",
        now: () => "2026-06-26T00:30:00.000Z"
      });
      const projectPath = join(workspace.rootPath, "needs-repair");
      await mkdir(projectPath);
      await writeFile(join(projectPath, workspaceManifestFileName), "{ broken", "utf8");
      await writeFile(join(projectPath, "research.json"), "recoverable", "utf8");

      const result = await service.createRepairedCopy({
        projectPath,
        source: {
          kind: "topic",
          value: "Recovered topic"
        },
        artifactPaths: ["research.json"]
      });
      const loaded = await loadProjectManifest(result.projectPath);

      expect(result.status).toBe("created");
      expect(result.folderName).toBe("needs-repair-repaired");
      await expect(access(join(result.projectPath, "research.json"))).resolves.toBeUndefined();
      expect(loaded.status).toBe("loaded");
      if (loaded.status !== "loaded") {
        throw new Error("expected repaired copy to load");
      }
      expect(loaded.manifest.source.value).toBe("Recovered topic");
    } finally {
      await workspace.cleanup();
    }
  });

  it("does not destroy the original invalid metadata when creating a repaired copy", async () => {
    const workspace = await createTempWorkspace();
    try {
      const service = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-repaired-preserve",
        now: () => "2026-06-26T00:45:00.000Z"
      });
      const projectPath = join(workspace.rootPath, "preserve-broken");
      const manifestPath = join(projectPath, workspaceManifestFileName);
      await mkdir(projectPath);
      await writeFile(manifestPath, "{ only-copy", "utf8");

      await service.createRepairedCopy({
        projectPath,
        source: {
          kind: "topic",
          value: "Preserve broken"
        }
      });

      await expect(readFile(manifestPath, "utf8")).resolves.toBe("{ only-copy");
    } finally {
      await workspace.cleanup();
    }
  });
});
