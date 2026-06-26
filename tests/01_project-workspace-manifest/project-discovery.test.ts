/**
 * Verifies workspace discovery through the public service. These tests assert
 * project summaries and invalid-folder recovery status without relying on the
 * internal discovery algorithm.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { workspaceManifestFileName } from "../../src/filesystem/workspace-files.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "./helpers/temp-workspace.js";

describe("project discovery", () => {
  it("returns summaries for valid workspace projects", async () => {
    const workspace = await createTempWorkspace();
    try {
      const service = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        now: () => "2026-06-25T13:00:00.000Z"
      });
      const first = await service.createProject({
        source: {
          kind: "topic",
          value: "Ocean heat records"
        }
      });
      const second = await service.createProject({
        source: {
          kind: "recent-news",
          value: "new methane satellite data"
        }
      });

      const discovered = await service.discoverProjects();

      expect([...discovered.projects].sort((left, right) => left.projectId.localeCompare(right.projectId))).toEqual([
        {
          projectId: first.projectId,
          folderName: first.folderName,
          projectPath: first.projectPath,
          title: "Ocean heat records",
          source: first.manifest.source,
          updatedAt: "2026-06-25T13:00:00.000Z",
          stageState: {
            source: "ready"
          }
        },
        {
          projectId: second.projectId,
          folderName: second.folderName,
          projectPath: second.projectPath,
          title: "new methane satellite data",
          source: second.manifest.source,
          updatedAt: "2026-06-25T13:00:00.000Z",
          stageState: {
            source: "ready"
          }
        }
      ].sort((left, right) => left.projectId.localeCompare(right.projectId)));
      expect(discovered.invalidProjects).toEqual([]);
    } finally {
      await workspace.cleanup();
    }
  });

  it("ignores non-project folders without manifests", async () => {
    const workspace = await createTempWorkspace();
    try {
      const service = createWorkspaceService({ workspaceRoot: workspace.rootPath });
      await mkdir(join(workspace.rootPath, "scratch"));

      const discovered = await service.discoverProjects();

      expect(discovered.projects).toEqual([]);
      expect(discovered.invalidProjects).toEqual([]);
    } finally {
      await workspace.cleanup();
    }
  });

  it("reports invalid project folders with guided recovery status", async () => {
    const workspace = await createTempWorkspace();
    try {
      const service = createWorkspaceService({ workspaceRoot: workspace.rootPath });
      const invalidPath = join(workspace.rootPath, "broken-project");
      await mkdir(invalidPath);
      await writeFile(join(invalidPath, workspaceManifestFileName), "{ broken", "utf8");

      const discovered = await service.discoverProjects();

      expect(discovered.projects).toEqual([]);
      expect(discovered.invalidProjects).toEqual([
        {
          folderName: "broken-project",
          projectPath: invalidPath,
          reason: "malformed-metadata",
          recoveryOptions: ["repair", "import-backup", "create-repaired-copy"]
        }
      ]);
    } finally {
      await workspace.cleanup();
    }
  });
});
