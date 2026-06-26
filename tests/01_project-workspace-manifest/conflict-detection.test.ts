/**
 * Verifies external change detection through validated project snapshots. These
 * tests assert conflict reports while ensuring the previously loaded manifest
 * remains available to callers.
 */
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { workspaceManifestFileName } from "../../src/filesystem/workspace-files.js";
import { serializeManifest } from "../../src/schemas/manifest-serialization.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "./helpers/temp-workspace.js";

describe("external conflict detection", () => {
  it("detects external manifest changes while preserving the loaded snapshot", async () => {
    const workspace = await createTempWorkspace();
    try {
      const service = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-conflict",
        now: () => "2026-06-25T23:00:00.000Z"
      });
      const project = await service.createProject({
        source: {
          kind: "topic",
          value: "Conflict project"
        }
      });
      const loaded = await service.loadProject({ projectId: "project-conflict" });
      if (loaded.status !== "loaded") {
        throw new Error("expected project to load");
      }
      await writeFile(
        join(project.projectPath, workspaceManifestFileName),
        serializeManifest({ ...loaded.snapshot.manifest, title: "Edited outside" }),
        "utf8"
      );

      const conflicts = await service.detectConflicts({ snapshot: loaded.snapshot });

      expect(conflicts.conflicts).toEqual([{ type: "external-manifest-change" }]);
      expect(conflicts.lastValidManifest.title).toBe("Conflict project");
    } finally {
      await workspace.cleanup();
    }
  });

  it("detects external artifact changes and identifies the affected artifact and stage", async () => {
    const workspace = await createTempWorkspace();
    try {
      const service = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-artifact-conflict",
        now: () => "2026-06-25T23:30:00.000Z"
      });
      const project = await service.createProject({
        source: {
          kind: "topic",
          value: "Artifact conflict project"
        }
      });
      await writeFile(join(project.projectPath, "research.json"), "registered", "utf8");
      await service.registerArtifact({
        projectId: "project-artifact-conflict",
        stageId: "source",
        artifactId: "research",
        path: "research.json",
        type: "research"
      });
      const loaded = await service.loadProject({ projectId: "project-artifact-conflict" });
      if (loaded.status !== "loaded") {
        throw new Error("expected project to load");
      }
      await writeFile(join(project.projectPath, "research.json"), "changed externally", "utf8");

      const conflicts = await service.detectConflicts({ snapshot: loaded.snapshot });

      expect(conflicts.conflicts).toEqual([
        {
          type: "external-artifact-change",
          artifactId: "research",
          stageId: "source"
        }
      ]);
    } finally {
      await workspace.cleanup();
    }
  });

  it("reports invalid external metadata while preserving last valid loaded state", async () => {
    const workspace = await createTempWorkspace();
    try {
      const service = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-invalid-conflict",
        now: () => "2026-06-25T23:45:00.000Z"
      });
      const project = await service.createProject({
        source: {
          kind: "topic",
          value: "Invalid conflict project"
        }
      });
      const loaded = await service.loadProject({ projectId: "project-invalid-conflict" });
      if (loaded.status !== "loaded") {
        throw new Error("expected project to load");
      }
      const manifestPath = join(project.projectPath, workspaceManifestFileName);
      const original = await readFile(manifestPath, "utf8");
      await writeFile(manifestPath, "{ invalid", "utf8");

      const conflicts = await service.detectConflicts({ snapshot: loaded.snapshot });

      expect(conflicts.conflicts).toEqual([
        {
          type: "invalid-external-metadata",
          reason: "malformed-metadata"
        }
      ]);
      expect(conflicts.lastValidManifest.title).toBe("Invalid conflict project");
      expect(await readFile(manifestPath, "utf8")).not.toBe(original);
    } finally {
      await workspace.cleanup();
    }
  });
});
