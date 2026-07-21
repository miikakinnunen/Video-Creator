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
  type QualityCurrentInputReader,
  type QualityCurrentInputResult,
  type QualityPackageEvidence,
  type QualityReviewDecisionKind,
  type SubmitAcceptedQualityReviewDecisionInput,
  type SubmitNegativeQualityReviewDecisionInput,
  type SubmitQualityReviewDecisionInput
} from "../../src/index.js";
import {
  createCurrentQualityPackageEvidenceFixture,
  createQualityReportFixture,
  qualityFixtureProjectId
} from "./fixtures/quality-fixtures.js";

describe("quality review concurrency and restart", () => {
  it("derives publish candidacy after restart only from the latest current baseline and accepted decision", async () => {
    const projectPath = await mkdtemp(join(tmpdir(), "video-creator-review-restart-"));
    try {
      let current: QualityCurrentInputResult = currentInput();
      const repository = repositoryAt(projectPath);
      const report = await repository.publishReport(createQualityReportFixture() as unknown as PublishCandidateQualityReport);
      expect(report.status).toBe("found");
      if (report.status !== "found") return;
      const service = serviceFixture(repository, () => current, ["baseline-1", "baseline-2"], ["decision-accepted", "decision-rejected", "decision-successor"]);
      const baseline = await acceptBaseline(service, report.value);
      expect(baseline.status).toBe("accepted");
      if (baseline.status !== "accepted") return;

      await expect(service.submitReviewDecision({
        ...decisionInput("accepted", report.value, baseline.baseline.baselineId),
        warningDispositions: []
      })).resolves.toMatchObject({ status: "blocked", issues: [{ field: "warningDispositions" }] });
      await expect(service.submitReviewDecision(decisionInput("accepted", report.value, baseline.baseline.baselineId))).resolves.toMatchObject({
        status: "recorded",
        candidateClassification: "publish-candidate",
        recovery: "none"
      });

      const restartedRepository = repositoryAt(projectPath);
      const restarted = serviceFixture(restartedRepository, () => current, ["baseline-2"], ["decision-rejected", "decision-successor"]);
      await expect(restarted.readCandidateClassification({
        projectId: qualityFixtureProjectId,
        outputHash: report.value.inputs.output.outputHash
      })).resolves.toMatchObject({
        status: "current",
        candidateClassification: "publish-candidate",
        reportId: report.value.reportId,
        decisionId: "decision-accepted"
      });

      const successor = await restarted.acceptFrameBaseline({
        projectId: qualityFixtureProjectId,
        outputHash: report.value.inputs.output.outputHash,
        reportId: report.value.reportId,
        reportHash: report.value.reportHash,
        frames: frames(report.value),
        priorBaselineId: baseline.baseline.baselineId,
        acceptedBy: "successor-reviewer",
        notes: "Explicit successor after renewed frame review."
      });
      expect(successor.status).toBe("accepted");
      if (successor.status !== "accepted") return;
      await expect(restarted.readCandidateClassification({
        projectId: qualityFixtureProjectId,
        outputHash: report.value.inputs.output.outputHash
      })).resolves.toMatchObject({ status: "current", candidateClassification: "review-candidate" });

      await expect(restarted.submitReviewDecision(decisionInput("rejected", report.value, successor.baseline.baselineId))).resolves.toMatchObject({
        status: "recorded",
        candidateClassification: "review-candidate",
        recovery: "regenerate-render-package"
      });
      await expect(restarted.submitReviewDecision(decisionInput("accepted", report.value, successor.baseline.baselineId))).resolves.toMatchObject({
        status: "recorded",
        candidateClassification: "publish-candidate"
      });
      await expect(restarted.listFrameBaselines({
        projectId: qualityFixtureProjectId,
        outputHash: report.value.inputs.output.outputHash
      })).resolves.toEqual([
        expect.objectContaining({ baselineId: "baseline-2", priorBaselineId: "baseline-1" }),
        expect.objectContaining({ baselineId: "baseline-1" })
      ]);

      current = {
        status: "current",
        identity: {
          ...currentInput().identity,
          input: { ...currentInput().identity.input, attributionHash: `sha256:${"c".repeat(64)}` }
        }
      };
      await expect(restarted.readCandidateClassification({
        projectId: qualityFixtureProjectId,
        outputHash: report.value.inputs.output.outputHash
      })).resolves.toMatchObject({ status: "stale", candidateClassification: "technical-render" });
      await expect(restarted.submitReviewDecision(decisionInput("accepted", report.value, successor.baseline.baselineId))).resolves.toMatchObject({
        status: "stale",
        issues: [{ field: "reportInputs" }]
      });
    } finally {
      await rm(projectPath, { recursive: true, force: true });
    }
  });
});

function serviceFixture(
  repository: ReturnType<typeof repositoryAt>,
  readCurrent: () => QualityCurrentInputResult,
  baselineIds: string[],
  decisionIds: string[]
) {
  return createPublishCandidateQualityService({
    repository,
    currentInputReader: { readCurrent: async () => readCurrent() },
    scheduler: { schedule() {} } as QualityAssessmentScheduler,
    analyzers: [],
    policy: defaultPublishCandidateQualityPolicy,
    now: monotonicClock(),
    createAssessmentId: () => "unused-assessment",
    createReportId: () => "unused-report",
    createBaselineId: () => baselineIds.shift() ?? "unexpected-baseline",
    createDecisionId: () => decisionIds.shift() ?? "unexpected-decision"
  });
}

function acceptBaseline(service: ReturnType<typeof serviceFixture>, report: PublishCandidateQualityReport) {
  return service.acceptFrameBaseline({
    projectId: qualityFixtureProjectId,
    outputHash: report.inputs.output.outputHash,
    reportId: report.reportId,
    reportHash: report.reportHash,
    frames: frames(report),
    acceptedBy: "baseline-reviewer",
    notes: "Reviewed current frame set."
  });
}

function decisionInput(decision: "accepted", report: PublishCandidateQualityReport, baselineId: string): SubmitAcceptedQualityReviewDecisionInput;
function decisionInput(decision: "rejected" | "request-changes", report: PublishCandidateQualityReport, baselineId: string): SubmitNegativeQualityReviewDecisionInput;
function decisionInput(decision: QualityReviewDecisionKind, report: PublishCandidateQualityReport, baselineId: string): SubmitQualityReviewDecisionInput;
function decisionInput(decision: QualityReviewDecisionKind, report: PublishCandidateQualityReport, baselineId: string): SubmitQualityReviewDecisionInput {
  const identity = {
    projectId: qualityFixtureProjectId,
    outputHash: report.inputs.output.outputHash,
    reportId: report.reportId,
    reportHash: report.reportHash,
    reviewer: "publish-reviewer"
  };
  return decision === "accepted" ? {
    ...identity,
    decision,
    baselineId,
    checklist: {
      narrationIntelligible: true,
      captionsReadable: true,
      visualIntentionSatisfied: true,
      representativeFramesReviewed: true,
      attributionReviewed: true
    },
    warningDispositions: report.findings
      .filter((finding) => finding.severity === "warning")
      .map((finding) => ({ findingId: finding.findingId, disposition: "reviewed-no-legal-conclusion" })),
    notes: `${decision} current evidence.`
  } : { ...identity, decision, reason: `${decision} current evidence.` };
}

function frames(report: PublishCandidateQualityReport) {
  return report.representativeFrames.map(({ frameId, contentHash }) => ({ frameId, contentHash }));
}

function currentInput(): Extract<QualityCurrentInputResult, { status: "current" }> {
  return {
    status: "current",
    identity: {
      input: createCurrentQualityPackageEvidenceFixture() as unknown as QualityPackageEvidence,
      policyId: "publish-candidate-quality-policy.v1"
    }
  };
}

function repositoryAt(projectPath: string) {
  return createProjectLocalQualityEvidenceRepository({ projectLocator: { resolveProjectPath: async () => projectPath } });
}

function monotonicClock(): () => string {
  let tick = 0;
  return () => new Date(Date.UTC(2026, 6, 17, 15, 0, tick++)).toISOString();
}
