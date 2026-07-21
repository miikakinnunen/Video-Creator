import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it } from "vitest";
import {
  createProjectLocalQualityEvidenceRepository,
  createPublishCandidateQualityService,
  defaultPublishCandidateQualityPolicy,
  inspectRepresentativeFrameEvidence,
  planRepresentativeFrames,
  type PublishCandidateQualityReport,
  type QualityAnalyzer,
  type QualityAssessmentScheduler,
  type QualityCurrentInputReader,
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

describe("quality review candidacy", () => {
  it("classifies a current automated pass with reviewable frames as review-candidate", async () => {
    const projectPath = await temporaryProject();
    try {
      const repository = repositoryAt(projectPath);
      const scheduler = manualScheduler();
      const analyzer: QualityAnalyzer = {
        analyzerId: "passing-frame-analyzer",
        analyze: async () => ({
          status: "completed",
          measurements: automatedCheckIds.map((checkId) => ({
            checkId,
            status: "passed" as const,
            value: checkId === "representative-frames" ? { required: 1, reviewable: 1 } : null,
            tool: { name: "fixture-quality-analyzer", version: "1" }
          })),
          findings: [],
          representativeFrameEvidence: [frameEvidence()]
        })
      };
      const service = serviceFixture(repository, scheduler, { analyzers: [analyzer] });
      const outputHash = currentInputReaderValue().identity.input.output.outputHash;
      await service.startAssessment({ projectId: qualityFixtureProjectId, outputHash });
      await scheduler.drain();

      await expect(service.readCurrentReport({ projectId: qualityFixtureProjectId, outputHash })).resolves.toMatchObject({
        status: "found",
        value: { candidateClassification: "review-candidate", representativeFrames: [{ frameId: "frame:review-intro" }] }
      });
    } finally {
      await rm(projectPath, { recursive: true, force: true });
    }
  });

  it.each([
    ["accepted", "publish-candidate"],
    ["rejected", "review-candidate"],
    ["request-changes", "review-candidate"]
  ] as const)("records an exact %s decision and reports %s honestly", async (decision, classification) => {
    const projectPath = await temporaryProject();
    try {
      const repository = repositoryAt(projectPath);
      const published = await repository.publishReport(createQualityReportFixture({ reportId: `report-${decision}` }) as unknown as PublishCandidateQualityReport);
      expect(published.status).toBe("found");
      if (published.status !== "found") return;
      const service = serviceFixture(repository, manualScheduler(), { decisionId: `decision-${decision}` });
      const baseline = await service.acceptFrameBaseline({
        projectId: qualityFixtureProjectId,
        outputHash: published.value.inputs.output.outputHash,
        reportId: published.value.reportId,
        reportHash: published.value.reportHash,
        frames: published.value.representativeFrames.map(({ frameId, contentHash }) => ({ frameId, contentHash })),
        acceptedBy: "baseline-reviewer",
        notes: "Current reviewed frames."
      });
      expect(baseline.status).toBe("accepted");
      if (baseline.status !== "accepted") return;

      await expect(service.submitReviewDecision(decisionInput(decision, published.value, baseline.baseline.baselineId))).resolves.toMatchObject({
        status: "recorded",
        candidateClassification: classification,
        decision: {
          decisionId: `decision-${decision}`,
          decision,
          decisionHash: expect.stringMatching(/^sha256:[a-f0-9]{64}$/),
          outputHash: published.value.inputs.output.outputHash,
          reportId: published.value.reportId,
          reportHash: published.value.reportHash,
          ...(decision === "accepted" ? { baselineId: baseline.baseline.baselineId } : {}),
          reviewer: "human-reviewer",
          decidedAt: expect.any(String)
        }
      });
    } finally {
      await rm(projectPath, { recursive: true, force: true });
    }
  });

  it("blocks acceptance when checklist or current warning disposition is incomplete", async () => {
    const projectPath = await temporaryProject();
    try {
      const repository = repositoryAt(projectPath);
      const published = await repository.publishReport(createQualityReportFixture() as unknown as PublishCandidateQualityReport);
      expect(published.status).toBe("found");
      if (published.status !== "found") return;
      const service = serviceFixture(repository, manualScheduler());
      const baseline = await service.acceptFrameBaseline({
        projectId: qualityFixtureProjectId,
        outputHash: published.value.inputs.output.outputHash,
        reportId: published.value.reportId,
        reportHash: published.value.reportHash,
        frames: published.value.representativeFrames.map(({ frameId, contentHash }) => ({ frameId, contentHash })),
        acceptedBy: "baseline-reviewer",
        notes: "Current frames."
      });
      if (baseline.status !== "accepted") return;
      const input = decisionInput("accepted", published.value, baseline.baseline.baselineId);

      await expect(service.submitReviewDecision({
        ...input,
        checklist: { ...input.checklist, captionsReadable: false },
        warningDispositions: []
      })).resolves.toMatchObject({
        status: "blocked",
        issues: expect.arrayContaining([
          expect.objectContaining({ field: "checklist" }),
          expect.objectContaining({ field: "warningDispositions" })
        ])
      });
      await expect(repository.listReviewDecisions({
        projectId: qualityFixtureProjectId,
        outputHash: published.value.inputs.output.outputHash
      })).resolves.toEqual([]);
    } finally {
      await rm(projectPath, { recursive: true, force: true });
    }
  });
});

function serviceFixture(
  repository: ReturnType<typeof repositoryAt>,
  scheduler: ReturnType<typeof manualScheduler>,
  options: { readonly analyzers?: readonly QualityAnalyzer[]; readonly decisionId?: string } = {}
) {
  return createPublishCandidateQualityService({
    repository,
    currentInputReader: { readCurrent: async () => currentInputReaderValue() },
    scheduler,
    analyzers: options.analyzers ?? [],
    policy: defaultPublishCandidateQualityPolicy,
    now: monotonicClock(),
    createAssessmentId: () => "assessment-review-candidate",
    createReportId: () => "report-review-candidate",
    createBaselineId: () => "baseline-current",
    createDecisionId: () => options.decisionId ?? "decision-current"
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
    reviewer: "human-reviewer"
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
      .map((finding) => ({ findingId: finding.findingId, disposition: "reviewed-and-accepted" })),
    notes: `${decision} after review.`
  } : { ...identity, decision, reason: `${decision} after review.` };
}

function frameEvidence() {
  const plan = planRepresentativeFrames([{
    reviewPointId: "review-intro",
    timestampMs: 4_000,
    sceneId: "scene-intro",
    visualRequirementId: "visual-kinetic-title",
    role: "kinetic-typography",
    expectedEvidenceMemberPaths: [],
    attributionIds: []
  }])[0];
  const pngBytes = pngHeader(1920, 1080);
  const inspected = inspectRepresentativeFrameEvidence({ plan, pngBytes, expectedWidth: 1920, expectedHeight: 1080, blackFrame: false });
  if (inspected.status !== "reviewable") throw new Error("fixture frame must be reviewable");
  return { frame: inspected.frame, evidenceMember: inspected.evidenceMember, pngBytes };
}

function repositoryAt(projectPath: string) {
  return createProjectLocalQualityEvidenceRepository({ projectLocator: { resolveProjectPath: async () => projectPath } });
}

async function temporaryProject(): Promise<string> {
  return mkdtemp(join(tmpdir(), "video-creator-review-candidate-"));
}

function currentInputReaderValue() {
  return {
    status: "current" as const,
    identity: {
      input: createCurrentQualityPackageEvidenceFixture() as unknown as QualityPackageEvidence,
      policyId: "publish-candidate-quality-policy.v1"
    }
  };
}

function manualScheduler(): QualityAssessmentScheduler & { drain(): Promise<void> } {
  const jobs: (() => Promise<void>)[] = [];
  return {
    schedule(_input, run) { jobs.push(run); },
    async drain() { while (jobs.length > 0) await jobs.shift()!(); }
  };
}

function monotonicClock(): () => string {
  let tick = 0;
  return () => new Date(Date.UTC(2026, 6, 17, 14, 0, tick++)).toISOString();
}

function pngHeader(width: number, height: number): Buffer {
  const bytes = Buffer.alloc(33);
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]).copy(bytes, 0);
  bytes.writeUInt32BE(13, 8);
  bytes.write("IHDR", 12, "ascii");
  bytes.writeUInt32BE(width, 16);
  bytes.writeUInt32BE(height, 20);
  bytes[24] = 8;
  bytes[25] = 6;
  return bytes;
}

const automatedCheckIds = [
  "duration", "video-stream", "audio-stream", "render-profile", "black-span", "frozen-span",
  "caption-coverage", "caption-safe-area", "caption-reading-speed", "integrated-loudness", "true-peak",
  "asset-traceability", "representative-frames"
] as const;
