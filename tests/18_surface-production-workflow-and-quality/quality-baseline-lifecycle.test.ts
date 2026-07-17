import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it } from "vitest";
import {
  createProjectLocalQualityEvidenceRepository,
  createPublishCandidateQualityService,
  defaultPublishCandidateQualityPolicy,
  type PublishCandidateQualityReport,
  type QualityAssessmentScheduler,
  type QualityCurrentInputReader
} from "../../src/index.js";
import {
  createCurrentQualityPackageEvidenceFixture,
  createQualityReportFixture,
  qualityFixtureProjectId
} from "./fixtures/quality-fixtures.js";

describe("quality frame baseline lifecycle", () => {
  it("accepts an exact current baseline and explicit successor while preserving restart lineage", async () => {
    const projectPath = await mkdtemp(join(tmpdir(), "video-creator-baseline-"));
    try {
      const repository = createProjectLocalQualityEvidenceRepository({ projectLocator: { resolveProjectPath: async () => projectPath } });
      const firstReport = await repository.publishReport(report("report-baseline-first"));
      expect(firstReport.status).toBe("found");
      if (firstReport.status !== "found") return;
      const service = serviceFixture(repository, ["baseline-first", "baseline-successor"]);

      const first = await service.acceptFrameBaseline({
        projectId: qualityFixtureProjectId,
        outputHash: firstReport.value.inputs.output.outputHash,
        reportId: firstReport.value.reportId,
        reportHash: firstReport.value.reportHash,
        frames: frameIdentities(firstReport.value),
        acceptedBy: "reviewer-one",
        notes: "Accept initial visual evidence."
      });
      expect(first).toMatchObject({
        status: "accepted",
        baseline: {
          baselineId: "baseline-first",
          baselineHash: expect.stringMatching(/^sha256:[a-f0-9]{64}$/),
          reportId: "report-baseline-first",
          acceptedBy: "reviewer-one",
          acceptedAt: expect.any(String),
          notes: "Accept initial visual evidence.",
          frames: expect.arrayContaining([expect.objectContaining({
            frameId: "frame-intro",
            sceneId: "scene-intro",
            visualRequirementId: "visual-kinetic-title",
            role: "kinetic-typography"
          })])
        }
      });

      const changedFrames = firstReport.value.representativeFrames.map((frame, index) =>
        index === 0 ? { ...frame, contentHash: `sha256:${"c".repeat(64)}` } : frame);
      const successorReport = await repository.publishReport(report("report-baseline-successor", { representativeFrames: changedFrames }));
      expect(successorReport.status).toBe("found");
      if (successorReport.status !== "found" || first.status !== "accepted") return;

      await expect(service.compareCurrentFrameBaseline({
        projectId: qualityFixtureProjectId,
        outputHash: successorReport.value.inputs.output.outputHash,
        reportId: successorReport.value.reportId,
        reportHash: successorReport.value.reportHash
      })).resolves.toMatchObject({
        status: "review-required",
        baselineId: "baseline-first",
        comparisons: expect.arrayContaining([
          expect.objectContaining({ frameId: "frame-intro", status: "changed", reviewRequired: true }),
          expect.objectContaining({ frameId: "frame-diagram", status: "matched", reviewRequired: false })
        ])
      });

      await expect(service.acceptFrameBaseline({
        projectId: qualityFixtureProjectId,
        outputHash: successorReport.value.inputs.output.outputHash,
        reportId: successorReport.value.reportId,
        reportHash: successorReport.value.reportHash,
        frames: frameIdentities(successorReport.value),
        priorBaselineId: first.baseline.baselineId,
        acceptedBy: "reviewer-two",
        notes: "Reviewed the changed intro frame."
      })).resolves.toMatchObject({
        status: "accepted",
        baseline: {
          baselineId: "baseline-successor",
          priorBaselineId: "baseline-first",
          reportId: "report-baseline-successor",
          acceptedBy: "reviewer-two"
        }
      });

      await expect(service.acceptFrameBaseline({
        projectId: qualityFixtureProjectId,
        outputHash: successorReport.value.inputs.output.outputHash,
        reportId: successorReport.value.reportId,
        reportHash: successorReport.value.reportHash,
        frames: [{ ...frameIdentities(successorReport.value)[0], contentHash: `sha256:${"d".repeat(64)}` }],
        priorBaselineId: "baseline-successor",
        acceptedBy: "stale-reviewer",
        notes: "Must not persist."
      })).resolves.toMatchObject({ status: "stale", issues: [{ field: "frames" }] });

      const restartedRepository = createProjectLocalQualityEvidenceRepository({ projectLocator: { resolveProjectPath: async () => projectPath } });
      const restarted = serviceFixture(restartedRepository, ["unused"]);
      await expect(restarted.readCurrentFrameBaseline({
        projectId: qualityFixtureProjectId,
        outputHash: successorReport.value.inputs.output.outputHash
      })).resolves.toMatchObject({ status: "found", value: { baselineId: "baseline-successor", priorBaselineId: "baseline-first" } });
      await expect(restarted.listFrameBaselines({
        projectId: qualityFixtureProjectId,
        outputHash: successorReport.value.inputs.output.outputHash
      })).resolves.toEqual([
        expect.objectContaining({ baselineId: "baseline-successor" }),
        expect.objectContaining({ baselineId: "baseline-first" })
      ]);
    } finally {
      await rm(projectPath, { recursive: true, force: true });
    }
  });
});

function serviceFixture(repository: ReturnType<typeof createProjectLocalQualityEvidenceRepository>, baselineIds: string[]) {
  const currentInputReader: QualityCurrentInputReader = {
    readCurrent: async () => ({
      status: "current",
      identity: {
        input: createCurrentQualityPackageEvidenceFixture() as never,
        policyId: "publish-candidate-quality-policy.v1"
      }
    })
  };
  return createPublishCandidateQualityService({
    repository,
    currentInputReader,
    scheduler: { schedule() {} } as QualityAssessmentScheduler,
    analyzers: [],
    policy: defaultPublishCandidateQualityPolicy,
    now: monotonicClock(),
    createAssessmentId: () => "unused-assessment",
    createReportId: () => "unused-report",
    createBaselineId: () => baselineIds.shift() ?? "unexpected-baseline"
  });
}

function report(reportId: string, overrides: Record<string, unknown> = {}): PublishCandidateQualityReport {
  return createQualityReportFixture({ reportId, ...overrides }) as unknown as PublishCandidateQualityReport;
}

function frameIdentities(report: PublishCandidateQualityReport) {
  return report.representativeFrames.map(({ frameId, contentHash }) => ({ frameId, contentHash }));
}

function monotonicClock(): () => string {
  let tick = 0;
  return () => new Date(Date.UTC(2026, 6, 17, 13, 0, tick++)).toISOString();
}
