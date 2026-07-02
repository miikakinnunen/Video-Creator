/**
 * Backend summary adapters for the local operator shell.
 * These functions translate existing service results into shared shell DTOs,
 * but they do not persist project files, validate domain artifacts, or own
 * workflow mutations.
 */
import type { ProjectSummary } from "../workspace/workspace-service.js";
import type { ProviderConfigurationValidationResult, ProviderSelections } from "../providers/provider-configuration-service.js";
import type { ReadSourceReadinessResult } from "../sources/source-discovery-capture-service.js";
import type { ArtifactReadinessResult } from "../artifacts/index.js";
import type { NarrationReadinessResult } from "../narration/index.js";
import type { ReadApprovalResult } from "../approvals/approval-workflow-service.js";
import type { ReadAgentHandoffStatusResult } from "../agent-handoff/agent-skill-handoff-service.js";
import {
  reviewableArtifactStageIds,
  shellStageIds,
  type ShellApprovalSummaryDto,
  type ShellHandoffSummaryDto,
  type ShellPlaceholderDto,
  type ShellProjectSummaryDto,
  type ShellProviderSummaryDto,
  type ShellStageBadgeDto,
  type ShellStageId,
  type ShellStageReadinessDto,
  type ShellValidationIssueDto,
  type ShellWorkflowSummariesDto
} from "../shared/index.js";

/** Stage statuses that are safe resume targets for the operator dashboard. */
const resumableStageStatuses = new Set(["ready", "in-progress", "completed"]);

/** Inputs from existing services used to produce dashboard workflow summaries. */
export interface ShellWorkflowSummaryInput {
  /** Provider selections returned by the provider configuration service. */
  readonly providerSelections: ProviderSelections;
  /** Provider validation output returned by the provider configuration service. */
  readonly providerValidation: ProviderConfigurationValidationResult;
  /** Source readiness output returned by the source service. */
  readonly sourceReadiness: ReadSourceReadinessResult;
  /** Artifact readiness output returned by the artifact service. */
  readonly artifactReadiness: ArtifactReadinessResult;
  /** Narration/subtitle readiness output returned by the narration service. */
  readonly narrationReadiness: NarrationReadinessResult;
  /** Approval read outputs returned by the approval service. */
  readonly approvals: readonly ReadApprovalResult[];
  /** Handoff status outputs returned by the agent handoff service. */
  readonly handoffs: readonly ReadAgentHandoffStatusResult[];
}

/**
 * Converts a workspace project summary into the project browser/dashboard DTO.
 *
 * @param project - Valid project discovered by the workspace service.
 * @returns Shell-safe project summary with tab badges and last valid stage.
 */
export function createShellProjectSummary(project: ProjectSummary): ShellProjectSummaryDto {
  const stages = shellStageIds.map((stageId) => createStageBadge(project, stageId));

  return {
    projectId: project.projectId,
    folderName: project.folderName,
    title: project.title,
    source: project.source,
    updatedAt: project.updatedAt,
    lastValidStage: findLastValidStage(project),
    stages
  };
}

/**
 * Composes domain service outputs into dashboard workflow summaries.
 *
 * @param input - Already-read outputs from provider, source, artifact,
 * approval, and handoff services.
 * @returns Shell DTOs for dashboard headers, tabs, approval controls, and handoff state.
 */
export function createShellWorkflowSummaries(input: ShellWorkflowSummaryInput): ShellWorkflowSummariesDto {
  return {
    providers: createShellProviderSummary(input.providerSelections, input.providerValidation),
    readiness: [
      createSourceStageReadiness(input.sourceReadiness),
      ...createArtifactStageReadiness(input.artifactReadiness),
      createNarrationStageReadiness(input.narrationReadiness)
    ],
    approvals: input.approvals.map(createApprovalSummary),
    handoffs: input.handoffs.map(createHandoffSummary)
  };
}

/**
 * Creates explicit placeholder states for media pipeline stages not implemented in this slice.
 *
 * @returns Placeholder DTOs for Render and Outputs tabs.
 */
export function createShellPlaceholderSummaries(): readonly ShellPlaceholderDto[] {
  return [
    {
      stageId: "render",
      readiness: "preflight-unavailable",
      summary: "Rendering is unavailable in the local shell slice.",
      waitingOnStage: "storyboard"
    },
    {
      stageId: "outputs",
      readiness: "no-outputs-yet",
      summary: "No rendered outputs exist because publishing is out of scope."
    }
  ];
}

function createShellProviderSummary(
  selections: ProviderSelections,
  validation: ProviderConfigurationValidationResult
): ShellProviderSummaryDto {
  return {
    selections,
    providers: validation.providers.map((provider) => ({
      stage: provider.stage,
      providerId: provider.providerId,
      configured: provider.configured,
      requiredSettings: provider.requiredSettings.map((setting) => ({
        settingName: setting.settingName,
        present: setting.present,
        secret: setting.secret
      })),
      issues: provider.issues.map((issue) => ({
        code: issue.code,
        field: issue.settingName,
        message: issue.message
      }))
    }))
  };
}

function createSourceStageReadiness(result: ReadSourceReadinessResult): ShellStageReadinessDto {
  if (result.status !== "ready") {
    return {
      stageId: "sources",
      status: "blocked",
      actionable: false,
      summary: `Source readiness is ${result.status}.`,
      issues: [{ code: result.status, message: `Source readiness could not be computed: ${result.status}.` }]
    };
  }

  const failedCount = result.readiness.failed.length;
  const readyCount = result.readiness.ready.length;
  return {
    stageId: "sources",
    status: failedCount > 0 ? "blocked" : "completed",
    actionable: true,
    summary:
      failedCount > 0
        ? `${formatCount(readyCount, "ready source")}, ${formatCount(failedCount, "source")} needs recovery.`
        : `${formatCount(readyCount, "ready source")} available.`,
    issues: sourceIssueSummaries(result)
  };
}

function createArtifactStageReadiness(readiness: ArtifactReadinessResult): readonly ShellStageReadinessDto[] {
  return reviewableArtifactStageIds.map((stageId) => ({
    stageId,
    status: readiness.status === "ready" ? "ready" : "blocked",
    actionable: readiness.status === "ready",
    summary: `Artifact set is ${readiness.status}.`,
    issues: readiness.issues.map(createValidationIssue)
  }));
}

function createNarrationStageReadiness(readiness: NarrationReadinessResult): ShellStageReadinessDto {
  return {
    stageId: "narration_subtitles",
    status: readiness.status === "ready" || readiness.status === "warning" ? "completed" : readiness.status,
    actionable: readiness.status === "ready" || readiness.status === "warning",
    summary: `Narration/subtitles are ${readiness.status}.`,
    issues: [...readiness.issues, ...readiness.warnings].map(createValidationIssue)
  };
}

function createApprovalSummary(result: ReadApprovalResult): ShellApprovalSummaryDto {
  if (result.status === "not-found" || result.status === "dependency-missing" || result.status === "dependency-failed") {
    return {
      stage: "script",
      status: "missing",
      canApprove: false,
      canRequestRegeneration: false,
      issues: [{ code: result.status, message: `Approval state could not be read: ${result.status}.` }]
    };
  }

  const stage = "stage" in result ? result.stage : result.approval.stage;
  return {
    stage,
    status: result.status,
    canApprove: false,
    canRequestRegeneration: result.status !== "current",
    issues: []
  };
}

function createHandoffSummary(result: ReadAgentHandoffStatusResult): ShellHandoffSummaryDto {
  if (result.status !== "read") {
    return {
      status: "missing",
      nextAction: `Handoff status is ${result.status}.`
    };
  }

  return {
    taskId: result.taskStatus.taskId,
    status: result.taskStatus.status,
    nextAction: "Wait for agent output or inspect the handoff task."
  };
}

function sourceIssueSummaries(result: Extract<ReadSourceReadinessResult, { readonly status: "ready" }>): readonly ShellValidationIssueDto[] {
  return Object.entries(result.readiness.issueBuckets).flatMap(([code, sourceIds]) => {
    const count = sourceIds?.length ?? 0;
    return count > 0 ? [{ code, message: `${formatCount(count, "source")} is in ${code} state.` }] : [];
  });
}

function createValidationIssue(issue: { readonly code: string; readonly message: string; readonly field?: string }): ShellValidationIssueDto {
  return {
    code: issue.code,
    message: issue.message,
    ...(issue.field === undefined ? {} : { field: issue.field })
  };
}

function formatCount(count: number, singular: string): string {
  return `${count} ${count === 1 ? singular : `${singular}s`}`;
}

function createStageBadge(project: ProjectSummary, stageId: ShellStageId): ShellStageBadgeDto {
  return { stageId, status: project.stageState[stageId] ?? "ready" };
}

function findLastValidStage(project: ProjectSummary): ShellStageId | null {
  const validStages = shellStageIds.filter((stageId) => resumableStageStatuses.has(project.stageState[stageId] ?? ""));
  return validStages.at(-1) ?? null;
}
