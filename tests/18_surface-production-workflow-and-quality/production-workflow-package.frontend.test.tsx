// @vitest-environment jsdom
import { asProjectDiscovery } from "../33_narration-timeline-fix-and-loading-performance/discovery-fixture.js";

/**
 * Public React specifications for the operator render-package workflow.
 *
 * These tests keep package declarations and validation backend-owned: the UI
 * may display and submit the aggregate read model, but it must not reconstruct
 * package requests or imply that the external authoring agent runs in-app.
 */
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { findProjectResumeButton, getWorkflowTab } from "../21_redesign-guided-frontend-workflow/helpers/project-browser.js";
import { describe, expect, it, vi } from "vitest";

import { App } from "../../src/frontend/App.js";
import type { ShellApiClient } from "../../src/frontend/api-client.js";
import { ShellApiError } from "../../src/frontend/api-client.js";

const projectId = "project-production-frontend";
const preparedRequest = {
  taskKind: "render-package" as const,
  targetSkill: "codex" as const,
  expectedInputs: [{
    inputId: "production-timeline",
    artifactId: "production-timeline",
    path: "production-timeline/active.json",
    type: "production-timeline.v1"
  }],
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
  projectArtifacts: ["production-timeline"]
};

describe("production workflow frontend package controls", () => {
  it("identifies the pinned representative sample scope while retaining normal production controls", async () => {
    const sampleProjectId = "8e3a31e8-3a7d-4ffc-b736-84b1e51b2957";
    const sampleProject = {
      projectId: sampleProjectId,
      folderName: "path-of-exile-2-representative-sample",
      title: "Path of Exile 2 Representative Sample",
      source: { kind: "topic" as const, value: "Path of Exile 2" },
      updatedAt: "2026-07-18T09:00:00.000Z",
      lastValidStage: "render" as const,
      stages: [{ stageId: "render" as const, status: "ready" as const }, { stageId: "outputs" as const, status: "ready" as const }]
    };
    render(<App apiClient={client({
      discoverProjects: async () => asProjectDiscovery(({ projects: [sampleProject], invalidProjects: [] })),
      openProject: async () => ({
        project: sampleProject,
        selectedStage: "render",
        providers: { selections: {}, providers: [] },
        readiness: []
      }),
      readProductionWorkflow: async () => workflow({ projectId: sampleProjectId })
    })} />);

    fireEvent.click(await findProjectResumeButton("Path of Exile 2 Representative Sample"));

    expect(await screen.findByRole("heading", { name: "Representative sample production proof" })).toBeTruthy();
    expect(screen.getByText(/24\.8-second scope/i)).toBeTruthy();
    expect(screen.getByText("Kinetic typography")).toBeTruthy();
    expect(screen.getByText("Generated diagram or timeline")).toBeTruthy();
    expect(screen.getByText("Approved frozen media")).toBeTruthy();
    expect(await screen.findByRole("button", { name: "Request render package" })).toBeTruthy();
  });

  it("guides an exact backend-prepared request into external authoring without claiming the agent runs in-app", async () => {
    const createProductionPackageRequest = vi.fn(async () => ({
      status: "created" as const,
      request: { ...preparedRequest, schemaVersion: 1 as const, taskId: "package-task-1", statusRef: "handoff/package-task-1/status.json", createdAt: "2026-10-11T12:00:00.000Z", updatedAt: "2026-10-11T12:00:00.000Z" },
      taskStatus: { schemaVersion: 1 as const, taskKind: "render-package" as const, targetSkill: "codex" as const, taskId: "package-task-1", status: "pending" as const, createdAt: "2026-10-11T12:00:00.000Z", updatedAt: "2026-10-11T12:00:00.000Z" },
      result: { schemaVersion: 1 as const, taskKind: "render-package" as const, targetSkill: "codex" as const, taskId: "package-task-1", status: "missing" as const, structuredOutputs: [], markdownCompanions: [], versionHistory: [], validation: { status: "valid" as const, issues: [] as [] } }
    }));
    const readProductionPackageTask = vi.fn(async () => ({
      status: "read",
      taskStatus: { taskId: "package-task-1", status: "completed" }
    }));
    const generateProductionPackageRerun = vi.fn(async () => ({
      status: "generated",
      instruction: {
        taskId: "package-task-1",
        targetSkill: "codex",
        instructionText: "Run codex with the video-render-package skill for package-task-1."
      }
    }));

    render(<App apiClient={client({
      readProductionWorkflow: vi.fn(async () => workflow({
        packageRequest: { state: "available", value: preparedRequest },
        packageHandoff: { state: "empty", message: "No render-package handoff task has been selected." }
      })),
      createProductionPackageRequest,
      readProductionPackageTask,
      generateProductionPackageRerun
    })} />);

    await openRenderTab();

    expect(await screen.findByText("production-timeline/active.json")).toBeTruthy();
    expect(screen.getByText("render-package/manifest.json")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Request render package" }));

    await waitFor(() => expect(createProductionPackageRequest).toHaveBeenCalledWith(projectId, { request: preparedRequest }));
    expect(await screen.findByText("package-task-1")).toBeTruthy();
    expect(screen.getByText(/^External authoring:/i)).toBeTruthy();
    expect(screen.getByText(/does not run codex/i)).toBeTruthy();
    expect(screen.queryByText(/codex is running/i)).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Refresh package task status" }));
    await waitFor(() => expect(readProductionPackageTask).toHaveBeenCalledWith(projectId, "package-task-1"));
    expect(await screen.findByText("completed")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Get external authoring instructions" }));
    await waitFor(() => expect(generateProductionPackageRerun).toHaveBeenCalledWith(projectId, "package-task-1"));
    expect(await screen.findByText("Run codex with the video-render-package skill for package-task-1.")).toBeTruthy();
  });

  it("imports or reruns the exact task and lets the operator approve the ready successor", async () => {
    const importProductionPackage = vi.fn(async () => ({ status: "imported" }));
    const generateProductionPackageRerun = vi.fn(async () => ({
      status: "generated",
      instruction: { instructionText: "Rerun package-task-2 against the current production timeline." }
    }));
    const approveProductionPackage = vi.fn(async () => ({ status: "approved" }));

    render(<App apiClient={client({
      readProductionWorkflow: vi.fn(async () => workflow({
        packageHandoff: {
          state: "available",
          value: { taskId: "package-task-2", status: "completed" }
        },
        packagePreview: {
          state: "available",
          value: {
            status: "active",
            identity: { projectId, packageId: "package-poe", packageVersion: 3, packageHash: "package-hash-3" },
            manifest: {
              packageId: "package-poe",
              packageVersion: 3,
              warnings: [{ code: "rights-review-required", message: "Confirm frozen-media rights before publication." }],
              qualityReview: {
                attributions: [{ attributionId: "poe-map", memberPath: "render-package/attribution.md", assetIds: ["poe-map-reference"] }]
              }
            }
          }
        },
        packageReadiness: {
          state: "available",
          value: {
            status: "ready",
            identity: { projectId, packageId: "package-poe", packageVersion: 3, packageHash: "package-hash-3" },
            warnings: [{ code: "rights-review-required", message: "Confirm frozen-media rights before publication." }]
          }
        },
        packageApproval: {
          state: "blocked",
          issues: [{ code: "stale", message: "Review and approve the current render package before starting a render." }],
          value: {
            status: "stale",
            approval: { artifactVersion: 2, artifactHash: "package-hash-2" }
          }
        }
      })),
      importProductionPackage,
      generateProductionPackageRerun,
      approveProductionPackage
    })} />);

    await openRenderTab();

    expect(await screen.findByText("package-task-2")).toBeTruthy();
    expect(screen.getByText("package-poe")).toBeTruthy();
    expect(screen.getByText("Confirm frozen-media rights before publication.")).toBeTruthy();
    expect(screen.getByText("poe-map")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Import render package" }));
    await waitFor(() => expect(importProductionPackage).toHaveBeenCalledWith(projectId, {
      taskId: "package-task-2",
      outputRefs: ["render-package/manifest.json", "render-package/report.md"]
    }));

    await waitFor(() => expect((screen.getByRole("button", { name: "Get external authoring instructions" }) as HTMLButtonElement).disabled).toBe(false));
    fireEvent.click(screen.getByRole("button", { name: "Get external authoring instructions" }));
    await waitFor(() => expect(generateProductionPackageRerun).toHaveBeenCalledWith(projectId, "package-task-2"));

    const approve = screen.getByRole<HTMLButtonElement>("button", { name: "Approve current render package" });
    await waitFor(() => expect(approve.disabled).toBe(false));
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Start render" }).disabled).toBe(true);
    fireEvent.click(approve);
    await waitFor(() => expect(approveProductionPackage).toHaveBeenCalledWith(projectId, {
      packageVersion: 3,
      packageHash: "package-hash-3",
      approver: "local-operator"
    }));
  });

  it("keeps readable package evidence visible across pending actions and typed replacement conflicts", async () => {
    let resolveImport!: (value: unknown) => void;
    const importProductionPackage = vi.fn(() => new Promise((resolve) => { resolveImport = resolve; }));
    const approveProductionPackage = vi.fn(async () => {
      throw new ShellApiError("/production-workflow/package/approve", 409, {
        status: "invalid",
        issues: [{ code: "package-version-conflict", message: "Reload the replacement package before approval." }]
      });
    });

    render(<App apiClient={client({
      readProductionWorkflow: vi.fn(async () => workflow({
        packageHandoff: { state: "available", value: { taskId: "package-task-3", status: "completed" } },
        packagePreview: {
          state: "available",
          value: {
            status: "active",
            identity: { projectId, packageId: "prior-package", packageVersion: 4, packageHash: "prior-package-hash" },
            manifest: { packageId: "prior-package", packageVersion: 4, warnings: [] }
          }
        },
        packageReadiness: {
          state: "available",
          value: {
            status: "ready",
            identity: { projectId, packageId: "prior-package", packageVersion: 4, packageHash: "prior-package-hash" },
            warnings: []
          }
        }
      })),
      importProductionPackage,
      approveProductionPackage
    })} />);

    await openRenderTab();
    const importButton = await screen.findByRole("button", { name: "Import render package" });
    await waitFor(() => expect((importButton as HTMLButtonElement).disabled).toBe(false));
    fireEvent.click(importButton);

    expect(await screen.findByText("Importing render package")).toBeTruthy();
    expect(screen.getByText("prior-package")).toBeTruthy();
    expect((screen.getByRole("button", { name: "Approve current render package" }) as HTMLButtonElement).disabled).toBe(true);

    resolveImport({ status: "imported" });
    await waitFor(() => expect(screen.queryByText("Importing render package")).toBeNull());
    await waitFor(() => expect((screen.getByRole("button", { name: "Approve current render package" }) as HTMLButtonElement).disabled).toBe(false));
    fireEvent.click(screen.getByRole("button", { name: "Approve current render package" }));

    expect(await screen.findByText("Reload the replacement package before approval.")).toBeTruthy();
    expect(screen.getByText("prior-package")).toBeTruthy();
  });
});

async function openRenderTab(): Promise<void> {
  fireEvent.click(await findProjectResumeButton("Production Project"));
  expect(await screen.findByRole("heading", { name: "Production Project" })).toBeTruthy();
  expect(getWorkflowTab("Render").getAttribute("aria-selected")).toBe("true");
}

function client(overrides: Partial<ShellApiClient>): ShellApiClient {
  const apiClient = {
    async discoverProjects() {
      return asProjectDiscovery({
        projects: [{
          projectId,
          folderName: "production-project",
          title: "Production Project",
          source: { kind: "topic", value: "Path of Exile" },
          updatedAt: "2026-07-18T08:00:00.000Z",
          lastValidStage: "render",
          stages: [{ stageId: "render", status: "ready" }, { stageId: "outputs", status: "ready" }]
        }],
        invalidProjects: []
      });
    },
    async openProject() {
      return {
        project: {
          projectId,
          folderName: "production-project",
          title: "Production Project",
          source: { kind: "topic", value: "Path of Exile" },
          updatedAt: "2026-07-18T08:00:00.000Z",
          lastValidStage: "render",
          stages: [{ stageId: "render", status: "ready" }, { stageId: "outputs", status: "ready" }]
        },
        selectedStage: "render" as const,
        providers: { selections: {}, providers: [] },
        readiness: []
      };
    },
    async readRenderStage() {
      return {
        preflight: { state: "available", data: { status: "ready", blockingIssues: [], warnings: [], tools: [] } },
        attempt: { state: "empty", data: { status: "none", blockingIssues: [], warnings: [], outputs: [] } },
        logs: { state: "empty", data: { status: "no-render-attempt", entries: [] } },
        outputs: { state: "empty", data: { status: "no-outputs-yet", outputs: [] } }
      };
    },
    ...overrides
  } as unknown as ShellApiClient;
  if (overrides.readProductionPackageReadiness === undefined) {
    apiClient.readProductionPackageReadiness = async (id, taskId) => ({
      ...await apiClient.readProductionWorkflow(id, taskId), render: await apiClient.readRenderStage(id)
    });
  }
  return apiClient;
}

function workflow(overrides: Record<string, unknown> = {}) {
  return {
    projectId,
    packageHandoffs: { state: "empty", message: "No discovered handoff collection." },
    packageRequest: { state: "available", value: preparedRequest },
    packageHandoff: { state: "empty", message: "No render-package handoff task has been selected." },
    packagePreview: { state: "empty", message: "No render package has been imported." },
    packageReadiness: { state: "blocked", issues: [{ code: "package-not-ready", message: "Import a render package." }] },
    packageApproval: { state: "empty", message: "The current render package is not approved." },
    technicalRender: { state: "empty", message: "No successful technical render exists." },
    qualityReport: { state: "empty", message: "No quality report exists." },
    frames: { state: "empty", message: "No representative frames exist." },
    review: { state: "empty", message: "No publish review exists." },
    ...overrides
  } as never;
}
