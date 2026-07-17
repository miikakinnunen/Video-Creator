import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  createPolicyEvaluatingQualityAnalyzer,
  createProjectLocalQualityEvidenceRepository,
  createPublishCandidateQualityService,
  createRevalidatingQualityEvidenceRepository,
  defaultPublishCandidateQualityPolicy,
  type QualityAnalyzer,
  type QualityAssessmentScheduler,
  type QualityCurrentInputReader,
  type QualityPackageEvidence
} from "../../src/index.js";
import {
  createAnalyzerMeasurementsFixture,
  createCurrentQualityPackageEvidenceFixture,
  createQualityAttributionFixture,
  createQualityFindingsFixture,
  qualityFixtureProjectId
} from "./fixtures/quality-fixtures.js";

describe("integrated publish-candidate policy analyzer", () => {
  it("publishes every v1 check, effective thresholds, attribution, and non-blocking warnings", async () => {
    const projectPath = await mkdtemp(join(tmpdir(), "video-creator-policy-integration-"));
    try {
      const scheduler = manualScheduler();
      const currentInputReader: QualityCurrentInputReader = { readCurrent: async () => currentInput() };
      const base = createProjectLocalQualityEvidenceRepository({ projectLocator: { resolveProjectPath: async () => projectPath } });
      const repository = createRevalidatingQualityEvidenceRepository({ repository: base, currentInputReader });
      const analyzer = createPolicyEvaluatingQualityAnalyzer({
        analyzers: [fixtureAnalyzer()],
        expectedReader: { read: async () => ({ status: "available", value: { durationSeconds: 25, width: 1920, height: 1080, fps: 30 } }) }
      });
      const service = createPublishCandidateQualityService({
        repository,
        currentInputReader,
        scheduler,
        analyzers: [analyzer],
        policy: defaultPublishCandidateQualityPolicy,
        now: monotonicClock(),
        createAssessmentId: () => "assessment-policy",
        createReportId: () => "report-policy"
      });
      const outputHash = (currentInput().identity.input as QualityPackageEvidence).output.outputHash;
      await service.startAssessment({ projectId: qualityFixtureProjectId, outputHash });
      await scheduler.drain();

      const report = await service.readCurrentReport({ projectId: qualityFixtureProjectId, outputHash });
      expect(report).toMatchObject({
        status: "found",
        value: {
          candidateClassification: "technical-render",
          policy: {
            policyId: "publish-candidate-quality-policy.v1",
            captionSafeAreaInsetsNormalized: { top: 0.05, right: 0.05, bottom: 0.05, left: 0.05 },
            maxUnexpectedBlackSpanSeconds: 0.25,
            integratedLoudnessLufs: { minimum: -18, maximum: -14 }
          },
          findings: [expect.objectContaining({ code: "rights-review-required", severity: "warning" })],
          attribution: [expect.objectContaining({ assetId: "asset-frozen-map" })]
        }
      });
      if (report.status !== "found") throw new Error("expected report");
      expect(report.value.measurements.map(({ checkId }) => checkId)).toEqual([
        "duration", "video-stream", "audio-stream", "render-profile", "black-span", "frozen-span",
        "caption-coverage", "caption-safe-area", "caption-reading-speed", "integrated-loudness", "true-peak", "asset-traceability"
      ]);
    } finally {
      await rm(projectPath, { recursive: true, force: true });
    }
  });

  it("returns blocking policy findings while retaining non-blocking warnings", async () => {
    const measurements = createAnalyzerMeasurementsFixture().map((measurement) => measurement.checkId === "black-spans"
      ? { ...measurement, value: { spans: [{ startSeconds: 0, endSeconds: 0.4, durationSeconds: 0.4 }] } }
      : measurement);
    const analyzer = createPolicyEvaluatingQualityAnalyzer({
      analyzers: [{ ...fixtureAnalyzer(), analyze: async () => ({ status: "completed", measurements: measurements as never, findings: [createQualityFindingsFixture()[1]] as never }) }],
      expectedReader: { read: async () => ({ status: "available", value: { durationSeconds: 25, width: 1920, height: 1080, fps: 30 } }) }
    });
    await expect(analyzer.analyze({ assessment: assessment(), policy: defaultPublishCandidateQualityPolicy })).resolves.toMatchObject({
      status: "completed",
      findings: expect.arrayContaining([
        expect.objectContaining({ code: "unexpected-black-span", severity: "blocking" }),
        expect.objectContaining({ code: "rights-review-required", severity: "warning" })
      ])
    });
  });
});

function fixtureAnalyzer(): QualityAnalyzer {
  return {
    analyzerId: "complete-fixture-evidence",
    analyze: async () => ({
      status: "completed",
      measurements: createAnalyzerMeasurementsFixture() as never,
      findings: [createQualityFindingsFixture()[1]] as never,
      attribution: createQualityAttributionFixture() as never
    })
  };
}

function assessment() {
  return {
    schemaVersion: 1 as const,
    projectId: qualityFixtureProjectId,
    assessmentId: "assessment-policy",
    status: "running" as const,
    input: currentInput().identity.input as QualityPackageEvidence,
    policyId: "publish-candidate-quality-policy.v1" as const,
    queuedAt: "2026-07-17T12:00:00.000Z",
    issues: []
  };
}

function currentInput() {
  return { status: "current" as const, identity: { input: createCurrentQualityPackageEvidenceFixture() as unknown as QualityPackageEvidence, policyId: "publish-candidate-quality-policy.v1" as const } };
}

function manualScheduler(): QualityAssessmentScheduler & { drain(): Promise<void> } {
  const work: (() => Promise<void>)[] = [];
  return {
    schedule(_input, run) { work.push(run); },
    async drain() { while (work.length > 0) await work.shift()?.(); }
  };
}

function monotonicClock(): () => string {
  let tick = 0;
  return () => new Date(Date.UTC(2026, 6, 17, 12, 0, tick++)).toISOString();
}
