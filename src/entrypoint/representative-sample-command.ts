/**
 * Scriptable representative-sample orchestration over the public production
 * workflow facade. Domain services retain validation, persistence, process,
 * and artifact ownership; this boundary only sequences exact returned IDs.
 */
import type {
  ProductionWorkflowIssue,
  ProductionWorkflowReadModel,
  ProductionWorkflowResource,
  ProductionWorkflowService
} from "../production-workflow/production-workflow-service.js";

export interface RepresentativeSampleCommandResult {
  readonly ok: boolean;
  readonly code: string;
  readonly data?: unknown;
}

export interface RepresentativeSampleCommandInput {
  readonly workflow: ProductionWorkflowService;
  readonly projectId: string;
  readonly packageOutputRefs?: readonly string[];
  readonly approver?: string;
  readonly maximumPolls?: number;
  readonly wait?: () => Promise<void>;
}

const defaultPackageOutputRefs = ["render-package/manifest.json", "render-package/report.md"] as const;

/** Runs the pinned sample through request/import/approval/render/assessment. */
export async function runRepresentativeSampleCommand(
  input?: RepresentativeSampleCommandInput
): Promise<RepresentativeSampleCommandResult> {
  if (input === undefined) return { ok: false, code: "command-not-provided" };
  const maximumPolls = input.maximumPolls ?? 120;
  const wait = input.wait ?? (() => new Promise((resolve) => setTimeout(resolve, 1_000)));

  const initial = await input.workflow.read({ projectId: input.projectId });
  if (initial.packageRequest.state !== "available") {
    return resourceBlocked("package-request", initial.packageRequest);
  }

  const created = await input.workflow.createPackageRequest({
    projectId: input.projectId,
    request: initial.packageRequest.value
  });
  const taskId = nestedString(created, ["request", "taskId"]) ?? nestedString(created, ["taskStatus", "taskId"]);
  if (recordStatus(created) !== "created" || taskId === undefined) {
    return mutationBlocked("package-request", created);
  }

  const imported = await input.workflow.importPackageOutput({
    projectId: input.projectId,
    taskId,
    outputRefs: input.packageOutputRefs ?? defaultPackageOutputRefs
  });
  if (recordStatus(imported) !== "imported") return mutationBlocked("package-import", imported);

  const importedState = await input.workflow.read({ projectId: input.projectId, packageTaskId: taskId });
  if (importedState.packagePreview.state !== "available") {
    return resourceBlocked("package-preview", importedState.packagePreview);
  }
  if (importedState.packageReadiness.state !== "available") {
    return resourceBlocked("package-readiness", importedState.packageReadiness);
  }
  const preview = importedState.packagePreview.value;
  if (preview.status !== "active") {
    return blocked("package-preview", [{ code: "sample-package-not-active", message: "The imported sample package is not active." }]);
  }

  const approved = await input.workflow.approvePackage({
    projectId: input.projectId,
    packageVersion: preview.identity.packageVersion,
    packageHash: preview.identity.packageHash,
    approver: input.approver ?? "representative-sample-command",
    notes: "Pinned representative sample package."
  });
  if (recordStatus(approved) !== "approved") return mutationBlocked("package-approval", approved);

  const render = await input.workflow.startRender({ projectId: input.projectId });
  const renderStatus = recordStatus(render);
  const attemptId = nestedString(render, ["attempt", "attemptId"]);
  if ((renderStatus !== "started" && renderStatus !== "active-attempt") || attemptId === undefined) {
    return mutationBlocked("technical-render", render);
  }

  const outputResult = await pollForOutput(input.workflow, input.projectId, maximumPolls, wait);
  if (outputResult.status === "blocked") return blocked("technical-render", outputResult.issues);

  const assessment = await input.workflow.startAssessment({ projectId: input.projectId, outputHash: outputResult.outputHash });
  const assessmentStatus = recordStatus(assessment);
  const assessmentId = nestedString(assessment, ["assessment", "assessmentId"]);
  if ((assessmentStatus !== "started" && assessmentStatus !== "active-assessment") || assessmentId === undefined) {
    return mutationBlocked("quality-assessment", assessment);
  }

  const assessmentResult = await pollForAssessment(
    input.workflow,
    input.projectId,
    assessmentId,
    maximumPolls,
    wait
  );
  if (assessmentResult.status === "blocked") return blocked("quality-assessment", assessmentResult.issues);

  return {
    ok: true,
    code: "representative-sample-assessed",
    data: {
      projectId: input.projectId,
      taskId,
      packageVersion: preview.identity.packageVersion,
      packageHash: preview.identity.packageHash,
      attemptId,
      outputHash: outputResult.outputHash,
      assessmentId,
      assessmentStatus: assessmentResult.assessmentStatus
    }
  };
}

async function pollForOutput(
  workflow: ProductionWorkflowService,
  projectId: string,
  maximumPolls: number,
  wait: () => Promise<void>
): Promise<{ readonly status: "ready"; readonly outputHash: string } | { readonly status: "blocked"; readonly issues: readonly ProductionWorkflowIssue[] }> {
  for (let poll = 0; poll < maximumPolls; poll += 1) {
    const model = await workflow.read({ projectId });
    if (model.technicalRender.state === "blocked" || model.technicalRender.state === "unavailable") {
      return { status: "blocked", issues: resourceIssues(model.technicalRender) };
    }
    if (model.technicalRender.state === "available") {
      const output = model.technicalRender.value.outputs.find((candidate) =>
        typeof candidate.outputHash === "string" && candidate.outputHash.length > 0
      );
      if (output?.outputHash !== undefined) return { status: "ready", outputHash: output.outputHash };
    }
    if (poll + 1 < maximumPolls) await wait();
  }
  return { status: "blocked", issues: [{ code: "sample-render-timeout", message: "The sample render did not publish a technical output before the polling limit." }] };
}

async function pollForAssessment(
  workflow: ProductionWorkflowService,
  projectId: string,
  assessmentId: string,
  maximumPolls: number,
  wait: () => Promise<void>
): Promise<
  | { readonly status: "ready"; readonly assessmentStatus: "succeeded" }
  | { readonly status: "blocked"; readonly issues: readonly ProductionWorkflowIssue[] }
> {
  for (let poll = 0; poll < maximumPolls; poll += 1) {
    const result = await workflow.readAssessment({ projectId, assessmentId });
    if (recordStatus(result) === "found") {
      const status = nestedString(result, ["value", "status"]);
      if (status === "succeeded") return { status: "ready", assessmentStatus: status };
      if (status === "failed" || status === "interrupted") {
        const unknownResult: unknown = result;
        const value = isRecord(unknownResult) ? unknownResult.value : undefined;
        const detailedIssues = issuesFromUnknown(value);
        return {
          status: "blocked",
          issues: detailedIssues[0]?.code === "sample-workflow-blocked"
            ? [{ code: `sample-assessment-${status}`, message: `The sample assessment ended as ${status}.` }]
            : detailedIssues
        };
      }
    } else if (recordStatus(result) === "recovery" || recordStatus(result) === "blocked" || recordStatus(result) === "stale" || recordStatus(result) === "unavailable") {
      return { status: "blocked", issues: issuesFromUnknown(result) };
    }
    if (poll + 1 < maximumPolls) await wait();
  }
  return { status: "blocked", issues: [{ code: "sample-assessment-timeout", message: "The sample assessment did not finish before the polling limit." }] };
}

function resourceBlocked(stage: string, resource: ProductionWorkflowResource<unknown>): RepresentativeSampleCommandResult {
  return blocked(stage, resourceIssues(resource));
}

function mutationBlocked(stage: string, value: unknown): RepresentativeSampleCommandResult {
  return blocked(stage, issuesFromUnknown(value));
}

function blocked(stage: string, issues: readonly ProductionWorkflowIssue[]): RepresentativeSampleCommandResult {
  return { ok: false, code: "representative-sample-prerequisite-blocked", data: { stage, issues } };
}

function resourceIssues(resource: ProductionWorkflowResource<unknown>): readonly ProductionWorkflowIssue[] {
  if (resource.state === "blocked") return resource.issues;
  if (resource.state === "unavailable") return [{ code: resource.code, message: resource.message }];
  if (resource.state === "empty") return [{ code: "sample-resource-empty", message: resource.message }];
  return [];
}

function issuesFromUnknown(value: unknown): readonly ProductionWorkflowIssue[] {
  if (isRecord(value) && Array.isArray(value.issues)) {
    return value.issues.map((candidate) => isRecord(candidate)
      ? {
          code: typeof candidate.code === "string" ? candidate.code : "sample-workflow-blocked",
          message: typeof candidate.message === "string" ? candidate.message : "The representative sample workflow is blocked."
        }
      : { code: "sample-workflow-blocked", message: "The representative sample workflow is blocked." });
  }
  if (isRecord(value) && typeof value.message === "string") {
    return [{ code: typeof value.code === "string" ? value.code : recordStatus(value) ?? "sample-workflow-blocked", message: value.message }];
  }
  return [{ code: recordStatus(value) ?? "sample-workflow-blocked", message: "The representative sample workflow is blocked." }];
}

function nestedString(value: unknown, path: readonly string[]): string | undefined {
  let current = value;
  for (const segment of path) {
    if (!isRecord(current)) return undefined;
    current = current[segment];
  }
  return typeof current === "string" && current.length > 0 ? current : undefined;
}

function recordStatus(value: unknown): string | undefined {
  return isRecord(value) && typeof value.status === "string" ? value.status : undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
