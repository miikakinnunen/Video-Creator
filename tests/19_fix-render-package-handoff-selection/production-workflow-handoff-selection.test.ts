import { describe, expect, it, vi } from "vitest";

import {
  createProductionWorkflowService,
  type AgentHandoffTaskDiscoveryIssue,
  type AgentHandoffTaskSummary,
  type ProductionWorkflowServiceDependencies
} from "../../src/index.js";

const projectId = "project-handoff-selection";

describe("production workflow render-package handoff selection", () => {
  it("keeps an explicit valid selection authoritative", async () => {
    const readTaskStatus = vi.fn(async () => ({ status: "read", taskStatus: { taskId: "task-older" } } as never));
    const service = createProductionWorkflowService(dependencies({
      tasks: [summary("task-newer", false), summary("task-older", false)],
      readTaskStatus
    }));

    const result = await service.read({ projectId, packageTaskId: "task-older" });

    expect(result.packageHandoffs).toEqual({
      state: "available",
      value: {
        tasks: [summary("task-newer", false), summary("task-older", false)],
        issues: [],
        selection: { state: "explicit", taskId: "task-older" }
      }
    });
    expect(result.packageHandoff).toEqual({ state: "available", value: { taskId: "task-older" } });
    expect(readTaskStatus).toHaveBeenCalledWith({ projectId, taskId: "task-older" });
  });

  it("recommends the newest valid non-imported task", async () => {
    const readTaskStatus = vi.fn(async ({ taskId }: { taskId: string }) => ({ status: "read", taskStatus: { taskId } } as never));
    const service = createProductionWorkflowService(dependencies({
      tasks: [summary("task-newest-imported", true), summary("task-newest-open", false), summary("task-old-open", false)],
      readTaskStatus
    }));

    const result = await service.read({ projectId });

    expect(result.packageHandoffs).toMatchObject({
      state: "available",
      value: { selection: { state: "recommended", taskId: "task-newest-open" } }
    });
    expect(result.packageHandoff).toEqual({ state: "available", value: { taskId: "task-newest-open" } });
  });

  it("falls back to the newest valid task when every task is imported", async () => {
    const readTaskStatus = vi.fn(async ({ taskId }: { taskId: string }) => ({ status: "read", taskStatus: { taskId } } as never));
    const service = createProductionWorkflowService(dependencies({
      tasks: [summary("task-newest", true), summary("task-older", true)],
      readTaskStatus
    }));

    const result = await service.read({ projectId });

    expect(result.packageHandoffs).toMatchObject({
      state: "available",
      value: { selection: { state: "recommended", taskId: "task-newest" } }
    });
    expect(result.packageHandoff).toEqual({ state: "available", value: { taskId: "task-newest" } });
  });

  it("excludes invalid entries from recommendation while preserving diagnostics and readable siblings", async () => {
    const issue: AgentHandoffTaskDiscoveryIssue = {
      taskId: "task-invalid",
      artifact: "request",
      code: "invalid",
      message: "The task request is invalid."
    };
    const service = createProductionWorkflowService({
      ...dependencies({ tasks: [summary("task-valid", false)], issues: [issue] }),
      packages: {
        readState: async () => ({ status: "active", identity: { packageHash: "prior-package" } } as never),
        checkReadiness: async () => ({ status: "ready" } as never)
      }
    });

    const result = await service.read({ projectId });

    expect(result.packageHandoffs).toMatchObject({
      state: "blocked",
      value: {
        tasks: [{ taskId: "task-valid" }],
        issues: [issue],
        selection: { state: "recommended", taskId: "task-valid" }
      }
    });
    expect(result.packageHandoff.state).toBe("available");
    expect(result.packagePreview).toMatchObject({
      state: "available",
      value: { identity: { packageHash: "prior-package" } }
    });
  });

  it("returns typed not-found state without replacing an explicit missing selection", async () => {
    const readTaskStatus = vi.fn(async () => ({ status: "read" } as never));
    const service = createProductionWorkflowService(dependencies({
      tasks: [summary("task-valid", false)],
      readTaskStatus
    }));

    const result = await service.read({ projectId, packageTaskId: "task-missing" });

    expect(result.packageHandoffs).toMatchObject({
      value: { selection: { state: "explicit", taskId: "task-missing" } }
    });
    expect(result.packageHandoff).toEqual({
      state: "blocked",
      issues: [{ code: "package-handoff-task-not-found", message: "The selected render-package handoff task was not found." }]
    });
    // Selected status starts independently so stalled discovery cannot hide it;
    // the authoritative collection must still reject this missing selection.
    expect(readTaskStatus).toHaveBeenCalledExactlyOnceWith({ projectId, taskId: "task-missing" });
  });

  it("keeps sibling resources readable when collection discovery fails", async () => {
    const service = createProductionWorkflowService({
      ...dependencies({ tasks: [] }),
      handoffs: {
        listTasks: async () => ({ status: "dependency-failed", dependency: "taskDiscovery.read", message: "Discovery failed." }),
        readTaskStatus: async () => ({ status: "read" } as never)
      },
      packages: {
        readState: async () => ({ status: "active", identity: { packageHash: "prior-package" } } as never),
        checkReadiness: async () => ({ status: "ready" } as never)
      }
    });

    const result = await service.read({ projectId });

    expect(result.packageHandoffs).toEqual({
      state: "blocked",
      issues: [{ code: "taskDiscovery.read", message: "Discovery failed." }]
    });
    expect(result.packageHandoff).toEqual({ state: "empty", message: "No render-package handoff task has been selected." });
    expect(result.packagePreview).toMatchObject({ state: "available", value: { identity: { packageHash: "prior-package" } } });
  });
});

function dependencies(input: {
  readonly tasks: readonly AgentHandoffTaskSummary[];
  readonly issues?: readonly AgentHandoffTaskDiscoveryIssue[];
  readonly readTaskStatus?: (input: { readonly projectId: string; readonly taskId: string }) => Promise<never>;
}): ProductionWorkflowServiceDependencies {
  return {
    handoffs: {
      listTasks: async () => ({ status: "listed", tasks: input.tasks, issues: input.issues ?? [] }),
      readTaskStatus: input.readTaskStatus ?? (async ({ taskId }) => ({ status: "read", taskStatus: { taskId } } as never))
    }
  };
}

function summary(taskId: string, resultAvailable: boolean): AgentHandoffTaskSummary {
  return {
    taskId,
    taskKind: "render-package",
    targetSkill: "codex",
    createdAt: "2026-07-19T10:00:00.000Z",
    updatedAt: "2026-07-19T10:00:00.000Z",
    taskStatus: resultAvailable ? "imported" : "pending",
    validation: { status: "valid", issues: [] },
    resultAvailable
  };
}
