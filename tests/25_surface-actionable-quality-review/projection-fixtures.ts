import { describe, expect, it } from "vitest";
import { projectShellWorkflow, type ShellWorkflowProjectionInput } from "../../src/backend/index.js";
import { shellStageIds, type ReviewableArtifactStageId, type ShellNarrationStageDto } from "../../src/shared/index.js";
import type { ReadApprovalResult } from "../../src/approvals/approval-workflow-service.js";
import type { ProductionWorkflowReadModel, ProductionWorkflowResource } from "../../src/production-workflow/production-workflow-service.js";
import { validateRenderPackageManifest } from "../../src/render-package/render-package-manifest.js";
import { createValidRenderPackageManifestFixture } from "../15_render-package-handoff-lifecycle/fixtures/render-package-fixtures.js";

const available = <T>(value: T): ProductionWorkflowResource<T> => ({ state: "available", value });
const unavailable = { state: "unavailable", code: "dependency-unavailable", message: "Service is not configured." } as const;

function currentApproval(stage: ReviewableArtifactStageId): ReadApprovalResult {
  return { status: "current", approval: {
    stage, artifactId: stage, artifactHash: `sha256:${stage}`, artifactVersion: 1,
    approvalId: `approval-${stage}`, approver: "operator", approvedAt: "2026-10-10T12:00:00Z"
  } };
}

export function input(approved: readonly ReviewableArtifactStageId[] = []): ShellWorkflowProjectionInput {
  return {
    project: {
      projectId: "project-1", folderName: "project-one", projectPath: "/workspace/project-one",
      title: "Project One", source: { kind: "topic", value: "News" }, updatedAt: "2026-10-10T12:00:00Z",
      stageState: { source: "completed", artifacts: "completed" }
    },
    sources: available({ status: "ready", readiness: {
      ready: ["source-1"], partial: [], failed: [], skipped: [], removed: [], duplicate: [],
      lowQuality: [], paywalled: [], blocked: [], activeSourceIds: ["source-1"], issueBuckets: {},
      approval: { status: "approved", collectionHash: "sha256:sources", approver: "operator", approvedAt: "2026-10-10T12:00:00Z" }
    } }),
    artifacts: available({ status: "ready", issues: [], unresolvedBlockingFlags: [] }),
    approvals: Object.fromEntries(["research_brief", "script", "storyboard"].map((stage) => [stage,
      available(approved.includes(stage as ReviewableArtifactStageId)
        ? currentApproval(stage as ReviewableArtifactStageId)
        : { status: "missing", stage })
    ])) as ShellWorkflowProjectionInput["approvals"],
    narration: unavailable,
    production: unavailable
  };
}

export function narration(ready = false): ShellNarrationStageDto {
  return {
    projectId: "project-1", segments: [], totalMeasuredDurationSeconds: 0,
    timing: { status: "missing", cueCount: 0 }, artifacts: [], invalidations: [], issues: [], warnings: [],
    readiness: { status: ready ? "ready" : "blocked", issues: [], warnings: [], audioArtifactRefs: [], subtitleExportRefs: [] },
    recommendedNextAction: ready ? "ready-for-render" : "generate-audio"
  };
}

export function production(): ProductionWorkflowReadModel {
  const empty = { state: "empty", message: "No current evidence." } as const;
  return {
    projectId: "project-1", packageRequest: empty, packageHandoffs: empty, packageHandoff: empty,
    packagePreview: empty, packageReadiness: empty, packageApproval: empty,
    technicalRender: available({ status: "no-outputs-yet", outputs: [] }),
    qualityReport: empty, frames: empty, review: empty
  };
}

function stage(result: ReturnType<typeof projectShellWorkflow>, stageId: typeof shellStageIds[number]) {
  return result.readiness.find((entry) => entry.stageId === stageId)!;
}

