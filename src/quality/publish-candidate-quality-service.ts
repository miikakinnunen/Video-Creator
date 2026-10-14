/** Orchestrates durable quality assessment through injected boundaries. */
import type {
  PublishCandidateQualityReport,
  PublishCandidateQualityPolicy,
  PublishCandidateQualityService,
  QualityAnalyzer,
  QualityAssessment,
  QualityAssessmentScheduler,
  QualityAttributionEvidence,
  QualityContractIssue,
  QualityEvidenceRepository,
  QualityFrameBaseline,
  QualityHumanChecklist,
  QualityRepositoryReadResult,
  QualityRepresentativeFrameEvidence,
  QualityReviewIssue,
  QualityWarningDisposition,
  SubmitAcceptedQualityReviewDecisionInput,
  SubmitNegativeQualityReviewDecisionInput,
  SubmitQualityReviewDecisionInput
} from "./index.js";
import type { QualityCurrentInputReader } from "./revalidating-quality-evidence-repository.js";

export interface PublishCandidateQualityServiceDependencies {
  readonly repository: QualityEvidenceRepository;
  readonly currentInputReader: QualityCurrentInputReader;
  readonly scheduler: QualityAssessmentScheduler;
  readonly analyzers: readonly QualityAnalyzer[];
  readonly policy: PublishCandidateQualityPolicy;
  readonly now: () => string;
  readonly createAssessmentId: () => string;
  readonly createReportId: () => string;
  readonly createBaselineId?: () => string;
  readonly createDecisionId?: () => string;
}

/** Creates the injectable, restart-safe quality assessment service. */
export function createPublishCandidateQualityService(
  dependencies: PublishCandidateQualityServiceDependencies
): PublishCandidateQualityService {
  const ownedAssessmentIds = new Set<string>();
  return {
    async startAssessment(input) {
      const currentInput = await dependencies.currentInputReader.readCurrent(input);
      if (currentInput.status === "blocked") return currentInput;

      const prior = await dependencies.repository.readCurrentAssessment(input);
      if (prior.status === "found" && (prior.value.status === "queued" || prior.value.status === "running")) {
        if (ownedAssessmentIds.has(prior.value.assessmentId)) {
          return { status: "active-assessment", assessment: prior.value };
        }
        const interrupted: QualityAssessment = {
          ...prior.value,
          status: "interrupted",
          completedAt: dependencies.now(),
          issues: [...prior.value.issues, interruptedIssue(prior.value.assessmentId)]
        };
        const reconciled = await dependencies.repository.transitionAssessment({
          assessment: interrupted,
          expectedStatuses: ["queued", "running"]
        });
        if (reconciled.status === "found" && (reconciled.value.status === "queued" || reconciled.value.status === "running")) {
          return { status: "active-assessment", assessment: reconciled.value };
        }
        await dependencies.repository.appendDiagnostic({
          projectId: input.projectId,
          assessmentId: prior.value.assessmentId,
          entry: { timestamp: dependencies.now(), level: "warning", message: "Unowned assessment reconciled as interrupted after restart." }
        });
      }

      const assessment: QualityAssessment = {
        schemaVersion: 1,
        projectId: input.projectId,
        assessmentId: dependencies.createAssessmentId(),
        status: "queued",
        input: currentInput.identity.input,
        policyId: dependencies.policy.policyId,
        queuedAt: dependencies.now(),
        issues: []
      };
      const created = await dependencies.repository.createAssessment(assessment);
      if (created.status === "stale" || created.status === "blocked") return created;
      if (created.status === "active-assessment") {
        return { status: "active-assessment", assessment: created.assessment };
      }

      ownedAssessmentIds.add(assessment.assessmentId);
      try {
        dependencies.scheduler.schedule(
          { projectId: input.projectId, assessmentId: assessment.assessmentId },
          async () => {
            try {
              await runAssessment(dependencies, assessment);
            } finally {
              ownedAssessmentIds.delete(assessment.assessmentId);
            }
          }
        );
      } catch (error) {
        ownedAssessmentIds.delete(assessment.assessmentId);
        const issues = [unavailableIssue("scheduler", errorMessage(error))];
        await failAssessment(dependencies, assessment, ["queued"], issues, "Assessment scheduler failed.");
        return { status: "blocked", issues };
      }
      return { status: "started", assessment };
    },

    readAssessment(input) {
      return dependencies.repository.readAssessment(input);
    },

    readCurrentReport(input) {
      return dependencies.repository.readCurrentReport(input);
    },

    recordBaseline(input) {
      return dependencies.repository.recordBaseline(input);
    },

    async acceptFrameBaseline(input) {
      const currentReport = await dependencies.repository.readCurrentReport(input);
      if (currentReport.status !== "found") {
        return currentReport.status === "recovery"
          ? { status: "blocked", issues: currentReport.issues }
          : { status: "blocked", issues: [unavailableIssue("reportId", "No current quality report is available for baseline acceptance.")] };
      }
      const report = currentReport.value;
      if (report.reportId !== input.reportId || report.reportHash !== input.reportHash || report.inputs.output.outputHash !== input.outputHash) {
        return { status: "stale", issues: [staleIssue("reportHash", "The displayed quality report is no longer current.")] };
      }
      const currentInput = await dependencies.currentInputReader.readCurrent({ projectId: input.projectId, outputHash: input.outputHash });
      if (currentInput.status === "blocked") return currentInput;
      if (JSON.stringify(currentInput.identity.input) !== JSON.stringify(report.inputs) || currentInput.identity.policyId !== report.policy.policyId) {
        return { status: "stale", issues: [staleIssue("reportInputs", "The report inputs no longer match current production evidence.")] };
      }
      const reportFrames = baselineFrames(report);
      if (reportFrames.length === 0 || !sameFrameIdentities(reportFrames, input.frames)) {
        return { status: "stale", issues: [staleIssue("frames", "The submitted frame identities do not match the current report.")] };
      }
      const currentBaseline = await dependencies.repository.readCurrentBaseline(input);
      if (currentBaseline.status === "recovery") return { status: "blocked", issues: currentBaseline.issues };
      const currentBaselineId = currentBaseline.status === "found" ? currentBaseline.value.baselineId : undefined;
      if (currentBaselineId !== input.priorBaselineId) {
        return { status: "stale", issues: [staleIssue("priorBaselineId", "The accepted frame baseline changed before this successor was submitted.")] };
      }
      const baselineId = dependencies.createBaselineId?.();
      if (baselineId === undefined) {
        return { status: "blocked", issues: [unavailableIssue("baselineId", "Baseline identity generation is not configured.")] };
      }
      const stored = await dependencies.repository.publishBaseline({
        projectId: input.projectId,
        outputHash: input.outputHash,
        baseline: {
          schemaId: "publish-candidate-frame-baseline.v1",
          baselineId,
          baselineHash: `sha256:${"0".repeat(64)}`,
          reportId: report.reportId,
          ...(currentBaselineId === undefined ? {} : { priorBaselineId: currentBaselineId }),
          frames: reportFrames,
          acceptedBy: input.acceptedBy,
          acceptedAt: dependencies.now(),
          notes: input.notes
        }
      });
      return stored.status === "found"
        ? { status: "accepted", baseline: stored.value }
        : { status: "blocked", issues: stored.status === "recovery" ? stored.issues : [unavailableIssue("baseline", "The accepted baseline was not persisted.")] };
    },

    async compareCurrentFrameBaseline(input) {
      const reportResult = await dependencies.repository.readCurrentReport(input);
      if (reportResult.status !== "found") {
        return reportResult.status === "recovery"
          ? { status: "blocked", issues: reportResult.issues }
          : { status: "blocked", issues: [unavailableIssue("reportId", "No current quality report is available for baseline comparison.")] };
      }
      const report = reportResult.value;
      if (report.reportId !== input.reportId || report.reportHash !== input.reportHash || report.inputs.output.outputHash !== input.outputHash) {
        return { status: "stale", issues: [staleIssue("reportHash", "The displayed quality report is no longer current.")] };
      }
      const currentInput = await dependencies.currentInputReader.readCurrent(input);
      if (currentInput.status === "blocked") return currentInput;
      if (JSON.stringify(currentInput.identity.input) !== JSON.stringify(report.inputs) || currentInput.identity.policyId !== report.policy.policyId) {
        return { status: "stale", issues: [staleIssue("reportInputs", "The report inputs no longer match current production evidence.")] };
      }
      const baselineResult = await dependencies.repository.readCurrentBaseline(input);
      if (baselineResult.status === "recovery") return { status: "blocked", issues: baselineResult.issues };
      const currentFrames = baselineFrames(report);
      if (baselineResult.status === "missing") {
        return {
          status: "no-baseline",
          reportId: report.reportId,
          comparisons: currentFrames.map((frame) => ({
            ...frame,
            status: "added",
            reviewRequired: true,
            currentHash: frame.contentHash
          }))
        };
      }
      const baseline = baselineResult.value;
      const accepted = new Map(baseline.frames.map((frame) => [frame.frameId, frame]));
      const current = new Map(currentFrames.map((frame) => [frame.frameId, frame]));
      const frameIds = [...new Set([...accepted.keys(), ...current.keys()])].sort();
      const comparisons = frameIds.map((frameId) => {
        const before = accepted.get(frameId);
        const now = current.get(frameId);
        const semantic = now ?? before!;
        const status = before === undefined ? "added" : now === undefined ? "missing" : before.contentHash === now.contentHash ? "matched" : "changed";
        return {
          frameId,
          status,
          reviewRequired: status !== "matched",
          ...(before === undefined ? {} : { acceptedHash: before.contentHash }),
          ...(now === undefined ? {} : { currentHash: now.contentHash }),
          sceneId: semantic.sceneId,
          visualRequirementId: semantic.visualRequirementId,
          role: semantic.role
        } as const;
      });
      return {
        status: comparisons.some((entry) => entry.reviewRequired) ? "review-required" : "matched",
        reportId: report.reportId,
        baselineId: baseline.baselineId,
        comparisons
      };
    },

    readCurrentFrameBaseline(input) {
      return dependencies.repository.readCurrentBaseline(input);
    },

    listFrameBaselines(input) {
      return dependencies.repository.listBaselines(input);
    },

    recordReviewDecision(input) {
      return dependencies.repository.recordReviewDecision(input);
    },

    async submitReviewDecision(input) {
      const reportResult = await dependencies.repository.readCurrentReport(input);
      if (reportResult.status !== "found") {
        return reportResult.status === "recovery"
          ? { status: "blocked", issues: reportResult.issues }
          : { status: "blocked", issues: [missingReviewPrerequisite(input.decision, "current-report", "reportId", "No current quality report is available for this review decision.")] };
      }
      const report = reportResult.value;
      if (report.reportId !== input.reportId || report.reportHash !== input.reportHash || report.inputs.output.outputHash !== input.outputHash) {
        return { status: "stale", issues: [staleIssue("reportHash", "The displayed review report is no longer current.")] };
      }
      const currentInput = await dependencies.currentInputReader.readCurrent({ projectId: input.projectId, outputHash: input.outputHash });
      if (currentInput.status === "blocked") return currentInput;
      if (JSON.stringify(currentInput.identity.input) !== JSON.stringify(report.inputs) || currentInput.identity.policyId !== report.policy.policyId) {
        return { status: "stale", issues: [staleIssue("reportInputs", "Current production evidence changed before review submission.")] };
      }
      let prerequisites: ReviewDecisionPrerequisiteResult;
      if (input.decision === "accepted") {
        const baselineResult = await dependencies.repository.readCurrentBaseline(input);
        if (baselineResult.status === "recovery") return { status: "blocked", issues: baselineResult.issues };
        prerequisites = acceptancePrerequisites(input, report, baselineResult);
      } else {
        prerequisites = negativeDecisionPrerequisites(input);
      }
      if (prerequisites.status !== "ready") return prerequisites;
      const decisionId = dependencies.createDecisionId?.();
      if (decisionId === undefined) {
        return { status: "blocked", issues: [unavailableIssue("decisionId", "Review decision identity generation is not configured.")] };
      }
      const stored = await dependencies.repository.publishReviewDecision({
        projectId: input.projectId,
        decision: {
          schemaId: "publish-candidate-review-decision.v1",
          decisionId,
          decisionHash: `sha256:${"0".repeat(64)}`,
          decision: input.decision,
          outputHash: input.outputHash,
          reportId: report.reportId,
          reportHash: report.reportHash,
          ...(prerequisites.baselineId === undefined ? {} : { baselineId: prerequisites.baselineId }),
          reviewer: input.reviewer,
          decidedAt: dependencies.now(),
          checklist: prerequisites.checklist,
          warningDispositions: prerequisites.warningDispositions,
          notes: prerequisites.notes
        }
      });
      return stored.status === "found"
        ? {
            status: "recorded",
            decision: stored.value,
            candidateClassification: stored.value.decision === "accepted" ? "publish-candidate" : report.candidateClassification,
            recovery: stored.value.decision === "accepted" ? "none" : "regenerate-render-package"
          }
        : { status: "blocked", issues: stored.status === "recovery" ? stored.issues : [unavailableIssue("decision", "The review decision was not persisted.")] };
    },

    listReviewDecisions(input) {
      return dependencies.repository.listReviewDecisions(input);
    },

    async readCandidateClassification(input) {
      const currentInput = await dependencies.currentInputReader.readCurrent(input);
      if (currentInput.status === "blocked") return currentInput;
      const reportResult = await dependencies.repository.readCurrentReport(input);
      if (reportResult.status === "recovery") return { status: "blocked", issues: reportResult.issues };
      if (reportResult.status === "missing") {
        return { status: "current", candidateClassification: "technical-render", outputHash: input.outputHash };
      }
      const report = reportResult.value;
      if (JSON.stringify(currentInput.identity.input) !== JSON.stringify(report.inputs) || currentInput.identity.policyId !== report.policy.policyId) {
        return {
          status: "stale",
          candidateClassification: "technical-render",
          outputHash: input.outputHash,
          issues: [staleIssue("reportInputs", "The latest quality report no longer matches current production evidence.")]
        };
      }
      if (report.candidateClassification === "technical-render") {
        return {
          status: "current",
          candidateClassification: "technical-render",
          outputHash: input.outputHash,
          reportId: report.reportId,
          reportHash: report.reportHash
        };
      }
      const baselineResult = await dependencies.repository.readCurrentBaseline(input);
      if (baselineResult.status === "recovery") return { status: "blocked", issues: baselineResult.issues };
      const baseline = baselineResult.status === "found" ? baselineResult.value : undefined;
      const decisions = await dependencies.repository.listReviewDecisions(input);
      const decision = baseline === undefined ? undefined : decisions.find((candidate) =>
        candidate.outputHash === input.outputHash
        && candidate.reportId === report.reportId
        && candidate.reportHash === report.reportHash
        && candidate.baselineId === baseline.baselineId);
      return {
        status: "current",
        candidateClassification: decision?.decision === "accepted" ? "publish-candidate" : "review-candidate",
        outputHash: input.outputHash,
        reportId: report.reportId,
        reportHash: report.reportHash,
        ...(baseline === undefined ? {} : { baselineId: baseline.baselineId }),
        ...(decision === undefined ? {} : { decisionId: decision.decisionId })
      };
    }
  };
}

type ReviewDecisionPrerequisiteResult =
  | {
      readonly status: "ready";
      readonly baselineId?: string;
      readonly checklist: QualityHumanChecklist;
      readonly warningDispositions: readonly QualityWarningDisposition[];
      readonly notes: string;
    }
  | { readonly status: "stale" | "blocked"; readonly issues: readonly QualityReviewIssue[] };

function acceptancePrerequisites(
  input: SubmitAcceptedQualityReviewDecisionInput,
  report: PublishCandidateQualityReport,
  baselineResult: Exclude<QualityRepositoryReadResult<QualityFrameBaseline>, { readonly status: "recovery" }>
): ReviewDecisionPrerequisiteResult {
  const issues: QualityReviewIssue[] = [];
  if (report.candidateClassification !== "review-candidate" || report.findings.some((finding) => finding.severity === "blocking")) {
    issues.push(missingReviewPrerequisite(input.decision, "passing-report", "candidateClassification", "Only a current passing review candidate can be accepted."));
  }
  let baselineId: string | undefined;
  if (baselineResult.status === "missing" || input.baselineId === undefined) {
    issues.push(missingReviewPrerequisite(input.decision, "baseline", "baselineId", "A current accepted frame baseline is required for acceptance."));
  } else {
    const reportFrames = report.representativeFrames.map(({ frameId, contentHash }) => ({ frameId, contentHash }));
    if (baselineResult.value.baselineId !== input.baselineId || !sameFrameIdentities(baselineResult.value.frames, reportFrames)) {
      return { status: "stale", issues: [staleIssue("baselineId", "The accepted frame baseline no longer matches the current report.")] };
    }
    baselineId = baselineResult.value.baselineId;
  }
  if (input.checklist === undefined || Object.values(input.checklist).some((value) => value !== true)) {
    issues.push(missingReviewPrerequisite(input.decision, "checklist", "checklist", "Publish acceptance requires every human-review checklist confirmation."));
  }
  const warningIds = report.findings.filter((finding) => finding.severity === "warning").map((finding) => finding.findingId).sort();
  const disposedIds = (input.warningDispositions ?? [])
    .filter((entry) => entry.disposition.trim() !== "")
    .map((entry) => entry.findingId)
    .sort();
  if (JSON.stringify(warningIds) !== JSON.stringify(disposedIds)) {
    issues.push(missingReviewPrerequisite(input.decision, "warning-dispositions", "warningDispositions", "Every current warning requires exactly one explicit reviewer disposition."));
  }
  return issues.length > 0
    ? { status: "blocked", issues }
    : {
        status: "ready",
        baselineId,
        checklist: input.checklist,
        warningDispositions: input.warningDispositions,
        notes: input.notes ?? ""
      };
}

function negativeDecisionPrerequisites(input: SubmitNegativeQualityReviewDecisionInput): ReviewDecisionPrerequisiteResult {
  return input.reason.trim() === ""
    ? { status: "blocked", issues: [missingReviewPrerequisite(input.decision, "reason", "reason", "Rejection and change requests require a non-blank reason.")] }
    : { status: "ready", checklist: emptyChecklist(), warningDispositions: [], notes: input.reason.trim() };
}

function missingReviewPrerequisite(
  decision: SubmitQualityReviewDecisionInput["decision"],
  prerequisite: import("./index.js").QualityReviewPrerequisite,
  field: string,
  message: string
): import("./index.js").QualityReviewPrerequisiteIssue {
  return { code: "missing-prerequisite", decision, prerequisite, field, message };
}

function emptyChecklist() {
  return {
    narrationIntelligible: false,
    captionsReadable: false,
    visualIntentionSatisfied: false,
    representativeFramesReviewed: false,
    attributionReviewed: false
  };
}

async function runAssessment(
  dependencies: PublishCandidateQualityServiceDependencies,
  queued: QualityAssessment
): Promise<void> {
  const running: QualityAssessment = { ...queued, status: "running", startedAt: dependencies.now() };
  const transitioned = await dependencies.repository.transitionAssessment({ assessment: running, expectedStatuses: ["queued"] });
  if (transitioned.status !== "found" || transitioned.value.status !== "running") return;
  await dependencies.repository.appendDiagnostic({
    projectId: running.projectId,
    assessmentId: running.assessmentId,
    entry: { timestamp: dependencies.now(), level: "info", message: "Assessment started." }
  });

  const measurements: PublishCandidateQualityReport["measurements"][number][] = [];
  const findings: PublishCandidateQualityReport["findings"][number][] = [];
  const attribution: QualityAttributionEvidence[] = [];
  const representativeFrameEvidence: QualityRepresentativeFrameEvidence[] = [];
  for (const analyzer of dependencies.analyzers) {
    try {
      const result = await analyzer.analyze({ assessment: running, policy: dependencies.policy });
      if (result.status === "failed") {
        await failAssessment(dependencies, running, ["running"], result.issues, `Analyzer ${analyzer.analyzerId} failed: ${result.issues.map((issue) => issue.message).join(" ")}`);
        return;
      }
      measurements.push(...result.measurements);
      findings.push(...result.findings);
      attribution.push(...(result.attribution ?? []));
      representativeFrameEvidence.push(...(result.representativeFrameEvidence ?? []));
    } catch (error) {
      const issues = [unavailableIssue(analyzer.analyzerId, errorMessage(error))];
      await failAssessment(dependencies, running, ["running"], issues, `Analyzer ${analyzer.analyzerId} failed: ${errorMessage(error)}`);
      return;
    }
  }

  for (const evidence of representativeFrameEvidence) {
    const stored = await dependencies.repository.recordRepresentativeFrame({
      projectId: running.projectId,
      assessmentId: running.assessmentId,
      evidence
    });
    if (stored.status !== "found") {
      const issues = stored.status === "recovery"
        ? stored.issues
        : [unavailableIssue("representativeFrame", "Representative frame evidence was not persisted.")];
      await failAssessment(dependencies, running, ["running"], issues, "Representative frame persistence failed.");
      return;
    }
  }

  const report: PublishCandidateQualityReport = {
    schemaId: "publish-candidate-quality-report.v1",
    schemaVersion: 1,
    reportId: dependencies.createReportId(),
    reportHash: `sha256:${"0".repeat(64)}`,
    assessmentId: running.assessmentId,
    createdAt: dependencies.now(),
    candidateClassification: qualifiesForAutomatedReview(measurements, findings, representativeFrameEvidence)
      ? "review-candidate"
      : "technical-render",
    inputs: running.input,
    policy: dependencies.policy,
    measurements,
    findings,
    representativeFrames: representativeFrameEvidence.map((evidence) => evidence.frame),
    attribution
  };
  const published = await dependencies.repository.publishReport(report);
  if (published.status !== "found") {
    const issues = published.status === "missing"
      ? [unavailableIssue("report", "The completed report was not persisted.")]
      : published.issues;
    await failAssessment(dependencies, running, ["running"], issues, "Assessment report publication failed.");
    return;
  }
  const succeeded: QualityAssessment = {
    ...running,
    status: "succeeded",
    completedAt: dependencies.now()
  };
  await dependencies.repository.transitionAssessment({ assessment: succeeded, expectedStatuses: ["running"] });
  await dependencies.repository.appendDiagnostic({
    projectId: running.projectId,
    assessmentId: running.assessmentId,
    entry: { timestamp: dependencies.now(), level: "info", message: "Assessment report published." }
  });
}

async function failAssessment(
  dependencies: PublishCandidateQualityServiceDependencies,
  assessment: QualityAssessment,
  expectedStatuses: readonly QualityAssessment["status"][],
  issues: readonly QualityContractIssue[],
  diagnostic: string
): Promise<void> {
  await dependencies.repository.transitionAssessment({
    assessment: { ...assessment, status: "failed", completedAt: dependencies.now(), issues },
    expectedStatuses
  });
  await dependencies.repository.appendDiagnostic({
    projectId: assessment.projectId,
    assessmentId: assessment.assessmentId,
    entry: { timestamp: dependencies.now(), level: "error", message: diagnostic }
  });
}

function interruptedIssue(assessmentId: string): QualityContractIssue {
  return {
    code: "inconsistent-evidence",
    field: "assessmentId",
    message: `Assessment ${assessmentId} had no live scheduler owner after restart.`
  };
}

function unavailableIssue(field: string, message: string): QualityContractIssue {
  return { code: "unavailable-input", field, message };
}

function staleIssue(field: string, message: string): QualityContractIssue {
  return { code: "stale-input", field, message };
}

function sameFrameIdentities(
  left: readonly { readonly frameId: string; readonly contentHash: string }[],
  right: readonly { readonly frameId: string; readonly contentHash: string }[]
): boolean {
  const normalize = (frames: readonly { readonly frameId: string; readonly contentHash: string }[]) =>
    frames.map(({ frameId, contentHash }) => ({ frameId, contentHash })).sort((a, b) => a.frameId.localeCompare(b.frameId));
  return JSON.stringify(normalize(left)) === JSON.stringify(normalize(right));
}

function baselineFrames(report: PublishCandidateQualityReport) {
  return report.representativeFrames.map(({ frameId, contentHash, sceneId, visualRequirementId, role }) => ({
    frameId,
    contentHash,
    sceneId,
    visualRequirementId,
    role
  }));
}

function qualifiesForAutomatedReview(
  measurements: readonly PublishCandidateQualityReport["measurements"][number][],
  findings: readonly PublishCandidateQualityReport["findings"][number][],
  frames: readonly QualityRepresentativeFrameEvidence[]
): boolean {
  const requiredChecks = [
    "duration",
    "video-stream",
    "audio-stream",
    "render-profile",
    "black-span",
    "frozen-span",
    "caption-coverage",
    "caption-safe-area",
    "caption-reading-speed",
    "integrated-loudness",
    "true-peak",
    "asset-traceability",
    "representative-frames"
  ];
  return frames.length > 0
    && !findings.some((finding) => finding.severity === "blocking")
    && requiredChecks.every((checkId) => measurements.some((measurement) => measurement.checkId === checkId && measurement.status === "passed"));
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
