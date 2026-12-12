/**
 * Backend summary adapters for the local operator shell.
 * These functions translate existing service results into shared shell DTOs,
 * but they do not persist project files, validate domain artifacts, or own
 * workflow mutations.
 */
import { isNumericSpeechIssueCode } from "../shared/numeric-speech-issues.js";
import type { ProjectSummary } from "../workspace/workspace-service.js";
import type { ProviderConfigurationValidationResult, ProviderSelections } from "../providers/provider-configuration-service.js";
import type { ReadSourceReadinessResult } from "../sources/source-discovery-capture-service.js";
import type {
  ArtifactApprovalMetadata,
  ArtifactReadinessResult,
  ResearchScriptStoryboardArtifactSet
} from "../artifacts/index.js";
import type { NarrationReadinessResult } from "../narration/index.js";
import type { ReadApprovalResult } from "../approvals/approval-workflow-service.js";
import type { ReadAgentHandoffStatusResult } from "../agent-handoff/agent-skill-handoff-service.js";
import {
  reviewableArtifactStageIds,
  type ShellApprovalSummaryDto,
  type ShellArtifactSummaryDto,
  type ShellHandoffSummaryDto,
  type ShellPlaceholderDto,
  type ShellProjectSummaryDto,
  type ShellProviderSummaryDto,
  type ShellStageReadinessDto,
  type ShellValidationIssueDto,
  type ShellWorkflowSummariesDto,
  type ShellWorkflowProjectionDto
} from "../shared/index.js";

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
 * @param projection - Canonical domain-derived progression; manifest keys cannot substitute for it.
 * @returns Shell-safe project summary with authoritative badges and resume target.
 */
export function createShellProjectSummary(project: ProjectSummary, projection: ShellWorkflowProjectionDto): ShellProjectSummaryDto {
  return {
    projectId: project.projectId,
    folderName: project.folderName,
    title: project.title,
    source: project.source,
    updatedAt: project.updatedAt,
    lastValidStage: projection.lastValidStage,
    stages: projection.stages
  };
}

/**
 * Composes legacy per-resource provider/review summaries. This adapter does
 * not own canonical dashboard progression; use projectShellWorkflow for it.
 *
 * @param input - Already-read outputs from provider, source, artifact,
 * approval, and handoff services.
 * @returns Provider, review-readiness, approval-control, and handoff summaries.
 */
export function createShellWorkflowSummaries(input: ShellWorkflowSummaryInput): ShellWorkflowSummariesDto {
  return {
    providers: createShellProviderSummary(input.providerSelections, input.providerValidation),
    readiness: [
      createSourceStageReadiness(input.sourceReadiness),
      ...createArtifactStageReadiness(input.artifactReadiness),
      createNarrationStageReadiness(input.narrationReadiness)
    ],
    approvals: createShellApprovalSummaries(input.approvals, input.artifactReadiness.status),
    handoffs: input.handoffs.map(createHandoffSummary)
  };
}

/**
 * Converts a validated active artifact set into the three review-tab summaries.
 *
 * @param artifactSet - Valid active research, script, and storyboard bundle.
 * @returns Stable Research Brief, Script, and Storyboard shell summaries.
 */
export function createShellArtifactReviewSummaries(
  artifactSet: ResearchScriptStoryboardArtifactSet,
  readiness: ArtifactReadinessResult = { status: "ready", issues: [], unresolvedBlockingFlags: [] },
  approvalMetadata: readonly ArtifactApprovalMetadata[] = []
): readonly ShellArtifactSummaryDto[] {
  return [
    {
      ...createArtifactSummary(
        "research_brief",
        artifactSet.researchBrief.metadata.artifactId,
        artifactSet,
        readiness,
        approvalMetadata
      ),
      editableFields: artifactSet.researchBrief.summaries.map((summary, index) => ({
        path: summary.summaryId,
        kind: "research_summary" as const,
        value: summary.text,
        label: `Research summary ${index + 1}`
      }))
    },
    {
      ...createArtifactSummary("script", artifactSet.script.metadata.artifactId, artifactSet, readiness, approvalMetadata),
      editableFields: artifactSet.script.sections.map((section) => ({
        path: section.kind,
        kind: "script_section_text" as const,
        value: section.text,
        label: formatArtifactFieldLabel(section.kind)
      }))
    },
    {
      ...createArtifactSummary("storyboard", artifactSet.storyboard.metadata.artifactId, artifactSet, readiness, approvalMetadata),
      editableFields: artifactSet.storyboard.scenes.flatMap((scene) =>
        (["visualDescription", "narration", "onScreenText", "notes"] as const).flatMap((field) => {
          const value = scene[field];
          return value === undefined
            ? []
            : [
                {
                  path: `${scene.sceneId}.${field}`,
                  kind: "storyboard_scene_field" as const,
                  value,
                  label: `Scene ${scene.order} ${formatArtifactFieldLabel(field)}`,
                  ...(field === "narration" && artifactSet.version !== undefined ? {
                    linkedNarration: {
                      sceneId: scene.sceneId,
                      expectedVersion: { version: artifactSet.version.version, hash: artifactSet.version.hash },
                      sections: scene.scriptSectionIds.flatMap((kind) => {
                        const section = artifactSet.script.sections.find((candidate) => candidate.kind === kind);
                        return section === undefined ? [] : [{ kind, text: section.text }];
                      })
                    }
                  } : {})
                }
              ];
        })
      )
    }
  ];
}

/**
 * Converts approval workflow reads into review-tab approval controls.
 *
 * @param approvals - Approval reads for the reviewable artifact stages.
 * @param artifactReadiness - Current bundle readiness that gates human approval.
 * @returns Shell summaries in the same stable order as the supplied reads.
 */
export function createShellApprovalSummaries(
  approvals: readonly ReadApprovalResult[],
  artifactReadiness: ArtifactReadinessResult["status"]
): readonly ShellApprovalSummaryDto[] {
  return approvals.map((approval) => createApprovalSummary(approval, artifactReadiness));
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

function createArtifactSummary(
  stageId: "research_brief" | "script" | "storyboard",
  artifactId: string,
  artifactSet: ResearchScriptStoryboardArtifactSet,
  readiness: ArtifactReadinessResult,
  approvalMetadata: readonly ArtifactApprovalMetadata[]
): ShellArtifactSummaryDto {
  const stageMetadata = approvalMetadata.find((metadata) => metadata.stage === stageId);
  const validationIssues = readiness.issues
    .filter((issue) => issue.artifactKind === undefined || issue.artifactKind === stageId)
    .map(createValidationIssue);

  return {
    stageId,
    artifactKind: stageId,
    artifactId,
    ...(stageMetadata === undefined
      ? artifactSet.version === undefined
        ? {}
        : { artifactVersion: artifactSet.version.version }
      : { artifactVersion: stageMetadata.artifactVersion, artifactHash: stageMetadata.artifactHash }),
    readiness: validationIssues.length === 0 ? "ready" : readiness.status,
    editableFields: [],
    reviewFlags: artifactSet.reviewFlags.filter((flag) => flag.artifactKind === stageId ||
      (stageId === "research_brief" && flag.artifactKind === "source_claims_map")),
    validationIssues
  };
}

function formatArtifactFieldLabel(value: string): string {
  return value
    .split("_")
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
    .join(" ");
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

function createApprovalSummary(
  result: ReadApprovalResult,
  artifactReadiness: ArtifactReadinessResult["status"]
): ShellApprovalSummaryDto {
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
    ...(stage === "storyboard" && result.status === "current" ? { approvalId: result.approval.approvalId } : {}),
    ...(result.status === "current" ? {
      artifactVersion: result.approval.artifactVersion,
      artifactHash: result.approval.artifactHash
    } : {}),
    canApprove: artifactReadiness === "ready" && result.status !== "current",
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
  return isNumericSpeechIssueCode(issue.code) ? { ...issue } : {
    code: issue.code, message: issue.message, ...(issue.field === undefined ? {} : { field: issue.field })
  };
}

function formatCount(count: number, singular: string): string {
  return `${count} ${count === 1 ? singular : `${singular}s`}`;
}
