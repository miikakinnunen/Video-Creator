import { traceInspection } from "../diagnostics/read-inspection.js";
/**
 * Owns the public approval workflow service boundary. It coordinates approval
 * persistence, artifact freshness reads, and workspace manifest updates, but
 * it does not construct workspace or artifact services or expose approval file
 * layout details to callers.
 */
import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

import type { ArtifactReadinessResult } from "../artifacts/index.js";
import type { ArtifactProjectInput } from "../artifacts/research-script-storyboard-artifact-service.js";
import type { ReadRenderPackageApprovalMetadataResult } from "../render-package/index.js";
import type { WorkspaceService } from "../workspace/workspace-service.js";
import type {
  ApprovalArtifactMetadata,
  ApprovalHistoryEntry,
  ApprovalRecord,
  ApprovalStage,
  ApprovalStateFile,
  ApprovalValidationIssue,
  InvalidateApprovalInput,
  RegenerateApprovalRequest,
  StageUnlockDecision,
  StaleApprovalWarning
} from "./index.js";
import { approvalStages } from "./index.js";

/** Approval-owned metadata result shared by editorial and package adapters. */
export type ReadApprovalArtifactMetadataResult =
  | { readonly status: "available"; readonly metadata: ApprovalArtifactMetadata }
  | {
      readonly status: "unavailable";
      readonly stage: ApprovalStage;
      readonly reason: "invalid" | "not-found" | "missing-version";
      readonly issues?: readonly unknown[];
    }
  | { readonly status: "dependency-missing"; readonly dependency: string }
  | { readonly status: "dependency-failed"; readonly dependency: string; readonly message: string };

/** Dependency that reads current artifact version/hash metadata for approvals. */
export interface ApprovalArtifactMetadataReader {
  /**
   * Reads current metadata for one approval-stage artifact.
   *
   * @param input - Project identity and approval stage to inspect.
   * @returns Current artifact metadata, unavailable state, or dependency failure.
   */
  readApprovalMetadata(input: ArtifactProjectInput & { readonly stage: ApprovalStage }): Promise<ReadApprovalArtifactMetadataResult>;
}

/** Dependency that reads artifact readiness before approvals can be recorded. */
export interface ApprovalArtifactReadinessReader {
  /**
   * Reads overall artifact readiness for the target project.
   *
   * @param input - Project identity to inspect.
   * @returns Ready, blocked, or stale artifact state with structured issues.
   */
  readReadiness(input: ArtifactProjectInput): Promise<ArtifactReadinessResult>;
}

/** Boundary that exposes current ready render-package metadata for approval. */
export interface RenderPackageApprovalMetadataReader {
  /** Reads approvable metadata without exposing package persistence layout. */
  readApprovalMetadata(input: ApprovalProjectInput): Promise<ReadRenderPackageApprovalMetadataResult>;
}

/** Dependencies injected into the approval workflow service for deterministic operation. */
export interface ApprovalWorkflowServiceDependencies {
  /** Supplies stable approval and history identifiers. */
  readonly createId: () => string;
  /** Supplies ISO timestamps for persisted approval state. */
  readonly now: () => string;
  /** Workspace boundary that owns project loading, manifest approvals, and stage status updates. */
  readonly workspace: Pick<WorkspaceService, "capability"> & Partial<WorkspaceService>;
  /** Artifact boundary used for current approval metadata reads. */
  readonly artifactMetadataReader: ApprovalArtifactMetadataReader;
  /** Artifact boundary used for readiness checks before approving or unlocking work. */
  readonly artifactReadinessReader: ApprovalArtifactReadinessReader;
  /** Package boundary consumed when the render-package stage is evaluated. */
  readonly renderPackageMetadataReader?: RenderPackageApprovalMetadataReader;
}

/** Input used by approval operations that target one project. */
export interface ApprovalProjectInput {
  /** Stable project identifier to operate on. */
  readonly projectId: string;
}

/** Input accepted when preparing project-local approval state. */
export type EnsureApprovalWorkspaceInput = ApprovalProjectInput;

/** Project-local approval workspace references used internally by service operations. */
export interface ApprovalWorkspace {
  /** Discriminant indicating the approval workspace is prepared. */
  readonly status: "ready";
  /** Absolute or process-relative project folder path. */
  readonly projectPath: string;
  /** Project-relative root for approval workflow files. */
  readonly approvalRootDirectory: string;
  /** Project-relative JSON state file for active approvals and history. */
  readonly statePath: string;
  /** Project-relative directory for invalidation diagnostics. */
  readonly invalidationDiagnosticsDirectory: string;
  /** Loaded approval state after preparation. */
  readonly state: ApprovalStateFile;
}

/** Result returned when ensuring approval state storage exists. */
export type EnsureApprovalWorkspaceResult =
  | ApprovalWorkspace
  | {
      /** Discriminant indicating no matching project was found. */
      readonly status: "not-found";
      /** Requested project ID. */
      readonly projectId: string;
    }
  | {
      /** Discriminant indicating required workspace methods were not injected. */
      readonly status: "dependency-missing";
      /** Missing dependency method name. */
      readonly dependency: "workspace.loadProject";
    }
  | {
      /** Discriminant indicating an injected dependency failed during execution. */
      readonly status: "dependency-failed";
      /** Dependency method that failed during approval workspace preparation. */
      readonly dependency: "workspace.loadProject";
      /** Safe diagnostic message from the failed dependency. */
      readonly message: string;
    };

/** Input accepted when creating or replacing a current approval record. */
export interface ApproveArtifactInput extends ApprovalProjectInput {
  /** Approval stage being approved. */
  readonly stage: string;
  /** Artifact version the caller reviewed. */
  readonly artifactVersion: number;
  /** Artifact hash the caller reviewed. */
  readonly artifactHash: string;
  /** Human or service actor recording the approval. */
  readonly approver: string;
  /** Optional reviewer note retained for auditability. */
  readonly notes?: string;
}

/** Result returned after an approval creation attempt. */
export type ApproveArtifactResult =
  | {
      /** Discriminant indicating the approval was persisted. */
      readonly status: "approved";
      /** Persisted active approval record. */
      readonly approval: ApprovalRecord;
      /** Updated approval state file. */
      readonly state: ApprovalStateFile;
    }
  | {
      /** Discriminant indicating the approval input or current state was invalid. */
      readonly status: "invalid";
      /** Machine-readable validation issues. */
      readonly issues: readonly ApprovalValidationIssue[];
    }
  | Extract<EnsureApprovalWorkspaceResult, { readonly status: "not-found" | "dependency-missing" | "dependency-failed" }>
  | {
      /** Discriminant indicating required workspace registration was not injected. */
      readonly status: "dependency-missing";
      /** Missing dependency method name. */
      readonly dependency: "workspace.registerApproval";
    }
  | {
      /** Discriminant indicating workspace registration failed during execution. */
      readonly status: "dependency-failed";
      /** Dependency method that failed during approval registration. */
      readonly dependency: "workspace.registerApproval";
      /** Safe diagnostic message from the failed dependency. */
      readonly message: string;
    };

/** Input accepted when reading approval state for one stage. */
export interface ReadApprovalInput extends ApprovalProjectInput {
  /** Approval stage to inspect. */
  readonly stage: ApprovalStage;
}

/** Result returned when reading approval state. */
export type ReadApprovalResult =
  | {
      /** Discriminant indicating a current approval is available. */
      readonly status: "current";
      /** Current approval record. */
      readonly approval: ApprovalRecord;
    }
  | {
      /** Discriminant indicating no approval has been recorded for the stage. */
      readonly status: "missing";
      /** Approval stage with no current or prior lifecycle state. */
      readonly stage: ApprovalStage;
    }
  | {
      /** Discriminant indicating an approval exists but no longer matches current metadata. */
      readonly status: "stale";
      /** Approval stage whose active record is stale. */
      readonly stage: ApprovalStage;
      /** Stored approval that no longer matches current metadata. */
      readonly approval: ApprovalRecord;
      /** Stale warning with approved and current metadata. */
      readonly warning: StaleApprovalWarning;
    }
  | {
      /** Discriminant indicating the latest approval was explicitly invalidated. */
      readonly status: "invalidated";
      /** Approval stage with invalidated history. */
      readonly stage: ApprovalStage;
      /** Latest invalidated history entry for this stage. */
      readonly historyEntry: ApprovalHistoryEntry;
    }
  | {
      /** Discriminant indicating the latest approval was superseded by regeneration. */
      readonly status: "superseded";
      /** Approval stage with superseded history. */
      readonly stage: ApprovalStage;
      /** Latest superseded history entry for this stage. */
      readonly historyEntry: ApprovalHistoryEntry;
    }
  | Extract<EnsureApprovalWorkspaceResult, { readonly status: "not-found" | "dependency-missing" | "dependency-failed" }>;

/** Input accepted when reading stale approval warnings for a project. */
export type ReadStaleApprovalWarningsInput = ApprovalProjectInput;

/** Result returned when collecting stale approval warnings. */
export type ReadStaleApprovalWarningsResult =
  | readonly StaleApprovalWarning[]
  | Extract<EnsureApprovalWorkspaceResult, { readonly status: "not-found" | "dependency-missing" | "dependency-failed" }>;

/** Result returned after explicit approval invalidation. */
export type InvalidateApprovalResult =
  | {
      /** Discriminant indicating an active approval was invalidated. */
      readonly status: "invalidated";
      /** History entry preserving the prior active approval. */
      readonly historyEntry: ApprovalHistoryEntry;
      /** Updated approval state file. */
      readonly state: ApprovalStateFile;
      /** Workspace stage identifiers requested stale because of this invalidation. */
      readonly staleStages: readonly string[];
    }
  | {
      /** Discriminant indicating no current approval could be invalidated. */
      readonly status: "invalid";
      /** Machine-readable validation issues. */
      readonly issues: readonly ApprovalValidationIssue[];
    }
  | Extract<EnsureApprovalWorkspaceResult, { readonly status: "not-found" | "dependency-missing" | "dependency-failed" }>
  | {
      /** Discriminant indicating workspace stage status updates were not injected. */
      readonly status: "dependency-missing";
      /** Missing dependency method name. */
      readonly dependency: "workspace.updateStageStatus";
    }
  | {
      /** Discriminant indicating workspace stage status updates failed. */
      readonly status: "dependency-failed";
      /** Dependency method that failed during downstream stale routing. */
      readonly dependency: "workspace.updateStageStatus";
      /** Safe diagnostic message from the failed dependency. */
      readonly message: string;
    };

/** Result returned after recording a regenerate request. */
export type RequestRegenerateResult =
  | {
      /** Discriminant indicating one or more approvals were superseded. */
      readonly status: "superseded";
      /** History entries preserving every affected approval. */
      readonly historyEntries: readonly ApprovalHistoryEntry[];
      /** Updated approval state file. */
      readonly state: ApprovalStateFile;
      /** Workspace stage identifiers requested stale because of this regenerate request. */
      readonly staleStages: readonly string[];
    }
  | {
      /** Discriminant indicating no affected approval could be superseded. */
      readonly status: "invalid";
      /** Machine-readable validation issues. */
      readonly issues: readonly ApprovalValidationIssue[];
    }
  | Extract<EnsureApprovalWorkspaceResult, { readonly status: "not-found" | "dependency-missing" | "dependency-failed" }>
  | {
      /** Discriminant indicating workspace stage status updates were not injected. */
      readonly status: "dependency-missing";
      /** Missing dependency method name. */
      readonly dependency: "workspace.updateStageStatus";
    }
  | {
      /** Discriminant indicating workspace stage status updates failed. */
      readonly status: "dependency-failed";
      /** Dependency method that failed during downstream stale routing. */
      readonly dependency: "workspace.updateStageStatus";
      /** Safe diagnostic message from the failed dependency. */
      readonly message: string;
    };

/** Input accepted when reading whether a downstream target is unlocked. */
export interface ReadUnlockDecisionInput extends ApprovalProjectInput {
  /** Downstream workflow target being evaluated. */
  readonly target: StageUnlockDecision["target"];
}

/** Placeholder result returned before behavior-specific tasks implement operations. */
export interface ApprovalOperationNotImplementedResult {
  /** Discriminant indicating the operation surface exists but behavior is pending. */
  readonly status: "not-implemented";
  /** Operation name that still needs its behavior-specific task. */
  readonly operation: string;
}

/** Public approval workflow service surface. */
export interface ApprovalWorkflowService {
  /** Capability name exposed for diagnostics and integration smoke tests. */
  readonly capability: "approval-workflow";
  /** Injected dependency bundle retained for deterministic tests and adapters. */
  readonly dependencies: ApprovalWorkflowServiceDependencies;
  /**
   * Ensures project-local approval state storage is available.
   *
   * @param input - Project identity to prepare for approval operations.
   * @returns Prepared approval workspace or structured failure once implemented.
   */
  ensureApprovalWorkspace(input: EnsureApprovalWorkspaceInput): Promise<EnsureApprovalWorkspaceResult>;
  /**
   * Records an explicit human approval for the current artifact metadata.
   *
   * @param input - Project, stage, artifact metadata, approver, and optional notes.
   * @returns Persisted approval or structured validation failure once implemented.
   */
  approve(input: ApproveArtifactInput): Promise<ApproveArtifactResult>;
  /**
   * Reads approval state and recomputes freshness for one stage.
   *
   * @param input - Project identity and approval stage to inspect.
   * @returns Current, missing, stale, invalidated, or superseded approval state once implemented.
   */
  readApproval(input: ReadApprovalInput): Promise<ReadApprovalResult>;
  /**
   * Reads stale approval warnings for all supported stages.
   *
   * @param input - Project identity to inspect.
   * @returns Warning records that explain stale approval recovery once implemented.
   */
  readStaleApprovalWarnings(input: ReadStaleApprovalWarningsInput): Promise<ReadStaleApprovalWarningsResult>;
  /**
   * Explicitly invalidates one approval after an accepted artifact change.
   *
   * @param input - Invalidation request with stage, reason, actor, timestamp, and detail.
   * @returns Updated approval state or structured failure once implemented.
   */
  invalidateApproval(input: ApprovalProjectInput & InvalidateApprovalInput): Promise<InvalidateApprovalResult>;
  /**
   * Records a regenerate request and supersedes affected approvals.
   *
   * @param input - Regenerate request with project, stage, actor, timestamp, reason, and notes.
   * @returns Updated approval state or structured failure once implemented.
   */
  requestRegenerate(input: ApprovalProjectInput & RegenerateApprovalRequest): Promise<RequestRegenerateResult>;
  /**
   * Computes whether a downstream workflow target is unlocked.
   *
   * @param input - Project identity and downstream target to evaluate.
   * @returns Unlock decision with required approvals and blocking issues once implemented.
   */
  readUnlockDecision(input: ReadUnlockDecisionInput): Promise<StageUnlockDecision>;
}

/**
 * Creates an approval workflow service with injected persistence and artifact boundaries.
 *
 * @param dependencies - Boundary dependencies for deterministic approval operations.
 * @returns Public approval workflow service with stable capability and operation surface.
 */
export function createApprovalWorkflowService(
  dependencies: ApprovalWorkflowServiceDependencies
): ApprovalWorkflowService {
  return {
    capability: "approval-workflow",
    dependencies,
    async ensureApprovalWorkspace(input) {
      return ensureApprovalWorkspace(dependencies, input);
    },
    async approve(input) {
      return approve(dependencies, input);
    },
    async readApproval(input) {
      return readApproval(dependencies, input);
    },
    async readStaleApprovalWarnings(input) {
      return readStaleApprovalWarnings(dependencies, input);
    },
    async invalidateApproval(input) {
      return invalidateApproval(dependencies, input);
    },
    async requestRegenerate(input) {
      return requestRegenerate(dependencies, input);
    },
    async readUnlockDecision(input) {
      return readUnlockDecision(dependencies, input);
    }
  };
}

async function readUnlockDecision(
  dependencies: ApprovalWorkflowServiceDependencies,
  input: ReadUnlockDecisionInput
): Promise<StageUnlockDecision> {
  const requiredStages = requiredApprovalStagesForTarget(input.target);
  const blockingIssues: ApprovalValidationIssue[] = [];
  const readiness = await dependencies.artifactReadinessReader.readReadiness({
    projectId: input.projectId
  });
  if (readiness.status !== "ready") {
    blockingIssues.push(...readinessToApprovalIssues(requiredStages[0] ?? "research_brief", readiness));
  }

  for (const stage of requiredStages) {
    const approval = await readApproval(dependencies, {
      projectId: input.projectId,
      stage
    });
    if (approval.status === "current") {
      continue;
    }
    if (approval.status === "missing") {
      blockingIssues.push(approvalBlockingIssue("missing-approval", stage, input.target));
    } else if (approval.status === "stale") {
      blockingIssues.push(approvalBlockingIssue("stale-approval", stage, input.target));
    } else if (approval.status === "invalidated") {
      blockingIssues.push(approvalBlockingIssue("invalidated-approval", stage, input.target));
    } else if (approval.status === "superseded") {
      blockingIssues.push(approvalBlockingIssue("superseded-approval", stage, input.target));
    } else {
      blockingIssues.push({
        code: "missing-approval",
        stage,
        message: `Current ${stage} approval is required before ${input.target}.`
      });
    }
  }

  return {
    target: input.target,
    unlocked: blockingIssues.length === 0,
    requiredStages,
    blockingIssues
  };
}

async function requestRegenerate(
  dependencies: ApprovalWorkflowServiceDependencies,
  input: ApprovalProjectInput & RegenerateApprovalRequest
): Promise<RequestRegenerateResult> {
  const workspace = await ensureApprovalWorkspace(dependencies, input);
  if (workspace.status !== "ready") {
    return workspace;
  }

  const affectedStages = affectedApprovalStagesForRegenerate(input.stage);
  const historyEntries: ApprovalHistoryEntry[] = [];
  const activeApprovals = { ...workspace.state.activeApprovals };
  for (const stage of affectedStages) {
    const approval = activeApprovals[stage];
    if (approval === undefined) {
      continue;
    }
    historyEntries.push({
      historyId: dependencies.createId(),
      stage,
      status: "superseded",
      record: approval,
      reason: input.reason,
      recordedAt: input.requestedAt,
      ...(input.notes === undefined ? {} : { detail: input.notes })
    });
    delete activeApprovals[stage];
  }

  if (historyEntries.length === 0) {
    return {
      status: "invalid",
      issues: [
        {
          code: "missing-approval",
          stage: input.stage,
          message: `current ${input.stage} approval is required before regeneration can supersede approvals`
        }
      ]
    };
  }

  const staleStages = downstreamWorkspaceStagesForApproval(input.stage);
  const staleResult = await markWorkspaceStagesStale(dependencies, input.projectId, staleStages, {
    code: input.reason,
    message: input.notes ?? `${input.stage} regeneration was requested.`
  });
  if (staleResult !== undefined) {
    return staleResult;
  }

  const state: ApprovalStateFile = {
    ...workspace.state,
    activeApprovals,
    history: [...workspace.state.history, ...historyEntries],
    updatedAt: input.requestedAt
  };
  await writeApprovalState(workspace, state);

  return {
    status: "superseded",
    historyEntries,
    state,
    staleStages
  };
}

async function invalidateApproval(
  dependencies: ApprovalWorkflowServiceDependencies,
  input: ApprovalProjectInput & InvalidateApprovalInput
): Promise<InvalidateApprovalResult> {
  const workspace = await ensureApprovalWorkspace(dependencies, input);
  if (workspace.status !== "ready") {
    return workspace;
  }

  const approval = workspace.state.activeApprovals[input.stage];
  if (approval === undefined) {
    return {
      status: "invalid",
      issues: [
        {
          code: "missing-approval",
          stage: input.stage,
          message: `current ${input.stage} approval is required before it can be invalidated`
        }
      ]
    };
  }

  const historyEntry: ApprovalHistoryEntry = {
    historyId: dependencies.createId(),
    stage: input.stage,
    status: "invalidated",
    record: approval,
    reason: input.reason,
    recordedAt: input.invalidatedAt,
    ...(input.detail === undefined ? {} : { detail: input.detail })
  };
  const activeApprovals = { ...workspace.state.activeApprovals };
  delete activeApprovals[input.stage];
  const state: ApprovalStateFile = {
    ...workspace.state,
    activeApprovals,
    history: [...workspace.state.history, historyEntry],
    updatedAt: input.invalidatedAt
  };

  const staleStages = downstreamWorkspaceStagesForApproval(input.stage);
  const staleResult = await markWorkspaceStagesStale(dependencies, input.projectId, staleStages, {
    code: input.reason,
    message: input.detail ?? `${input.stage} approval was invalidated.`
  });
  if (staleResult !== undefined) {
    return staleResult;
  }

  await writeApprovalState(workspace, state);

  return {
    status: "invalidated",
    historyEntry,
    state,
    staleStages
  };
}

async function readStaleApprovalWarnings(
  dependencies: ApprovalWorkflowServiceDependencies,
  input: ReadStaleApprovalWarningsInput
): Promise<ReadStaleApprovalWarningsResult> {
  const warnings: StaleApprovalWarning[] = [];
  for (const stage of approvalStages) {
    const result = await readApproval(dependencies, {
      projectId: input.projectId,
      stage
    });
    if (result.status === "not-found" || result.status === "dependency-missing" || result.status === "dependency-failed") {
      return result;
    }
    if (result.status === "stale") {
      warnings.push(result.warning);
    }
  }

  return warnings;
}

/** Read-only current approval access; absent approval storage remains absent. */
export function createApprovalWorkflowReader(dependencies: Pick<ApprovalWorkflowServiceDependencies, "workspace" | "now" | "artifactMetadataReader" | "renderPackageMetadataReader">): Pick<ApprovalWorkflowService, "readApproval"> {
  return { readApproval: (input) => readApproval(dependencies, input, false) };
}

async function readApproval(
  dependencies: Pick<ApprovalWorkflowServiceDependencies, "workspace" | "now" | "artifactMetadataReader" | "renderPackageMetadataReader">,
  input: ReadApprovalInput,
  initialize = true
): Promise<ReadApprovalResult> {
  const workspace = await traceInspection("approval.ensureApprovalWorkspace", async () => ensureApprovalWorkspace(dependencies, input, initialize));
  if (workspace.status !== "ready") {
    return workspace;
  }

  const approval = workspace.state.activeApprovals[input.stage];
  if (approval === undefined) {
    const latestHistory = latestApprovalHistory(workspace.state, input.stage);
    if (latestHistory !== undefined && (latestHistory.status === "invalidated" || latestHistory.status === "superseded")) {
      return {
        status: latestHistory.status,
        stage: input.stage,
        historyEntry: latestHistory
      };
    }

    return {
      status: "missing",
      stage: input.stage
    };
  }

  const metadata = await traceInspection("approval.readCurrentApprovalMetadata", async () => readCurrentApprovalMetadata(dependencies, input));
  if (metadata.status !== "available") {
    return {
      status: "stale",
      stage: input.stage,
      approval,
      warning: {
        stage: input.stage,
        approved: approvalMetadataFromRecord(approval),
        current: approvalMetadataFromRecord(approval),
        recoveryDetail: `Review and approve the current ${input.stage} artifact before continuing.`
      }
    };
  }

  if (
    approval.artifactId === metadata.metadata.artifactId &&
    approval.artifactVersion === metadata.metadata.artifactVersion &&
    approval.artifactHash === metadata.metadata.artifactHash
  ) {
    return {
      status: "current",
      approval
    };
  }

  return {
    status: "stale",
    stage: input.stage,
    approval,
    warning: {
      stage: input.stage,
      approved: approvalMetadataFromRecord(approval),
      current: metadata.metadata,
      recoveryDetail: `Review and approve the current ${input.stage} artifact before continuing.`
    }
  };
}

async function approve(
  dependencies: ApprovalWorkflowServiceDependencies,
  input: ApproveArtifactInput
): Promise<ApproveArtifactResult> {
  const inputIssues = validateApprovalInput(input);
  if (inputIssues.length > 0) {
    return {
      status: "invalid",
      issues: inputIssues
    };
  }
  const stage = input.stage as ApprovalStage;

  const readiness = await dependencies.artifactReadinessReader.readReadiness({
    projectId: input.projectId
  });
  if (readiness.status !== "ready") {
    return {
      status: "invalid",
      issues: readinessToApprovalIssues(stage, readiness)
    };
  }

  const metadata = await readCurrentApprovalMetadata(dependencies, {
    projectId: input.projectId,
    stage
  });
  const metadataIssues = validateCurrentMetadata(input, stage, metadata);
  if (metadataIssues.length > 0) {
    return {
      status: "invalid",
      issues: metadataIssues
    };
  }
  if (metadata.status !== "available") {
    return {
      status: "invalid",
      issues: [
        {
          code: "metadata-unavailable",
          stage,
          message: "current artifact metadata must be available before approval"
        }
      ]
    };
  }

  const workspace = await ensureApprovalWorkspace(dependencies, input);
  if (workspace.status !== "ready") {
    return workspace;
  }

  const approval: ApprovalRecord = {
    approvalId: dependencies.createId(),
    ...metadata.metadata,
    approver: input.approver,
    approvedAt: dependencies.now(),
    ...(input.notes === undefined ? {} : { notes: input.notes })
  };
  if (dependencies.workspace.registerApproval === undefined) {
    return {
      status: "dependency-missing",
      dependency: "workspace.registerApproval"
    };
  }
  let registered: Awaited<ReturnType<NonNullable<WorkspaceService["registerApproval"]>>>;
  try {
    registered = await dependencies.workspace.registerApproval({
      projectId: input.projectId,
      approvalId: approval.approvalId,
      stageId: stage,
      artifactId: approval.artifactId,
      artifactVersion: approval.artifactVersion,
      artifactHash: approval.artifactHash,
      approver: approval.approver,
      ...(approval.notes === undefined ? {} : { notes: approval.notes })
    });
  } catch (error) {
    return {
      status: "dependency-failed",
      dependency: "workspace.registerApproval",
      message: error instanceof Error ? error.message : "workspace.registerApproval failed"
    };
  }
  if (registered.status === "not-found") {
    return {
      status: "not-found",
      projectId: input.projectId
    };
  }
  if (registered.status === "invalid") {
    return {
      status: "invalid",
      issues: [
        {
          code: "metadata-unavailable",
          stage,
          message: `workspace approval registration failed: ${registered.reason}`
        }
      ]
    };
  }
  const state: ApprovalStateFile = {
    ...workspace.state,
    // Reapproval must retain the exact authority referenced by historical visual ledgers.
    history: workspace.state.activeApprovals[stage] === undefined ? workspace.state.history : [
      ...workspace.state.history,
      {
        historyId: dependencies.createId(),
        stage,
        status: "superseded",
        record: workspace.state.activeApprovals[stage]!,
        reason: "artifact-edited",
        recordedAt: approval.approvedAt
      }
    ],
    activeApprovals: {
      ...workspace.state.activeApprovals,
      [stage]: approval
    },
    updatedAt: approval.approvedAt
  };

  await writeApprovalState(workspace, state);

  return {
    status: "approved",
    approval,
    state
  };
}

async function ensureApprovalWorkspace(
  dependencies: Pick<ApprovalWorkflowServiceDependencies, "workspace" | "now">,
  input: EnsureApprovalWorkspaceInput,
  initialize = true
): Promise<EnsureApprovalWorkspaceResult> {
  if (dependencies.workspace.loadProject === undefined) {
    return {
      status: "dependency-missing",
      dependency: "workspace.loadProject"
    };
  }

  let loaded: Awaited<ReturnType<NonNullable<WorkspaceService["loadProject"]>>>;
  try {
    loaded = await traceInspection("approval.workspace.loadProject", async () => dependencies.workspace.loadProject!(input));
  } catch (error) {
    return {
      status: "dependency-failed",
      dependency: "workspace.loadProject",
      message: error instanceof Error ? error.message : "workspace.loadProject failed"
    };
  }

  if (loaded.status === "not-found") {
    return {
      status: "not-found",
      projectId: input.projectId
    };
  }

  const approvalRootDirectory = "approvals/approval-workflow";
  const statePath = `${approvalRootDirectory}/state.json`;
  const invalidationDiagnosticsDirectory = `${approvalRootDirectory}/invalidation-diagnostics`;
  const projectPath = loaded.snapshot.projectPath;

  if (initialize) {
    await traceInspection("approval.mkdir", async () => mkdir(join(projectPath, approvalRootDirectory), { recursive: true }));
    await traceInspection("approval.mkdir", async () => mkdir(join(projectPath, invalidationDiagnosticsDirectory), { recursive: true }));
  }

  const absoluteStatePath = join(projectPath, statePath);
  const existingState = await traceInspection("approval.readApprovalState", async () => readApprovalState(absoluteStatePath));
  if (existingState === undefined && !initialize) return { status: "not-found", projectId: input.projectId };
  const state =
    existingState ??
    ({
      schemaVersion: 1,
      projectId: input.projectId,
      activeApprovals: {},
      history: [],
      createdAt: dependencies.now(),
      updatedAt: dependencies.now()
    } satisfies ApprovalStateFile);

  if (existingState === undefined) {
    await traceInspection("approval.writeFile", async () => writeFile(absoluteStatePath, `${JSON.stringify(state, null, 2)}\n`, "utf8"));
  }

  return {
    status: "ready",
    projectPath,
    approvalRootDirectory,
    statePath,
    invalidationDiagnosticsDirectory,
    state
  };
}

async function readApprovalState(path: string): Promise<ApprovalStateFile | undefined> {
  try {
    await access(path);
  } catch (error) {
    if (isNodeError(error) && error.code === "ENOENT") {
      return undefined;
    }
    throw error;
  }

  return JSON.parse(await readFile(path, "utf8")) as ApprovalStateFile;
}

async function writeApprovalState(workspace: ApprovalWorkspace, state: ApprovalStateFile): Promise<void> {
  await writeFile(join(workspace.projectPath, workspace.statePath), `${JSON.stringify(state, null, 2)}\n`, "utf8");
}

function validateApprovalInput(input: ApproveArtifactInput): readonly ApprovalValidationIssue[] {
  const issues: ApprovalValidationIssue[] = [];
  const stage = isApprovalStage(input.stage) ? input.stage : undefined;
  if (!isApprovalStage(input.stage)) {
    issues.push({
      code: "unsupported-approval-stage",
      field: "stage",
      message: "approval stage must be one of research_brief, script, or storyboard"
    });
  }
  if (input.approver.trim().length === 0) {
    issues.push({
      code: "missing-required-field",
      ...(stage === undefined ? {} : { stage }),
      field: "approver",
      message: "approver is required to record an approval"
    });
  }
  if (!Number.isInteger(input.artifactVersion) || input.artifactVersion <= 0) {
    issues.push({
      code: "missing-required-field",
      ...(stage === undefined ? {} : { stage }),
      field: "artifactVersion",
      message: "artifactVersion is required to record an approval"
    });
  }
  if (input.artifactHash.trim().length === 0) {
    issues.push({
      code: "missing-required-field",
      ...(stage === undefined ? {} : { stage }),
      field: "artifactHash",
      message: "artifactHash is required to record an approval"
    });
  }

  return issues;
}

function validateCurrentMetadata(
  input: ApproveArtifactInput,
  stage: ApprovalStage,
  metadata: ReadApprovalArtifactMetadataResult
): readonly ApprovalValidationIssue[] {
  if (metadata.status === "dependency-missing" || metadata.status === "dependency-failed") {
    return [
      {
        code: "metadata-unavailable",
        stage,
        message: "current artifact metadata could not be read before approval"
      }
    ];
  }
  if (metadata.status === "unavailable") {
    return [
      {
        code: "metadata-unavailable",
        stage,
        message: "current artifact metadata must be available before approval"
      }
    ];
  }

  const current = metadata.metadata as ApprovalArtifactMetadata;
  const issues: ApprovalValidationIssue[] = [];
  if (input.artifactVersion < current.artifactVersion) {
    issues.push({
      code: "stale-artifact-version",
      stage,
      field: "artifactVersion",
      message: "approved artifact version is older than the current artifact version"
    });
  } else if (input.artifactVersion !== current.artifactVersion) {
    issues.push({
      code: "stale-artifact-version",
      stage,
      field: "artifactVersion",
      message: "approved artifact version must match the current artifact version"
    });
  }
  if (input.artifactHash !== current.artifactHash) {
    issues.push({
      code: "mismatched-artifact-hash",
      stage,
      field: "artifactHash",
      message: "approved artifact hash must match the current artifact hash"
    });
  }

  return issues;
}

async function readCurrentApprovalMetadata(
  dependencies: Pick<ApprovalWorkflowServiceDependencies, "artifactMetadataReader" | "renderPackageMetadataReader">,
  input: ArtifactProjectInput & { readonly stage: ApprovalStage }
): Promise<ReadApprovalArtifactMetadataResult> {
  if (input.stage !== "render_package") {
    return dependencies.artifactMetadataReader.readApprovalMetadata(input);
  }
  if (dependencies.renderPackageMetadataReader === undefined) {
    return { status: "unavailable", stage: input.stage, reason: "not-found" };
  }

  const result = await traceInspection("approval.renderPackageMetadataReader.readApprovalMetadata", async () => dependencies.renderPackageMetadataReader!.readApprovalMetadata({
    projectId: input.projectId
  }));
  if (result.status === "blocked") {
    return {
      status: "unavailable",
      stage: input.stage,
      reason: "invalid",
      issues: result.issues
    };
  }
  return {
    status: "available",
    metadata: {
      stage: input.stage,
      artifactId: result.metadata.artifactId,
      artifactVersion: result.metadata.packageVersion,
      artifactHash: result.metadata.packageHash
    }
  };
}

function readinessToApprovalIssues(
  stage: ApprovalStage,
  readiness: ArtifactReadinessResult
): readonly ApprovalValidationIssue[] {
  const code = readiness.status === "stale" ? "stale-artifact-readiness" : "blocked-artifact-readiness";
  if (readiness.issues.length === 0) {
    return [
      {
        code,
        stage,
        message: `artifact readiness is ${readiness.status} for ${stage}`
      }
    ];
  }

  return readiness.issues.map((issue) => ({
    code,
    stage,
    field: issue.field,
    message: issue.message
  }));
}

function isApprovalStage(value: string): value is ApprovalStage {
  return (approvalStages as readonly string[]).includes(value);
}

function latestApprovalHistory(state: ApprovalStateFile, stage: ApprovalStage): ApprovalHistoryEntry | undefined {
  return [...state.history].reverse().find((entry) => entry.stage === stage);
}

function downstreamWorkspaceStagesForApproval(stage: ApprovalStage): readonly string[] {
  if (stage === "research_brief") {
    return ["script", "storyboard", "narration", "render-package", "render"];
  }
  if (stage === "script") {
    return ["storyboard", "narration", "subtitle", "render-package", "render"];
  }
  if (stage === "storyboard") {
    return ["render-package", "render"];
  }
  return ["render"];
}

function affectedApprovalStagesForRegenerate(stage: ApprovalStage): readonly ApprovalStage[] {
  if (stage === "render_package") {
    return ["render_package"];
  }
  if (stage === "research_brief") {
    return ["research_brief", "script", "storyboard"];
  }
  if (stage === "script") {
    return ["script", "storyboard"];
  }
  return ["storyboard"];
}

function requiredApprovalStagesForTarget(target: StageUnlockDecision["target"]): readonly ApprovalStage[] {
  if (target === "script_generation") {
    return ["research_brief"];
  }
  if (target === "storyboard_planning" || target === "storyboard_review" || target === "narration_generation" || target === "subtitle_generation") {
    return ["script"];
  }
  if (target === "render_package_preparation") {
    return ["research_brief", "script", "storyboard"];
  }
  return ["research_brief", "script", "storyboard", "render_package"];
}

function approvalBlockingIssue(
  code: ApprovalValidationIssue["code"],
  stage: ApprovalStage,
  target: StageUnlockDecision["target"]
): ApprovalValidationIssue {
  return {
    code,
    stage,
    message: `Current ${stage} approval is required before ${target}.`
  };
}

async function markWorkspaceStagesStale(
  dependencies: ApprovalWorkflowServiceDependencies,
  projectId: string,
  staleStages: readonly string[],
  issue: { readonly code: string; readonly message: string }
): Promise<
  | {
      readonly status: "dependency-missing";
      readonly dependency: "workspace.updateStageStatus";
    }
  | {
      readonly status: "dependency-failed";
      readonly dependency: "workspace.updateStageStatus";
      readonly message: string;
    }
  | undefined
> {
  if (dependencies.workspace.updateStageStatus === undefined) {
    return {
      status: "dependency-missing",
      dependency: "workspace.updateStageStatus"
    };
  }

  for (const stageId of staleStages) {
    try {
      await dependencies.workspace.updateStageStatus({
        projectId,
        stageId,
        status: "stale",
        issue
      });
    } catch (error) {
      return {
        status: "dependency-failed",
        dependency: "workspace.updateStageStatus",
        message: error instanceof Error ? error.message : "workspace.updateStageStatus failed"
      };
    }
  }

  return undefined;
}

function approvalMetadataFromRecord(record: ApprovalRecord): ApprovalArtifactMetadata {
  return {
    stage: record.stage,
    artifactId: record.artifactId,
    artifactVersion: record.artifactVersion,
    artifactHash: record.artifactHash
  };
}

function notImplemented(operation: string): ApprovalOperationNotImplementedResult {
  return {
    status: "not-implemented",
    operation
  };
}

function isNodeError(error: unknown): error is NodeJS.ErrnoException {
  return error instanceof Error && "code" in error;
}
