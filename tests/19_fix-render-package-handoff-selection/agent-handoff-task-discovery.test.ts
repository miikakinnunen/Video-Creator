/**
 * Proves durable task discovery through the public handoff service and command
 * boundaries. The tests create only persisted artifacts and fresh services so
 * no in-memory request state can satisfy restart discovery.
 */
import { access, mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { serializeAgentHandoffArtifact } from "../../src/agent-handoff/agent-handoff-artifact.js";
import {
  createAgentSkillHandoffService,
  type AgentSkillHandoffDependencies
} from "../../src/agent-handoff/agent-skill-handoff-service.js";
import { runAgentHandoffCommand } from "../../src/entrypoint/agent-handoff-command.js";
import { hashManifest } from "../../src/schemas/manifest-serialization.js";
import { createValidManifestFixture } from "../01_project-workspace-manifest/fixtures/manifest-fixtures.js";
import {
  createAgentHandoffRequestFixture,
  createAgentHandoffResultFixture,
  createAgentHandoffStatusFixture
} from "../05_agent-skill-handoff/fixtures/agent-handoff-fixtures.js";

const projectId = "project-discovery";

describe("durable agent handoff task discovery", () => {
  it("filters restart-discovered tasks and preserves deterministic partial results", async () => {
    const fixture = await createDiscoveryProject();
    try {
      await fixture.writeTask("task-z", "render-package", "2026-07-19T09:00:00.000Z");
      await fixture.writeTask("task-a", "render-package", "2026-07-19T12:00:00.000Z");
      await fixture.writeTask("task-b", "render-package", "2026-07-19T12:00:00.000Z", {
        statusContent: "{ invalid status json"
      });
      await fixture.writeTask("task-research", "research-brief", "2026-07-19T13:00:00.000Z");
      await fixture.writeRawTask("task-broken", {
        requestContent: "{ invalid request json",
        statusContent: "{}",
        resultContent: "{}"
      });

      const restartedService = createAgentSkillHandoffService(fixture.dependencies());
      const result = await restartedService.listTasks({ projectId, taskKind: "render-package" });

      expect(result).toMatchObject({
        status: "listed",
        tasks: [
          {
            taskId: "task-a",
            taskKind: "render-package",
            targetSkill: "codex",
            updatedAt: "2026-07-19T12:00:00.000Z",
            taskStatus: "pending",
            validation: { status: "valid" },
            resultAvailable: false
          },
          {
            taskId: "task-b",
            taskKind: "render-package",
            targetSkill: "codex",
            updatedAt: "2026-07-19T12:00:00.000Z",
            validation: { status: "invalid" },
            resultAvailable: false
          },
          {
            taskId: "task-z",
            taskKind: "render-package",
            targetSkill: "codex",
            updatedAt: "2026-07-19T09:00:00.000Z",
            taskStatus: "pending",
            validation: { status: "valid" },
            resultAvailable: false
          }
        ]
      });
      if (result.status !== "listed") throw new Error("Expected listed discovery result.");
      expect(result.issues).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ taskId: "task-b", artifact: "status", code: "invalid" }),
          expect.objectContaining({ taskId: "task-broken", artifact: "request", code: "invalid" })
        ])
      );
      expect(JSON.stringify(result)).not.toContain(fixture.projectPath);
      expect(result.tasks.map(({ taskId }) => taskId)).toEqual(["task-a", "task-b", "task-z"]);
    } finally {
      await fixture.cleanup();
    }
  });

  it("returns not-found without creating handoff storage", async () => {
    const rootPath = await mkdtemp(join(tmpdir(), "video-creator-discovery-missing-"));
    const missingProjectPath = join(rootPath, "missing-project");
    const dependencies = dependenciesFor(missingProjectPath, false);

    try {
      await expect(
        createAgentSkillHandoffService(dependencies).listTasks({ projectId: "missing-project" })
      ).resolves.toEqual({ status: "not-found", projectId: "missing-project" });
      await expect(access(join(missingProjectPath, "agent-handoff"))).rejects.toThrow();
    } finally {
      await rm(rootPath, { force: true, recursive: true });
    }
  });

  it("exposes filtered discovery through the scriptable command", async () => {
    const fixture = await createDiscoveryProject();
    try {
      await fixture.writeTask("task-command", "render-package", "2026-07-19T14:00:00.000Z");

      await expect(
        runAgentHandoffCommand({
          command: "list-tasks",
          dependencies: fixture.dependencies(),
          projectId,
          taskKind: "render-package"
        })
      ).resolves.toMatchObject({
        ok: true,
        code: "agent-handoff-tasks-listed",
        data: {
          status: "listed",
          tasks: [{ taskId: "task-command", taskKind: "render-package" }],
          issues: []
        }
      });
    } finally {
      await fixture.cleanup();
    }
  });
});

interface RawTaskFiles {
  readonly requestContent: string;
  readonly statusContent: string;
  readonly resultContent: string;
}

interface WriteTaskOptions {
  readonly statusContent?: string;
  readonly resultContent?: string;
}

async function createDiscoveryProject() {
  const rootPath = await mkdtemp(join(tmpdir(), "video-creator-discovery-"));
  const projectPath = join(rootPath, "project");
  await mkdir(projectPath, { recursive: true });

  return {
    projectPath,
    dependencies: () => dependenciesFor(projectPath, true),
    async writeTask(
      taskId: string,
      taskKind: "render-package" | "research-brief",
      updatedAt: string,
      options: WriteTaskOptions = {}
    ): Promise<void> {
      const request = createAgentHandoffRequestFixture({
        taskId,
        taskKind,
        ...(taskKind === "render-package"
          ? {
              expectedOutputs: [
                {
                  outputId: "render-package-manifest",
                  type: "structured-json" as const,
                  path: "render-package/manifest.json",
                  schemaId: "video-render-package.v1"
                },
                {
                  outputId: "render-package-report",
                  type: "markdown-companion" as const,
                  path: "render-package/report.md"
                }
              ]
            }
          : {}),
        createdAt: updatedAt,
        updatedAt,
        statusRef: `agent-handoff/tasks/${taskId}/status.json`
      });
      const status = createAgentHandoffStatusFixture({
        taskId,
        taskKind,
        createdAt: updatedAt,
        updatedAt
      });
      const result = createAgentHandoffResultFixture({ taskId, taskKind });
      await this.writeRawTask(taskId, {
        requestContent: serializeAgentHandoffArtifact(request),
        statusContent: options.statusContent ?? serializeAgentHandoffArtifact(status),
        resultContent: options.resultContent ?? serializeAgentHandoffArtifact(result)
      });
    },
    async writeRawTask(taskId: string, files: RawTaskFiles): Promise<void> {
      const taskPath = join(projectPath, "agent-handoff", "tasks", taskId);
      await mkdir(taskPath, { recursive: true });
      await Promise.all([
        writeFile(join(taskPath, "request.json"), files.requestContent, "utf8"),
        writeFile(join(taskPath, "status.json"), files.statusContent, "utf8"),
        writeFile(join(taskPath, "result.json"), files.resultContent, "utf8")
      ]);
    },
    async cleanup(): Promise<void> {
      await rm(rootPath, { force: true, recursive: true });
    }
  };
}

function dependenciesFor(projectPath: string, loaded: boolean): AgentSkillHandoffDependencies {
  const manifest = createValidManifestFixture({ projectId });
  return {
    createId: () => "unused",
    now: () => "2026-07-19T15:00:00.000Z",
    workspace: {
      capability: "project-workspace-manifest",
      loadProject: async ({ projectId: requestedProjectId }) =>
        loaded
          ? {
              status: "loaded" as const,
              snapshot: {
                projectPath,
                manifest,
                loadedVersion: {
                  schemaVersion: manifest.schemaVersion,
                  manifestHash: hashManifest(manifest)
                },
                lastValidManifest: manifest
              }
            }
          : { status: "not-found" as const, projectId: requestedProjectId }
    },
    fileReferences: { exists: async () => true }
  };
}
