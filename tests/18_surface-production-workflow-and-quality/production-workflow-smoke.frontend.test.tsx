import { withWorkflowRenderFixture } from "../34_render-readiness-timeout/fixtures/workflow-client.js";
// @vitest-environment jsdom
import { asProjectDiscovery } from "../33_narration-timeline-fix-and-loading-performance/discovery-fixture.js";

/** Composed frontend smoke for the production workflow and polling lifecycle. */
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { findProjectResumeButton } from "../21_redesign-guided-frontend-workflow/helpers/project-browser.js";
import { describe, expect, it, vi } from "vitest";

import { App } from "../../src/frontend/App.js";
import type { ShellApiClient } from "../../src/frontend/api-client.js";
import { ShellApiError } from "../../src/frontend/api-client.js";
import type { ShellRenderStageDataDto } from "../../src/shared/shell-contracts.js";

const projectId = "project-production-smoke";
const identity = { projectId, packageId: "smoke-package", packageVersion: 1, packageHash: "smoke-package-hash" };
const outputHash = `sha256:${"1".repeat(64)}`;

describe("production workflow frontend smoke", () => {
  it("uses production actions, preserves prior output through failed quality, hides transport JSON, and cleans terminal polling", async () => {
    let renderRead = 0;
    const readRenderStage = vi.fn(async () => {
      renderRead += 1;
      const active = renderRead === 2;
      return renderStage(active ? "rendering" : "succeeded");
    });
    const startProductionRender = vi.fn(async () => ({ status: "started", attempt: { attemptId: "production-attempt-1", status: "queued" } }));
    const readRenderAttemptObservation = vi.fn(async () => ({
      status: "available" as const,
      projectId,
      attempt: { attemptId: "production-attempt-1", status: "succeeded" as const }
    }));
    const startRender = vi.fn(async () => { throw new Error("legacy render route must not be used when production workflow is available"); });
    const startProductionAssessment = vi.fn(async () => {
      throw new ShellApiError("/production-workflow/quality/assessments", 409, {
        status: "blocked",
        issues: [{ code: "unavailable-input", message: "Quality analysis failed; the prior technical render is still available." }],
        privatePath: "/private/project/quality/assessment.json"
      });
    });
    const client = smokeClient({
      readRenderStage,
      readRenderAttemptObservation,
      readProductionWorkflow: vi.fn(async () => workflow()),
      startProductionRender,
      startRender,
      startProductionAssessment
    });
    const view = render(<App apiClient={client} renderPollIntervalMs={5} />);

    fireEvent.click(await findProjectResumeButton("Production Smoke"));
    expect(await screen.findByText("Technical render")).toBeTruthy();
    expect(screen.getByText("outputs/prior-success.mp4")).toBeTruthy();
    expect(screen.getByText(/^External authoring:/)).toBeTruthy();
    expect(screen.getByText(/does not run codex/i)).toBeTruthy();
    expect(screen.queryByText(/codex is running/i)).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Start render" }));
    await waitFor(() => expect(startProductionRender.mock.calls.length + startRender.mock.calls.length).toBe(1));
    await waitFor(() => expect(startProductionRender).toHaveBeenCalledWith(projectId));
    expect(startRender).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Assess technical render" }));
    expect(await screen.findByText("Quality analysis failed; the prior technical render is still available.")).toBeTruthy();
    expect(screen.getByText("outputs/prior-success.mp4")).toBeTruthy();
    expect(document.body.textContent).not.toContain("/private/project");
    expect(document.body.textContent).not.toContain("privatePath");

    await waitFor(() => expect(readRenderAttemptObservation).toHaveBeenCalledTimes(1));
    const readsAtTerminal = readRenderStage.mock.calls.length;
    await new Promise((resolve) => setTimeout(resolve, 25));
    expect(readRenderStage).toHaveBeenCalledTimes(readsAtTerminal);
    expect(readRenderAttemptObservation).toHaveBeenCalledTimes(1);

    view.unmount();
    await new Promise((resolve) => setTimeout(resolve, 15));
    expect(readRenderStage).toHaveBeenCalledTimes(readsAtTerminal);
  });
});

function smokeClient(overrides: Partial<ShellApiClient>): ShellApiClient {
  return withWorkflowRenderFixture({
    async discoverProjects() {
      return asProjectDiscovery({
        projects: [{
          projectId,
          folderName: "production-smoke",
          title: "Production Smoke",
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
          folderName: "production-smoke",
          title: "Production Smoke",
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
    ...overrides
  } as unknown as ShellApiClient);
}

function renderStage(status: "rendering" | "succeeded"): ShellRenderStageDataDto {
  return {
    preflight: {
      state: "available",
      data: { status: "ready", blockingIssues: [], warnings: [], tools: [], requiredAssetIds: [], subtitleArtifactRefs: [],
        renderPackage: { ...identity, approvalId: "smoke-approval", packageRoot: "render-package", entrypoint: "render-package/index.html",
          renderSettings: { entrypoint: "render-package/index.html", width: 1920, height: 1080, fps: 30, durationMs: 2000, background: "black", audioMixPolicy: "replace" },
          timelineIdentity: { artifactId: "production-timeline", artifactVersion: 1, artifactHash: "timeline-hash", durationMs: 2000 }, members: [], previews: [], packageWarnings: [] } }
    },
    attempt: {
      state: "available",
      data: {
        status,
        attempt: { attemptId: "production-attempt-1", status, stage: status === "rendering" ? "rendering" : "promotion" },
        blockingIssues: [],
        warnings: [],
        outputs: []
      }
    },
    logs: { state: "available", data: { status: "available", entries: [] } },
    outputs: { state: "available", data: { status: "available", outputs: [technicalOutput()] } }
  };
}

function workflow() {
  return {
    projectId,
    packageRequest: { state: "blocked", issues: [{ code: "already-imported", message: "A current package is already imported." }] },
    packageHandoff: { state: "empty", message: "No package task selected." },
    packagePreview: { state: "available", value: { status: "active", identity } },
    packageReadiness: { state: "available", value: { status: "ready", identity, warnings: [], issues: [] } },
    packageApproval: { state: "available", value: { projectId, approvalId: "smoke-approval", artifactVersion: identity.packageVersion, artifactHash: identity.packageHash } },
    technicalRender: { state: "available", value: { status: "available", outputs: [technicalOutput()] } },
    qualityReport: { state: "empty", message: "No quality report exists for this technical output." },
    frames: { state: "empty", message: "No representative frames exist for this technical output." },
    review: {
      state: "available",
      value: {
        classification: { status: "current", candidateClassification: "technical-render", outputHash },
        decisions: []
      }
    }
  } as never;
}

function technicalOutput() {
  return {
    artifactId: "render-prior-success",
    artifactRef: "outputs/prior-success.mp4",
    outputHash,
    attemptId: "production-attempt-1",
    renderedAt: "2026-07-18T08:01:00.000Z",
    sourceStoryboardVersion: 3,
    sourceStoryboardHash: `sha256:${"2".repeat(64)}`,
    subtitleArtifactRefs: []
  };
}
