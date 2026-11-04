import { describe, expect, it, vi } from "vitest";

import { createLocalShellServer, type LocalShellServerDependencies } from "../../src/backend/server.js";
import { createShellApiClient } from "../../src/frontend/api-client.js";
import type { ProductionWorkflowService } from "../../src/index.js";
import type { SubmitProductionReviewRequestBody } from "../../src/shared/index.js";

const projectId = "project-production-routes";

describe("production workflow routes", () => {
  it("returns the backend-prepared package request through the aggregate route", async () => {
    const workflow = workflowFixture();
    workflow.read.mockResolvedValueOnce({
      projectId,
      packageRequest: { state: "available", value: packageRequest() },
      packageHandoffs: {
        state: "available",
        value: {
          tasks: [{ taskId: "package-task", taskKind: "render-package" }],
          issues: [],
          selection: { state: "recommended", taskId: "package-task" }
        }
      },
      packageHandoff: { state: "available", value: { taskId: "package-task" } }
    } as never);
    const server = createLocalShellServer(dependencies(workflow));

    const response = await server.inject({
      method: "GET",
      url: `/api/projects/${projectId}/production-workflow`
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      packageRequest: {
        state: "available",
        value: {
          taskKind: "render-package",
          expectedOutputs: [{ path: "render-package/manifest.json" }]
        }
      },
      packageHandoffs: {
        state: "available",
        value: {
          tasks: [{ taskId: "package-task" }],
          selection: { state: "recommended", taskId: "package-task" }
        }
      },
      packageHandoff: { state: "available", value: { taskId: "package-task" } }
    });
  });

  it("delegates aggregate, package, render, quality evidence, baseline, and review operations exactly", async () => {
    const workflow = workflowFixture();
    const server = createLocalShellServer(dependencies(workflow));
    const requests = [
      ["GET", `/api/projects/${projectId}/production-workflow?packageTaskId=package-task`, undefined, "read"],
      ["POST", `/api/projects/${projectId}/production-workflow/package/request`, { request: packageRequest() }, "createPackageRequest"],
      ["GET", `/api/projects/${projectId}/production-workflow/package/tasks/package-task`, undefined, "readPackageTaskStatus"],
      ["POST", `/api/projects/${projectId}/production-workflow/package/import`, { taskId: "package-task", outputRefs: ["render-package/manifest.json"] }, "importPackageOutput"],
      ["POST", `/api/projects/${projectId}/production-workflow/package/tasks/package-task/rerun`, {}, "generatePackageRerun"],
      ["POST", `/api/projects/${projectId}/production-workflow/package/approve`, { packageVersion: 3, packageHash: "package-hash-3", approver: "operator@example.com", notes: "Approved." }, "approvePackage"],
      ["POST", `/api/projects/${projectId}/production-workflow/render/start`, {}, "startRender"],
      ["POST", `/api/projects/${projectId}/production-workflow/quality/assessments`, { outputHash: "output-hash" }, "startAssessment"],
      ["GET", `/api/projects/${projectId}/production-workflow/quality/assessments/assessment-1`, undefined, "readAssessment"],
      ["GET", `/api/projects/${projectId}/production-workflow/quality/frames/assessment-1/frame-1`, undefined, "readRepresentativeFrame"],
      ["POST", `/api/projects/${projectId}/production-workflow/quality/baselines`, baselineBody(), "acceptFrameBaseline"],
      ["GET", `/api/projects/${projectId}/production-workflow/quality/baselines?outputHash=output-hash`, undefined, "listFrameBaselines"],
      ["POST", `/api/projects/${projectId}/production-workflow/quality/reviews`, reviewBody(), "submitReviewDecision"],
      ["GET", `/api/projects/${projectId}/production-workflow/quality/reviews?outputHash=output-hash`, undefined, "listReviewDecisions"]
    ] as const;

    for (const [method, url, payload, operation] of requests) {
      const response = await server.inject({ method, url, ...(payload === undefined ? {} : { payload }) });
      expect(response.statusCode, `${method} ${url}`).toBe(200);
      expect(response.json()).toMatchObject({ operation });
    }

    expect(workflow.read).toHaveBeenCalledWith({ projectId, packageTaskId: "package-task", signal: expect.any(AbortSignal) });
    expect(workflow.approvePackage).toHaveBeenCalledWith({ projectId, packageVersion: 3, packageHash: "package-hash-3", approver: "operator@example.com", notes: "Approved." });
    expect(workflow.startAssessment).toHaveBeenCalledWith({ projectId, outputHash: "output-hash" });
    expect(workflow.readRepresentativeFrame).toHaveBeenCalledWith({ projectId, assessmentId: "assessment-1", frameId: "frame-1" });
    expect(workflow.acceptFrameBaseline).toHaveBeenCalledWith({ projectId, ...baselineBody() });
    expect(workflow.submitReviewDecision).toHaveBeenCalledWith({ projectId, ...reviewBody() });
  });

  it("returns typed unavailability for missing workflow and pending sample execution", async () => {
    const focused = createLocalShellServer(dependencies());
    const aggregate = await focused.inject({ method: "GET", url: `/api/projects/${projectId}/production-workflow` });
    const mutation = await focused.inject({ method: "POST", url: `/api/projects/${projectId}/production-workflow/quality/assessments`, payload: { outputHash: "output-hash" } });
    const sample = await focused.inject({ method: "POST", url: `/api/projects/${projectId}/production-workflow/sample`, payload: {} });

    expect(aggregate.statusCode).toBe(200);
    expect(aggregate.json()).toMatchObject({ status: "unavailable", code: "production-workflow-unavailable" });
    expect(mutation.json()).toMatchObject({ status: "unavailable", code: "production-workflow-unavailable" });
    expect(sample.json()).toEqual({
      status: "unavailable",
      code: "representative-sample-unavailable",
      message: "Representative sample execution is not configured."
    });
  });

  it("preserves typed decision-specific prerequisite outcomes through the review route", async () => {
    const workflow = workflowFixture();
    workflow.submitReviewDecision.mockResolvedValueOnce({
      status: "blocked",
      issues: [{
        code: "missing-prerequisite",
        decision: "request-changes",
        prerequisite: "reason",
        field: "reason",
        message: "Requested changes require a non-blank reason."
      }]
    } as never);
    const server = createLocalShellServer(dependencies(workflow));
    const body = negativeReviewBody();

    const response = await server.inject({
      method: "POST",
      url: `/api/projects/${projectId}/production-workflow/quality/reviews`,
      payload: body
    });

    expect(response.statusCode).toBe(200);
    expect(workflow.submitReviewDecision).toHaveBeenCalledWith({ projectId, ...body });
    expect(response.json()).toEqual({
      status: "blocked",
      issues: [{
        code: "missing-prerequisite",
        decision: "request-changes",
        prerequisite: "reason",
        field: "reason",
        message: "Requested changes require a non-blank reason."
      }]
    });
  });

  it("uses shared client routes and exact mutation bodies", async () => {
    const calls: { readonly input: string; readonly init?: RequestInit }[] = [];
    const client = createShellApiClient({
      fetch: async (input, init) => {
        calls.push({ input, ...(init === undefined ? {} : { init }) });
        return new Response(JSON.stringify({ state: "ok" }), { status: 200, headers: { "content-type": "application/json" } });
      }
    });

    await client.readProductionWorkflow(projectId);
    await client.readProductionWorkflow(projectId, "package task");
    await client.approveProductionPackage(projectId, { packageVersion: 3, packageHash: "package-hash-3", approver: "operator@example.com" });
    await client.submitProductionReview(projectId, reviewBody());

    expect(calls.map((call) => call.input)).toEqual([
      `/api/projects/${projectId}/production-workflow`,
      `/api/projects/${projectId}/production-workflow?packageTaskId=package%20task`,
      `/api/projects/${projectId}/production-workflow/package/approve`,
      `/api/projects/${projectId}/production-workflow/quality/reviews`
    ]);
    expect(JSON.parse(String(calls[2]?.init?.body))).toEqual({ packageVersion: 3, packageHash: "package-hash-3", approver: "operator@example.com" });
    expect(JSON.parse(String(calls[3]?.init?.body))).toEqual(reviewBody());
  });

  it("preserves readable siblings across stale mutations, failed import, and safe diagnostic recovery", async () => {
    const workflow = workflowFixture();
    workflow.importPackageOutput.mockResolvedValueOnce({
      status: "invalid",
      issues: [{ code: "changed-member-hash", message: "The imported member changed." }]
    } as never);
    workflow.approvePackage.mockResolvedValueOnce({
      status: "invalid",
      issues: [{ code: "package-version-conflict", message: "Reload the replacement package before approval." }]
    } as never);
    workflow.read.mockResolvedValueOnce({
      projectId,
      packageHandoff: { state: "blocked", issues: [{ code: "import-failed", message: "Import failed." }] },
      packagePreview: { state: "available", value: { status: "active", identity: { packageHash: "prior-package" } } },
      packageReadiness: { state: "blocked", issues: [{ code: "changed-member-hash", message: "Repair the changed member." }] },
      packageApproval: { state: "available", value: { approvalId: "prior-approval" } },
      technicalRender: { state: "available", value: { status: "available", outputs: [{ outputHash: "prior-output" }] } },
      qualityReport: { state: "blocked", issues: [{ code: "stale-input", message: "Reassess current evidence." }] },
      frames: { state: "available", value: [{ frameId: "prior-frame" }] },
      review: { state: "available", value: { decisions: [{ decisionId: "prior-decision" }] } }
    } as never);
    workflow.readRepresentativeFrame.mockRejectedValueOnce(new Error("/private/project/artifacts/quality/frame.png"));
    const server = createLocalShellServer(dependencies(workflow));

    const imported = await server.inject({
      method: "POST",
      url: `/api/projects/${projectId}/production-workflow/package/import`,
      payload: { taskId: "package-task", outputRefs: ["render-package/manifest.json"] }
    });
    const aggregate = await server.inject({ method: "GET", url: `/api/projects/${projectId}/production-workflow` });
    const approval = await server.inject({
      method: "POST",
      url: `/api/projects/${projectId}/production-workflow/package/approve`,
      payload: { packageVersion: 4, packageHash: "replacement-package", approver: "operator@example.com" }
    });
    const frame = await server.inject({
      method: "GET",
      url: `/api/projects/${projectId}/production-workflow/quality/frames/assessment-1/frame-1`
    });

    expect(imported.json()).toMatchObject({ status: "invalid", issues: [{ code: "changed-member-hash" }] });
    expect(approval.json()).toMatchObject({ status: "invalid", issues: [{ code: "package-version-conflict" }] });
    expect(aggregate.json()).toMatchObject({
      packagePreview: { state: "available", value: { identity: { packageHash: "prior-package" } } },
      technicalRender: { state: "available", value: { outputs: [{ outputHash: "prior-output" }] } },
      frames: { state: "available", value: [{ frameId: "prior-frame" }] },
      review: { state: "available", value: { decisions: [{ decisionId: "prior-decision" }] } }
    });
    expect(frame.json()).toEqual({
      status: "unavailable",
      code: "production-workflow-unavailable",
      message: "Representative frame reads are temporarily unavailable."
    });
    expect(JSON.stringify(frame.json())).not.toContain("/private/project");
  });
});

function dependencies(productionWorkflow?: Partial<ProductionWorkflowService>): LocalShellServerDependencies {
  return {
    workspace: { capability: "project-workspace-manifest", discoverProjects: async () => ({ projects: [], invalidProjects: [] }) },
    providerConfiguration: {
      loadSelections: async () => ({} as never),
      selectProvider: async () => ({} as never),
      validateConfiguration: async () => ({} as never)
    },
    ...(productionWorkflow === undefined ? {} : { productionWorkflow })
  };
}

function workflowFixture() {
  const operation = (name: string) => vi.fn(async () => ({ operation: name } as never));
  return {
    capability: "production-workflow" as const,
    read: operation("read"),
    createPackageRequest: operation("createPackageRequest"),
    readPackageTaskStatus: operation("readPackageTaskStatus"),
    importPackageOutput: operation("importPackageOutput"),
    generatePackageRerun: operation("generatePackageRerun"),
    approvePackage: operation("approvePackage"),
    startRender: operation("startRender"),
    startAssessment: operation("startAssessment"),
    readAssessment: operation("readAssessment"),
    readRepresentativeFrame: operation("readRepresentativeFrame"),
    acceptFrameBaseline: operation("acceptFrameBaseline"),
    listFrameBaselines: operation("listFrameBaselines"),
    submitReviewDecision: operation("submitReviewDecision"),
    listReviewDecisions: operation("listReviewDecisions")
  };
}

function packageRequest() {
  return {
    taskKind: "render-package",
    targetSkill: "codex",
    expectedInputs: [],
    expectedOutputs: [{ outputId: "render-package-manifest", type: "structured-json", path: "render-package/manifest.json", schemaId: "video-render-package.v1" }],
    projectArtifacts: []
  };
}

function baselineBody() {
  return {
    outputHash: "output-hash",
    reportId: "report-1",
    reportHash: "report-hash",
    frames: [{ frameId: "frame-1", contentHash: "frame-hash" }],
    acceptedBy: "reviewer@example.com",
    notes: "Reviewed."
  };
}

function reviewBody() {
  return {
    outputHash: "output-hash",
    reportId: "report-1",
    reportHash: "report-hash",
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
    notes: "Accepted."
  };
}

function negativeReviewBody() {
  return {
    outputHash: "output-hash",
    reportId: "report-1",
    reportHash: "report-hash",
    decision: "request-changes",
    reviewer: "reviewer@example.com",
    reason: "Increase the closing caption duration."
  } satisfies SubmitProductionReviewRequestBody;
}
