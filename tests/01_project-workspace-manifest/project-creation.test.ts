/**
 * Verifies project creation through the public workspace service. These tests
 * assert observable files and loaded manifests, not internal folder naming
 * helpers.
 */
import { access, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { workspaceManifestFileName } from "../../src/filesystem/workspace-files.js";
import { loadProjectManifest } from "../../src/workspace/project-loader.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "./helpers/temp-workspace.js";

describe("project creation", () => {
  it("creates a project from a topic with the original topic recorded", async () => {
    const workspace = await createTempWorkspace();
    try {
      const service = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-topic",
        now: () => "2026-06-25T10:00:00.000Z"
      });

      const project = await service.createProject({
        source: {
          kind: "topic",
          value: "Solar storms and satellite risk"
        }
      });
      const loaded = await loadProjectManifest(project.projectPath);

      expect(project.projectId).toBe("project-topic");
      expect(project.folderName).toBe("solar-storms-and-satellite-risk");
      expect(loaded.status).toBe("loaded");
      if (loaded.status !== "loaded") {
        throw new Error("expected created topic project to load");
      }
      expect(loaded.manifest.source).toEqual({
        kind: "topic",
        value: "Solar storms and satellite risk"
      });
    } finally {
      await workspace.cleanup();
    }
  });

  it("creates a project from a recent-news query with the original query recorded", async () => {
    const workspace = await createTempWorkspace();
    try {
      const service = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-news",
        now: () => "2026-06-25T11:00:00.000Z"
      });

      const project = await service.createProject({
        source: {
          kind: "recent-news",
          value: "latest fusion energy funding"
        }
      });
      const loaded = await loadProjectManifest(project.projectPath);

      expect(project.folderName).toBe("latest-fusion-energy-funding");
      expect(loaded.status).toBe("loaded");
      if (loaded.status !== "loaded") {
        throw new Error("expected created recent-news project to load");
      }
      expect(loaded.manifest.source).toEqual({
        kind: "recent-news",
        value: "latest fusion energy funding"
      });
    } finally {
      await workspace.cleanup();
    }
  });

  it("creates a non-conflicting folder without modifying an existing project folder", async () => {
    const workspace = await createTempWorkspace();
    try {
      const service = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-collision",
        now: () => "2026-06-25T12:00:00.000Z"
      });
      const existingFolder = join(workspace.rootPath, "same-topic");
      await service.createProject({
        source: {
          kind: "topic",
          value: "Same Topic"
        }
      });
      const markerPath = join(existingFolder, "keep.txt");
      await writeFile(markerPath, "untouched", "utf8");

      const project = await service.createProject({
        source: {
          kind: "topic",
          value: "Same Topic"
        }
      });

      expect(project.folderName).toBe("same-topic-2");
      await expect(access(join(project.projectPath, workspaceManifestFileName))).resolves.toBeUndefined();
      await expect(access(markerPath)).resolves.toBeUndefined();
    } finally {
      await workspace.cleanup();
    }
  });
});
