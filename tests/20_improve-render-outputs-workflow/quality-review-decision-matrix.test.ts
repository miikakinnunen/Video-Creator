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
  type QualityPackageEvidence,
  type SubmitQualityReviewDecisionInput
} from "../../src/index.js";
import {
  createCurrentQualityPackageEvidenceFixture,
  createQualityReportFixture,
  qualityFixtureProjectId
} from "../18_surface-production-workflow-and-quality/fixtures/quality-fixtures.js";

describe("publish review decision eligibility", () => {
  it.each(["rejected", "request-changes"] as const)("records %s on current failed evidence but blocks acceptance", async (decision) => {
    const fixture = await reviewFixture(`failed-${decision}`, { candidateClassification: "technical-render" });
    try {
      const identity = exactIdentity(fixture.report);
      const negative = await fixture.service.submitReviewDecision({ ...identity, decision, reviewer: "human-reviewer", reason: "  Fix unreadable captions.  " });
      expect(negative).toMatchObject({ status: "recorded", candidateClassification: "technical-render",
        decision: { decision, reportId: identity.reportId, reportHash: identity.reportHash, outputHash: identity.outputHash, notes: "Fix unreadable captions." } });
      const baselineId = await acceptCurrentBaseline(fixture);
      expect(await fixture.service.submitReviewDecision({ ...identity, decision: "accepted", reviewer: "human-reviewer",
        baselineId, checklist: acceptedChecklist(), warningDispositions: acceptedWarnings() })).toMatchObject({
        status: "blocked", issues: expect.arrayContaining([expect.objectContaining({ prerequisite: "passing-report" })])
      });
      expect(await fixture.repository.listReviewDecisions(identity)).toHaveLength(1);
    } finally { await fixture.cleanup(); }
  });

  it.each(["rejected", "request-changes"] as const)("blocks %s when its current report is missing", async (decision) => {
    const fixture = await reviewFixture(`missing-${decision}`);
    try {
      const identity = { ...exactIdentity(fixture.report), outputHash: `sha256:${"d".repeat(64)}` };
      expect(await fixture.service.submitReviewDecision({ ...identity, decision, reviewer: "human-reviewer", reason: "Fix captions." })).toMatchObject({
        status: "blocked", issues: expect.arrayContaining([expect.objectContaining({ prerequisite: "current-report" })])
      });
      expect(await fixture.repository.listReviewDecisions(identity)).toEqual([]);
    } finally { await fixture.cleanup(); }
  });
  it.each([
    {
      decision: "accepted" as const,
      prepareBaseline: true,
      input: { checklist: acceptedChecklist(), warningDispositions: acceptedWarnings(), notes: "Accepted." },
      expectedClassification: "publish-candidate"
    },
    {
      decision: "rejected" as const,
      prepareBaseline: false,
      input: { reason: "The visual treatment does not meet the brief." },
      expectedClassification: "review-candidate"
    },
    {
      decision: "request-changes" as const,
      prepareBaseline: false,
      input: { reason: "Replace the unreadable closing caption." },
      expectedClassification: "review-candidate"
    }
  ])("records $decision with only that decision's required evidence", async ({ decision, prepareBaseline, input, expectedClassification }) => {
    const fixture = await reviewFixture(`record-${decision}`);
    try {
      const baselineId = prepareBaseline ? await acceptCurrentBaseline(fixture) : undefined;
      const result = await fixture.service.submitReviewDecision({
        ...exactIdentity(fixture.report),
        decision,
        reviewer: "human-reviewer",
        ...(baselineId === undefined ? {} : { baselineId }),
        ...input
      } as unknown as SubmitQualityReviewDecisionInput);

      expect(result).toMatchObject({
        status: "recorded",
        candidateClassification: expectedClassification,
        decision: {
          decision,
          outputHash: fixture.report.inputs.output.outputHash,
          reportId: fixture.report.reportId,
          reportHash: fixture.report.reportHash,
          ...(prepareBaseline ? { baselineId } : {}),
          notes: decision === "accepted" ? "Accepted." : input.reason
        }
      });
    } finally {
      await fixture.cleanup();
    }
  });

  it.each((["review-candidate", "technical-render"] as const).flatMap(candidateClassification =>
    (["rejected", "request-changes"] as const).map(decision => ({ decision, candidateClassification }))
  ))("rejects $decision without a non-blank reason on $candidateClassification evidence", async ({ decision, candidateClassification }) => {
    const fixture = await reviewFixture(`missing-reason-${decision}`, { candidateClassification });
    try {
      const result = await fixture.service.submitReviewDecision({
        ...exactIdentity(fixture.report),
        decision,
        reviewer: "human-reviewer",
        reason: "   "
      } as unknown as SubmitQualityReviewDecisionInput);

      expect(result).toMatchObject({
        status: "blocked",
        issues: expect.arrayContaining([
          expect.objectContaining({ code: "missing-prerequisite", decision, field: "reason", prerequisite: "reason" })
        ])
      });
      await expect(fixture.repository.listReviewDecisions({
        projectId: qualityFixtureProjectId,
        outputHash: fixture.report.inputs.output.outputHash
      })).resolves.toEqual([]);
    } finally {
      await fixture.cleanup();
    }
  });

  it.each((["review-candidate", "technical-render"] as const).flatMap(candidateClassification =>
    (["accepted", "rejected", "request-changes"] as const).map(decision => ({ decision, candidateClassification }))
  ))("rejects stale exact report identity for $decision on $candidateClassification evidence", async ({ decision, candidateClassification }) => {
    const fixture = await reviewFixture(`stale-${decision}`, { candidateClassification });
    try {
      const baselineId = decision === "accepted" ? await acceptCurrentBaseline(fixture) : undefined;
      const result = await fixture.service.submitReviewDecision({
        ...exactIdentity(fixture.report),
        reportHash: `sha256:${"f".repeat(64)}`,
        decision,
        reviewer: "human-reviewer",
        ...(baselineId === undefined ? { reason: "Current evidence is unsuitable." } : {
          baselineId,
          checklist: acceptedChecklist(),
          warningDispositions: acceptedWarnings(),
          notes: "Accepted."
        })
      } as SubmitQualityReviewDecisionInput);

      expect(result).toMatchObject({
        status: "stale",
        issues: expect.arrayContaining([expect.objectContaining({ code: "stale-input", field: "reportHash" })])
      });
    } finally {
      await fixture.cleanup();
    }
  });

  it("reports every missing acceptance prerequisite without recording a decision", async () => {
    const fixture = await reviewFixture("missing-acceptance-evidence");
    try {
      const result = await fixture.service.submitReviewDecision({
        ...exactIdentity(fixture.report),
        decision: "accepted",
        reviewer: "human-reviewer",
        notes: "Accepted without evidence."
      } as SubmitQualityReviewDecisionInput);

      expect(result).toMatchObject({
        status: "blocked",
        issues: expect.arrayContaining([
          expect.objectContaining({ code: "missing-prerequisite", prerequisite: "baseline", field: "baselineId" }),
          expect.objectContaining({ code: "missing-prerequisite", prerequisite: "checklist", field: "checklist" }),
          expect.objectContaining({ code: "missing-prerequisite", prerequisite: "warning-dispositions", field: "warningDispositions" })
        ])
      });
    } finally {
      await fixture.cleanup();
    }
  });
});

async function reviewFixture(id: string, reportOverrides: Record<string, unknown> = {}) {
  const projectPath = await mkdtemp(join(tmpdir(), "video-creator-decision-matrix-"));
  const repository = createProjectLocalQualityEvidenceRepository({ projectLocator: { resolveProjectPath: async () => projectPath } });
  const published = await repository.publishReport(createQualityReportFixture({ reportId: `report-${id}`, ...reportOverrides }) as unknown as PublishCandidateQualityReport);
  if (published.status !== "found") throw new Error("Expected the quality report fixture to publish.");
  const service = createPublishCandidateQualityService({
    repository,
    currentInputReader: { readCurrent: async () => currentInputReaderValue() },
    scheduler: noOpScheduler(),
    analyzers: [],
    policy: defaultPublishCandidateQualityPolicy,
    now: () => "2026-07-21T09:00:00.000Z",
    createAssessmentId: () => "assessment-unused",
    createReportId: () => "report-unused",
    createBaselineId: () => `baseline-${id}`,
    createDecisionId: () => `decision-${id}`
  });
  return {
    repository,
    report: published.value,
    service,
    cleanup: () => rm(projectPath, { recursive: true, force: true })
  };
}

async function acceptCurrentBaseline(fixture: Awaited<ReturnType<typeof reviewFixture>>): Promise<string> {
  const result = await fixture.service.acceptFrameBaseline({
    ...exactIdentity(fixture.report),
    frames: fixture.report.representativeFrames.map(({ frameId, contentHash }) => ({ frameId, contentHash })),
    acceptedBy: "baseline-reviewer",
    notes: "Current reviewed frames."
  });
  if (result.status !== "accepted") throw new Error("Expected the current frame baseline to be accepted.");
  return result.baseline.baselineId;
}

function exactIdentity(report: PublishCandidateQualityReport) {
  return {
    projectId: qualityFixtureProjectId,
    outputHash: report.inputs.output.outputHash,
    reportId: report.reportId,
    reportHash: report.reportHash
  };
}

function acceptedChecklist() {
  return {
    narrationIntelligible: true,
    captionsReadable: true,
    visualIntentionSatisfied: true,
    representativeFramesReviewed: true,
    attributionReviewed: true
  } as const;
}

function acceptedWarnings() {
  return [{ findingId: "finding-rights-review", disposition: "reviewed-and-accepted" }];
}

function currentInputReaderValue() {
  return {
    status: "current" as const,
    identity: {
      input: createCurrentQualityPackageEvidenceFixture() as unknown as QualityPackageEvidence,
      policyId: "publish-candidate-quality-policy.v1" as const
    }
  };
}

function noOpScheduler(): QualityAssessmentScheduler {
  return { schedule: () => undefined };
}
