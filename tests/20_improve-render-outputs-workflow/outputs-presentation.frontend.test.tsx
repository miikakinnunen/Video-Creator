import { withWorkflowRenderFixture } from "../34_render-readiness-timeout/fixtures/workflow-client.js";
// @vitest-environment jsdom
import { asProjectDiscovery } from "../33_narration-timeline-fix-and-loading-performance/discovery-fixture.js";

import { fireEvent, render, screen, within } from "@testing-library/react";
import { findProjectResumeButton } from "../21_redesign-guided-frontend-workflow/helpers/project-browser.js";
import { describe, expect, it, vi } from "vitest";

import { App } from "../../src/frontend/App.js";
import type { ShellApiClient } from "../../src/frontend/api-client.js";

const projectId = "project-deliverable-outputs";

describe("Outputs deliverable presentation", () => {
  it("labels output history and its attempt, storyboard, media, caption, and quality evidence", async () => {
    render(<App apiClient={client()} />);
    fireEvent.click(await findProjectResumeButton("Deliverable Outputs"));

    const publishOutput = await screen.findByRole("article", { name: "render-publish output" });
    expect(within(publishOutput).getByText("Classification: Publish candidate")).toBeTruthy();
    expect(within(publishOutput).getByText("Attempt: attempt-publish")).toBeTruthy();
    expect(within(publishOutput).getByText("Storyboard version: 7")).toBeTruthy();
    expect(within(publishOutput).getByText("Rendered at: 2026-07-21T08:00:00.000Z")).toBeTruthy();
    expect(within(publishOutput).getByText("Duration: 24.8 seconds")).toBeTruthy();
    expect(within(publishOutput).getByText("Size: 12.3 MB")).toBeTruthy();
    expect(within(publishOutput).getByText("artifacts/render/outputs/publish.mp4")).toBeTruthy();
    expect(within(publishOutput).getByText("artifacts/render/outputs/publish.vtt")).toBeTruthy();
    expect(within(publishOutput).getByText("Quality report: quality-report-publish")).toBeTruthy();
    expect(within(publishOutput).getByText("Publish decision: quality-decision-publish")).toBeTruthy();

    const reviewOutput = screen.getByRole("article", { name: "render-review output" });
    expect(within(reviewOutput).getByText("Classification: Review candidate")).toBeTruthy();
    expect(within(reviewOutput).getByText("Quality report: quality-report-review")).toBeTruthy();

    const staleOutput = screen.getByRole("article", { name: "render-stale output" });
    expect(within(staleOutput).getByText("Classification: Technical render — stale assessment")).toBeTruthy();
    expect(within(staleOutput).getByText("Stale reason: policy-identity-changed")).toBeTruthy();

    const history = screen.getByRole("region", { name: "Render attempt history" });
    expect(within(history).getByText("attempt-failed")).toBeTruthy();
    expect(within(history).getByText("Status: Failed")).toBeTruthy();
  });

  it("keeps quality mutations on Render and selects a historical output for retrieval", async () => {
    render(<App apiClient={client()} />);
    fireEvent.click(await findProjectResumeButton("Deliverable Outputs"));

    const selected = await screen.findByRole("region", { name: "Selected deliverable" });
    expect(within(selected).getByText("Selected path: artifacts/render/outputs/publish.mp4")).toBeTruthy();
    expect(screen.queryByRole("region", { name: "Production quality workflow" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Assess technical render" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Accept publish candidate" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Select render-review" }));
    expect(within(selected).getByText("Selected path: artifacts/render/outputs/review.mp4")).toBeTruthy();
    expect(within(selected).getByText("Selected classification: Review candidate")).toBeTruthy();
  });

  it("uses exact identity routes for video, captions, and download and confirms copied paths", async () => {
    const writeText = vi.fn(async () => undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    const apiClient = client();
    const view = render(<App apiClient={apiClient} />);
    fireEvent.click(await findProjectResumeButton("Deliverable Outputs"));

    const selected = await screen.findByRole("region", { name: "Selected deliverable" });
    const video = within(selected).getByLabelText("Selected output video") as HTMLVideoElement;
    expect(video.getAttribute("src")).toBe("/delivery/attempt-publish/video");
    const track = view.container.querySelector("track[kind='captions']") as HTMLTrackElement | null;
    expect(track?.getAttribute("src")).toBe("/delivery/attempt-publish/captions-vtt");
    expect(track?.getAttribute("label")).toBe("Captions");
    expect(within(selected).getByRole("link", { name: "Download video" }).getAttribute("href")).toBe(
      "/delivery/attempt-publish/download"
    );
    expect(apiClient.buildOutputMediaUrl).toHaveBeenCalledWith(expect.objectContaining({
      projectId,
      attemptId: "attempt-publish"
    }));
    expect(apiClient.buildOutputCaptionUrl).toHaveBeenCalledWith(expect.objectContaining({ captionKind: "captions-vtt" }));
    expect(apiClient.buildOutputDownloadUrl).toHaveBeenCalledWith(expect.objectContaining({ artifactKind: "video" }));

    fireEvent.click(within(selected).getByRole("button", { name: "Copy project-relative path" }));
    expect(await within(selected).findByRole("status")).toHaveProperty("textContent", "Path copied");
    expect(writeText).toHaveBeenCalledWith("artifacts/render/outputs/publish.mp4");
  });

  it("groups output metadata and exposes the selected history row to assistive technology", async () => {
    render(<App apiClient={client()} />);
    fireEvent.click(await findProjectResumeButton("Deliverable Outputs"));

    const publishOutput = await screen.findByRole("article", { name: "render-publish output" });
    expect(within(publishOutput).getByRole("group", { name: "Output metadata" })).toBeTruthy();
    expect(within(publishOutput).getByRole("button", { name: "Select render-publish" }).getAttribute("aria-pressed")).toBe("true");

    const reviewButton = screen.getByRole("button", { name: "Select render-review" });
    fireEvent.click(reviewButton);
    expect(reviewButton.getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByLabelText("Selected output video").hasAttribute("playsinline")).toBe(true);
  });
});

function client(): ShellApiClient {
  const project = {
    projectId,
    folderName: "deliverable-outputs",
    title: "Deliverable Outputs",
    source: { kind: "topic" as const, value: "Deliverable outputs" },
    updatedAt: "2026-07-21T08:00:00.000Z",
    lastValidStage: "outputs" as const,
    stages: [{ stageId: "outputs" as const, status: "ready" as const }]
  };
  return withWorkflowRenderFixture({
    discoverProjects: async () => asProjectDiscovery(({ projects: [project], invalidProjects: [] })),
    openProject: async () => ({
      project,
      selectedStage: "outputs",
      providers: { selections: {}, providers: [] },
      readiness: []
    }),
    readRenderStage: async () => ({
      preflight: { state: "available", data: { status: "ready", blockingIssues: [], warnings: [], tools: [] } },
      attempt: { state: "empty", data: { status: "none", blockingIssues: [], warnings: [], outputs: [] } },
      logs: { state: "empty", data: { status: "no-render-attempt", entries: [] } },
      outputs: {
        state: "available",
        data: {
          status: "available",
          outputs: [
            output("publish", "publish-candidate", {
              currency: "current",
              candidateClassification: "publish-candidate",
              reportId: "quality-report-publish",
              decisionId: "quality-decision-publish"
            }, ["artifacts/render/outputs/publish.vtt"]),
            output("review", "review-candidate", {
              currency: "current",
              candidateClassification: "review-candidate",
              reportId: "quality-report-review"
            }),
            output("stale", "technical-render", {
              currency: "stale",
              candidateClassification: "technical-render",
              reportId: "quality-report-old",
              staleReasons: ["policy-identity-changed"]
            })
          ],
          latestAttempt: { attemptId: "attempt-failed", status: "failed" }
        }
      }
    }),
    readProductionWorkflow: async () => ({
      projectId,
      packageRequest: { state: "empty", message: "No package request." },
      packageHandoffs: { state: "empty", message: "No package handoffs." },
      packageHandoff: { state: "empty", message: "No selected package handoff." },
      packagePreview: { state: "empty", message: "No package preview." },
      packageReadiness: { state: "empty", message: "No package readiness." },
      packageApproval: { state: "empty", message: "No package approval." },
      technicalRender: { state: "available", value: { status: "available", outputs: [] } },
      qualityReport: { state: "empty", message: "No current report." },
      frames: { state: "empty", message: "No current frames." },
      review: { state: "empty", message: "No current review." }
    }),
    buildOutputMediaUrl: vi.fn((identity) => `/delivery/${identity.attemptId}/video`),
    buildOutputCaptionUrl: vi.fn((identity) => `/delivery/${identity.attemptId}/${identity.captionKind}`),
    buildOutputDownloadUrl: vi.fn((identity) => `/delivery/${identity.attemptId}/download`)
  } as unknown as ShellApiClient);
}

function output(
  id: string,
  candidateClassification: "technical-render" | "review-candidate" | "publish-candidate",
  qualityAssessment: Record<string, unknown>,
  subtitleArtifactRefs: readonly string[] = []
) {
  return {
    artifactId: `render-${id}`,
    artifactRef: `artifacts/render/outputs/${id}.mp4`,
    outputHash: `sha256:${id.padEnd(64, id[0])}`,
    attemptId: `attempt-${id}`,
    sizeBytes: 12_345_678,
    renderedAt: "2026-07-21T08:00:00.000Z",
    sourceStoryboardVersion: 7,
    sourceStoryboardHash: `sha256:${"a".repeat(64)}`,
    subtitleArtifactRefs,
    inspection: {
      sizeBytes: 12_345_678,
      measuredDurationSeconds: 24.8,
      expectedDurationSeconds: 24.8,
      toleranceSeconds: 0.25,
      streams: []
    },
    candidateClassification,
    qualityAssessment
  };
}
