/**
 * Verifies the minimal scriptable workspace command entry point end-to-end.
 * These tests exercise public command calls and do not depend on browser UI or
 * internal service layout.
 */
import { writeFile } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { workspaceManifestFileName } from "../../src/filesystem/workspace-files.js";
import { serializeManifest } from "../../src/schemas/manifest-serialization.js";
import { runWorkspaceCommand } from "../../src/entrypoint/workspace-command.js";
import type { ProjectSnapshot } from "../../src/workspace/workspace-service.js";
import { createValidManifestFixture } from "./fixtures/manifest-fixtures.js";
import { createTempWorkspace } from "./helpers/temp-workspace.js";

describe("workspace command entry point", () => {
  it("exercises workspace operations end-to-end without a browser UI", async () => {
    const workspace = await createTempWorkspace();
    try {
      const common = {
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-command",
        now: () => "2026-06-26T01:00:00.000Z"
      };

      const created = await runWorkspaceCommand({
        ...common,
        command: "create",
        source: {
          kind: "topic",
          value: "Command project"
        }
      });
      expect(created.ok).toBe(true);
      const project = created.data as { projectPath: string; projectId: string };
      await writeFile(join(project.projectPath, "research.json"), "research", "utf8");

      expect((await runWorkspaceCommand({ ...common, command: "discover" })).ok).toBe(true);
      const loaded = await runWorkspaceCommand({ ...common, command: "load", projectId: project.projectId });
      expect(loaded.ok).toBe(true);
      const snapshot = (loaded.data as { snapshot: ProjectSnapshot }).snapshot;
      expect((await runWorkspaceCommand({ command: "validate", projectPath: project.projectPath })).ok).toBe(true);
      expect(
        (
          await runWorkspaceCommand({
            ...common,
            command: "update-stage",
            projectId: project.projectId,
            stageId: "script",
            status: "completed"
          })
        ).ok
      ).toBe(true);
      const artifact = await runWorkspaceCommand({
        ...common,
        command: "register-artifact",
        projectId: project.projectId,
        stageId: "source",
        artifactId: "research",
        path: "research.json",
        type: "research"
      });
      expect(artifact.ok).toBe(true);
      const artifactHash = (artifact.data as { artifact: { hash: string } }).artifact.hash;
      expect(
        (
          await runWorkspaceCommand({
            ...common,
            command: "register-approval",
            projectId: project.projectId,
            approvalId: "approval-command",
            stageId: "source",
            artifactId: "research",
            artifactHash,
            approver: "Miika"
          })
        ).ok
      ).toBe(true);
      expect((await runWorkspaceCommand({ ...common, command: "detect-conflicts", snapshot })).ok).toBe(true);

      const backupPath = join(workspace.rootPath, "backup.json");
      await writeFile(backupPath, serializeManifest(createValidManifestFixture({ projectId: "project-command" })), "utf8");
      await writeFile(join(project.projectPath, workspaceManifestFileName), "{ broken", "utf8");
      expect(
        (
          await runWorkspaceCommand({
            ...common,
            command: "import-backup",
            projectPath: project.projectPath,
            backupManifestPath: backupPath
          })
        ).ok
      ).toBe(true);
      expect(
        (
          await runWorkspaceCommand({
            ...common,
            command: "create-repaired-copy",
            projectPath: project.projectPath,
            source: {
              kind: "topic",
              value: "Command repaired"
            }
          })
        ).ok
      ).toBe(true);
    } finally {
      await workspace.cleanup();
    }
  });
});
