/** Exact current-input gate composed around durable quality persistence. */
import type {
  QualityAssessment,
  QualityContractIssue,
  QualityEvidenceRepository,
  QualityPackageEvidence
} from "./index.js";

export interface QualityAssessmentInputIdentity {
  readonly input: QualityPackageEvidence;
  readonly policyId: string;
}

export type QualityCurrentInputResult =
  | { readonly status: "current"; readonly identity: QualityAssessmentInputIdentity }
  | { readonly status: "blocked"; readonly issues: readonly QualityContractIssue[] };

export interface QualityCurrentInputReader {
  readCurrent(input: { readonly projectId: string; readonly outputHash: string }): Promise<QualityCurrentInputResult>;
}

export interface RevalidatingQualityEvidenceRepositoryDependencies {
  readonly repository: QualityEvidenceRepository;
  readonly currentInputReader: QualityCurrentInputReader;
}

/** Adds exact-input checks before assessment creation and report publication. */
export function createRevalidatingQualityEvidenceRepository(
  dependencies: RevalidatingQualityEvidenceRepositoryDependencies
): QualityEvidenceRepository {
  return {
    ...dependencies.repository,
    async createAssessment(input) {
      const checked = await checkCurrent(dependencies.currentInputReader, qualityAssessmentInputIdentity(input));
      return checked.status === "current" ? dependencies.repository.createAssessment(input) : checked;
    },
    async publishReport(input) {
      const expected: QualityAssessmentInputIdentity = {
        input: input.inputs,
        policyId: input.policy.policyId
      };
      const checked = await checkCurrent(dependencies.currentInputReader, expected);
      return checked.status === "current" ? dependencies.repository.publishReport(input) : checked;
    }
  };
}

export function qualityAssessmentInputIdentity(assessment: QualityAssessment): QualityAssessmentInputIdentity {
  return { input: assessment.input, policyId: assessment.policyId };
}

async function checkCurrent(
  reader: QualityCurrentInputReader,
  expected: QualityAssessmentInputIdentity
): Promise<{ readonly status: "current" } | { readonly status: "stale" | "blocked"; readonly issues: readonly QualityContractIssue[] }> {
  const current = await reader.readCurrent({
    projectId: expected.input.output.projectId,
    outputHash: expected.input.output.outputHash
  });
  if (current.status === "blocked") return current;
  const field = differingField(expected, current.identity);
  return field === undefined
    ? { status: "current" }
    : {
        status: "stale",
        issues: [{
          code: "stale-input",
          field,
          message: `The displayed quality input no longer matches current ${field} evidence.`
        }]
      };
}

function differingField(expected: QualityAssessmentInputIdentity, current: QualityAssessmentInputIdentity): string | undefined {
  for (const [field, expectedValue, currentValue] of [
    ["projectId", expected.input.output.projectId, current.input.output.projectId],
    ["artifactId", expected.input.output.artifactId, current.input.output.artifactId],
    ["attemptId", expected.input.output.attemptId, current.input.output.attemptId],
    ["outputHash", expected.input.output.outputHash, current.input.output.outputHash],
    ["outputSizeBytes", expected.input.output.sizeBytes, current.input.output.sizeBytes],
    ["renderedAt", expected.input.output.renderedAt, current.input.output.renderedAt],
    ["packageId", expected.input.packageId, current.input.packageId],
    ["packageVersion", expected.input.packageVersion, current.input.packageVersion],
    ["packageHash", expected.input.packageHash, current.input.packageHash],
    ["approvalId", expected.input.approvalId, current.input.approvalId],
    ["upstreamHash", expected.input.upstreamHash, current.input.upstreamHash],
    ["policyId", expected.policyId, current.policyId],
    ["attributionHash", expected.input.attributionHash, current.input.attributionHash]
  ] as const) {
    if (expectedValue !== currentValue) return field;
  }
  return undefined;
}
