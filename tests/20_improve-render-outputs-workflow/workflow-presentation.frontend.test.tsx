import { withWorkflowRenderFixture } from "../34_render-readiness-timeout/fixtures/workflow-client.js";
// @vitest-environment jsdom
import { asProjectDiscovery } from "../33_narration-timeline-fix-and-loading-performance/discovery-fixture.js";

import { fireEvent, render, screen, within } from "@testing-library/react";
import { findProjectResumeButton } from "../21_redesign-guided-frontend-workflow/helpers/project-browser.js";
import { describe, expect, it, vi } from "vitest";

import { App } from "../../src/frontend/App.js";
import type { ShellApiClient } from "../../src/frontend/api-client.js";

const projectId = "project-workflow-presentation";

describe("Render lifecycle presentation", () => {
  it("shows one recovery action with prerequisites and presents terminal success as complete", async () => {
    render(<App apiClient={client()} />);
    fireEvent.click(await findProjectResumeButton("Workflow Presentation"));

    expect(await screen.findByText("Current package step: Recover render package authoring")).toBeTruthy();
    const packageWorkflow = screen.getByRole("region", { name: "Render package workflow" });
    expect(within(packageWorkflow).getByText("Primary next action: Generate rerun instructions")).toBeTruthy();
    expect(within(packageWorkflow).getAllByRole("button", { name: /instructions/i })).toHaveLength(1);
    expect(within(packageWorkflow).getByText("Import a current render package.")).toBeTruthy();
    expect(within(packageWorkflow).getByText("Resolve render package readiness issues.")).toBeTruthy();

    const renderStatus = screen.getByRole("region", { name: "Render status" });
    expect(within(renderStatus).getByText("Status: Render complete")).toBeTruthy();
    expect(within(renderStatus).getByText("Attempt: attempt-recovered")).toBeTruthy();
    expect(within(renderStatus).getByText("Completed at: 2026-07-21T07:05:00.000Z")).toBeTruthy();
    expect(within(renderStatus).getByText("Output: artifacts/render/outputs/attempt-recovered.mp4")).toBeTruthy();
    expect(within(renderStatus).getByText("Final step completed: Promoting")).toBeTruthy();
    expect(within(renderStatus).queryByText("Current stage: Promoting")).toBeNull();
  });

  it("renders identical append-ordered log rows without duplicate React keys", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      render(<App apiClient={client({
        logs: {
          state: "available",
          data: {
            status: "available",
            entries: [
              { timestamp: "2026-07-21T07:04:00.000Z", stage: "rendering", message: "Frame batch completed." },
              { timestamp: "2026-07-21T07:04:00.000Z", stage: "rendering", message: "Frame batch completed." }
            ]
          }
        }
      })} />);
      fireEvent.click(await findProjectResumeButton("Workflow Presentation"));

      expect(await screen.findAllByText("Frame batch completed.")).toHaveLength(2);
      expect(consoleError.mock.calls.flat().join(" ")).not.toContain("same key");
    } finally {
      consoleError.mockRestore();
    }
  });
});

function client(renderStageOverrides: Record<string, unknown> = {}): ShellApiClient {
  const project = {
    projectId,
    folderName: "workflow-presentation",
    title: "Workflow Presentation",
    source: { kind: "topic" as const, value: "Workflow presentation" },
    updatedAt: "2026-07-21T07:05:00.000Z",
    lastValidStage: "render" as const,
    stages: [{ stageId: "render" as const, status: "ready" as const }]
  };
  return withWorkflowRenderFixture({
    discoverProjects: async () => asProjectDiscovery(({ projects: [project], invalidProjects: [] })),
    openProject: async () => ({
      project,
      selectedStage: "render",
      providers: { selections: {}, providers: [] },
      readiness: []
    }),
    readRenderStage: async () => ({
      preflight: {
        state: "available",
        data: { status: "ready", blockingIssues: [], warnings: [], tools: [], requiredAssetIds: [], subtitleArtifactRefs: [] }
      },
      attempt: {
        state: "available",
        data: {
          status: "succeeded",
          attempt: {
            attemptId: "attempt-recovered",
            status: "succeeded",
            stage: "promoting",
            lastStage: "promoting",
            completedAt: "2026-07-21T07:05:00.000Z"
          },
          blockingIssues: [],
          warnings: [],
          outputs: []
        }
      },
      logs: { state: "available", data: { status: "available", entries: [] } },
      outputs: {
        state: "available",
        data: {
          status: "available",
          outputs: [{
            artifactId: "render-recovered",
            artifactRef: "artifacts/render/outputs/attempt-recovered.mp4",
            renderedAt: "2026-07-21T07:05:00.000Z",
            sourceStoryboardVersion: 4,
            subtitleArtifactRefs: []
          }]
        }
      },
      ...renderStageOverrides
    }),
    readProductionWorkflow: async () => ({
      projectId,
      packageRequest: { state: "available", value: preparedRequest() },
      packageHandoffs: {
        state: "available",
        value: {
          tasks: [{ taskId: "task-recovery", taskKind: "render-package", targetSkill: "codex", createdAt: "2026-07-21T07:00:00.000Z", updatedAt: "2026-07-21T07:04:00.000Z", taskStatus: "recovery-required", resultAvailable: false }],
          issues: [],
          selection: { state: "explicit", taskId: "task-recovery" }
        }
      },
      packageHandoff: { state: "available", value: { taskId: "task-recovery", status: "recovery-required" } },
      packagePreview: { state: "empty", message: "No current package." },
      packageReadiness: { state: "blocked", issues: [{ code: "package-not-ready", message: "Import a current package." }] },
      packageApproval: { state: "empty", message: "No package approval." },
      technicalRender: { state: "empty", message: "No quality-selected technical output." },
      qualityReport: { state: "empty", message: "No quality report." },
      frames: { state: "empty", message: "No representative frames." },
      review: { state: "empty", message: "No publish review." }
    })
  } as unknown as ShellApiClient);
}

function preparedRequest() {
  return {
    taskKind: "render-package" as const,
    targetSkill: "codex" as const,
    expectedInputs: [],
    expectedOutputs: [{
      outputId: "render-package-manifest",
      type: "structured-json" as const,
      path: "render-package/manifest.json",
      schemaId: "video-render-package.v1"
    }],
    projectArtifacts: []
  };
}
