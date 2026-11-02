// @vitest-environment jsdom
import { asProjectDiscovery } from "../33_narration-timeline-fix-and-loading-performance/discovery-fixture.js";

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { findProjectResumeButton } from "../21_redesign-guided-frontend-workflow/helpers/project-browser.js";
import { afterEach, describe, expect, it, vi } from "vitest";

import { App } from "../../src/frontend/App.js";
import type { ShellApiClient } from "../../src/frontend/api-client.js";

describe("selected render-package mutation recovery", () => {
  afterEach(() => {
    window.history.replaceState(null, "", "/");
  });

  it.each([
    ["invalid", "render-package/scenes/scene-2.html", "The selected package member changed after authoring."],
    ["recovery-required", "production-timeline/active.json", "The selected task uses stale production inputs."]
  ] as const)("keeps resolved %s import feedback bound to the selected task", async (status, affectedPath, message) => {
    window.history.replaceState(null, "", "/?packageTaskId=authored-earlier");
    const readProductionWorkflow = vi.fn(async (_projectId: string, packageTaskId?: string) => workflow(packageTaskId));
    const importProductionPackage = vi.fn(async () => ({
      status,
      issues: [{
        code: status === "invalid" ? "changed-member-hash" : "stale-upstream-input",
        message,
        ...(status === "invalid" ? { memberPath: affectedPath } : { upstream: affectedPath })
      }]
    }));
    const generateProductionPackageRerun = vi.fn(async () => ({
      status: "generated",
      instruction: {
        taskId: "authored-earlier",
        instructionText: `Rerun authored-earlier for ${affectedPath}.`
      }
    }));

    render(<App apiClient={client({
      readProductionWorkflow,
      importProductionPackage,
      generateProductionPackageRerun
    })} />);

    fireEvent.click(await findProjectResumeButton("Recovery Project"));
    expect(await screen.findByText("prior-package")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Import render package" }));

    await waitFor(() => expect(importProductionPackage).toHaveBeenCalledWith(projectId, {
      taskId: "authored-earlier",
      outputRefs: ["render-package/manifest.json", "render-package/report.md"]
    }));
    expect(await screen.findByText(message)).toBeTruthy();
    expect(screen.getByText(affectedPath)).toBeTruthy();
    expect(screen.getByText("prior-package")).toBeTruthy();
    expect(await screen.findByText(`Rerun authored-earlier for ${affectedPath}.`)).toBeTruthy();
    await waitFor(() => expect(generateProductionPackageRerun).toHaveBeenCalledWith(projectId, "authored-earlier"));
    await waitFor(() => expect(readProductionWorkflow.mock.calls.filter((call) => call[1] === "authored-earlier").length).toBeGreaterThan(1));
    expect(new URL(window.location.href).searchParams.get("packageTaskId")).toBe("authored-earlier");
  });

  it("retries a failed selected-task import successfully without creating a replacement request", async () => {
    window.history.replaceState(null, "", "/?packageTaskId=authored-earlier");
    const createProductionPackageRequest = vi.fn();
    const readProductionWorkflow = vi.fn(async (_projectId: string, packageTaskId?: string) => workflow(packageTaskId));
    const importProductionPackage = vi.fn()
      .mockResolvedValueOnce({
        status: "invalid",
        issues: [{ code: "unsafe-member-path", message: "Repair the unsafe member before retrying.", memberPath: "../unsafe.html" }]
      })
      .mockResolvedValueOnce({ status: "imported", result: { taskId: "authored-earlier" } });
    const generateProductionPackageRerun = vi.fn(async () => ({
      status: "generated",
      instruction: { taskId: "authored-earlier", instructionText: "Rerun authored-earlier safely." }
    }));

    render(<App apiClient={client({
      readProductionWorkflow,
      importProductionPackage,
      generateProductionPackageRerun,
      createProductionPackageRequest
    })} />);

    fireEvent.click(await findProjectResumeButton("Recovery Project"));
    const importButton = await screen.findByRole("button", { name: "Import render package" });
    fireEvent.click(importButton);
    expect(await screen.findByText("Repair the unsafe member before retrying.")).toBeTruthy();
    expect(screen.getByText("../unsafe.html")).toBeTruthy();

    fireEvent.click(importButton);
    await waitFor(() => expect(importProductionPackage).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(screen.queryByText("Repair the unsafe member before retrying.")).toBeNull());
    expect(readProductionWorkflow.mock.calls.every((call) => call[1] === undefined || call[1] === "authored-earlier")).toBe(true);
    expect(new URL(window.location.href).searchParams.get("packageTaskId")).toBe("authored-earlier");
    expect(createProductionPackageRequest).not.toHaveBeenCalled();
  });
});

const projectId = "project-recovery";

function client(overrides: Partial<ShellApiClient>): ShellApiClient {
  const project = {
    projectId,
    folderName: "recovery-project",
    title: "Recovery Project",
    source: { kind: "topic" as const, value: "recovery" },
    updatedAt: "2026-07-19T12:00:00.000Z",
    lastValidStage: "render" as const,
    stages: [{ stageId: "render" as const, status: "ready" as const }]
  };
  return {
    discoverProjects: async () => asProjectDiscovery(({ projects: [project], invalidProjects: [] })),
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
    ...overrides
  } as unknown as ShellApiClient;
}

function workflow(packageTaskId?: string) {
  const selectedTaskId = packageTaskId ?? "authored-earlier";
  return {
    projectId,
    packageRequest: {
      state: "available",
      value: {
        expectedInputs: [],
        expectedOutputs: [
          { outputId: "manifest", path: "render-package/manifest.json" },
          { outputId: "report", path: "render-package/report.md" }
        ]
      }
    },
    packageHandoffs: {
      state: "available",
      value: {
        tasks: [{
          taskId: "authored-earlier",
          taskKind: "render-package",
          targetSkill: "codex",
          createdAt: "2026-07-18T10:00:00.000Z",
          updatedAt: "2026-07-18T11:00:00.000Z",
          taskStatus: "recovery-required",
          validation: { request: "valid", status: "valid", result: "invalid" },
          resultAvailable: true
        }],
        issues: [],
        selection: { state: packageTaskId === undefined ? "recommended" : "explicit", taskId: selectedTaskId }
      }
    },
    packageHandoff: { state: "available", value: { taskId: selectedTaskId, status: "recovery-required" } },
    packagePreview: {
      state: "available",
      value: {
        status: "active",
        identity: { projectId, packageId: "prior-package", packageVersion: 2, packageHash: "prior-hash" },
        manifest: { packageId: "prior-package", packageVersion: 2, warnings: [] }
      }
    },
    packageReadiness: { state: "blocked", issues: [{ code: "stale-input", message: "Prior package remains readable." }] },
    packageApproval: { state: "empty", message: "No approval." },
    technicalRender: { state: "empty", message: "No render." },
    qualityReport: { state: "empty", message: "No quality." },
    frames: { state: "empty", message: "No frames." },
    review: { state: "empty", message: "No review." }
  } as never;
}
