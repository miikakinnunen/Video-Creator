/** Read-only correction contracts. The facade owns evidence revalidation;
 * authoring, upstream regeneration, imports and approvals retain their owners.
 */
import type { AgentHandoffRerunInstruction } from "../agent-handoff/index.js";
import type { PublishCandidateQualityPolicy, PublishCandidateQualityReport } from "../quality/index.js";
import { presentQualityReport, type QualityCheckPresentation, type QualityFindingGroup } from "./quality-report-presentation.js";

export const correctionGuidanceSchemaId = "production-correction-guidance.v1" as const;
/** Expected browser selection, never an instruction to switch task or output. */
export interface CorrectionGuidanceScope {
  readonly projectId: string;
  readonly taskId: string;
  readonly packageId: string;
  readonly packageVersion: number;
  readonly packageHash: string;
  readonly artifactId: string;
  readonly attemptId: string;
  readonly outputHash: string;
  readonly reportId: string;
  readonly reportHash: string;
  readonly assessmentId: string;
  /** The report hash binds the complete recorded policy as well as its ID. */
  readonly policyId: string;
}
export type CorrectionRecoveryKind = "package" | "captions" | "rerender" | "warning" | "mastering" | "manual";
export interface CorrectionRecoveryAction extends QualityFindingGroup {
  readonly kind: CorrectionRecoveryKind;
  readonly stageId: "render" | "narration_subtitles";
  readonly message: string;
}
export interface CorrectionGuidanceIssue {
  readonly code: "correction-guidance-stale" | "correction-guidance-task-mismatch" | "correction-guidance-evidence-unavailable" | "correction-guidance-invalid-request";
  readonly message: string;
  readonly recovery: "refresh-quality-evidence" | "select-assessed-package-task";
}
export type CorrectionGuidanceResult =
  | { readonly schemaId: typeof correctionGuidanceSchemaId; readonly status: "ready";
      readonly scope: CorrectionGuidanceScope; readonly reportCreatedAt: string; readonly policy: PublishCandidateQualityPolicy;
      readonly request: Pick<AgentHandoffRerunInstruction, "taskId" | "taskKind" | "targetSkill" | "requestRef">;
      readonly checks: readonly QualityCheckPresentation[]; readonly actions: readonly CorrectionRecoveryAction[];
      readonly sequence: readonly string[]; readonly brief: string }
  | { readonly schemaId: typeof correctionGuidanceSchemaId; readonly status: "blocked"; readonly issues: readonly CorrectionGuidanceIssue[] }
  | { readonly schemaId: typeof correctionGuidanceSchemaId; readonly status: "unavailable";
      readonly code: "correction-guidance-dependency-unavailable"; readonly message: string };

/** Formats sanitized, reviewable prose from an already revalidated selection. */
export function createCorrectionGuidance(scope: CorrectionGuidanceScope, report: PublishCandidateQualityReport,
  instruction: AgentHandoffRerunInstruction): Extract<CorrectionGuidanceResult, { status: "ready" }> {
  const presentation = presentQualityReport(report);
  const actions = presentation.groups.map(recoveryAction);
  const sequence = ["Import corrected package", "Approve current package", "Render approved package", "Reassess exact output"];
  const clean = (value: string): string => value.replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, " ");
  const brief = [
    `Correction guidance for video-render-package request ${instruction.requestRef} (task ${scope.taskId}, skill ${instruction.targetSkill}).`,
    `Exact evidence: ${JSON.stringify(scope)}. Report created ${report.createdAt}.`,
    "Preserve supplied approved input bytes. Scope successor authoring to the identified layout/motion findings; keep the report, package, output and task history immutable.",
    ...presentation.checks.map(c => `${c.checkId}: ${c.status}; measured ${c.measured}; threshold ${c.threshold}.`),
    ...actions.map(a => `${a.kind}: ${a.message}\n${a.findings.map(f => JSON.stringify(f)).join("\n")}`),
    "When upstream caption timing changes, regenerate captions and exports, regenerate the timeline, then use a newly prepared request; do not reuse stale frozen inputs.",
    `Application sequence: ${sequence.join(" → ")}. Each approval is explicit; guidance is not approval or publication.`,
    instruction.instructionText
  ].join("\n");
  return { schemaId: correctionGuidanceSchemaId, status: "ready", scope, reportCreatedAt: report.createdAt, policy: report.policy,
    request: { taskId: instruction.taskId, taskKind: instruction.taskKind, targetSkill: instruction.targetSkill, requestRef: instruction.requestRef },
    checks: presentation.checks, actions, sequence, brief: clean(brief) };
}

function recoveryAction(group: QualityFindingGroup): CorrectionRecoveryAction {
  let kind: CorrectionRecoveryKind = "manual";
  let message = `Review exact finding evidence and resolve recovery code “${group.recovery}” manually; no automatic correction is available.`;
  if (["integrated-loudness-out-of-range", "true-peak-exceeded"].includes(group.code)) {
    kind = "mastering";
    message = "Use the application audio mastering workflow to correct loudness/true peak, then render and reassess. Package editing alone may not repair audio levels.";
  } else if (group.recovery === "revise-caption-timing") {
    kind = "captions";
    message = "Open Narration & Subtitles to revise caption timing, regenerate exports and the timeline, then create a newly prepared request with refreshed upstream identities.";
  } else if (group.recovery === "regenerate-render-package") {
    kind = "package";
    message = "Author a scoped successor render package using this exact request and findings. Preserve supplied approved input bytes; use the import, approval, render and reassess sequence.";
  } else if (group.recovery === "rerender-exact-package") {
    kind = "rerender";
    message = "Rerender the exact currently approved package, then reassess the new exact output.";
  } else if (group.recovery === "review-warning") {
    kind = "warning";
    message = "Review this warning and record an explicit disposition during human review; guidance does not imply legal clearance.";
  }
  return { ...group, kind, stageId: kind === "captions" ? "narration_subtitles" : "render", message };
}
