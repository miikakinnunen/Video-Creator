import { describe, expect, it } from "vitest";

import { createLocalShellServer } from "../../src/backend/server.js";
import { createProductionWorkflowService, type ProductionWorkflowServiceDependencies } from "../../src/index.js";
import type { PublishCandidateQualityReport, QualityReviewDecision } from "../../src/quality/index.js";
import { createValidRenderPackageManifestFixture } from "../15_render-package-handoff-lifecycle/fixtures/render-package-fixtures.js";
import { createQualityReportFixture } from "./fixtures/quality-fixtures.js";
import { requestProject } from "../23_repair-render-package-input-preparation/helpers/request-project.js";

let projectId = "project-backend-lifecycle";
const outputHash = `sha256:${"1".repeat(64)}`;

describe("production workflow backend lifecycle", () => {
  it("runs request through accepted and rejected publish review using deterministic boundaries", async () => {
    const p = await requestProject();
    projectId = p.projectId;
    const state = lifecycleState();
    const productionWorkflow = createProductionWorkflowService({ ...state.dependencies, packageRequests: p.builder, assets: p.assets, materialization: p.service });
    const server = createLocalShellServer({
      workspace: { capability: "project-workspace-manifest", discoverProjects: async () => ({ projects: [], invalidProjects: [] }) },
      providerConfiguration: {
        loadSelections: async () => ({} as never),
        selectProvider: async () => ({} as never),
        validateConfiguration: async () => ({} as never)
      },
      productionWorkflow
    });

    try {
    const prepared = await p.builder.prepare({ projectId });
    if (prepared.status !== "ready") throw new Error(JSON.stringify(prepared));
    const requested = await post(server, `/api/projects/${projectId}/production-workflow/package/request`, { request: prepared.request });
    expect(requested).toMatchObject({ status: "created", request: { taskId: "package-task-1", taskKind: "render-package" } });

    const imported = await post(server, `/api/projects/${projectId}/production-workflow/package/import`, {
      taskId: "package-task-1",
      outputRefs: ["render-package/manifest.json"]
    });
    expect(imported).toMatchObject({ status: "imported", result: { renderPackage: { identity: { packageHash: state.manifest.packageHash } } } });

    const approved = await post(server, `/api/projects/${projectId}/production-workflow/package/approve`, {
      packageVersion: state.manifest.packageVersion,
      packageHash: state.manifest.packageHash,
      approver: "operator@example.com"
    });
    expect(approved).toMatchObject({ status: "approved" });

    const rendered = await post(server, `/api/projects/${projectId}/production-workflow/render/start`, {});
    expect(rendered).toMatchObject({ status: "started", attempt: { attemptId: "render-attempt-1" } });

    const assessed = await post(server, `/api/projects/${projectId}/production-workflow/quality/assessments`, { outputHash });
    expect(assessed).toMatchObject({ status: "started", assessment: { assessmentId: "assessment-1" } });

    const reviewCandidate = await get(server, `/api/projects/${projectId}/production-workflow?packageTaskId=package-task-1`);
    expect(reviewCandidate).toMatchObject({
      packageHandoff: { state: "available" },
      packagePreview: { state: "available" },
      packageApproval: { state: "available" },
      technicalRender: { state: "available", value: { outputs: [{ outputHash }] } },
      qualityReport: { state: "available", value: { candidateClassification: "review-candidate" } },
      frames: { state: "available", value: [{ frameId: "frame-intro" }] },
      review: { state: "available", value: { classification: { candidateClassification: "review-candidate" } } }
    });

    const frame = await get(server, `/api/projects/${projectId}/production-workflow/quality/frames/assessment-1/frame-intro`);
    expect(frame).toMatchObject({ status: "found", value: { frame: { frameId: "frame-intro" } } });

    const baseline = await post(server, `/api/projects/${projectId}/production-workflow/quality/baselines`, baselineBody());
    expect(baseline).toMatchObject({ status: "accepted", baseline: { baselineId: "baseline-1" } });

    const accepted = await post(server, `/api/projects/${projectId}/production-workflow/quality/reviews`, reviewBody("accepted"));
    expect(accepted).toMatchObject({ status: "recorded", candidateClassification: "publish-candidate" });
    const publishCandidate = await get(server, `/api/projects/${projectId}/production-workflow`);
    expect(publishCandidate).toMatchObject({ review: { state: "available", value: { classification: { candidateClassification: "publish-candidate" } } } });

    const rejected = await post(server, `/api/projects/${projectId}/production-workflow/quality/reviews`, reviewBody("rejected"));
    expect(rejected).toMatchObject({ status: "recorded", candidateClassification: "review-candidate", recovery: "regenerate-render-package" });
    const history = await get(server, `/api/projects/${projectId}/production-workflow/quality/reviews?outputHash=${encodeURIComponent(outputHash)}`) as readonly QualityReviewDecision[];
    expect(history.map((decision) => decision.decision)).toEqual(["accepted", "rejected"]);
    } finally { await server.close(); await p.cleanup(); }
  });
});

function lifecycleState() {
  const manifest = createValidRenderPackageManifestFixture();
  const report = createQualityReportFixture({
    candidateClassification: "review-candidate",
    representativeFrames: [{ frameId: "frame-intro", timestampMs: 4_000, sceneId: "scene-intro", visualRequirementId: "visual-intro", role: "kinetic-title", contentHash: "frame-hash", width: 1920, height: 1080, status: "matched" }]
  }) as unknown as PublishCandidateQualityReport;
  let packageActive = false;
  let packageApproved = false;
  let rendered = false;
  let assessed = false;
  let baselineAccepted = false;
  let classification: "technical-render" | "review-candidate" | "publish-candidate" = "technical-render";
  const decisions: QualityReviewDecision[] = [];
  const dependencies = {
    handoffs: {
      createTaskRequest: async (input: { readonly request: unknown }) => ({ status: "created", request: { ...(input.request as object), taskId: "package-task-1" } }),
      readTaskStatus: async () => ({ status: "read", taskStatus: { taskId: "package-task-1", taskKind: "render-package", status: packageActive ? "succeeded" : "pending" } }),
      importTaskOutput: async () => {
        packageActive = true;
        return { status: "imported", result: { renderPackage: { identity: { packageVersion: manifest.packageVersion, packageHash: manifest.packageHash } } } };
      },
      generateRerunInstruction: async () => ({ status: "generated", instructionText: "Run video-render-package again." })
    },
    packages: {
      readState: async () => packageActive
        ? { status: "active", identity: identity(manifest), manifest, history: [identity(manifest)], failedAttempts: [] }
        : { status: "missing", projectId, recovery: "import-render-package" },
      checkReadiness: async () => packageActive
        ? { status: "ready", identity: identity(manifest), manifest, members: [], qualityReview: { status: "available", declaration: manifest.qualityReview }, warnings: [], issues: [] }
        : { status: "blocked", issues: [{ code: "package-not-ready", message: "Import a package.", recovery: "import-render-package" }], warnings: [] }
    },
    approvals: {
      readApproval: async () => packageApproved
        ? { status: "current", approval: { approvalId: "package-approval-1", artifactHash: manifest.packageHash } }
        : { status: "missing", stage: "render_package" },
      approve: async () => {
        packageApproved = true;
        return { status: "approved", approval: { approvalId: "package-approval-1" } };
      }
    },
    renderer: {
      startRender: async () => {
        rendered = true;
        return { status: "started", attempt: { attemptId: "render-attempt-1" }, warnings: [] };
      },
      discoverOutputs: async () => rendered ? { status: "available", outputs: [output()] } : { status: "no-outputs-yet", outputs: [] }
    },
    quality: {
      startAssessment: async () => {
        assessed = true;
        classification = "review-candidate";
        return { status: "started", assessment: { assessmentId: "assessment-1" } };
      },
      readAssessment: async () => ({ status: "found", value: { assessmentId: "assessment-1", status: assessed ? "succeeded" : "queued" } }),
      readCurrentReport: async () => assessed ? { status: "found", value: report } : { status: "missing" },
      readCandidateClassification: async () => ({ status: "current", candidateClassification: classification, outputHash, ...(assessed ? { reportId: report.reportId, reportHash: report.reportHash } : {}) }),
      listReviewDecisions: async () => decisions,
      acceptFrameBaseline: async () => {
        baselineAccepted = true;
        return { status: "accepted", baseline: { baselineId: "baseline-1" } };
      },
      listFrameBaselines: async () => baselineAccepted ? [{ baselineId: "baseline-1" }] : [],
      submitReviewDecision: async (input: { readonly decision: "accepted" | "rejected" | "request-changes" }) => {
        classification = input.decision === "accepted" ? "publish-candidate" : "review-candidate";
        decisions.push({ decisionId: `decision-${decisions.length + 1}`, decision: input.decision } as QualityReviewDecision);
        return { status: "recorded", decision: decisions.at(-1), candidateClassification: classification, recovery: input.decision === "accepted" ? "none" : "regenerate-render-package" };
      }
    },
    qualityEvidence: {
      readRepresentativeFrame: async () => ({ status: "found", value: { frame: report.representativeFrames[0], pngBytes: new Uint8Array([1, 2, 3]) } })
    }
  } as unknown as ProductionWorkflowServiceDependencies;
  return { manifest, dependencies };
}

function identity(manifest: ReturnType<typeof createValidRenderPackageManifestFixture>) {
  return { projectId, packageId: manifest.packageId, packageVersion: manifest.packageVersion, packageHash: manifest.packageHash };
}

function output() {
  return {
    artifactId: "render-video-current",
    artifactRef: "artifacts/render/output.mp4",
    outputHash,
    sizeBytes: 4096,
    attemptId: "render-attempt-1",
    renderedAt: "2026-07-17T12:00:00.000Z",
    sourceStoryboardVersion: 3,
    sourceStoryboardHash: "storyboard-hash-3",
    subtitleArtifactRefs: [],
    candidateClassification: "technical-render" as const
  };
}

function baselineBody() {
  return { outputHash, reportId: "quality-report-0001", reportHash: `sha256:${"8".repeat(64)}`, frames: [{ frameId: "frame-intro", contentHash: "frame-hash" }], acceptedBy: "reviewer@example.com", notes: "Reviewed." };
}

function reviewBody(decision: "accepted" | "rejected") {
  return {
    outputHash,
    reportId: "quality-report-0001",
    reportHash: `sha256:${"8".repeat(64)}`,
    baselineId: "baseline-1",
    decision,
    reviewer: "reviewer@example.com",
    checklist: { narrationIntelligible: true, captionsReadable: true, visualIntentionSatisfied: true, representativeFramesReviewed: true, attributionReviewed: true },
    warningDispositions: [],
    notes: `${decision}.`
  };
}

async function post(server: ReturnType<typeof createLocalShellServer>, url: string, payload: Record<string, unknown>) {
  const response = await server.inject({ method: "POST", url, payload });
  expect(response.statusCode).toBe(200);
  return response.json();
}

async function get(server: ReturnType<typeof createLocalShellServer>, url: string) {
  const response = await server.inject({ method: "GET", url });
  expect(response.statusCode).toBe(200);
  return response.json();
}
