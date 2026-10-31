/**
 * Proves task identity collisions are safe through the public handoff and
 * default-startup boundaries. The tests deliberately inspect durable bytes,
 * not private allocation helpers.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { createAgentSkillHandoffService } from "../../src/agent-handoff/agent-skill-handoff-service.js";
import { createLocalShellServerDependencies } from "../../src/backend/start.js";
import { hashManifest } from "../../src/schemas/manifest-serialization.js";
import { createValidManifestFixture } from "../01_project-workspace-manifest/fixtures/manifest-fixtures.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";
import { createTempAgentHandoffProject } from "../05_agent-skill-handoff/helpers/temp-agent-handoff-project.js";
import { createTaskIdCandidateFixture } from "./fixtures/task-id-candidates.js";

const now = "2026-07-19T09:00:00.000Z";

describe("collision-safe agent handoff task identity", () => {
  it("skips a restart-local ID collision without changing any existing task bytes", async () => {
    const workspace = await createTempWorkspace();
    try {
      const firstRuntime = createLocalShellServerDependencies({
        workspaceRoot: workspace.rootPath,
        repositoryRoot: process.cwd(),
        environment: {},
        // Deliberately replay the historical restart-local allocator. Default
        // startup now uses durable unique IDs; collision handling stays covered.
        createId: createTaskIdCandidateFixture(["local-shell-1", "local-shell-2"]).createId,
        now: () => now
      });
      const createdProject = await firstRuntime.workspace.createProject?.({
        source: { kind: "topic", value: "restart collision" }
      });
      if (createdProject === undefined) throw new Error("Expected project creation.");
      if (firstRuntime.handoffs?.createTaskRequest === undefined) {
        throw new Error("Expected default handoff request creation.");
      }

      const first = await firstRuntime.handoffs.createTaskRequest({
        projectId: createdProject.projectId,
        request: renderPackageRequest("first request")
      });
      expect(first).toMatchObject({ status: "created", request: { taskId: "local-shell-1" } });
      if (first?.status !== "created") throw new Error("Expected first handoff request creation.");

      const taskDirectory = join(createdProject.projectPath, "agent-handoff/tasks/local-shell-1");
      await mkdir(join(taskDirectory, "attempts/2"), { recursive: true });
      await mkdir(join(taskDirectory, "results/1"), { recursive: true });
      await writeFile(join(taskDirectory, "attempts/2/result.json"), "attempt bytes\n", "utf8");
      await writeFile(join(taskDirectory, "results/1/result.json"), "version bytes\n", "utf8");
      const preservedPaths = [
        "request.json",
        "status.json",
        "result.json",
        "attempts/2/result.json",
        "results/1/result.json"
      ] as const;
      const before = await readTaskBytes(taskDirectory, preservedPaths);

      const restartedRuntime = createLocalShellServerDependencies({
        workspaceRoot: workspace.rootPath,
        repositoryRoot: process.cwd(),
        environment: {},
        createId: createTaskIdCandidateFixture(["local-shell-1", "local-shell-2"]).createId,
        now: () => "2026-07-19T10:00:00.000Z"
      });
      if (restartedRuntime.handoffs?.createTaskRequest === undefined) {
        throw new Error("Expected restarted handoff request creation.");
      }
      const second = await restartedRuntime.handoffs.createTaskRequest({
        projectId: createdProject.projectId,
        request: renderPackageRequest("second request")
      });

      expect(second).toMatchObject({ status: "created", request: { taskId: "local-shell-2" } });
      await expect(readTaskBytes(taskDirectory, preservedPaths)).resolves.toEqual(before);
    } finally {
      await workspace.cleanup();
    }
  });

  it("reserves a shared concurrent candidate once and moves the losing caller to a unique ID", async () => {
    const project = await createTempAgentHandoffProject();
    const manifest = createValidManifestFixture();
    try {
      const serviceA = collisionService(project.projectPath, manifest, ["task-shared", "task-from-a"]);
      const serviceB = collisionService(project.projectPath, manifest, ["task-shared", "task-from-b"]);

      const [resultA, resultB] = await Promise.all([
        serviceA.createTaskRequest({ projectId: "project-test", request: renderPackageRequest("caller a") }),
        serviceB.createTaskRequest({ projectId: "project-test", request: renderPackageRequest("caller b") })
      ]);

      expect(resultA.status).toBe("created");
      expect(resultB.status).toBe("created");
      if (resultA.status !== "created" || resultB.status !== "created") {
        throw new Error("Expected both concurrent requests to be created.");
      }
      expect(new Set([resultA.request.taskId, resultB.request.taskId]).size).toBe(2);
      expect([resultA.request.taskId, resultB.request.taskId]).toContain("task-shared");

      const sharedResult = resultA.request.taskId === "task-shared" ? resultA : resultB;
      const sharedBytes = await readFile(
        join(project.projectPath, "agent-handoff/tasks/task-shared/request.json"),
        "utf8"
      );
      expect(JSON.parse(sharedBytes)).toEqual(sharedResult.request);
    } finally {
      await project.cleanup();
    }
  });

  it("returns typed exhaustion after the bounded attempts without changing the collided task", async () => {
    const project = await createTempAgentHandoffProject();
    const manifest = createValidManifestFixture();
    const before = await readFile(
      join(project.projectPath, "agent-handoff/tasks/task-1/request.json"),
      "utf8"
    );
    const candidates = createTaskIdCandidateFixture(["task-1"]);
    const service = createAgentSkillHandoffService({
      createId: candidates.createId,
      taskIdentityReservationAttempts: 2,
      now: () => now,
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
      fileReferences: { exists: async () => true }
    });

    try {
      await expect(
        service.createTaskRequest({
          projectId: "project-test",
          request: renderPackageRequest("cannot replace existing task")
        })
      ).resolves.toEqual({ status: "collision-exhausted", attempts: 2 });
      expect(candidates.calls()).toBe(2);
      await expect(
        readFile(join(project.projectPath, "agent-handoff/tasks/task-1/request.json"), "utf8")
      ).resolves.toBe(before);
    } finally {
      await project.cleanup();
    }
  });
});

function renderPackageRequest(instructions: string) {
  return {
    taskKind: "render-package" as const,
    targetSkill: "codex" as const,
    expectedInputs: [],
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
    ],
    projectArtifacts: [],
    instructions
  };
}

function collisionService(
  projectPath: string,
  manifest: ReturnType<typeof createValidManifestFixture>,
  candidates: readonly string[]
) {
  const fixture = createTaskIdCandidateFixture(candidates as readonly [string, ...string[]]);
  return createAgentSkillHandoffService({
    createId: fixture.createId,
    now: () => now,
    workspace: {
      capability: "project-workspace-manifest",
      loadProject: async () => ({
        status: "loaded",
        snapshot: {
          projectPath,
          manifest,
          loadedVersion: {
            schemaVersion: manifest.schemaVersion,
            manifestHash: hashManifest(manifest)
          },
          lastValidManifest: manifest
        }
      })
    },
    fileReferences: { exists: async () => true }
  });
}

async function readTaskBytes(
  taskDirectory: string,
  paths: readonly string[]
): Promise<Readonly<Record<string, string>>> {
  return Object.fromEntries(
    await Promise.all(paths.map(async (path) => [path, await readFile(join(taskDirectory, path), "utf8")]))
  );
}
