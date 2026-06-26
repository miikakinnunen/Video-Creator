/**
 * Verifies loading a project through the public workspace service. These tests
 * assert validated snapshot metadata and avoid direct knowledge of manifest
 * file layout beyond project creation helpers.
 */
import { describe, expect, it } from "vitest";

import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "./helpers/temp-workspace.js";

describe("project loading", () => {
  it("loads a valid project as a snapshot with manifest version and hash metadata", async () => {
    const workspace = await createTempWorkspace();
    try {
      const service = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-load",
        now: () => "2026-06-25T14:00:00.000Z"
      });
      await service.createProject({
        source: {
          kind: "topic",
          value: "Loadable project"
        }
      });

      const loaded = await service.loadProject({ projectId: "project-load" });

      expect(loaded.status).toBe("loaded");
      if (loaded.status !== "loaded") {
        throw new Error("expected project to load");
      }
      expect(loaded.snapshot.manifest.projectId).toBe("project-load");
      expect(loaded.snapshot.loadedVersion.schemaVersion).toBe(1);
      expect(loaded.snapshot.loadedVersion.manifestHash).toMatch(/^sha256:/);
      expect(loaded.snapshot.lastValidManifest.projectId).toBe("project-load");
    } finally {
      await workspace.cleanup();
    }
  });

  it("persists stage status updates with issue metadata and reloads them", async () => {
    const workspace = await createTempWorkspace();
    try {
      const service = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-stage",
        now: () => "2026-06-25T15:00:00.000Z"
      });
      await service.createProject({
        source: {
          kind: "topic",
          value: "Stage update project"
        }
      });

      await service.updateStageStatus({
        projectId: "project-stage",
        stageId: "script",
        status: "blocked",
        issue: {
          code: "needs-research",
          message: "Research artifact is required first"
        }
      });
      const loaded = await service.loadProject({ projectId: "project-stage" });

      expect(loaded.status).toBe("loaded");
      if (loaded.status !== "loaded") {
        throw new Error("expected project to load");
      }
      expect(loaded.snapshot.manifest.stages.script).toEqual({
        status: "blocked",
        updatedAt: "2026-06-25T15:00:00.000Z",
        issue: {
          code: "needs-research",
          message: "Research artifact is required first"
        }
      });
      expect(loaded.snapshot.manifest.manifestVersion).toBe(2);
    } finally {
      await workspace.cleanup();
    }
  });
});
