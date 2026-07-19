import { describe, expect, it } from "vitest";

import { createLocalShellServer } from "../../src/backend/server.js";
import { createLocalShellServerDependencies } from "../../src/backend/start.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";

describe("render-package handoff restart smoke", () => {
  it("reopens an earlier authored task beside a newer failed task without creating a replacement", async () => {
    const workspace = await createTempWorkspace();
    let now = "2026-07-19T14:00:00.000Z";
    try {
      const firstRuntime = createLocalShellServerDependencies({
        workspaceRoot: workspace.rootPath,
        repositoryRoot: process.cwd(),
        environment: {},
        now: () => now
      });
      const project = await firstRuntime.workspace.createProject?.({ source: { kind: "topic", value: "restart handoff smoke" } });
      const createTaskRequest = firstRuntime.handoffs?.createTaskRequest;
      const importTaskOutput = firstRuntime.handoffs?.importTaskOutput;
      if (project === undefined || createTaskRequest === undefined || importTaskOutput === undefined) {
        throw new Error("Expected default handoff startup wiring.");
      }

      const earlier = await createTaskRequest({ projectId: project.projectId, request: request("authored earlier") });
      now = "2026-07-19T15:00:00.000Z";
      const newer = await createTaskRequest({ projectId: project.projectId, request: request("newer failed") });
      if (earlier.status !== "created" || newer.status !== "created") throw new Error("Expected two durable handoff tasks.");

      await expect(importTaskOutput({
        projectId: project.projectId,
        taskId: newer.request.taskId,
        outputRefs: ["render-package/manifest.json", "render-package/report.md"]
      })).resolves.toMatchObject({ status: "invalid" });

      const restarted = createLocalShellServerDependencies({
        workspaceRoot: workspace.rootPath,
        repositoryRoot: process.cwd(),
        environment: {},
        now: () => "2026-07-19T16:00:00.000Z"
      });
      const listTasks = restarted.handoffs?.listTasks;
      if (listTasks === undefined) throw new Error("Expected restarted handoff discovery wiring.");
      const server = createLocalShellServer(restarted);
      const response = await server.inject({
        method: "GET",
        url: `/api/projects/${project.projectId}/production-workflow?packageTaskId=${earlier.request.taskId}`
      });

      expect(response.statusCode).toBe(200);
      expect(response.json()).toMatchObject({
        packageHandoffs: {
          state: "available",
          value: {
            tasks: [
              { taskId: newer.request.taskId, taskStatus: "recovery-required" },
              { taskId: earlier.request.taskId, taskStatus: "pending" }
            ],
            selection: { state: "explicit", taskId: earlier.request.taskId }
          }
        },
        packageHandoff: { state: "available", value: { taskId: earlier.request.taskId, status: "pending" } }
      });
      await expect(listTasks({ projectId: project.projectId, taskKind: "render-package" }))
        .resolves.toMatchObject({
          status: "listed",
          tasks: [{ taskId: newer.request.taskId }, { taskId: earlier.request.taskId }]
        });
    } finally {
      await workspace.cleanup();
    }
  });
});

function request(label: string) {
  return {
    taskKind: "render-package" as const,
    targetSkill: "codex" as const,
    expectedInputs: [],
    expectedOutputs: [
      { outputId: "render-package-manifest", type: "structured-json" as const, path: "render-package/manifest.json", schemaId: "video-render-package.v1" },
      { outputId: "render-package-report", type: "markdown-companion" as const, path: "render-package/report.md" }
    ],
    projectArtifacts: [],
    instructions: label
  };
}
