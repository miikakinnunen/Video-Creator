// @vitest-environment jsdom
import { asProjectDiscovery } from "../33_narration-timeline-fix-and-loading-performance/discovery-fixture.js";

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { findProjectResumeButton, getWorkflowTab } from "../21_redesign-guided-frontend-workflow/helpers/project-browser.js";
import { afterEach, describe, expect, it, vi } from "vitest";

import { App } from "../../src/frontend/App.js";
import { initialShellAppState, shellAppReducer } from "../../src/frontend/app-state.js";
import type { ShellApiClient } from "../../src/frontend/api-client.js";

describe("render-package selection navigation", () => {
  afterEach(() => {
    window.history.replaceState(null, "", "/");
  });

  it("adopts and replaces a package task while preserving it through stage activity", () => {
    const adopted = shellAppReducer(initialShellAppState, {
      type: "select-package-task",
      projectId: "project-1",
      taskId: "recommended-task"
    });

    expect(adopted.packageTaskSelection).toEqual({ projectId: "project-1", taskId: "recommended-task" });
    expect(shellAppReducer(adopted, { type: "stage-action-start" }).packageTaskSelection).toEqual(adopted.packageTaskSelection);
    expect(shellAppReducer(adopted, { type: "stage-load-success", stageData: {} }).packageTaskSelection).toEqual(adopted.packageTaskSelection);
    expect(shellAppReducer(adopted, {
      type: "select-package-task",
      projectId: "project-1",
      taskId: "explicit-task"
    }).packageTaskSelection).toEqual({ projectId: "project-1", taskId: "explicit-task" });
  });

  it("clears package task state when leaving or switching projects", () => {
    const selected = shellAppReducer(initialShellAppState, {
      type: "select-package-task",
      projectId: "project-1",
      taskId: "project-1-task"
    });

    expect(shellAppReducer(selected, { type: "return-to-browser" }).packageTaskSelection).toBeUndefined();
    expect(shellAppReducer(selected, { type: "open-project-start" }).packageTaskSelection).toBeUndefined();
  });

  it("restores the URL task after remount and includes it in Render and Outputs refreshes", async () => {
    window.history.replaceState(null, "", "/?packageTaskId=authored-task");
    const readProductionWorkflow = vi.fn(async (_projectId: string, packageTaskId?: string) => workflow(packageTaskId));
    const apiClient = client(readProductionWorkflow);

    const first = render(<App apiClient={apiClient} />);
    fireEvent.click(await findProjectResumeButton("Project One"));
    await waitFor(() => expect(readProductionWorkflow).toHaveBeenCalledWith("project-1", "authored-task", { includeRender: true, signal: expect.any(AbortSignal) }));

    fireEvent.click(screen.getByRole("button", { name: "Refresh Render" }));
    await waitFor(() => expect(readProductionWorkflow.mock.calls.filter((call) => call[1] === "authored-task")).toHaveLength(2));

    fireEvent.click(getWorkflowTab("Review & Publish"));
    await waitFor(() => expect(readProductionWorkflow.mock.calls.filter((call) => call[1] === "authored-task")).toHaveLength(3));

    first.unmount();
    render(<App apiClient={apiClient} />);
    fireEvent.click(await findProjectResumeButton("Project One"));
    await waitFor(() => expect(readProductionWorkflow.mock.calls.filter((call) => call[1] === "authored-task")).toHaveLength(4));
  });

  it("removes a prior project's package task from navigation when another project opens", async () => {
    window.history.replaceState(null, "", "/?packageTaskId=project-1-task");
    const readProductionWorkflow = vi.fn(async (_projectId: string, packageTaskId?: string) => workflow(packageTaskId));
    const apiClient = client(readProductionWorkflow, true);

    render(<App apiClient={apiClient} />);
    fireEvent.click(await findProjectResumeButton("Project One"));
    await waitFor(() => expect(readProductionWorkflow).toHaveBeenCalledWith("project-1", "project-1-task", { includeRender: true, signal: expect.any(AbortSignal) }));

    fireEvent.click(screen.getByRole("button", { name: "Projects" }));
    fireEvent.click(await findProjectResumeButton("Project Two"));

    await waitFor(() => expect(readProductionWorkflow).toHaveBeenCalledWith("project-2", undefined, { includeRender: true, signal: expect.any(AbortSignal) }));
    expect(new URL(window.location.href).searchParams.has("packageTaskId")).toBe(false);
  });
});

function client(readProductionWorkflow: ShellApiClient["readProductionWorkflow"], includeSecondProject = false): ShellApiClient {
  const projects = [project("project-1", "Project One"), ...(includeSecondProject ? [project("project-2", "Project Two")] : [])];
  return {
    discoverProjects: async () => asProjectDiscovery(({ projects, invalidProjects: [] })),
    openProject: async (projectId: string) => ({
      project: projects.find((candidate) => candidate.projectId === projectId)!,
      selectedStage: "render",
      providers: { selections: {}, providers: [] },
      readiness: []
    }),
    readRenderStage: async () => ({
      preflight: { state: "available", data: { status: "ready", blockingIssues: [], warnings: [], tools: [] } },
      attempt: { state: "empty", data: { status: "none", blockingIssues: [], warnings: [], outputs: [] } },
      logs: { state: "empty", data: { status: "no-render-attempt", entries: [] } },
      outputs: { state: "empty", data: { status: "no-outputs-yet", outputs: [] } }
    }),
    readProductionWorkflow
  } as unknown as ShellApiClient;
}

function project(projectId: string, title: string) {
  return {
    projectId,
    folderName: projectId,
    title,
    source: { kind: "topic" as const, value: title },
    updatedAt: "2026-07-19T08:00:00.000Z",
    lastValidStage: "render" as const,
    stages: [{ stageId: "render" as const, status: "ready" as const }, { stageId: "outputs" as const, status: "ready" as const }]
  };
}

function workflow(packageTaskId?: string) {
  return {
    projectId: "project-1",
    packageRequest: { state: "blocked", issues: [] },
    packageHandoffs: {
      state: "available",
      value: {
        tasks: [],
        issues: [],
        selection: packageTaskId === undefined
          ? { state: "none" }
          : { state: "explicit", taskId: packageTaskId }
      }
    },
    packageHandoff: packageTaskId === undefined
      ? { state: "empty", message: "No task selected." }
      : { state: "available", value: { taskId: packageTaskId, status: "pending" } },
    packagePreview: { state: "empty", message: "No package." },
    packageReadiness: { state: "blocked", issues: [] },
    packageApproval: { state: "empty", message: "No approval." },
    technicalRender: { state: "empty", message: "No render." },
    qualityReport: { state: "empty", message: "No quality." },
    frames: { state: "empty", message: "No frames." },
    review: { state: "empty", message: "No review." }
  } as never;
}
