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
  QualityEvidenceRepository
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

    recordReviewDecision(input) {
      return dependencies.repository.recordReviewDecision(input);
    }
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
    } catch (error) {
      const issues = [unavailableIssue(analyzer.analyzerId, errorMessage(error))];
      await failAssessment(dependencies, running, ["running"], issues, `Analyzer ${analyzer.analyzerId} failed: ${errorMessage(error)}`);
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
    // Phase 2 owns representative-frame evidence and the automated promotion
    // rule; Phase 1 must never overstate a report that cannot contain it yet.
    candidateClassification: "technical-render",
    inputs: running.input,
    policy: dependencies.policy,
    measurements,
    findings,
    representativeFrames: [],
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

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
