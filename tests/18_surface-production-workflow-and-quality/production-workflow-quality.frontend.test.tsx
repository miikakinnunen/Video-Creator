// @vitest-environment jsdom

/** Public React specifications for quality assessment and publish review. */
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { App } from "../../src/frontend/App.js";
import type { ShellApiClient } from "../../src/frontend/api-client.js";
import {
  createPublishReviewDecisionFixture,
  createQualityBaselineFixture,
  createQualityReportFixture,
  createTechnicalOutputIdentityFixture
} from "./fixtures/quality-fixtures.js";

const projectId = "project-quality-frontend";
const report = createQualityReportFixture();
const output = createTechnicalOutputIdentityFixture();

describe("production workflow frontend quality controls", () => {
  it("shows the strongest current classification with report, tool, attribution, and representative-frame evidence", async () => {
    const readProductionFrame = vi.fn(async (_projectId: string, assessmentId: string, frameId: string) => ({
      status: "found",
      value: {
        frame: (report.representativeFrames as Record<string, unknown>[]).find((frame) => frame.frameId === frameId),
        evidenceMember: { memberId: frameId, mediaType: "image/png" },
        pngBytes: [137, 80, 78, 71]
      },
      assessmentId
    }));

    render(<App apiClient={qualityClient({
      readProductionWorkflow: vi.fn(async () => qualityWorkflow({
        qualityReport: { state: "available", value: report },
        frames: { state: "available", value: report.representativeFrames },
        review: {
          state: "available",
          value: {
            classification: {
              status: "current",
              candidateClassification: "review-candidate",
              outputHash: output.outputHash,
              reportId: report.reportId,
              reportHash: report.reportHash
            },
            decisions: []
          }
        }
      })),
      readProductionFrame
    })} />);

    await openRender();

    expect(await screen.findByText("Review candidate")).toBeTruthy();
    expect(screen.getByText("stream-properties")).toBeTruthy();
    expect(screen.getByText("ffprobe 7.1.1")).toBeTruthy();
    expect(screen.getByText("Rights-sensitive metadata requires reviewer disposition.")).toBeTruthy();
    expect(screen.getByText("Path of Exile reference map")).toBeTruthy();
    expect(await screen.findByRole("img", { name: "frame-intro representative frame" })).toBeTruthy();
    expect(screen.getByRole("img", { name: "frame-diagram representative frame" })).toBeTruthy();
    expect(readProductionFrame).toHaveBeenCalledWith(projectId, report.assessmentId, "frame-intro");
  });

  it("starts assessment for the exact output and keeps technical evidence visible through queued and failed states", async () => {
    let resolveAssessment!: (value: unknown) => void;
    const startProductionAssessment = vi.fn(() => new Promise((resolve) => { resolveAssessment = resolve; }));

    render(<App apiClient={qualityClient({
      readProductionWorkflow: vi.fn(async () => qualityWorkflow()),
      startProductionAssessment
    })} />);

    await openRender();
    expect(await screen.findByText("Technical render")).toBeTruthy();
    expect(screen.getByText("outputs/current.mp4")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Assess technical render" }));
    expect(await screen.findByText("Quality assessment queued")).toBeTruthy();
    expect(screen.getByText("outputs/current.mp4")).toBeTruthy();
    expect(startProductionAssessment).toHaveBeenCalledWith(projectId, { outputHash: output.outputHash });

    resolveAssessment({
      status: "started",
      assessment: {
        assessmentId: "assessment-failed",
        status: "failed",
        issues: [{ code: "unavailable-input", message: "FFmpeg ebur128 is unavailable; install the supported local FFmpeg build." }]
      }
    });
    expect(await screen.findByText("FFmpeg ebur128 is unavailable; install the supported local FFmpeg build.")).toBeTruthy();
    expect(screen.getByText("Technical render")).toBeTruthy();
  });

  it("shows stale evidence and prior decisions while submitting exact baseline and publish-review identities", async () => {
    const baseline = createQualityBaselineFixture();
    const priorDecision = createPublishReviewDecisionFixture();
    const acceptProductionBaseline = vi.fn(async () => ({ status: "accepted", baseline }));
    const submitProductionReview = vi.fn(async () => ({
      status: "recorded",
      decision: priorDecision,
      candidateClassification: "publish-candidate"
    }));

    render(<App apiClient={qualityClient({
      readProductionWorkflow: vi.fn(async () => qualityWorkflow({
        qualityReport: {
          state: "blocked",
          issues: [{ code: "stale-input", message: "The package changed; reassess current evidence." }],
          value: report
        },
        frames: { state: "available", value: report.representativeFrames },
        review: {
          state: "blocked",
          issues: [{ code: "stale-input", message: "Reload current evidence before deciding." }],
          value: {
            classification: {
              status: "stale",
              candidateClassification: "technical-render",
              outputHash: output.outputHash,
              issues: [{ code: "stale-input", message: "The package changed." }]
            },
            decisions: [priorDecision]
          }
        }
      })),
      acceptProductionBaseline,
      submitProductionReview
    })} />);

    await openRender();

    expect(await screen.findByText("Stale assessment")).toBeTruthy();
    expect(screen.getByText("The package changed; reassess current evidence.")).toBeTruthy();
    expect(screen.getByText(String(priorDecision.decisionId))).toBeTruthy();
    expect(screen.getByText("accepted")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Accept representative frame baseline" }));
    await waitFor(() => expect(acceptProductionBaseline).toHaveBeenCalledWith(projectId, {
      outputHash: output.outputHash,
      reportId: report.reportId,
      reportHash: report.reportHash,
      frames: (report.representativeFrames as Record<string, unknown>[]).map((frame) => ({
        frameId: frame.frameId,
        contentHash: frame.contentHash
      })),
      acceptedBy: "local-operator",
      notes: "Representative frames reviewed in the local shell."
    }));

    for (const name of ["Narration intelligible", "Captions readable", "Visual intention satisfied", "Representative frames reviewed", "Attribution reviewed"]) {
      fireEvent.click(screen.getByRole("checkbox", { name }));
    }
    fireEvent.change(screen.getByLabelText("Warning disposition for finding-rights-review"), {
      target: { value: "accepted-for-review" }
    });
    fireEvent.click(screen.getByRole("button", { name: "Accept publish candidate" }));

    await waitFor(() => expect(submitProductionReview).toHaveBeenCalledWith(projectId, expect.objectContaining({
      outputHash: output.outputHash,
      reportId: report.reportId,
      reportHash: report.reportHash,
      baselineId: baseline.baselineId,
      decision: "accepted",
      reviewer: "local-operator",
      warningDispositions: [{ findingId: "finding-rights-review", disposition: "accepted-for-review" }]
    })));
  });
});

async function openRender(): Promise<void> {
  fireEvent.click(await screen.findByRole("button", { name: "Quality Project" }));
  expect(await screen.findByRole("heading", { name: "Quality Project" })).toBeTruthy();
}

function qualityClient(overrides: Partial<ShellApiClient>): ShellApiClient {
  return {
    async listProjects() {
      return {
        projects: [{
          projectId,
          folderName: "quality-project",
          title: "Quality Project",
          source: { kind: "topic", value: "Path of Exile" },
          updatedAt: "2026-07-18T08:00:00.000Z",
          lastValidStage: "render",
          stages: [{ stageId: "render", status: "ready" }, { stageId: "outputs", status: "ready" }]
        }],
        invalidProjects: []
      };
    },
    async openProject() {
      return {
        project: {
          projectId,
          folderName: "quality-project",
          title: "Quality Project",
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
        outputs: { state: "available", data: { status: "available", outputs: [technicalOutput()] } }
      };
    },
    async readProductionFrame() {
      return { status: "unavailable", code: "frame-unavailable", message: "Representative frame bytes are unavailable." };
    },
    ...overrides
  } as unknown as ShellApiClient;
}

function qualityWorkflow(overrides: Record<string, unknown> = {}) {
  return {
    projectId,
    packageRequest: { state: "blocked", issues: [{ code: "already-imported", message: "A current package is already imported." }] },
    packageHandoff: { state: "empty", message: "No package task selected." },
    packagePreview: { state: "empty", message: "No package preview in this fixture." },
    packageReadiness: { state: "blocked", issues: [] },
    packageApproval: { state: "empty", message: "No package approval in this fixture." },
    technicalRender: { state: "available", value: { status: "available", outputs: [technicalOutput()] } },
    qualityReport: { state: "empty", message: "No quality report exists for this technical output." },
    frames: { state: "empty", message: "No representative frames exist for this technical output." },
    review: {
      state: "available",
      value: {
        classification: { status: "current", candidateClassification: "technical-render", outputHash: output.outputHash },
        decisions: []
      }
    },
    ...overrides
  } as never;
}

function technicalOutput() {
  return {
    artifactId: output.artifactId,
    artifactRef: "outputs/current.mp4",
    outputHash: output.outputHash,
    attemptId: output.attemptId,
    renderedAt: output.renderedAt,
    sourceStoryboardVersion: 3,
    subtitleArtifactRefs: []
  };
}
