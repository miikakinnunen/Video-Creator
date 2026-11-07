import { withWorkflowRenderFixture } from "../34_render-readiness-timeout/fixtures/workflow-client.js";
// @vitest-environment jsdom
import { asProjectDiscovery } from "../33_narration-timeline-fix-and-loading-performance/discovery-fixture.js";

/** Public React specifications for quality assessment and publish review. */
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { findProjectResumeButton } from "../21_redesign-guided-frontend-workflow/helpers/project-browser.js";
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
const reportFrames = report.representativeFrames as readonly Record<string, unknown>[];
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
    expect(readProductionFrame).toHaveBeenCalledWith(
      projectId,
      report.assessmentId,
      "frame-intro",
      expect.objectContaining({ signal: expect.any(AbortSignal) })
    );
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

    fireEvent.click(await screen.findByRole("button", { name: "Assess technical render" }));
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

  it("keeps assessment pending until an immediately published authoritative report is applied", async () => {
    const refreshedWorkflow = deferred<ReturnType<typeof qualityWorkflow>>();
    let workflowRead = 0;
    const readProductionWorkflow = vi.fn(() => {
      workflowRead += 1;
      return workflowRead === 1
        ? Promise.resolve(qualityWorkflow())
        : refreshedWorkflow.promise;
    });
    const startProductionAssessment = vi.fn(async () => ({
      status: "started",
      assessment: { assessmentId: "assessment-new", status: "queued", issues: [] }
    }));
    const readProductionAssessment = vi.fn(async () => ({
      status: "found",
      value: { assessmentId: "assessment-new", status: "succeeded", issues: [] }
    }));

    render(<App
      apiClient={qualityClient({ readProductionWorkflow, startProductionAssessment, readProductionAssessment })}
      assessmentPollIntervalMs={0}
      assessmentPublicationBudgetMs={1_000}
    />);
    await openRender();

    fireEvent.click(await screen.findByRole("button", { name: "Assess technical render" }));
    expect(await screen.findByText("Quality assessment queued")).toBeTruthy();
    await waitFor(() => expect(readProductionAssessment).toHaveBeenCalledWith(projectId, "assessment-new", expect.objectContaining({ signal: expect.any(AbortSignal) })));
    expect(screen.getByText("Quality assessment succeeded — awaiting report publication")).toBeTruthy();

    await act(async () => {
      refreshedWorkflow.resolve(workflowWithReport("assessment-new"));
      await refreshedWorkflow.promise;
    });
    expect(await screen.findByText("Review candidate")).toBeTruthy();
    await waitFor(() => expect(screen.queryByText("Quality assessment queued")).toBeNull());
  });

  it("polls the exact succeeded assessment until delayed report publication becomes authoritative", async () => {
    const secondAssessmentRead = deferred<unknown>();
    let workflowRead = 0;
    const readProductionWorkflow = vi.fn(async () => {
      workflowRead += 1;
      return workflowRead < 3 ? qualityWorkflow() : workflowWithReport("assessment-delayed");
    });
    const readProductionAssessment = vi.fn()
      .mockResolvedValueOnce({ status: "found", value: { assessmentId: "assessment-delayed", status: "succeeded", issues: [] } })
      .mockImplementationOnce(() => secondAssessmentRead.promise);

    render(<App
      apiClient={qualityClient({
        readProductionWorkflow,
        startProductionAssessment: vi.fn(async () => ({
          status: "started",
          assessment: { assessmentId: "assessment-delayed", status: "queued", issues: [] }
        })),
        readProductionAssessment
      })}
      assessmentPollIntervalMs={0}
      assessmentPublicationBudgetMs={1_000}
    />);
    await openRender();
    fireEvent.click(await screen.findByRole("button", { name: "Assess technical render" }));

    await waitFor(() => expect(readProductionAssessment).toHaveBeenCalledTimes(2));
    expect(screen.getByText("Quality assessment succeeded — awaiting report publication")).toBeTruthy();
    expect(screen.getByText("Technical render")).toBeTruthy();

    await act(async () => {
      secondAssessmentRead.resolve({ status: "found", value: { assessmentId: "assessment-delayed", status: "succeeded", issues: [] } });
      await secondAssessmentRead.promise;
    });
    expect(await screen.findByText("Review candidate")).toBeTruthy();
    expect(screen.queryByText("Quality assessment queued")).toBeNull();
    expect(readProductionWorkflow).toHaveBeenCalledTimes(3);
  });

  it("ends bounded reconciliation with typed delayed-publication recovery", async () => {
    const readProductionAssessment = vi.fn(async () => ({
      status: "found",
      value: { assessmentId: "assessment-timeout", status: "succeeded", issues: [] }
    }));

    render(<App
      apiClient={qualityClient({
        readProductionWorkflow: vi.fn(async () => qualityWorkflow()),
        startProductionAssessment: vi.fn(async () => ({
          status: "started",
          assessment: { assessmentId: "assessment-timeout", status: "queued", issues: [] }
        })),
        readProductionAssessment
      })}
      assessmentPollIntervalMs={0}
      assessmentPublicationBudgetMs={5}
    />);
    await openRender();
    fireEvent.click(await screen.findByRole("button", { name: "Assess technical render" }));

    expect(await screen.findByText(/assessment-timeout succeeded, but its authoritative report is not available yet/i)).toBeTruthy();
    expect(readProductionAssessment.mock.calls.length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByText("Quality assessment queued")).toBeNull();
    expect(screen.getByText("Technical render")).toBeTruthy();
  });

  it("deduplicates staggered frame reads across rerenders, commits them together, and revokes object URLs", async () => {
    const frameReads = new Map<string, ReturnType<typeof deferred<unknown>>>(reportFrames.map((frame) => [String(frame["frameId"]), deferred<unknown>()]));
    const { createObjectURL, revokeObjectURL } = installObjectUrlMocks((blob, callIndex) => `blob:frame-${blob.size}-${callIndex}`);
    const readProductionWorkflow = vi.fn(async () => workflowWithReport(String(report.assessmentId)));
    const readProductionFrame = vi.fn((_projectId: string, _assessmentId: string, frameId: string) => frameReads.get(frameId)!.promise);

    const view = render(<App apiClient={qualityClient({ readProductionWorkflow, readProductionFrame })} />);
    await openRender();
    await waitFor(() => expect(readProductionFrame).toHaveBeenCalledTimes(2));

    const firstFrame = reportFrames[0];
    const secondFrame = reportFrames[1];
    await act(async () => {
      frameReads.get(String(firstFrame["frameId"]))!.resolve(frameResponse(firstFrame));
      await frameReads.get(String(firstFrame["frameId"]))!.promise;
    });
    expect(createObjectURL).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Refresh Render" }));
    await waitFor(() => expect(readProductionWorkflow).toHaveBeenCalledTimes(2));
    expect(readProductionFrame).toHaveBeenCalledTimes(2);

    await act(async () => {
      frameReads.get(String(secondFrame["frameId"]))!.resolve(frameResponse(secondFrame));
      await frameReads.get(String(secondFrame["frameId"]))!.promise;
    });
    await waitFor(() => expect(createObjectURL).toHaveBeenCalledTimes(2));
    expect(screen.getByRole("img", { name: `${String(firstFrame["frameId"])} representative frame` }).getAttribute("src")).toMatch(/^blob:/u);
    expect(screen.getByRole("img", { name: `${String(secondFrame["frameId"])} representative frame` }).getAttribute("src")).toMatch(/^blob:/u);

    view.unmount();
    expect(revokeObjectURL).toHaveBeenCalledTimes(2);
  });

  it("aborts replaced-report reads, ignores late results, and retries only failed current frames", async () => {
    const reportA = { ...report, assessmentId: "assessment-a" };
    const reportB = { ...report, assessmentId: "assessment-b" };
    const oldReads = new Map<string, ReturnType<typeof deferred<unknown>>>(reportFrames.map((frame) => [String(frame["frameId"]), deferred<unknown>()]));
    const { createObjectURL, revokeObjectURL } = installObjectUrlMocks((_blob, callIndex) => `blob:current-${callIndex}`);
    let workflowRead = 0;
    let failedCurrentFrame = true;
    const readProductionWorkflow = vi.fn(async () => {
      workflowRead += 1;
      return workflowRead === 1 ? workflowWithCustomReport(reportA) : workflowWithCustomReport(reportB);
    });
    const readProductionFrame = vi.fn((_projectId: string, assessmentId: string, frameId: string, options?: { readonly signal?: AbortSignal }) => {
      if (assessmentId === "assessment-a") return oldReads.get(frameId)!.promise;
      if (frameId === reportFrames[0]["frameId"] && failedCurrentFrame) {
        failedCurrentFrame = false;
        return Promise.reject(new Error("temporary frame failure"));
      }
      const frame = reportFrames.find((candidate) => candidate["frameId"] === frameId)!;
      return Promise.resolve(frameResponse(frame));
    });

    render(<App apiClient={qualityClient({ readProductionWorkflow, readProductionFrame })} />);
    await openRender();
    await waitFor(() => expect(readProductionFrame).toHaveBeenCalledTimes(2));
    const oldSignals = readProductionFrame.mock.calls.map((call) => call[3]?.signal);

    fireEvent.click(screen.getByRole("button", { name: "Refresh Render" }));
    expect(await screen.findByRole("button", { name: "Retry representative frames" })).toBeTruthy();
    expect(oldSignals.every((signal) => signal?.aborted)).toBe(true);
    expect(readProductionFrame).toHaveBeenCalledTimes(4);

    await act(async () => {
      for (const frame of reportFrames) oldReads.get(String(frame["frameId"]))!.resolve(frameResponse(frame));
      await Promise.all([...oldReads.values()].map((entry) => entry.promise));
    });
    expect(createObjectURL).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Retry representative frames" }));
    await waitFor(() => expect(readProductionFrame).toHaveBeenCalledTimes(5));
    await waitFor(() => expect(createObjectURL).toHaveBeenCalledTimes(2));
    expect(screen.queryByRole("button", { name: "Retry representative frames" })).toBeNull();
    expect(revokeObjectURL).not.toHaveBeenCalled();
  });

  it("shows stale evidence and prior decisions while blocking a new review until current evidence loads", async () => {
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
    expect((screen.getByRole("button", { name: "Accept publish candidate" }) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getAllByText("Load a current passing quality report.").length).toBeGreaterThan(0);
    expect(submitProductionReview).not.toHaveBeenCalled();
  });

  it.each([
    {
      decision: "rejected" as const,
      button: "Reject publish candidate",
      reasonLabel: "Rejection reason",
      reason: "The visual treatment does not meet the brief."
    },
    {
      decision: "request-changes" as const,
      button: "Request publish changes",
      reasonLabel: "Requested changes",
      reason: "Replace the unreadable closing caption."
    }
  ])("submits $decision with exact current identities and its own reason only", async ({ decision, button, reasonLabel, reason }) => {
    const submitProductionReview = vi.fn(async () => ({
      status: "recorded",
      decision: { decisionId: `decision-${decision}`, decision },
      candidateClassification: "review-candidate"
    }));
    render(<App apiClient={qualityClient({
      readProductionWorkflow: vi.fn(async () => workflowWithReport(String(report.assessmentId))),
      submitProductionReview
    })} />);
    await openRender();

    expect(await screen.findByText("Acceptance prerequisites")).toBeTruthy();
    expect(screen.getByText("Accept the current representative frame baseline.")).toBeTruthy();
    expect(screen.getByText(`${decision === "rejected" ? "Rejection" : "Request changes"} prerequisites`)).toBeTruthy();
    expect(screen.getByText(decision === "rejected" ? "Enter a rejection reason." : "Describe the requested changes.")).toBeTruthy();
    expect((screen.getByRole("button", { name: button }) as HTMLButtonElement).disabled).toBe(true);

    fireEvent.change(screen.getByLabelText(reasonLabel), { target: { value: reason } });
    expect((screen.getByRole("button", { name: button }) as HTMLButtonElement).disabled).toBe(false);
    expect((screen.getByRole("button", { name: "Accept publish candidate" }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: button }));

    await waitFor(() => expect(submitProductionReview).toHaveBeenCalledWith(projectId, {
      outputHash: output.outputHash,
      reportId: report.reportId,
      reportHash: report.reportHash,
      reviewer: "local-operator",
      decision,
      reason
    }));
  });

  it("submits acceptance with exact identities and acceptance-only evidence", async () => {
    const baseline = createQualityBaselineFixture();
    const acceptProductionBaseline = vi.fn(async () => ({ status: "accepted", baseline }));
    const submitProductionReview = vi.fn(async () => ({
      status: "recorded",
      decision: createPublishReviewDecisionFixture(),
      candidateClassification: "publish-candidate"
    }));
    render(<App apiClient={qualityClient({
      readProductionWorkflow: vi.fn(async () => workflowWithReport(String(report.assessmentId))),
      acceptProductionBaseline,
      submitProductionReview
    })} />);
    await openRender();

    fireEvent.click(await screen.findByRole("button", { name: "Accept representative frame baseline" }));
    await waitFor(() => expect(acceptProductionBaseline).toHaveBeenCalled());
    for (const name of ["Narration intelligible", "Captions readable", "Visual intention satisfied", "Representative frames reviewed", "Attribution reviewed"]) {
      fireEvent.click(screen.getByRole("checkbox", { name }));
    }
    fireEvent.change(screen.getByLabelText("Warning disposition for finding-rights-review"), {
      target: { value: "accepted-for-review" }
    });
    fireEvent.click(screen.getByRole("button", { name: "Accept publish candidate" }));

    await waitFor(() => expect(submitProductionReview).toHaveBeenCalledWith(projectId, {
      outputHash: output.outputHash,
      reportId: report.reportId,
      reportHash: report.reportHash,
      reviewer: "local-operator",
      decision: "accepted",
      baselineId: baseline.baselineId,
      checklist: {
        narrationIntelligible: true,
        captionsReadable: true,
        visualIntentionSatisfied: true,
        representativeFramesReviewed: true,
        attributionReviewed: true
      },
      warningDispositions: [{ findingId: "finding-rights-review", disposition: "accepted-for-review" }],
      notes: "Accepted in the local shell."
    }));
  });
});

async function openRender(): Promise<void> {
  fireEvent.click(await findProjectResumeButton("Quality Project"));
  expect(await screen.findByRole("heading", { name: "Quality Project" })).toBeTruthy();
}

function qualityClient(overrides: Partial<ShellApiClient>): ShellApiClient {
  return withWorkflowRenderFixture({
    async discoverProjects() {
      return asProjectDiscovery({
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
      });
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
  } as unknown as ShellApiClient);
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

function workflowWithReport(assessmentId: string) {
  const publishedReport: Record<string, unknown> = { ...report, assessmentId };
  return workflowWithCustomReport(publishedReport);
}

function workflowWithCustomReport(publishedReport: Record<string, unknown>) {
  return qualityWorkflow({
    qualityReport: { state: "available", value: publishedReport },
    frames: { state: "available", value: publishedReport["representativeFrames"] },
    review: {
      state: "available",
      value: {
        classification: {
          status: "current",
          candidateClassification: "review-candidate",
          outputHash: output.outputHash,
          reportId: publishedReport["reportId"],
          reportHash: publishedReport["reportHash"]
        },
        decisions: []
      }
    }
  });
}

function frameResponse(frame: Record<string, unknown>) {
  return {
    status: "found",
    value: { frame, evidenceMember: { memberId: frame["frameId"], mediaType: "image/png" }, pngBytes: [137, 80, 78, 71] }
  };
}

function deferred<T>(): { readonly promise: Promise<T>; readonly resolve: (value: T) => void } {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((resolvePromise) => {
    resolve = resolvePromise;
  });
  return { promise, resolve };
}

function installObjectUrlMocks(urlFor: (blob: Blob, callIndex: number) => string) {
  const createObjectURL = vi.fn((blob: Blob) => urlFor(blob, createObjectURL.mock.calls.length));
  const revokeObjectURL = vi.fn((_url: string) => undefined);
  Object.defineProperty(URL, "createObjectURL", { configurable: true, value: createObjectURL });
  Object.defineProperty(URL, "revokeObjectURL", { configurable: true, value: revokeObjectURL });
  return { createObjectURL, revokeObjectURL };
}
