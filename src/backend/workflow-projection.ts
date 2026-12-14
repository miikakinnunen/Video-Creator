/**
 * Projects the seven operator stages from public domain reads. This module
 * owns ordering and shell guidance; domain services retain validation,
 * approval currency, persistence, and mutations. Reading services and
 * recovering transport failures belong to the route composition boundary.
 */
import { presentQualityOutput } from "../production-workflow/quality-output-presentation.js";
import type { ProjectSummary } from "../workspace/workspace-service.js";
import type { ReadSourceReadinessResult } from "../sources/source-discovery-capture-service.js";
import type { ArtifactReadinessResult } from "../artifacts/index.js";
import type { ReadApprovalResult } from "../approvals/approval-workflow-service.js";
import { renderActiveAttemptStatuses, type RenderStatusResult } from "../render/index.js";
import type { ProductionWorkflowReadModel, ProductionWorkflowResource } from "../production-workflow/production-workflow-service.js";
import {
  reviewableArtifactStageIds,
  type ReviewableArtifactStageId, type ShellNarrationStageDto, type ShellStageId,
  type ShellRecoveryDestinationDto, type ShellStageReadinessDto, type ShellValidationIssueDto, type ShellWorkflowProjectionDto
} from "../shared/index.js";

/** Read outcomes are keyed by stage so a failed approval read retains its identity. */
export interface ShellWorkflowProjectionInput {
  readonly project: ProjectSummary;
  readonly sources: ProductionWorkflowResource<ReadSourceReadinessResult>;
  /** Empty means no active bundle; unavailable means its state could not be read. */
  readonly artifacts: ProductionWorkflowResource<ArtifactReadinessResult>;
  readonly approvals: Readonly<Record<ReviewableArtifactStageId, ProductionWorkflowResource<ReadApprovalResult>>>;
  readonly narration: ProductionWorkflowResource<ShellNarrationStageDto>;
  readonly production: ProductionWorkflowResource<ProductionWorkflowReadModel>;
  /** Direct attempt evidence supplements the facade, which may summarize failed/active attempts as blocked/empty. */
  readonly rendererStatus?: ProductionWorkflowResource<RenderStatusResult>;
}

/** Pure, deterministic projection; later failures cannot erase earlier readable stages. */
export function projectShellWorkflow(input: ShellWorkflowProjectionInput): ShellWorkflowProjectionDto {
  const sources = sourceCard(input.sources);
  const cards = [
    sources,
    ...reviewableArtifactStageIds.map((stageId) => {
      const editorial = editorialCard(stageId, input.artifacts, input.approvals[stageId]);
      // Artifact reads can still reference the stored approved hash before source reapproval.
      // Current source currency is additional shell evidence, not a new domain validation rule.
      return sources.status === "stale" && input.artifacts.state === "available"
        ? { ...editorial, status: "stale" as const, actionable: false,
            summary: "Source collection changed; reapprove sources and regenerate the editorial bundle.",
            issues: [...editorial.issues, { code: "stale-source-readiness", message: "Current source approval is stale." }],
            recoveryDestinations: [...(sources.recoveryDestinations ?? []), ...(editorial.recoveryDestinations ?? [])] }
        : editorial;
    }),
    narrationCard(input.narration, input.approvals, input.artifacts),
    ...productionCards(input.production, input.rendererStatus)
  ];
  let prerequisitesComplete = true;
  const readiness = cards.map((card) => {
    const persisted = persistedProblem(input.project, card.stageId);
    const status = persisted ?? card.status;
    const result = {
      ...card, status,
      actionable: prerequisitesComplete && card.actionable && persisted === undefined,
      issues: persisted === undefined ? card.issues : [...card.issues, {
        code: `persisted-stage-${persisted}`, message: `Persisted ${card.stageId} state is ${persisted}; review or regenerate this stage.`
      }]
    };
    prerequisitesComplete = prerequisitesComplete && status === "completed";
    return result;
  });
  return {
    lastValidStage: readiness.find((card) => card.status !== "completed")?.stageId ?? "outputs",
    stages: readiness.map(({ stageId, status }) => ({ stageId, status })),
    readiness
  };
}

function card(stageId: ShellStageId, status: ShellStageReadinessDto["status"], summary: string,
  issues: readonly ShellValidationIssueDto[] = [], actionable = false): ShellStageReadinessDto {
  return { stageId, status, summary, issues, actionable };
}

function withRecoveryDestinations(
  readiness: ShellStageReadinessDto,
  destinations: readonly ShellRecoveryDestinationDto[]
): ShellStageReadinessDto {
  return destinations.length === 0 ? readiness : { ...readiness, recoveryDestinations: destinations };
}

function resourceProblem<T>(stageId: ShellStageId, resource: ProductionWorkflowResource<T>): ShellStageReadinessDto | undefined {
  if (resource.state === "unavailable") return card(stageId, "unavailable", resource.message, [{ code: resource.code, message: resource.message }]);
  if (resource.state === "blocked") return card(stageId, "blocked", `${stageId} needs recovery.`, resource.issues);
  return undefined;
}

function needsEditorialApproval(approval: ProductionWorkflowResource<ReadApprovalResult>): boolean {
  if (approval.state !== "available") return false;
  const status = approval.value.status;
  return status === "missing" || status === "stale" || status === "invalidated" || status === "superseded";
}

function sourceCard(resource: ShellWorkflowProjectionInput["sources"]): ShellStageReadinessDto {
  const problem = resourceProblem("sources", resource);
  if (problem) return problem;
  if (resource.state !== "available") return card("sources", "blocked", "Add and capture sources before approving the collection.", [], true);
  const result = resource.value;
  if (result.status !== "ready") return card("sources", "blocked", `Source readiness is ${result.status}.`, [
    { code: result.status, message: "Source collection could not be read; reload or repair its metadata." }
  ]);
  const readiness = result.readiness;
  const issues = Object.entries(readiness.issueBuckets).flatMap(([code, ids]) => ids?.length
    ? [{ code, message: `${ids.length} source(s) in ${code} state.` }] : []);
  if (readiness.approval.status === "stale") {
    return withRecoveryDestinations(card("sources", "stale", "Source collection changed; approve the current sources again.", issues, true),
      [{ ownerStageId: "sources", section: "source-approval" }]);
  }
  if (readiness.approval.status === "approved") return card("sources", "completed", "Current source collection is approved.", issues, true);
  return card("sources", readiness.ready.length + readiness.partial.length > 0 ? "ready" : "blocked",
    "Capture or curate sources, then approve the current collection.", issues, true);
}

function editorialCard(stageId: ReviewableArtifactStageId, artifacts: ShellWorkflowProjectionInput["artifacts"],
  approval: ProductionWorkflowResource<ReadApprovalResult>): ShellStageReadinessDto {
  const problem = resourceProblem(stageId, artifacts);
  if (problem) return problem;
  if (artifacts.state !== "available") return card(stageId, "blocked", "Generate the editorial bundle externally and import it to begin review.", [], stageId === "research_brief");
  const readiness = artifacts.value;
  const issues = readiness.issues.filter((issue) => issue.artifactKind === undefined || issue.artifactKind === stageId);
  const flags = readiness.unresolvedBlockingFlags.filter((flag) => flag.artifactKind === stageId);
  const bundleApprovalBlocked = readiness.status === "blocked" && needsEditorialApproval(approval);
  const affectedFlags = bundleApprovalBlocked ? readiness.unresolvedBlockingFlags : flags;
  const destinations = reviewableArtifactStageIds.flatMap((ownerStageId): ShellRecoveryDestinationDto[] =>
    affectedFlags.some((flag) => flag.artifactKind === ownerStageId) ? [{ ownerStageId, section: "review-flags" }] : []);
  const diagnostics: readonly ShellValidationIssueDto[] = [
    ...issues,
    ...flags.map((flag) => ({ code: "unresolved-review-flag", field: flag.path, message: flag.message }))
  ];
  if (diagnostics.length > 0 || readiness.status === "stale" || (readiness.status === "blocked" &&
    readiness.issues.length === 0 && readiness.unresolvedBlockingFlags.length === 0)) {
    return withRecoveryDestinations(card(stageId, readiness.status === "stale" ? "stale" : "blocked",
      "Review artifact blockers; update sources and regenerate when evidence changed.", diagnostics), destinations);
  }
  const approvalProblem = resourceProblem(stageId, approval);
  if (approvalProblem) return approvalProblem;
  if (approval.state !== "available") return card(stageId, "unavailable", "Approval state is unavailable.");
  const result = approval.value;
  if (result.status === "current") return card(stageId, "completed", "Current artifact is approved.");
  if (result.status === "dependency-missing" || result.status === "dependency-failed" || result.status === "not-found") {
    return card(stageId, "unavailable", "Approval state could not be read.", [{ code: result.status, message: "Restore the approval service or project metadata and reload." }]);
  }
  if (readiness.status === "blocked") {
    const affected = [...new Set([
      ...readiness.issues.flatMap((issue) => issue.artifactKind === undefined ? [] : [issue.artifactKind]),
      ...readiness.unresolvedBlockingFlags.map((flag) => flag.artifactKind)
    ])];
    return withRecoveryDestinations(card(stageId, "blocked", `Resolve blockers in ${affected.join(", ")} before approving this bundle.`, [
      { code: "blocked-artifact-readiness", message: "Artifact service requires the whole bundle to be ready before approval." }
    ]), destinations);
  }
  return card(stageId, result.status === "missing" ? "ready" : "stale",
    result.status === "missing" ? "Review and approve the current artifact." : "Artifact approval is no longer current; review and approve again.", [], true);
}

const scriptApprovalIssueCodes = new Set([
  "missing-script-approval", "stale-script-approval", "invalid-script-approval", "superseded-script-approval"
]);

function narrationCard(
  resource: ShellWorkflowProjectionInput["narration"],
  approvals: ShellWorkflowProjectionInput["approvals"],
  artifacts: ShellWorkflowProjectionInput["artifacts"]
): ShellStageReadinessDto {
  const problem = resourceProblem("narration_subtitles", resource);
  if (problem) return problem;
  if (resource.state !== "available") return card("narration_subtitles", "blocked", "Generate narration and a current production timeline.");
  const value = resource.value;
  const complete = value.recommendedNextAction === "ready-for-render" || value.recommendedNextAction === "prepare-package";
  const preparation = value.numericSpeechPreparation;
  const approvalPending = preparation?.approval === "pending";
  const editorialApprovals: ShellRecoveryDestinationDto[] = preparation && artifacts.state === "available" && artifacts.value.status === "ready"
    ? reviewableArtifactStageIds.filter(stage => needsEditorialApproval(approvals[stage]))
      .map(ownerStageId => ({ ownerStageId, section: "editorial-approval" })) : [];
  const readiness = { ...card("narration_subtitles", complete ? "completed" : value.readiness.status === "stale" ? "stale" : "blocked",
    complete ? value.recommendedNextAction === "prepare-package" ? "Paced narration and timeline are ready. Prepare a successor package." : "Production narration and timeline are ready for render."
      : value.recommendedNextAction === "review-numeric-speech"
        ? approvalPending && preparation.unresolved.length > 0
          ? "Review pronunciation in Narration while Script approval is pending."
          : "Review numeric speech recovery in Narration; saved pronunciation does not establish a safe cut."
      : value.recommendedNextAction === "review-caption-failure"
        ? "Review caption failure details before retrying subtitle timing."
        : approvalPending
          ? "Finish linked edits, then review the pending editorial approvals."
          : `Next narration action: ${value.recommendedNextAction}.`,
    [...value.issues, ...value.warnings.filter(w => w.code !== "script-word-reconciled")], true),
    ...(preparation === undefined ? {} : { numericSpeechPreparation: preparation }) };
  if (editorialApprovals.length > 0) return withRecoveryDestinations(readiness, editorialApprovals);
  // Initial generation can report missing audio before it reports a Script approval issue.
  const generationNeedsScript = value.recommendedNextAction === "generate-audio" &&
    (value.issues.some(issue => scriptApprovalIssueCodes.has(issue.code)) ||
      artifacts.state === "available" && value.readiness.issues.some(issue => issue.code === "missing-audio"));
  if (needsEditorialApproval(approvals.script) && (approvalPending || generationNeedsScript)) {
    return withRecoveryDestinations(readiness, [{ ownerStageId: "script", section: "editorial-approval" }]);
  }
  const recoveringPacing = value.recommendedNextAction === "review-pacing-failure" ||
    (value.recommendedNextAction === "generate-timeline" && value.pacing?.status === "stale");
  if (recoveringPacing && needsEditorialApproval(approvals.storyboard) &&
    value.pacing?.issues.some((issue) => issue.code === "missing-storyboard-approval" || issue.code === "stale-storyboard-approval")) {
    return withRecoveryDestinations(readiness, [{ ownerStageId: "storyboard", section: "editorial-approval" }]);
  }
  return readiness;
}

function productionCards(resource: ShellWorkflowProjectionInput["production"], rendererStatus: ShellWorkflowProjectionInput["rendererStatus"]): readonly ShellStageReadinessDto[] {
  const rendererAttempt = rendererStatus?.state === "available" ? rendererStatus.value : undefined;
  const directAttemptCard = rendererAttempt?.status === "failed"
    ? card("render", "failed", "The latest render failed; inspect its issues before retrying.", rendererAttempt.blockingIssues, true)
    : rendererAttempt !== undefined && renderActiveAttemptStatuses.some((status) => status === rendererAttempt.status)
      ? card("render", "in-progress", `Render attempt is ${rendererAttempt.status}.`, rendererAttempt.blockingIssues)
      : rendererAttempt?.status === "blocked"
        ? card("render", "blocked", "Render prerequisites need recovery.", rendererAttempt.blockingIssues)
        : undefined;
  const problem = resourceProblem("render", resource);
  if (problem) return [directAttemptCard ?? problem, { ...problem, stageId: "outputs" }];
  if (resource.state !== "available") return [card("render", "blocked", "Prepare and approve a render package."), card("outputs", "blocked", "Render a video before reviewing outputs.")];
  const value = resource.value;
  const outputProblem = resourceProblem("render", value.technicalRender);
  if (outputProblem) return [directAttemptCard ?? outputProblem, { ...outputProblem, stageId: "outputs" }];
  const outputs = value.technicalRender.state === "available" ? value.technicalRender.value.outputs : [];
  const attempt = value.technicalRender.state === "available" ? value.technicalRender.value.latestAttempt : undefined;
  const attemptCard = directAttemptCard ?? (attempt?.status === "failed"
    ? card("render", "failed", "The latest render failed; inspect its issues before retrying.", attempt.blockingIssues ?? [], true)
    : attempt !== undefined && renderActiveAttemptStatuses.some((status) => status === attempt.status)
      ? card("render", "in-progress", `Render attempt is ${attempt.status}.`, attempt.blockingIssues ?? [])
      : undefined);
  if (outputs.length === 0) {
    // Known package absence remains a domain blocker while another inspection
    // is busy/cleaning up; transient availability must not change progression.
    const packageAbsent = value.packagePreview.state === "empty";
    const packageProblem = packageAbsent ? undefined : resourceProblem("render", value.packageReadiness);
    const packageReadiness = value.packageReadiness.state === "available" || value.packageReadiness.state === "blocked"
      ? value.packageReadiness.value : undefined;
    const render = attemptCard ?? (packageReadiness?.status === "stale"
      ? card("render", "stale", "Render package inputs changed; regenerate and approve a current package.", packageReadiness.issues)
      : packageProblem ?? card("render", "blocked", "Prepare and approve a render package, then start rendering.", [], true));
    return [render, card("outputs", "blocked", "No technical render outputs exist yet.")];
  }
  const quality = presentQualityOutput(value);
  const status = quality.state === "accepted" ? "completed" : quality.state === "active" ? "in-progress"
    : quality.state === "failed" ? "failed" : quality.state === "stale" ? "stale"
      : quality.state === "unavailable" ? "unavailable" : "ready";
  return [attemptCard ?? { ...card("render", status, quality.summary, [], true), quality },
    card("outputs", quality.state === "accepted" ? "completed" : "ready",
      quality.state === "accepted" ? quality.summary : `Technical output available. ${quality.label} in Render before publication.`, [], quality.state === "accepted")];
}

/** Only explicit negative manifest evidence supplements domain state; producer completion never advances approvals. */
function persistedProblem(project: ProjectSummary, stageId: ShellStageId): "blocked" | "failed" | "stale" | undefined {
  const aliases: Readonly<Record<ShellStageId, readonly string[]>> = {
    sources: ["sources", "source"], research_brief: ["research_brief", "artifacts"],
    script: ["script"], storyboard: ["storyboard"], narration_subtitles: ["narration_subtitles", "narration", "production_timeline"],
    render: ["render"], outputs: ["outputs"]
  };
  const statuses = aliases[stageId].map((key) => project.stageState[key]);
  return (["failed", "stale", "blocked"] as const).find((status) => statuses.includes(status));
}
