/** Verifies the layout-free scriptable quality command boundary. */
import { describe, expect, it, vi } from "vitest";

import { runQualityCommand, type PublishCandidateQualityService } from "../../src/index.js";
import { createQualityBaselineFixture, createPublishReviewDecisionFixture, qualityFixtureProjectId } from "./fixtures/quality-fixtures.js";

describe("quality command", () => {
  it("routes stable assessment, report, baseline, and review operations without exposing transport layout", async () => {
    const service = fakeService();
    await expect(runQualityCommand({
      command: "start-assessment",
      service,
      projectId: qualityFixtureProjectId,
      outputHash: `sha256:${"1".repeat(64)}`
    })).resolves.toMatchObject({ ok: true, code: "quality-assessment-started", data: { status: "started" } });
    await expect(runQualityCommand({
      command: "read-assessment",
      service,
      projectId: qualityFixtureProjectId,
      assessmentId: "assessment-command"
    })).resolves.toMatchObject({ ok: true, code: "quality-assessment-read" });
    await expect(runQualityCommand({
      command: "read-current-report",
      service,
      projectId: qualityFixtureProjectId,
      outputHash: `sha256:${"1".repeat(64)}`
    })).resolves.toMatchObject({ ok: true, code: "quality-report-read" });
    await expect(runQualityCommand({
      command: "record-baseline",
      service,
      projectId: qualityFixtureProjectId,
      baseline: createQualityBaselineFixture() as never
    })).resolves.toMatchObject({ ok: true, code: "quality-baseline-recorded" });
    const review = await runQualityCommand({
      command: "record-review-decision",
      service,
      projectId: qualityFixtureProjectId,
      decision: createPublishReviewDecisionFixture() as never
    });
    expect(review).toMatchObject({ ok: true, code: "quality-review-decision-recorded" });
    expect(JSON.stringify(review)).not.toContain("/artifacts/quality");
  });

  it("returns stable errors for missing and unknown commands", async () => {
    await expect(runQualityCommand()).resolves.toEqual({ ok: false, code: "command-not-provided" });
    await expect(runQualityCommand({ command: "unknown" } as never)).resolves.toEqual({
      ok: false,
      code: "command-not-recognized",
      data: { command: "unknown" }
    });
  });
});

function fakeService(): PublishCandidateQualityService {
  return {
    startAssessment: vi.fn(async () => ({
      status: "started" as const,
      assessment: {
        schemaVersion: 1 as const,
        projectId: qualityFixtureProjectId,
        assessmentId: "assessment-command",
        status: "queued" as const,
        input: {} as never,
        policyId: "publish-candidate-quality-policy.v1" as const,
        queuedAt: "2026-07-16T10:00:00.000Z",
        issues: []
      }
    })),
    readAssessment: vi.fn(async () => ({ status: "missing" as const })),
    readCurrentReport: vi.fn(async () => ({ status: "missing" as const })),
    recordBaseline: vi.fn(async ({ baseline }) => ({ status: "found" as const, value: baseline })),
    acceptFrameBaseline: vi.fn(async () => ({ status: "blocked" as const, issues: [] })),
    compareCurrentFrameBaseline: vi.fn(async () => ({ status: "blocked" as const, issues: [] })),
    readCurrentFrameBaseline: vi.fn(async () => ({ status: "missing" as const })),
    listFrameBaselines: vi.fn(async () => []),
    recordReviewDecision: vi.fn(async ({ decision }) => ({ status: "found" as const, value: decision })),
    submitReviewDecision: vi.fn(async () => ({ status: "blocked" as const, issues: [] })),
    listReviewDecisions: vi.fn(async () => []),
    readCandidateClassification: vi.fn(async () => ({ status: "current" as const, candidateClassification: "technical-render" as const, outputHash: "sha256:test" }))
  };
}
