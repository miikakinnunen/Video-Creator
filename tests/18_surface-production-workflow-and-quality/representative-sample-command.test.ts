import { describe, expect, it, vi } from "vitest";

import { runRepresentativeSampleCommand } from "../../src/index.js";

const projectId = "8e3a31e8-3a7d-4ffc-b736-84b1e51b2957";
const packageHash = `sha256:${"a".repeat(64)}`;
const outputHash = `sha256:${"b".repeat(64)}`;

describe("representative sample command", () => {
  it("sequences exact identities through production request, import, approval, render, and assessment boundaries", async () => {
    const calls: string[] = [];
    let readCount = 0;
    let assessmentReadCount = 0;
    const workflow = {
      capability: "production-workflow" as const,
      read: vi.fn(async () => {
        readCount += 1;
        calls.push(`read:${readCount}`);
        if (readCount === 1) return readModel({ packageRequest: available(packageRequest()) });
        if (readCount === 2) return readModel({
          packagePreview: available({ status: "active", identity: { projectId, packageId: "sample-package", packageVersion: 1, packageHash }, manifest: {}, history: [], failedAttempts: [] }),
          packageReadiness: available({ status: "ready", identity: { projectId, packageId: "sample-package", packageVersion: 1, packageHash } })
        });
        if (readCount === 3) return readModel();
        return readModel({
          technicalRender: available({ outputs: [{ outputHash, attemptId: "sample-render-1", artifactRef: "artifacts/render/output.mp4" }] })
        });
      }),
      createPackageRequest: vi.fn(async ({ request }: any) => {
        calls.push("request");
        expect(request).toEqual(packageRequest());
        return { status: "created", request: { taskId: "sample-task-1" } };
      }),
      importPackageOutput: vi.fn(async (input: any) => {
        calls.push("import");
        expect(input).toEqual({ projectId, taskId: "sample-task-1", outputRefs: ["render-package/manifest.json", "render-package/report.md"] });
        return { status: "imported" };
      }),
      approvePackage: vi.fn(async (input: any) => {
        calls.push("approve");
        expect(input).toEqual({ projectId, packageVersion: 1, packageHash, approver: "representative-sample-command", notes: "Pinned representative sample package." });
        return { status: "approved" };
      }),
      startRender: vi.fn(async () => {
        calls.push("render");
        return { status: "started", attempt: { attemptId: "sample-render-1" }, warnings: [] };
      }),
      startAssessment: vi.fn(async (input: any) => {
        calls.push("assess");
        expect(input).toEqual({ projectId, outputHash });
        return { status: "started", assessment: { assessmentId: "sample-assessment-1", status: "queued" } };
      }),
      readAssessment: vi.fn(async () => {
        assessmentReadCount += 1;
        calls.push(`assessment:${assessmentReadCount}`);
        return assessmentReadCount === 1
          ? { status: "found", value: { assessmentId: "sample-assessment-1", status: "running" } }
          : { status: "found", value: { assessmentId: "sample-assessment-1", status: "succeeded" } };
      })
    };

    await expect(runRepresentativeSampleCommand({
      workflow: workflow as never,
      projectId,
      packageOutputRefs: ["render-package/manifest.json", "render-package/report.md"],
      wait: async () => undefined,
      maximumPolls: 3
    })).resolves.toEqual({
      ok: true,
      code: "representative-sample-assessed",
      data: {
        projectId,
        taskId: "sample-task-1",
        packageVersion: 1,
        packageHash,
        attemptId: "sample-render-1",
        outputHash,
        assessmentId: "sample-assessment-1",
        assessmentStatus: "succeeded"
      }
    });
    expect(calls).toEqual([
      "read:1", "request", "import", "read:2", "approve", "render",
      "read:3", "read:4", "assess", "assessment:1", "assessment:2"
    ]);
  });

  it("stops before mutation with exact prerequisite recovery", async () => {
    const workflow = {
      capability: "production-workflow" as const,
      read: vi.fn(async () => readModel({
        packageRequest: {
          state: "blocked" as const,
          issues: [{ code: "production-timeline-missing", message: "Materialize the pinned sample timeline." }]
        }
      }))
    };

    await expect(runRepresentativeSampleCommand({ workflow: workflow as never, projectId })).resolves.toEqual({
      ok: false,
      code: "representative-sample-prerequisite-blocked",
      data: {
        stage: "package-request",
        issues: [{ code: "production-timeline-missing", message: "Materialize the pinned sample timeline." }]
      }
    });
  });
});

function packageRequest() {
  return {
    taskKind: "render-package" as const,
    targetSkill: "codex" as const,
    expectedInputs: [],
    expectedOutputs: [],
    projectArtifacts: []
  };
}

function readModel(overrides: Record<string, unknown> = {}) {
  return {
    projectId,
    packageRequest: { state: "unavailable", code: "unavailable", message: "unavailable" },
    packageHandoff: { state: "empty", message: "empty" },
    packagePreview: { state: "empty", message: "empty" },
    packageReadiness: { state: "empty", message: "empty" },
    packageApproval: { state: "empty", message: "empty" },
    technicalRender: { state: "empty", message: "empty" },
    qualityReport: { state: "empty", message: "empty" },
    frames: { state: "empty", message: "empty" },
    review: { state: "empty", message: "empty" },
    ...overrides
  };
}

function available<T>(value: T) {
  return { state: "available" as const, value };
}
