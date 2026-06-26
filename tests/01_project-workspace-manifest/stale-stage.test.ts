/**
 * Verifies downstream stale-stage behavior through artifact registration.
 * These tests assert manifest state after upstream artifact changes rather
 * than internal dependency traversal details.
 */
import { writeFile } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "./helpers/temp-workspace.js";

describe("stale downstream stages", () => {
  it("marks dependent completed stages stale after an upstream artifact changes", async () => {
    const workspace = await createTempWorkspace();
    try {
      const service = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-stale",
        now: () => "2026-06-25T21:00:00.000Z",
        downstreamDependencies: {
          source: ["script"]
        }
      });
      const project = await service.createProject({
        source: {
          kind: "topic",
          value: "Stale project"
        }
      });
      await service.updateStageStatus({ projectId: "project-stale", stageId: "script", status: "completed" });
      await writeFile(join(project.projectPath, "source.json"), "first", "utf8");
      await service.registerArtifact({
        projectId: "project-stale",
        stageId: "source",
        artifactId: "source-data",
        path: "source.json",
        type: "source"
      });
      await writeFile(join(project.projectPath, "source.json"), "second", "utf8");

      const result = await service.registerArtifact({
        projectId: "project-stale",
        stageId: "source",
        artifactId: "source-data",
        path: "source.json",
        type: "source"
      });
      const loaded = await service.loadProject({ projectId: "project-stale" });

      expect(result.status).toBe("registered");
      expect(loaded.status).toBe("loaded");
      if (result.status !== "registered" || loaded.status !== "loaded") {
        throw new Error("expected registered artifact and loaded project");
      }
      expect(loaded.snapshot.manifest.stages.script).toEqual({
        status: "stale",
        updatedAt: "2026-06-25T21:00:00.000Z",
        staleCauses: [
          {
            artifactId: "source-data",
            stageId: "source",
            artifactVersion: 2,
            artifactHash: result.artifact.hash
          }
        ]
      });
    } finally {
      await workspace.cleanup();
    }
  });

  it("preserves unrelated stages after an upstream artifact changes", async () => {
    const workspace = await createTempWorkspace();
    try {
      const service = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-stale-unrelated",
        now: () => "2026-06-25T22:00:00.000Z",
        downstreamDependencies: {
          source: ["script"]
        }
      });
      const project = await service.createProject({
        source: {
          kind: "topic",
          value: "Stale unrelated project"
        }
      });
      await service.updateStageStatus({ projectId: "project-stale-unrelated", stageId: "render", status: "completed" });
      await writeFile(join(project.projectPath, "source.json"), "first", "utf8");
      await service.registerArtifact({
        projectId: "project-stale-unrelated",
        stageId: "source",
        artifactId: "source-data",
        path: "source.json",
        type: "source"
      });
      await writeFile(join(project.projectPath, "source.json"), "second", "utf8");

      await service.registerArtifact({
        projectId: "project-stale-unrelated",
        stageId: "source",
        artifactId: "source-data",
        path: "source.json",
        type: "source"
      });
      const loaded = await service.loadProject({ projectId: "project-stale-unrelated" });

      expect(loaded.status).toBe("loaded");
      if (loaded.status !== "loaded") {
        throw new Error("expected project to load");
      }
      expect(loaded.snapshot.manifest.stages.render).toEqual({
        status: "completed",
        updatedAt: "2026-06-25T22:00:00.000Z"
      });
    } finally {
      await workspace.cleanup();
    }
  });
});
