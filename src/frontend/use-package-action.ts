import { useEffect, useRef, useState } from "react";
import type { ShellApiClient } from "./api-client.js";
import type { ShellDashboardDto, ShellProductionPackageReadinessDto, ShellStageId } from "../shared/shell-contracts.js";
import { fullDashboardReadBudgetMs, inspectionWorkflowReadBudgetMs, ReadDeadlineError, readWithDeadline } from "./read-with-deadline.js";
import { workflowReadErrorMessage } from "./workflow-read-error.js";

export interface PackageActionIdentity {
  readonly packageId?: string;
  readonly packageVersion: number;
  readonly packageHash: string;
}

export interface PackageActionContext {
  readonly projectId?: string;
  readonly taskId?: string;
  readonly stageId: ShellStageId;
  readonly navigation: number;
  readonly packageIdentity?: PackageActionIdentity;
}

export interface PackageRefreshFailure {
  readonly check: string;
  readonly code: string;
  readonly message: string;
  readonly elapsedMs?: number;
  readonly budgetMs?: number;
}

/** Readable history for display only; never merged into current route resources. */
export interface PackageReadableEvidence {
  readonly preview?: Record<string, unknown>;
  readonly readiness?: Record<string, unknown>;
  readonly approval?: Record<string, unknown>;
}
type PackageEvidenceResources = Pick<ShellProductionPackageReadinessDto, "packagePreview" | "packageReadiness" | "packageApproval">;

/** A failed read may retain useful partial evidence; superseded work publishes nothing. */
export type PackageRefreshOutcome<T> =
  | { readonly status: "success"; readonly value: T }
  | { readonly status: "failed"; readonly failures: readonly PackageRefreshFailure[]; readonly value?: T }
  | { readonly status: "superseded" };

export interface PackageActionState {
  readonly generation: number;
  readonly projectId: string;
  readonly taskId?: string;
  readonly kind: "import" | "approve" | "inspect";
  readonly phase: "mutating" | "checking" | "refreshed" | "refresh-failed";
  /** Exact mutation-result identity, or the reviewed identity submitted for approval. */
  readonly identity?: PackageActionIdentity;
  readonly result?: unknown;
  readonly evidence?: PackageReadableEvidence;
  /** Task status observed after save; earlier authoring recovery may be obsolete. */
  readonly inspectedTaskStatus?: string;
  readonly readiness?: PackageRefreshOutcome<ShellProductionPackageReadinessDto>;
  readonly dashboard?: PackageRefreshOutcome<ShellDashboardDto>;
}

export type PackageMutationOutcome =
  | { readonly status: "saved" | "domain-failed"; readonly result: unknown }
  | { readonly status: "superseded" };

export type PackageMutationRunner = (
  kind: "import" | "approve",
  mutate: (isCurrent: () => boolean) => Promise<unknown>,
  reviewedIdentity?: PackageActionIdentity
) => Promise<PackageMutationOutcome>;

interface Owner {
  readonly generation: number;
  readonly context: PackageActionContext;
  readonly controller: AbortController;
  readGeneration: number;
  readStatus: "idle" | "checking" | "success" | "failed";
  evidence: PackageReadableEvidence;
  inspectedTaskStatus?: string;
  savedIdentity?: PackageActionIdentity;
  readinessCurrent: () => boolean;
  dashboardCurrent: () => boolean;
}

/**
 * Owns package-action feedback and two independent post-save reads. The backend
 * owns domain authority. Neither a saved result nor dashboard reconciliation
 * supplies preflight authority; only the narrow read publishes package resources.
 */
export function usePackageAction(input: {
  readonly apiClient: ShellApiClient;
  readonly context: PackageActionContext;
  readonly evidence?: PackageEvidenceResources;
  /** Joins the shell's read generations so generic refresh/polling can supersede this work. */
  readonly beginReadiness: () => () => boolean;
  readonly beginDashboard: () => () => boolean;
  readonly readinessGeneration: () => number;
  readonly onReadiness: (value: ShellProductionPackageReadinessDto, taskId?: string) => void;
  readonly onDashboard: (value: ShellDashboardDto, taskId?: string) => void;
  readonly errorMessage: (error: unknown) => string;
}): { readonly state?: PackageActionState; readonly run: PackageMutationRunner; readonly retry: () => Promise<void>; readonly authorityBlocked: boolean } {
  const current = useRef(input);
  current.current = input;
  const sequence = useRef(0);
  const ownerRef = useRef<Owner | undefined>(undefined);
  const [state, setState] = useState<PackageActionState>();
  const pendingMutations = useRef(new Map<string, number>());
  const settledAtRead = useRef(new Map<string, number>());
  const [, mutationSettled] = useState(0);
  const { projectId, taskId, stageId, navigation } = input.context;
  useEffect(() => () => { ownerRef.current?.controller.abort(); }, [projectId, taskId, stageId, navigation, input.apiClient]);

  function owns(owner: Owner): boolean {
    const latest = current.current.context;
    return ownerRef.current === owner && !owner.controller.signal.aborted
      && latest.projectId === owner.context.projectId && latest.taskId === owner.context.taskId
      && latest.stageId === owner.context.stageId && latest.navigation === owner.context.navigation
      // Unavailable refresh evidence cannot undo a saved action. An explicitly
      // different readable identity supersedes it; absence confers no authority.
      && (latest.packageIdentity === undefined || identityKey(latest.packageIdentity) === identityKey(owner.context.packageIdentity)
        || owner.savedIdentity !== undefined && identityKey(latest.packageIdentity) === identityKey(owner.savedIdentity));
  }

  function update(owner: Owner, patch: Partial<PackageActionState>): void {
    if (owns(owner)) setState(previous => previous?.generation === owner.generation && owns(owner) ? { ...previous, ...patch } : previous);
  }

  async function readReadiness(owner: Owner, signal: AbortSignal): Promise<PackageRefreshOutcome<ShellProductionPackageReadinessDto>> {
    try {
      const value = await readWithDeadline(requestSignal => current.current.apiClient.readProductionPackageReadiness(
        owner.context.projectId!, owner.context.taskId, { signal: requestSignal }), signal, inspectionWorkflowReadBudgetMs);
      if (!owns(owner) || signal.aborted) return { status: "superseded" };
      if (value.projectId !== owner.context.projectId) return { status: "failed", failures: [{ check: "package-readiness", code: "project-mismatch", message: "Readiness belongs to another project. Refresh the current project." }] };
      const failures = readinessFailures(value);
      return failures.length ? { status: "failed", value, failures } : { status: "success", value };
    } catch (error) {
      return owns(owner) && !signal.aborted
        ? { status: "failed", failures: [readFailure("package-readiness", error)] } : { status: "superseded" };
    }
  }

  async function refresh(owner: Owner): Promise<void> {
    const generation = ++owner.readGeneration;
    owner.readinessCurrent = current.current.beginReadiness();
    owner.readStatus = "checking";
    const outcome = await readReadiness(owner, owner.controller.signal);
    if (!owns(owner) || !owner.readinessCurrent() || generation !== owner.readGeneration || outcome.status === "superseded") return;
    owner.readStatus = outcome.status;
    owner.evidence = retainEvidence(outcome.value, owner.evidence);
    if (outcome.value?.packageHandoff.state === "available" && record(outcome.value.packageHandoff.value)
      && typeof outcome.value.packageHandoff.value.status === "string") owner.inspectedTaskStatus = outcome.value.packageHandoff.value.status;
    if (outcome.value !== undefined) current.current.onReadiness(outcome.value, owner.context.taskId);
    update(owner, { phase: outcome.status === "success" ? "refreshed" : "refresh-failed", readiness: outcome, evidence: owner.evidence, inspectedTaskStatus: owner.inspectedTaskStatus });
  }

  async function retry(): Promise<void> {
    let owner = ownerRef.current;
    if (owner && owns(owner) && owner.readinessCurrent()) {
      if (owner.readStatus !== "failed") return;
      update(owner, { phase: "checking" });
    } else {
      const context = current.current.context;
      if (context.projectId === undefined) return;
      owner?.controller.abort();
      owner = { generation: ++sequence.current, context, controller: new AbortController(),
        readGeneration: 0, readStatus: "idle", evidence: retainEvidence(current.current.evidence),
        readinessCurrent: current.current.beginReadiness(), dashboardCurrent: () => false };
      ownerRef.current = owner;
      setState({ generation: owner.generation, projectId: context.projectId, taskId: context.taskId,
        kind: "inspect", phase: "checking", evidence: owner.evidence });
    }
    // Only this narrow read is retried. The saved mutation and independent
    // dashboard reconciliation keep their original ownership and result.
    await refresh(owner);
  }

  async function reconcile(owner: Owner): Promise<PackageRefreshOutcome<ShellDashboardDto>> {
    let outcome: PackageRefreshOutcome<ShellDashboardDto>;
    try {
      const value = await readWithDeadline(signal => current.current.apiClient.openProject(owner.context.projectId!, { signal }),
        owner.controller.signal, fullDashboardReadBudgetMs);
      if (!owns(owner) || !owner.dashboardCurrent()) return { status: "superseded" };
      if (value.project.projectId !== owner.context.projectId) outcome = { status: "failed", failures: [{ check: "dashboard", code: "project-mismatch", message: "Dashboard belongs to another project." }] };
      else {
        current.current.onDashboard(value, owner.context.taskId);
        outcome = { status: "success", value };
      }
    } catch (error) {
      outcome = owns(owner) && owner.dashboardCurrent()
        ? { status: "failed", failures: [readFailure("dashboard", error)] } : { status: "superseded" };
    }
    update(owner, { dashboard: outcome });
    return outcome;
  }

  function readFailure(check: string, error: unknown): PackageRefreshFailure {
    return error instanceof ReadDeadlineError
      ? { check, code: "browser-deadline", message: workflowReadErrorMessage(error) }
      : { check, code: "read-failed", message: current.current.errorMessage(error) };
  }

  const run: PackageMutationRunner = async (kind, mutate, reviewedIdentity) => {
    const context = current.current.context;
    if (context.projectId === undefined) return { status: "superseded" };
    ownerRef.current?.controller.abort();
    const owner: Owner = { generation: ++sequence.current, context, controller: new AbortController(),
      readGeneration: 0, readStatus: "idle", evidence: retainEvidence(current.current.evidence),
      readinessCurrent: current.current.beginReadiness(), dashboardCurrent: current.current.beginDashboard() };
    ownerRef.current = owner;
    pendingMutations.current.set(context.projectId, (pendingMutations.current.get(context.projectId) ?? 0) + 1);
    setState({ generation: owner.generation, projectId: context.projectId, taskId: context.taskId, kind, phase: "mutating", evidence: owner.evidence });
    let result: unknown;
    try { result = await mutate(() => owns(owner) && owner.readinessCurrent()); }
    catch (error) {
      if (!owns(owner) || !owner.readinessCurrent()) return { status: "superseded" };
      setState(undefined);
      throw error;
    } finally {
      pendingMutations.current.set(context.projectId, pendingMutations.current.get(context.projectId)! - 1);
      // A read begun before a mutation settled cannot establish post-mutation
      // authority, even when navigation or a generic refresh superseded feedback.
      settledAtRead.current.set(context.projectId, current.current.readinessGeneration());
      mutationSettled(revision => revision + 1);
    }
    if (!owns(owner) || !owner.readinessCurrent()) return { status: "superseded" };
    if (!record(result) || result.status !== (kind === "import" ? "imported" : "approved")) {
      setState(undefined);
      return { status: "domain-failed", result };
    }
    const imported = record(result.result) ? result.result : undefined;
    const renderPackage = imported && record(imported.renderPackage) ? imported.renderPackage : undefined;
    const approval = record(result.approval) ? result.approval : undefined;
    // Import may replace the displayed package. Its identity comes only from the
    // activated result, never from the preview that happened to precede import.
    owner.savedIdentity = kind === "import" ? readIdentity(renderPackage?.identity)
      : approval && typeof approval.artifactVersion === "number" && typeof approval.artifactHash === "string"
        ? { ...reviewedIdentity, packageVersion: approval.artifactVersion, packageHash: approval.artifactHash }
        : reviewedIdentity;
    if (kind === "approve" && approval) owner.evidence = { ...owner.evidence, approval: { status: "saved", approval } };
    setState({ generation: owner.generation, projectId: context.projectId, taskId: context.taskId,
      kind, phase: "checking", result, identity: owner.savedIdentity, evidence: owner.evidence });
    void refresh(owner);
    void reconcile(owner);
    return { status: "saved", result };
  };

  const authorityBlocked = projectId !== undefined && ((pendingMutations.current.get(projectId) ?? 0) > 0
    || (settledAtRead.current.get(projectId) ?? -1) >= input.readinessGeneration());
  return { state: ownerRef.current && owns(ownerRef.current) && ownerRef.current.readinessCurrent() ? state : undefined, run, retry, authorityBlocked };
}

function retainEvidence(value?: PackageEvidenceResources, previous: PackageReadableEvidence = {}): PackageReadableEvidence {
  function readable(resource: PackageEvidenceResources[keyof PackageEvidenceResources] | undefined): Record<string, unknown> | undefined {
    return resource && (resource.state === "available" || resource.state === "blocked") && record(resource.value) ? resource.value : undefined;
  }
  return { preview: readable(value?.packagePreview) ?? previous.preview,
    readiness: readable(value?.packageReadiness) ?? previous.readiness,
    approval: readable(value?.packageApproval) ?? previous.approval };
}

function identityKey(value?: PackageActionIdentity): string {
  return value ? JSON.stringify([value.packageId, value.packageVersion, value.packageHash]) : "";
}

function readIdentity(value: unknown): PackageActionIdentity | undefined {
  return record(value) && typeof value.packageVersion === "number" && typeof value.packageHash === "string"
    ? { packageVersion: value.packageVersion, packageHash: value.packageHash, ...(typeof value.packageId === "string" ? { packageId: value.packageId } : {}) } : undefined;
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readinessFailures(value: ShellProductionPackageReadinessDto): readonly PackageRefreshFailure[] {
  const failures: PackageRefreshFailure[] = [];
  for (const key of ["packageHandoffs", "packageHandoff", "packagePreview", "packageReadiness", "packageApproval"] as const) {
    const resource = value[key];
    if (resource.state === "unavailable") failures.push({ check: resource.check ?? key, code: resource.code, message: resource.message, elapsedMs: resource.elapsedMs, budgetMs: resource.budgetMs });
  }
  const preflight = value.render.preflight;
  if (preflight.state === "unavailable") failures.push({ check: preflight.check ?? "preflight", code: preflight.code, message: preflight.message, elapsedMs: preflight.elapsedMs, budgetMs: preflight.budgetMs });
  else for (const issue of preflight.data.blockingIssues) {
    if (issue.code.startsWith("inspection-")) failures.push({ check: issue.check ?? "preflight", code: issue.code, message: issue.message, elapsedMs: issue.elapsedMs, budgetMs: issue.budgetMs });
  }
  return failures;
}
