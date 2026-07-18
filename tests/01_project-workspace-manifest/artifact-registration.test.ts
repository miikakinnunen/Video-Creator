/**
 * Verifies artifact registration through the public workspace service. These
 * tests assert persisted manifest references and file hashes, not internal
 * hashing or path resolution helpers.
 */
import { writeFile } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "./helpers/temp-workspace.js";

describe("artifact registration", () => {
  it("registers a new artifact with stable ID, version, path, type, hash, and timestamps", async () => {
    const workspace = await createTempWorkspace();
    try {
      const service = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-artifact",
        now: () => "2026-06-25T16:00:00.000Z"
      });
      const project = await service.createProject({
        source: {
          kind: "topic",
          value: "Artifact project"
        }
      });
      await writeFile(join(project.projectPath, "research.json"), "{\"ok\":true}", "utf8");

      const result = await service.registerArtifact({
        projectId: "project-artifact",
        stageId: "source",
        artifactId: "research",
        path: "research.json",
        type: "research"
      });

      expect(result.status).toBe("registered");
      if (result.status !== "registered") {
        throw new Error("expected artifact to register");
      }
      expect(result.artifact).toMatchObject({
        artifactId: "research",
        stageId: "source",
        path: "research.json",
        type: "research",
        version: 1,
        createdAt: "2026-06-25T16:00:00.000Z",
        updatedAt: "2026-06-25T16:00:00.000Z"
      });
      expect(result.artifact.hash).toMatch(/^sha256:/);
    } finally {
      await workspace.cleanup();
    }
  });

  it("updates an existing artifact version after content changes", async () => {
    const workspace = await createTempWorkspace();
    try {
      const service = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-artifact-update",
        now: () => "2026-06-25T17:00:00.000Z"
      });
      const project = await service.createProject({
        source: {
          kind: "topic",
          value: "Artifact update project"
        }
      });
      const artifactPath = join(project.projectPath, "research.json");
      await writeFile(artifactPath, "first", "utf8");
      const first = await service.registerArtifact({
        projectId: "project-artifact-update",
        stageId: "source",
        artifactId: "research",
        path: "research.json",
        type: "research"
      });
      await writeFile(artifactPath, "second", "utf8");

      const second = await service.registerArtifact({
        projectId: "project-artifact-update",
        stageId: "source",
        artifactId: "research",
        path: "research.json",
        type: "research"
      });

      expect(first.status).toBe("registered");
      expect(second.status).toBe("registered");
      if (first.status !== "registered" || second.status !== "registered") {
        throw new Error("expected both artifact registrations to succeed");
      }
      expect(second.artifact.version).toBe(2);
      expect(second.artifact.hash).not.toBe(first.artifact.hash);
    } finally {
      await workspace.cleanup();
    }
  });

  it("keeps an unchanged artifact registration idempotent", async () => {
    const workspace = await createTempWorkspace();
    try {
      const service = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-artifact-idempotent",
        now: () => "2026-06-25T17:30:00.000Z"
      });
      const project = await service.createProject({
        source: { kind: "topic", value: "Artifact idempotency project" }
      });
      await writeFile(join(project.projectPath, "research.json"), "unchanged", "utf8");

      const first = await service.registerArtifact({
        projectId: project.projectId,
        stageId: "source",
        artifactId: "research",
        path: "research.json",
        type: "research"
      });
      const second = await service.registerArtifact({
        projectId: project.projectId,
        stageId: "source",
        artifactId: "research",
        path: "research.json",
        type: "research"
      });

      expect(first).toMatchObject({ status: "registered", artifact: { version: 1 } });
      expect(second).toEqual(first);
    } finally {
      await workspace.cleanup();
    }
  });

  it("preserves the previous artifact reference after invalid registration", async () => {
    const workspace = await createTempWorkspace();
    try {
      const service = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-artifact-invalid",
        now: () => "2026-06-25T18:00:00.000Z"
      });
      const project = await service.createProject({
        source: {
          kind: "topic",
          value: "Artifact invalid project"
        }
      });
      await writeFile(join(project.projectPath, "research.json"), "valid", "utf8");
      const first = await service.registerArtifact({
        projectId: "project-artifact-invalid",
        stageId: "source",
        artifactId: "research",
        path: "research.json",
        type: "research"
      });

      const invalid = await service.registerArtifact({
        projectId: "project-artifact-invalid",
        stageId: "source",
        artifactId: "research",
        path: "missing.json",
        type: "research"
      });
      const loaded = await service.loadProject({ projectId: "project-artifact-invalid" });

      expect(first.status).toBe("registered");
      expect(invalid.status).toBe("invalid");
      expect(loaded.status).toBe("loaded");
      if (first.status !== "registered" || loaded.status !== "loaded") {
        throw new Error("expected valid artifact and loaded project");
      }
      expect(loaded.snapshot.manifest.artifacts.research).toEqual(first.artifact);
    } finally {
      await workspace.cleanup();
    }
  });
});
