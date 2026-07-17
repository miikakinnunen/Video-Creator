/** Exercises prompt durable quality scheduling and restart-safe lifecycle behavior. */
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import {
  createProjectLocalQualityEvidenceRepository,
  createPublishCandidateQualityService,
  createRevalidatingQualityEvidenceRepository,
  defaultPublishCandidateQualityPolicy,
  type QualityAnalyzer,
  type QualityAssessmentScheduler,
  type QualityCurrentInputReader,
  type QualityCurrentInputResult,
  type PublishCandidateQualityReport,
  type QualityPackageEvidence
} from "../../src/index.js";
import {
  createAnalyzerMeasurementsFixture,
  createCurrentQualityPackageEvidenceFixture,
  createQualityFindingsFixture,
  createQualityReportFixture,
  qualityFixtureProjectId
} from "./fixtures/quality-fixtures.js";

describe("publish-candidate quality service lifecycle", () => {
  it("durably returns queued, suppresses duplicates, and publishes a successful report after scheduled work", async () => {
    const projectPath = await tempProject();
    try {
      const scheduler = manualScheduler();
      const { service, repository } = serviceFixture(projectPath, scheduler, [successfulAnalyzer()]);
      const outputHash = currentInput().identity.input.output.outputHash;

      const started = await service.startAssessment({ projectId: qualityFixtureProjectId, outputHash });
      expect(started).toMatchObject({ status: "started", assessment: { status: "queued", assessmentId: "assessment-1" } });
      expect(scheduler.pending()).toBe(1);
      await expect(service.startAssessment({ projectId: qualityFixtureProjectId, outputHash })).resolves.toMatchObject({
        status: "active-assessment",
        assessment: { assessmentId: "assessment-1", status: "queued" }
      });

      await scheduler.drain();
      await expect(service.readAssessment({ projectId: qualityFixtureProjectId, assessmentId: "assessment-1" })).resolves.toMatchObject({
        status: "found",
        value: { status: "succeeded", startedAt: expect.any(String), completedAt: expect.any(String) }
      });
      await expect(service.readCurrentReport({ projectId: qualityFixtureProjectId, outputHash })).resolves.toMatchObject({
        status: "found",
        value: { reportId: "report-1", candidateClassification: "technical-render" }
      });
      await expect(repository.readDiagnostics({ projectId: qualityFixtureProjectId, assessmentId: "assessment-1" })).resolves.toEqual([
        expect.objectContaining({ level: "info", message: "Assessment started." }),
        expect.objectContaining({ level: "info", message: "Assessment report published." })
      ]);
    } finally {
      await rm(projectPath, { recursive: true, force: true });
    }
  });

  it("records analyzer failure durably without publishing a report", async () => {
    const projectPath = await tempProject();
    try {
      const scheduler = manualScheduler();
      const analyzer: QualityAnalyzer = {
        analyzerId: "failing-analyzer",
        analyze: async () => ({
          status: "failed",
          issues: [{ code: "unavailable-input", field: "ffmpeg", message: "Required analyzer capability is unavailable." }]
        })
      };
      const { service, repository } = serviceFixture(projectPath, scheduler, [analyzer]);
      const outputHash = currentInput().identity.input.output.outputHash;
      await service.startAssessment({ projectId: qualityFixtureProjectId, outputHash });
      await scheduler.drain();

      await expect(service.readAssessment({ projectId: qualityFixtureProjectId, assessmentId: "assessment-1" })).resolves.toMatchObject({
        status: "found",
        value: { status: "failed", issues: [expect.objectContaining({ field: "ffmpeg" })] }
      });
      await expect(service.readCurrentReport({ projectId: qualityFixtureProjectId, outputHash })).resolves.toEqual({ status: "missing" });
      await expect(repository.readDiagnostics({ projectId: qualityFixtureProjectId, assessmentId: "assessment-1" })).resolves.toContainEqual(
        expect.objectContaining({ level: "error", message: expect.stringContaining("failing-analyzer") })
      );
    } finally {
      await rm(projectPath, { recursive: true, force: true });
    }
  });

  it("reconciles an unowned queued assessment as interrupted before scheduling a restart successor", async () => {
    const projectPath = await tempProject();
    try {
      const firstScheduler = manualScheduler();
      const first = serviceFixture(projectPath, firstScheduler, [successfulAnalyzer()], "assessment-before-restart");
      const outputHash = currentInput().identity.input.output.outputHash;
      await first.service.startAssessment({ projectId: qualityFixtureProjectId, outputHash });

      const restartedScheduler = manualScheduler();
      const restarted = serviceFixture(projectPath, restartedScheduler, [successfulAnalyzer()], "assessment-after-restart");
      await expect(restarted.service.startAssessment({ projectId: qualityFixtureProjectId, outputHash })).resolves.toMatchObject({
        status: "started",
        assessment: { assessmentId: "assessment-after-restart", status: "queued" }
      });
      await expect(restarted.service.readAssessment({
        projectId: qualityFixtureProjectId,
        assessmentId: "assessment-before-restart"
      })).resolves.toMatchObject({ status: "found", value: { status: "interrupted" } });
      expect(restartedScheduler.pending()).toBe(1);
    } finally {
      await rm(projectPath, { recursive: true, force: true });
    }
  });

  it("publishes blocking findings as technical-render evidence without overstating review candidacy", async () => {
    const projectPath = await tempProject();
    try {
      const scheduler = manualScheduler();
      const analyzer: QualityAnalyzer = {
        analyzerId: "blocking-fixture-analyzer",
        analyze: async () => ({
          status: "completed",
          measurements: createAnalyzerMeasurementsFixture() as never,
          findings: [createQualityFindingsFixture()[0]] as never
        })
      };
      const { service } = serviceFixture(projectPath, scheduler, [analyzer]);
      const outputHash = currentInput().identity.input.output.outputHash;
      await service.startAssessment({ projectId: qualityFixtureProjectId, outputHash });
      await scheduler.drain();

      await expect(service.readCurrentReport({ projectId: qualityFixtureProjectId, outputHash })).resolves.toMatchObject({
        status: "found",
        value: {
          candidateClassification: "technical-render",
          findings: [expect.objectContaining({ severity: "blocking" })]
        }
      });
    } finally {
      await rm(projectPath, { recursive: true, force: true });
    }
  });

  it("fails publication on concurrent evidence change and preserves the prior report", async () => {
    const projectPath = await tempProject();
    try {
      const scheduler = manualScheduler();
      let current: QualityCurrentInputResult = currentInput();
      const currentInputReader: QualityCurrentInputReader = { readCurrent: async () => current };
      const base = createProjectLocalQualityEvidenceRepository({ projectLocator: { resolveProjectPath: async () => projectPath } });
      const repository = createRevalidatingQualityEvidenceRepository({ repository: base, currentInputReader });
      const priorInput = createQualityReportFixture({ reportId: "report-prior" }) as unknown as PublishCandidateQualityReport;
      const prior = await repository.publishReport(priorInput);
      expect(prior.status).toBe("found");

      const analyzer: QualityAnalyzer = {
        analyzerId: "concurrent-change-analyzer",
        analyze: async () => {
          if (current.status === "current") {
            current = {
              status: "current",
              identity: {
                ...current.identity,
                input: { ...current.identity.input, attributionHash: `sha256:${"c".repeat(64)}` }
              }
            };
          }
          return {
            status: "completed",
            measurements: createAnalyzerMeasurementsFixture() as never,
            findings: []
          };
        }
      };
      const service = createPublishCandidateQualityService({
        repository,
        currentInputReader,
        scheduler,
        analyzers: [analyzer],
        policy: defaultPublishCandidateQualityPolicy,
        now: monotonicClock(),
        createAssessmentId: () => "assessment-concurrent",
        createReportId: () => "report-successor"
      });
      const outputHash = priorInput.inputs.output.outputHash;
      await service.startAssessment({ projectId: qualityFixtureProjectId, outputHash });
      await scheduler.drain();

      await expect(service.readAssessment({ projectId: qualityFixtureProjectId, assessmentId: "assessment-concurrent" })).resolves.toMatchObject({
        status: "found",
        value: { status: "failed", issues: [expect.objectContaining({ code: "stale-input", field: "attributionHash" })] }
      });
      await expect(base.readCurrentReport({ projectId: qualityFixtureProjectId, outputHash })).resolves.toEqual(prior);
      await expect(base.listReports({ projectId: qualityFixtureProjectId, outputHash })).resolves.toHaveLength(1);
    } finally {
      await rm(projectPath, { recursive: true, force: true });
    }
  });
});

function serviceFixture(
  projectPath: string,
  scheduler: ReturnType<typeof manualScheduler>,
  analyzers: readonly QualityAnalyzer[],
  assessmentId = "assessment-1"
) {
  const base = createProjectLocalQualityEvidenceRepository({ projectLocator: { resolveProjectPath: async () => projectPath } });
  const currentInputReader: QualityCurrentInputReader = { readCurrent: async () => currentInput() };
  const repository = createRevalidatingQualityEvidenceRepository({ repository: base, currentInputReader });
  const service = createPublishCandidateQualityService({
    repository,
    currentInputReader,
    scheduler,
    analyzers,
    policy: defaultPublishCandidateQualityPolicy,
    now: monotonicClock(),
    createAssessmentId: () => assessmentId,
    createReportId: () => "report-1"
  });
  return { service, repository };
}

function currentInput() {
  return {
    status: "current" as const,
    identity: {
      input: createCurrentQualityPackageEvidenceFixture() as unknown as QualityPackageEvidence,
      policyId: "publish-candidate-quality-policy.v1"
    }
  };
}

function successfulAnalyzer(): QualityAnalyzer {
  return {
    analyzerId: "fixture-analyzer",
    analyze: async () => ({
      status: "completed",
      measurements: createAnalyzerMeasurementsFixture() as never,
      findings: [createQualityFindingsFixture()[1]] as never
    })
  };
}

function manualScheduler(): QualityAssessmentScheduler & { pending(): number; drain(): Promise<void> } {
  const work: (() => Promise<void>)[] = [];
  return {
    schedule(_input, run) { work.push(run); },
    pending() { return work.length; },
    async drain() {
      while (work.length > 0) await work.shift()?.();
    }
  };
}

function monotonicClock(): () => string {
  let tick = 0;
  return () => new Date(Date.UTC(2026, 6, 16, 10, 0, tick++)).toISOString();
}

async function tempProject(): Promise<string> {
  return mkdtemp(join(tmpdir(), "video-creator-quality-service-"));
}
