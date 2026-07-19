// @vitest-environment jsdom

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { App } from "../../src/frontend/App.js";
import type { ShellApiClient } from "../../src/frontend/api-client.js";

describe("render-package handoff selector", () => {
  afterEach(() => {
    window.history.replaceState(null, "", "/");
  });

  it("renders every valid handoff summary and makes explicit selection authoritative", async () => {
    window.history.replaceState(null, "", "/?packageTaskId=authored-earlier");
    const readProductionWorkflow = vi.fn(async (_projectId: string, packageTaskId?: string) => workflow({
      selection: { state: "explicit", taskId: packageTaskId ?? "authored-earlier" },
      selectedTaskId: packageTaskId ?? "authored-earlier"
    }));

    render(<App apiClient={client(readProductionWorkflow)} />);
    await openProject();

    const selector = await screen.findByRole("combobox", { name: "Render package handoff" });
    expect(screen.getByRole("option", { name: /authored-earlier.*completed/i })).toBeTruthy();
    expect(screen.getByRole("option", { name: /newer-failed.*failed/i })).toBeTruthy();
    expect((selector as HTMLSelectElement).value).toBe("authored-earlier");

    fireEvent.change(selector, { target: { value: "newer-failed" } });

    await waitFor(() => expect(readProductionWorkflow).toHaveBeenCalledWith(projectId, "newer-failed"));
    expect(new URL(window.location.href).searchParams.get("packageTaskId")).toBe("newer-failed");
  });

  it("adopts a recommended task into the URL without creating a replacement request", async () => {
    const createProductionPackageRequest = vi.fn();
    const readProductionWorkflow = vi.fn(async (_projectId: string, packageTaskId?: string) => workflow({
      selection: packageTaskId === undefined
        ? { state: "recommended", taskId: "authored-earlier" }
        : { state: "explicit", taskId: packageTaskId },
      selectedTaskId: packageTaskId ?? "authored-earlier"
    }));

    render(<App apiClient={client(readProductionWorkflow, createProductionPackageRequest)} />);
    await openProject();

    await waitFor(() => expect(new URL(window.location.href).searchParams.get("packageTaskId")).toBe("authored-earlier"));
    await waitFor(() => expect(readProductionWorkflow).toHaveBeenCalledWith(projectId, "authored-earlier"));
    expect(createProductionPackageRequest).not.toHaveBeenCalled();
  });

  it("keeps valid choices visible beside invalid-task diagnostics", async () => {
    const readProductionWorkflow = vi.fn(async () => workflow({
      selection: { state: "recommended", taskId: "authored-earlier" },
      selectedTaskId: "authored-earlier",
      collectionState: "blocked",
      issues: [{
        taskId: "damaged-task",
        artifact: "request",
        code: "invalid",
        message: "The damaged task request metadata is invalid."
      }]
    }));

    render(<App apiClient={client(readProductionWorkflow)} />);
    await openProject();

    expect(await screen.findByRole("option", { name: /authored-earlier.*completed/i })).toBeTruthy();
    expect(screen.getByRole("option", { name: /newer-failed.*failed/i })).toBeTruthy();
    expect(screen.getByText("The damaged task request metadata is invalid.")).toBeTruthy();
  });

  it("shows a missing explicit selection and requires another valid choice", async () => {
    window.history.replaceState(null, "", "/?packageTaskId=missing-task");
    const createProductionPackageRequest = vi.fn();
    const readProductionWorkflow = vi.fn(async (_projectId: string, packageTaskId?: string) => workflow({
      selection: { state: "explicit", taskId: packageTaskId ?? "missing-task" },
      selectedTaskId: undefined,
      handoffIssue: "The selected render-package handoff task was not found."
    }));

    render(<App apiClient={client(readProductionWorkflow, createProductionPackageRequest)} />);
    await openProject();

    expect(await screen.findByText("The selected render-package handoff task was not found.")).toBeTruthy();
    const selector = screen.getByRole("combobox", { name: "Render package handoff" }) as HTMLSelectElement;
    expect(selector.value).toBe("");
    expect(createProductionPackageRequest).not.toHaveBeenCalled();
  });
});

const projectId = "project-selector";

async function openProject(): Promise<void> {
  fireEvent.click(await screen.findByRole("button", { name: "Selector Project" }));
  expect(await screen.findByRole("heading", { name: "Selector Project" })).toBeTruthy();
}

function client(
  readProductionWorkflow: ShellApiClient["readProductionWorkflow"],
  createProductionPackageRequest = vi.fn()
): ShellApiClient {
  const project = {
    projectId,
    folderName: "selector-project",
    title: "Selector Project",
    source: { kind: "topic" as const, value: "selection" },
    updatedAt: "2026-07-19T08:00:00.000Z",
    lastValidStage: "render" as const,
    stages: [{ stageId: "render" as const, status: "ready" as const }]
  };
  return {
    listProjects: async () => ({ projects: [project], invalidProjects: [] }),
    openProject: async () => ({
      project,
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
    readProductionWorkflow,
    createProductionPackageRequest
  } as unknown as ShellApiClient;
}

interface WorkflowOptions {
  readonly selection: { readonly state: "explicit" | "recommended"; readonly taskId: string };
  readonly selectedTaskId?: string;
  readonly collectionState?: "available" | "blocked";
  readonly issues?: readonly Record<string, unknown>[];
  readonly handoffIssue?: string;
}

function workflow(options: WorkflowOptions) {
  const collection = {
    tasks: [
      summary("authored-earlier", "completed", "2026-07-18T09:00:00.000Z", true),
      summary("newer-failed", "failed", "2026-07-19T09:00:00.000Z", false)
    ],
    issues: options.issues ?? [],
    selection: options.selection
  };
  return {
    projectId,
    packageRequest: { state: "blocked", issues: [] },
    packageHandoffs: options.collectionState === "blocked"
      ? { state: "blocked", issues: options.issues ?? [], value: collection }
      : { state: "available", value: collection },
    packageHandoff: options.selectedTaskId === undefined
      ? { state: "blocked", issues: [{ code: "package-handoff-task-not-found", message: options.handoffIssue }] }
      : { state: "available", value: { taskId: options.selectedTaskId, status: options.selectedTaskId === "newer-failed" ? "failed" : "completed" } },
    packagePreview: { state: "empty", message: "No package." },
    packageReadiness: { state: "blocked", issues: [] },
    packageApproval: { state: "empty", message: "No approval." },
    technicalRender: { state: "empty", message: "No render." },
    qualityReport: { state: "empty", message: "No quality." },
    frames: { state: "empty", message: "No frames." },
    review: { state: "empty", message: "No review." }
  } as never;
}

function summary(taskId: string, taskStatus: string, updatedAt: string, resultAvailable: boolean) {
  return {
    taskId,
    taskKind: "render-package",
    targetSkill: "codex",
    createdAt: updatedAt,
    updatedAt,
    taskStatus,
    validation: { request: "valid", status: "valid", result: resultAvailable ? "valid" : "missing" },
    resultAvailable
  };
}
