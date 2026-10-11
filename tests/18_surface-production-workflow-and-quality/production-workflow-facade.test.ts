import { describe, expect, it, vi } from "vitest";

import {
  createProductionWorkflowService,
  type ProductionWorkflowServiceDependencies
} from "../../src/index.js";
import type { PublishCandidateQualityReport } from "../../src/quality/index.js";
import { createQualityReportFixture } from "./fixtures/quality-fixtures.js";

const projectId = "project-production-workflow";
const outputHash = `sha256:${"1".repeat(64)}`;

describe("production workflow facade", () => {
  it("returns each production resource independently when siblings are blocked, empty, or unavailable", async () => {
    const report = createQualityReportFixture() as unknown as PublishCandidateQualityReport;
    const service = createProductionWorkflowService({
      packages: {
        async readState() {
          return {
            status: "active",
            identity: report.inputs,
            manifest: { packageId: "package-current" },
            history: [],
            failedAttempts: []
          } as never;
        },
        async checkReadiness() {
          return {
            status: "blocked",
            issues: [{ code: "changed-member-hash", message: "A package member changed." }],
            warnings: []
          } as never;
        }
      },
      approvals: {
        async readApproval() {
          return { status: "missing", stage: "render_package" };
        }
      },
      renderer: {
        async discoverOutputs() {
          return {
            status: "available",
            outputs: [{
              artifactId: "render-video-current",
              artifactRef: "artifacts/render/output.mp4",
              outputHash,
              renderedAt: "2026-07-17T12:00:00.000Z",
              sourceStoryboardVersion: 3,
              sourceStoryboardHash: "sha256:storyboard-v3",
              subtitleArtifactRefs: [],
              candidateClassification: "review-candidate"
            }]
          };
        }
      },
      quality: {
        async readCurrentReport() {
          return { status: "found", value: report };
        },
        async listReviewDecisions() {
          return [];
        },
        async readCandidateClassification() {
          return { status: "current", candidateClassification: "review-candidate", outputHash };
        }
      }
    } as ProductionWorkflowServiceDependencies);

    const result = await service.read({ projectId });

    expect(result.packageHandoff.state).toBe("unavailable");
    expect(result.packagePreview.state).toBe("available");
    expect(result.packageReadiness).toMatchObject({ state: "blocked", issues: [{ code: "changed-member-hash" }] });
    expect(result.packageApproval.state).toBe("empty");
    expect(result.technicalRender.state).toBe("available");
    expect(result.qualityReport).toMatchObject({ state: "available", value: { reportId: report.reportId } });
    expect(result.frames).toMatchObject({ state: "available", value: report.representativeFrames });
    expect(result.review).toMatchObject({
      state: "available",
      value: { classification: { candidateClassification: "review-candidate" }, decisions: [] }
    });
  });

  it("represents absent task, package, output, and quality evidence as empty resources", async () => {
    const service = createProductionWorkflowService({
      handoffs: { readTaskStatus: async () => ({ status: "not-found", taskId: "package-task" }) },
      packages: {
        readState: async () => ({ status: "missing", projectId, recovery: "import-render-package" }),
        checkReadiness: async () => ({
          status: "blocked",
          issues: [{ code: "package-not-ready", message: "Import a package.", recovery: "import-render-package" }],
          warnings: []
        })
      },
      approvals: { readApproval: async () => ({ status: "missing", stage: "render_package" }) },
      renderer: { discoverOutputs: async () => ({ status: "no-outputs-yet", outputs: [] }) }
    } as ProductionWorkflowServiceDependencies);

    const result = await service.read({ projectId, packageTaskId: "package-task" });

    expect(result.packageHandoff.state).toBe("empty");
    expect(result.packagePreview.state).toBe("empty");
    expect(result.packageReadiness.state).toBe("blocked");
    expect(result.packageApproval.state).toBe("empty");
    expect(result.technicalRender.state).toBe("empty");
    expect(result.qualityReport.state).toBe("empty");
    expect(result.frames.state).toBe("empty");
    expect(result.review.state).toBe("empty");
  });

  it("surfaces a failed render attempt instead of leaving output polling empty", async () => {
    const service = createProductionWorkflowService({
      renderer: {
        discoverOutputs: async () => ({ status: "no-outputs-yet", outputs: [] }),
        readStatus: async () => ({
          status: "failed",
          blockingIssues: [{
            code: "output-integrity-failed",
            severity: "blocking",
            message: "Rendered duration exceeded the frame-aware tolerance."
          }],
          warnings: [],
          outputs: []
        })
      }
    } as ProductionWorkflowServiceDependencies);

    await expect(service.read({ projectId })).resolves.toMatchObject({
      technicalRender: {
        state: "blocked",
        issues: [{ code: "output-integrity-failed" }]
      }
    });
  });

  it("sanitizes a failed subread while retaining readable sibling resources", async () => {
    const service = createProductionWorkflowService({
      packages: {
        readState: async () => { throw new Error("/private/project/package failure"); },
        checkReadiness: async () => ({ status: "blocked", issues: [], warnings: [] })
      },
      renderer: { discoverOutputs: async () => ({ status: "no-outputs-yet", outputs: [] }) }
    } as ProductionWorkflowServiceDependencies);

    const result = await service.read({ projectId });

    expect(result.packagePreview).toEqual({
      state: "unavailable",
      code: "production-workflow-subread-failed",
      message: "Package preview is temporarily unavailable."
    });
    expect(result.technicalRender.state).toBe("empty");
    expect(JSON.stringify(result)).not.toContain("/private/project");
  });

  it("delegates package, render, assessment, baseline, and review mutations with exact identities", async () => {
    const createTaskRequest = vi.fn(async () => ({ status: "created", request: { taskId: "package-task" } }));
    const readTaskStatus = vi.fn(async () => ({ status: "read", taskStatus: { taskId: "package-task" } }));
    const importTaskOutput = vi.fn(async () => ({ status: "imported", result: { taskId: "package-task" } }));
    const generateRerunInstruction = vi.fn(async () => ({ status: "generated", instructionText: "Run video-render-package." }));
    const approve = vi.fn(async () => ({ status: "approved", approval: { approvalId: "package-approval" } }));
    const startRender = vi.fn(async () => ({ status: "started", attempt: { attemptId: "render-attempt" }, warnings: [] }));
    const startAssessment = vi.fn(async () => ({ status: "started", assessment: { assessmentId: "assessment-1" } }));
    const acceptFrameBaseline = vi.fn(async () => ({ status: "accepted", baseline: { baselineId: "baseline-1" } }));
    const submitReviewDecision = vi.fn(async () => ({ status: "recorded", decision: { decisionId: "decision-1" } }));
    const service = createProductionWorkflowService({
      handoffs: { createTaskRequest, readTaskStatus, importTaskOutput, generateRerunInstruction },
      approvals: { approve },
      renderer: { startRender },
      quality: { startAssessment, acceptFrameBaseline, submitReviewDecision }
    } as unknown as ProductionWorkflowServiceDependencies);
    const packageRequest = {
      projectId,
      request: {
        taskKind: "render-package" as const,
        targetSkill: "codex" as const,
        expectedInputs: [],
        expectedOutputs: [],
        projectArtifacts: []
      }
    };
    const baselineInput = {
      projectId,
      outputHash,
      reportId: "report-1",
      reportHash: `sha256:${"2".repeat(64)}`,
      frames: [{ frameId: "frame-1", contentHash: `sha256:${"3".repeat(64)}` }],
      acceptedBy: "reviewer@example.com",
      notes: "Reviewed changed frames."
    };
    const reviewInput = {
      projectId,
      outputHash,
      reportId: "report-1",
      reportHash: `sha256:${"2".repeat(64)}`,
      baselineId: "baseline-1",
      decision: "accepted" as const,
      reviewer: "reviewer@example.com",
      checklist: {
        narrationIntelligible: true,
        captionsReadable: true,
        visualIntentionSatisfied: true,
        representativeFramesReviewed: true,
        attributionReviewed: true
      },
      warningDispositions: [],
      notes: "Ready for publication review."
    };

    await expect(service.createPackageRequest(packageRequest)).resolves.toMatchObject({ status: "unavailable", code: "production-workflow-dependency-unavailable" });
    expect(createTaskRequest).not.toHaveBeenCalled();
    await expect(service.readPackageTaskStatus({ projectId, taskId: "package-task" })).resolves.toEqual(await readTaskStatus.mock.results[0]?.value);
    await expect(service.importPackageOutput({ projectId, taskId: "package-task", outputRefs: ["render-package/manifest.json"] })).resolves.toEqual(await importTaskOutput.mock.results[0]?.value);
    await expect(service.generatePackageRerun({ projectId, taskId: "package-task" })).resolves.toEqual(await generateRerunInstruction.mock.results[0]?.value);
    await expect(service.approvePackage({ projectId, packageVersion: 3, packageHash: "package-hash-3", approver: "operator@example.com", notes: "Approved." })).resolves.toEqual(await approve.mock.results[0]?.value);
    await expect(service.startRender({ projectId })).resolves.toEqual(await startRender.mock.results[0]?.value);
    await expect(service.startAssessment({ projectId, outputHash })).resolves.toEqual(await startAssessment.mock.results[0]?.value);
    await expect(service.acceptFrameBaseline(baselineInput)).resolves.toEqual(await acceptFrameBaseline.mock.results[0]?.value);
    await expect(service.submitReviewDecision(reviewInput)).resolves.toEqual(await submitReviewDecision.mock.results[0]?.value);

    expect(approve).toHaveBeenCalledWith({
      projectId,
      stage: "render_package",
      artifactVersion: 3,
      artifactHash: "package-hash-3",
      approver: "operator@example.com",
      notes: "Approved."
    });
    expect(startAssessment).toHaveBeenCalledWith({ projectId, outputHash });
    expect(acceptFrameBaseline).toHaveBeenCalledWith(baselineInput);
    expect(submitReviewDecision).toHaveBeenCalledWith(reviewInput);
  });

  it("returns typed unavailability instead of invoking missing mutation dependencies", async () => {
    const service = createProductionWorkflowService({});

    await expect(service.createPackageRequest({ projectId, request: {} as never })).resolves.toEqual({
      status: "unavailable",
      code: "production-workflow-dependency-unavailable",
      message: "Package handoff is not configured."
    });
    await expect(service.startAssessment({ projectId, outputHash })).resolves.toEqual({
      status: "unavailable",
      code: "production-workflow-dependency-unavailable",
      message: "Quality assessment is not configured."
    });
  });
});
