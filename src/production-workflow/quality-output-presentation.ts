/** Shared quality guidance from aggregate reads. Domain services retain mutation
 * validity; this model preserves technical success independently of review. */
import type { ProductionWorkflowReadModel } from "./production-workflow-service.js";
import { presentQualityReport } from "./quality-report-presentation.js";

export interface QualityOutputPresentation {
  readonly state: "no-output" | "unassessed" | "active" | "failed" | "stale" | "unavailable" | "review" | "accepted";
  readonly action: "render" | "assess" | "track" | "correct" | "refresh" | "review" | "download";
  readonly label: string;
  readonly summary: string;
  readonly needsAttention: boolean;
  readonly technicalRenderAvailable: boolean;
}

/** Uses exact report/classification identity, never a successful encoder as quality approval. */
export function presentQualityOutput(workflow: ProductionWorkflowReadModel): QualityOutputPresentation {
  const output = workflow.technicalRender.state === "available" ? workflow.technicalRender.value.outputs[0] : undefined;
  const result = (state: QualityOutputPresentation["state"], action: QualityOutputPresentation["action"], label: string, summary: string): QualityOutputPresentation =>
    ({ state, action, label, summary, needsAttention: output !== undefined && state !== "accepted", technicalRenderAvailable: output !== undefined });
  if (!output) return result("no-output", "render", "Start render", "Render an approved package before assessing quality.");
  const assessment = workflow.qualityAssessment?.state === "available" ? workflow.qualityAssessment.value : undefined;
  if (assessment && assessment.input.output.outputHash === output.outputHash && ["queued", "running"].includes(assessment.status)) {
    return result("active", "track", "Track / resume assessment", "Technical render complete. Track or resume the current quality assessment in Render.");
  }
  const review = workflow.review.state === "available" || workflow.review.state === "blocked" ? workflow.review.value : undefined;
  const classification = review?.classification;
  const report = workflow.qualityReport.state === "available" ? workflow.qualityReport.value : undefined;
  if (classification?.status === "stale" || (report && (report.inputs.output.outputHash !== output.outputHash ||
    (classification?.status === "current" && (classification.outputHash !== output.outputHash || classification.reportId !== report.reportId || classification.reportHash !== report.reportHash))))) {
    return result("stale", "refresh", "Refresh and reassess", "Technical render complete. Quality evidence is stale; refresh and reassess the current output in Render.");
  }
  if (["unavailable", "blocked"].includes(workflow.qualityReport.state) || ["unavailable", "blocked"].includes(workflow.review.state) ||
    workflow.qualityAssessment?.state === "unavailable" || workflow.qualityAssessment?.state === "blocked") {
    return result("unavailable", "refresh", "Restore quality evidence", "Technical render complete. Quality evidence is unavailable; restore its dependencies and refresh Render.");
  }
  if (!report) return result("unassessed", "assess", "Assess technical render", "Technical render complete. Assess the exact output in Render before human review.");
  const presentation = presentQualityReport(report);
  if (presentation.outcome === "failed") return result("failed", "correct", "Correct quality findings", `Technical render complete. ${presentation.failedCheckCount} failed checks; correct findings in Render, then render and reassess.`);
  if (presentation.outcome === "unavailable") return result("unavailable", "refresh", "Restore quality evidence", "Technical render complete. Some quality checks are unavailable; restore them and reassess in Render.");
  if (classification?.status === "current" && classification.candidateClassification === "publish-candidate") {
    return result("accepted", "download", "Download accepted output", "Current exact output is accepted for publication; download its deliverables.");
  }
  return result("review", "review", "Complete human review", "Technical render complete. Quality checks pass; complete representative frame and human review in Render.");
}
