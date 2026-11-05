/**
 * Pure operator-facing presentation for render-package and render-attempt
 * lifecycle state. This module owns labels and action eligibility only; it
 * does not perform mutations, infer domain validity, or persist workflow data.
 */
export { presentQualityOutput } from "../production-workflow/quality-output-presentation.js";
export { presentQualityReport } from "../production-workflow/quality-report-presentation.js";

export type PackagePresentationActionId =
  | "request"
  | "status"
  | "instructions"
  | "import"
  | "approve";

export interface PackageLifecyclePresentationInput {
  readonly preparedRequestAvailable: boolean;
  readonly inputPreparationRequired?: boolean;
  readonly taskId?: string;
  readonly taskStatus?: string;
  readonly packageReady?: boolean;
  readonly packageApproved?: boolean;
  /** Inspection uncertainty qualifies guidance, unless real domain recovery is known. */
  readonly readinessInspection?: "checking" | "unavailable";
  readonly domainRecoveryRequired?: boolean;
}

export interface PackagePresentationAction {
  readonly id: PackagePresentationActionId;
  readonly label: string;
  readonly enabled: boolean;
  readonly primary: boolean;
  readonly unmetPrerequisites: readonly string[];
}

export interface PackageLifecyclePresentation {
  readonly currentStep: string;
  readonly actions: readonly PackagePresentationAction[];
}

/** Derives one primary package action and honest prerequisites for every control. */
export function presentPackageLifecycle(input: PackageLifecyclePresentationInput): PackageLifecyclePresentation {
  const primaryAction = packagePrimaryAction(input);
  return {
    currentStep: packageCurrentStep(input),
    actions: [
      packageAction("request", input.inputPreparationRequired ? "Prepare inputs and request external authoring" : "Request render package", primaryAction, requestPrerequisites(input)),
      packageAction("status", "Refresh package task status", primaryAction, selectedTaskPrerequisites(input)),
      packageAction(
        "instructions",
        !inspectionUncertain(input) && (input.taskStatus === "recovery-required" || input.taskStatus === "failed" || input.taskStatus === "imported")
          ? "Generate rerun instructions"
          : "Get external authoring instructions",
        primaryAction,
        selectedTaskPrerequisites(input)
      ),
      packageAction("import", "Import render package", primaryAction, importPrerequisites(input)),
      packageAction("approve", "Approve current render package", primaryAction, approvalPrerequisites(input))
    ]
  };
}

function packagePrimaryAction(input: PackageLifecyclePresentationInput): PackagePresentationActionId | undefined {
  if (inspectionUncertain(input)) return undefined;
  if (input.packageApproved) return undefined;
  if (input.packageReady) return "approve";
  if (input.taskStatus === "recovery-required" || input.taskStatus === "failed" || input.taskStatus === "imported") {
    return "instructions";
  }
  if (input.taskStatus === "running") return "import";
  if (input.taskId !== undefined) return "instructions";
  return input.preparedRequestAvailable ? "request" : undefined;
}

function packageCurrentStep(input: PackageLifecyclePresentationInput): string {
  if (inspectionUncertain(input)) return input.readinessInspection === "checking" ? "Checking render readiness" : "Readiness check unavailable";
  if (input.packageApproved) return "Render package approved";
  if (input.packageReady) return "Approve current render package";
  if (input.taskStatus === "recovery-required" || input.taskStatus === "failed" || input.taskStatus === "imported") {
    return "Recover render package authoring";
  }
  if (input.taskStatus === "running") return "Import authored render package";
  if (input.taskId !== undefined) return "Author render package externally";
  return "Prepare render package request";
}

function packageAction(
  id: PackagePresentationActionId,
  label: string,
  primaryAction: PackagePresentationActionId | undefined,
  unmetPrerequisites: readonly string[]
): PackagePresentationAction {
  return {
    id,
    label,
    enabled: unmetPrerequisites.length === 0,
    primary: id === primaryAction,
    unmetPrerequisites
  };
}

function requestPrerequisites(input: PackageLifecyclePresentationInput): readonly string[] {
  return input.preparedRequestAvailable ? [] : ["Prepare the backend render package request."];
}

function selectedTaskPrerequisites(input: PackageLifecyclePresentationInput): readonly string[] {
  return input.taskId === undefined ? ["Select a render package handoff."] : [];
}

function importPrerequisites(input: PackageLifecyclePresentationInput): readonly string[] {
  return [
    ...(input.taskId === undefined ? ["Select a render package handoff."] : []),
    ...(input.preparedRequestAvailable ? [] : ["Prepare the backend render package request."])
  ];
}

function approvalPrerequisites(input: PackageLifecyclePresentationInput): readonly string[] {
  if (inspectionUncertain(input)) return [input.readinessInspection === "checking" ? "Wait for the current readiness check." : "Retry the readiness check before approving."];
  return input.packageReady
    ? []
    : ["Import a current render package.", "Resolve render package readiness issues."];
}

function inspectionUncertain(input: PackageLifecyclePresentationInput): boolean {
  return input.readinessInspection !== undefined && !input.domainRecoveryRequired;
}

export interface RenderAttemptPresentationInput {
  readonly status: string;
  readonly attemptId?: string;
  readonly stage?: string;
  readonly lastStage?: string;
  readonly completedAt?: string;
  readonly outputRef?: string;
  readonly recoveryMessage?: string;
  readonly blockingIssueCodes?: readonly string[];
}

export interface RenderAttemptPresentation {
  readonly label: string;
  readonly active: boolean;
  readonly attemptId?: string;
  readonly currentStage?: string;
  readonly diagnosticLastStage?: string;
  readonly completedAt?: string;
  readonly outputRef?: string;
  readonly recoveryMessage?: string;
}

const activeAttemptStatuses = new Set(["queued", "preparing", "rendering", "inspecting", "promoting"]);

/** Separates live render progress from terminal outcome and recovery evidence. */
export function presentRenderAttempt(input: RenderAttemptPresentationInput): RenderAttemptPresentation {
  const active = activeAttemptStatuses.has(input.status);
  const interrupted = input.status === "cancelled" || input.blockingIssueCodes?.includes("render-attempt-interrupted") === true;
  return {
    label: renderAttemptLabel(input.status, interrupted),
    active,
    ...(input.attemptId === undefined ? {} : { attemptId: input.attemptId }),
    ...(active ? { currentStage: input.status === "queued" ? "Queued" : formatLifecycleValue(input.stage ?? input.status) } : {}),
    ...(!active && input.lastStage !== undefined ? { diagnosticLastStage: formatLifecycleValue(input.lastStage) } : {}),
    ...(input.completedAt === undefined ? {} : { completedAt: input.completedAt }),
    ...(input.outputRef === undefined ? {} : { outputRef: input.outputRef }),
    ...(input.recoveryMessage === undefined ? {} : { recoveryMessage: input.recoveryMessage })
  };
}

function renderAttemptLabel(status: string, interrupted: boolean): string {
  if (status === "succeeded") return "Render complete";
  if (interrupted) return "Render interrupted";
  if (status === "failed" || status === "blocked") return "Render failed";
  if (status === "queued") return "Render queued";
  if (activeAttemptStatuses.has(status)) return "Render in progress";
  return "No render attempt";
}

function formatLifecycleValue(value: string): string {
  return value
    .split("-")
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
    .join(" ");
}
