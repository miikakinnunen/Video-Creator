/** Scriptable quality operations without argv parsing or persistence layout. */
import type {
  PublishCandidateQualityService,
  QualityFrameBaseline,
  QualityReviewDecision
} from "../quality/index.js";

export interface QualityCommandResult {
  readonly ok: boolean;
  readonly code: string;
  readonly data?: unknown;
}

export interface QualityCommandDependenciesInput {
  readonly service: PublishCandidateQualityService;
}

export type QualityCommandInput =
  | (QualityCommandDependenciesInput & { readonly command: "start-assessment"; readonly projectId: string; readonly outputHash: string })
  | (QualityCommandDependenciesInput & { readonly command: "read-assessment"; readonly projectId: string; readonly assessmentId: string })
  | (QualityCommandDependenciesInput & { readonly command: "read-current-report"; readonly projectId: string; readonly outputHash: string })
  | (QualityCommandDependenciesInput & { readonly command: "record-baseline"; readonly projectId: string; readonly baseline: QualityFrameBaseline })
  | (QualityCommandDependenciesInput & { readonly command: "record-review-decision"; readonly projectId: string; readonly decision: QualityReviewDecision });

/** Runs one quality operation through the injected public service boundary. */
export async function runQualityCommand(input?: QualityCommandInput): Promise<QualityCommandResult> {
  if (input === undefined) return { ok: false, code: "command-not-provided" };
  switch (input.command) {
    case "start-assessment":
      return ok("quality-assessment-started", await input.service.startAssessment(input));
    case "read-assessment":
      return ok("quality-assessment-read", await input.service.readAssessment(input));
    case "read-current-report":
      return ok("quality-report-read", await input.service.readCurrentReport(input));
    case "record-baseline":
      return ok("quality-baseline-recorded", await input.service.recordBaseline(input));
    case "record-review-decision":
      return ok("quality-review-decision-recorded", await input.service.recordReviewDecision(input));
    default:
      return {
        ok: false,
        code: "command-not-recognized",
        data: { command: (input as { readonly command?: string }).command }
      };
  }
}

function ok(code: string, data: unknown): QualityCommandResult {
  return { ok: true, code, data };
}
