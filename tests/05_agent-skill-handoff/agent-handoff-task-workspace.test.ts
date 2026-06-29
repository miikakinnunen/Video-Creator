/**
 * Verifies project-local agent handoff task workspace preparation. These tests
 * use the public service surface and do not inspect private path helpers.
 */
import { access } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { createAgentSkillHandoffService } from "../../src/agent-handoff/agent-skill-handoff-service.js";
import { hashManifest } from "../../src/schemas/manifest-serialization.js";
import { createValidManifestFixture } from "../01_project-workspace-manifest/fixtures/manifest-fixtures.js";
import { createTempAgentHandoffProject } from "./helpers/temp-agent-handoff-project.js";

describe("agent handoff task workspace", () => {
  it("prepares a stable project-local task directory and canonical file references", async () => {
    const project = await createTempAgentHandoffProject();
    const manifest = createValidManifestFixture();
    const service = createAgentSkillHandoffService({
      createId: () => "task-2",
      now: () => "2026-06-29T09:00:00.000Z",
      workspace: {
        capability: "project-workspace-manifest",
        loadProject: async () => ({
          status: "loaded",
          snapshot: {
            projectPath: project.projectPath,
            manifest,
            loadedVersion: {
              schemaVersion: manifest.schemaVersion,
              manifestHash: hashManifest(manifest)
            },
            lastValidManifest: manifest
          }
        })
      },
      fileReferences: {
        exists: async () => true
      }
    });

    try {
      const result = await service.ensureTaskWorkspace({
        projectId: "project-test",
        taskId: "task-2"
      });

      expect(result).toEqual({
        status: "ready",
        projectPath: project.projectPath,
        taskId: "task-2",
        taskDirectory: "agent-handoff/tasks/task-2",
        requestPath: "agent-handoff/tasks/task-2/request.json",
        statusPath: "agent-handoff/tasks/task-2/status.json",
        resultPath: "agent-handoff/tasks/task-2/result.json",
        companionsDirectory: "agent-handoff/tasks/task-2/companions",
        outputsDirectory: "agent-handoff/tasks/task-2/outputs",
        attemptsDirectory: "agent-handoff/tasks/task-2/attempts",
        versionsDirectory: "agent-handoff/tasks/task-2/results"
      });
      await expect(access(join(project.projectPath, "agent-handoff", "tasks", "task-2"))).resolves.toBeUndefined();
    } finally {
      await project.cleanup();
    }
  });
});
