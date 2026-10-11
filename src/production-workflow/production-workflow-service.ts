/**
 * Production workflow orchestration.
 *
 * This facade composes public domain reads into independently recoverable
 * resources, revalidates and prepares explicit package requests, and delegates
 * other mutations to their owning services. It owns no domain validation, persistence, process execution, or
 * project file access.
 */
import type {
  AgentHandoffTaskDiscoveryIssue,
  AgentHandoffTaskInput,
  AgentHandoffTaskSummary,
  AgentSkillHandoffService,
  CreateAgentHandoffTaskInput,
  ImportAgentHandoffOutputInput
} from "../agent-handoff/agent-skill-handoff-service.js";
import type { ApprovalWorkflowService } from "../approvals/approval-workflow-service.js";
import type { AssetRightsRegistryService } from "../assets/asset-rights-registry-service.js";
import type { VisualMaterializationService } from "../visual-materialization/visual-materialization-service.js";
import type { ProductionPackagePreparationIssue } from "./production-package-preparation-inspector.js";
import { serializeAgentHandoffArtifact } from "../agent-handoff/agent-handoff-artifact.js";
import { parseRenderPackageVisualAuthorization } from "./render-package-visual-authorization.js";
import type {
  PublishCandidateQualityReport,
  PublishCandidateQualityService,
  QualityEvidenceRepository,
  QualityReviewDecision,
  ReadQualityCandidateClassificationResult,
  AcceptQualityFrameBaselineInput,
  SubmitQualityReviewDecisionInput
} from "../quality/index.js";
import type { RenderPackageReadinessResult, RenderPackageService, RenderPackageStateResult } from "../render-package/index.js";
import type { RenderOutputDiscoveryResult, RenderOutputSummary } from "../render/index.js";
import type { StoryboardRendererService } from "../render/storyboard-renderer-service.js";
import type {
  ProductionPackageRequest,
  ProductionPackagePreparationSummary,
  ProductionPackageRequestBuilder
} from "./production-package-request-builder.js";

export interface ProductionWorkflowIssue extends ProductionPackagePreparationIssue {}

export type ProductionPackageRequestResource = ProductionWorkflowResource<ProductionPackageRequest> & {
  readonly preparation?: ProductionPackagePreparationSummary;
};

export type ProductionWorkflowResource<T> =
  | { readonly state: "available"; readonly value: T }
  | { readonly state: "blocked"; readonly issues: readonly ProductionWorkflowIssue[]; readonly value?: T }
  | { readonly state: "empty"; readonly message: string }
  | { readonly state: "unavailable"; readonly code: string; readonly message: string };

export interface ProductionWorkflowReviewResource {
  readonly classification: ReadQualityCandidateClassificationResult;
  readonly decisions: readonly QualityReviewDecision[];
}

/** How the aggregate resolved the render-package handoff selected for this read. */
export type ProductionPackageHandoffSelection =
  | { readonly state: "none" }
  | { readonly state: "explicit"; readonly taskId: string }
  | { readonly state: "recommended"; readonly taskId: string };

/** Validated render-package choices and safe diagnostics from durable discovery. */
export interface ProductionPackageHandoffCollection {
  readonly tasks: readonly AgentHandoffTaskSummary[];
  readonly issues: readonly AgentHandoffTaskDiscoveryIssue[];
  readonly selection: ProductionPackageHandoffSelection;
}

export interface ProductionWorkflowReadModel {
  readonly projectId: string;
  readonly packageRequest: ProductionPackageRequestResource;
  readonly packageHandoffs: ProductionWorkflowResource<ProductionPackageHandoffCollection>;
  readonly packageHandoff: ProductionWorkflowResource<unknown>;
  readonly packagePreview: ProductionWorkflowResource<RenderPackageStateResult>;
  readonly packageReadiness: ProductionWorkflowResource<RenderPackageReadinessResult>;
  readonly packageApproval: ProductionWorkflowResource<unknown>;
  readonly technicalRender: ProductionWorkflowResource<RenderOutputDiscoveryResult>;
  readonly qualityReport: ProductionWorkflowResource<PublishCandidateQualityReport>;
  readonly frames: ProductionWorkflowResource<PublishCandidateQualityReport["representativeFrames"]>;
  readonly review: ProductionWorkflowResource<ProductionWorkflowReviewResource>;
}

export interface ProductionWorkflowReadInput {
  readonly projectId: string;
  readonly packageTaskId?: string;
}

export type CreateProductionPackageRequestInput = Omit<CreateAgentHandoffTaskInput, "request"> & {
  readonly request: CreateAgentHandoffTaskInput["request"] & { readonly taskKind: "render-package" };
};

export interface ApproveProductionPackageInput {
  readonly projectId: string;
  readonly packageVersion: number;
  readonly packageHash: string;
  readonly approver: string;
  readonly notes?: string;
}

export interface ProductionWorkflowUnavailableMutation {
  readonly status: "unavailable";
  readonly code: "production-workflow-dependency-unavailable";
  readonly message: string;
}

export type ProductionWorkflowMutationResult<T> = T | ProductionWorkflowUnavailableMutation;

/** Creation failures are actionable refresh/recovery results; prior tasks are never upgraded. */
export type CreateProductionPackageRequestResult = ProductionWorkflowMutationResult<Awaited<ReturnType<AgentSkillHandoffService["createTaskRequest"]>>> |
  { readonly status: "blocked" | "conflict"; readonly issues: readonly ProductionPackagePreparationIssue[] };

export interface ProductionWorkflowServiceDependencies {
  readonly packageRequests?: Pick<ProductionPackageRequestBuilder, "prepare">;
  readonly assets?: Pick<AssetRightsRegistryService, "ensureAssetRegistry">;
  readonly materialization?: Pick<VisualMaterializationService, "prepareForAuthoring">;
  readonly handoffs?: Partial<Pick<AgentSkillHandoffService,
    "createTaskRequest" | "listTasks" | "readTaskStatus" | "importTaskOutput" | "generateRerunInstruction"
  >>;
  readonly packages?: Partial<Pick<RenderPackageService, "readState" | "checkReadiness">>;
  readonly approvals?: Partial<Pick<ApprovalWorkflowService, "readApproval" | "approve">>;
  readonly renderer?: Partial<Pick<StoryboardRendererService, "discoverOutputs" | "readStatus" | "startRender">>;
  readonly quality?: Partial<Pick<
    PublishCandidateQualityService,
    "readCurrentReport" | "listReviewDecisions" | "readCandidateClassification" |
    "startAssessment" | "readAssessment" | "acceptFrameBaseline" | "listFrameBaselines" |
    "submitReviewDecision"
  >>;
  readonly qualityEvidence?: Partial<Pick<QualityEvidenceRepository, "readRepresentativeFrame">>;
}

export interface ProductionWorkflowService {
  readonly capability: "production-workflow";
  read(input: ProductionWorkflowReadInput): Promise<ProductionWorkflowReadModel>;
  createPackageRequest(input: CreateProductionPackageRequestInput): Promise<CreateProductionPackageRequestResult>;
  readPackageTaskStatus(input: AgentHandoffTaskInput): Promise<ProductionWorkflowMutationResult<Awaited<ReturnType<AgentSkillHandoffService["readTaskStatus"]>>>>;
  importPackageOutput(input: ImportAgentHandoffOutputInput): Promise<ProductionWorkflowMutationResult<Awaited<ReturnType<AgentSkillHandoffService["importTaskOutput"]>>>>;
  generatePackageRerun(input: AgentHandoffTaskInput): Promise<ProductionWorkflowMutationResult<Awaited<ReturnType<AgentSkillHandoffService["generateRerunInstruction"]>>>>;
  approvePackage(input: ApproveProductionPackageInput): Promise<ProductionWorkflowMutationResult<Awaited<ReturnType<ApprovalWorkflowService["approve"]>>>>;
  startRender(input: { readonly projectId: string }): Promise<ProductionWorkflowMutationResult<Awaited<ReturnType<StoryboardRendererService["startRender"]>>>>;
  startAssessment(input: { readonly projectId: string; readonly outputHash: string }): Promise<ProductionWorkflowMutationResult<Awaited<ReturnType<PublishCandidateQualityService["startAssessment"]>>>>;
  readAssessment(input: { readonly projectId: string; readonly assessmentId: string }): Promise<ProductionWorkflowMutationResult<Awaited<ReturnType<PublishCandidateQualityService["readAssessment"]>>>>;
  readRepresentativeFrame(input: { readonly projectId: string; readonly assessmentId: string; readonly frameId: string }): Promise<ProductionWorkflowMutationResult<Awaited<ReturnType<QualityEvidenceRepository["readRepresentativeFrame"]>>>>;
  acceptFrameBaseline(input: AcceptQualityFrameBaselineInput): Promise<ProductionWorkflowMutationResult<Awaited<ReturnType<PublishCandidateQualityService["acceptFrameBaseline"]>>>>;
  listFrameBaselines(input: { readonly projectId: string; readonly outputHash: string }): Promise<ProductionWorkflowMutationResult<Awaited<ReturnType<PublishCandidateQualityService["listFrameBaselines"]>>>>;
  submitReviewDecision(input: SubmitQualityReviewDecisionInput): Promise<ProductionWorkflowMutationResult<Awaited<ReturnType<PublishCandidateQualityService["submitReviewDecision"]>>>>;
  listReviewDecisions(input: { readonly projectId: string; readonly outputHash: string }): Promise<ProductionWorkflowMutationResult<Awaited<ReturnType<PublishCandidateQualityService["listReviewDecisions"]>>>>;
}

type ProductionWorkflowQualityResources = {
  readonly report: ProductionWorkflowReadModel["qualityReport"];
  readonly frames: ProductionWorkflowReadModel["frames"];
  readonly review: ProductionWorkflowReadModel["review"];
};

/** Creates the layout-free aggregate production workflow read boundary. */
export function createProductionWorkflowService(
  dependencies: ProductionWorkflowServiceDependencies
): ProductionWorkflowService {
  const preparingRequests = new Set<string>();
  return {
    capability: "production-workflow",
    async read(input) {
      const technicalRender = await readTechnicalRender(dependencies.renderer, input.projectId);
      const currentOutput = technicalRender.state === "available"
        ? technicalRender.value.outputs.find(hasOutputHash)
        : undefined;
      const packageHandoffs = await readPackageHandoffs(dependencies.handoffs, input);
      const packageTaskId = selectedPackageTaskId(packageHandoffs) ?? input.packageTaskId;
      const [packageRequest, packageHandoff, packagePreview, packageReadiness, packageApproval, quality] = await Promise.all([
        readPackageRequest(dependencies.packageRequests, input.projectId),
        readPackageHandoff(dependencies.handoffs, input, packageHandoffs, packageTaskId),
        readPackagePreview(dependencies.packages, input.projectId),
        readPackageReadiness(dependencies.packages, input.projectId),
        readPackageApproval(dependencies.approvals, input.projectId),
        readQualityResources(dependencies.quality, input.projectId, currentOutput)
      ]);
      return {
        projectId: input.projectId,
        packageRequest,
        packageHandoffs,
        packageHandoff,
        packagePreview,
        packageReadiness,
        packageApproval,
        technicalRender,
        qualityReport: quality.report,
        frames: quality.frames,
        review: quality.review
      };
    },
    async createPackageRequest(input) {
      if (dependencies.handoffs?.createTaskRequest === undefined) return unavailableMutation("Package handoff is not configured.");
      if (dependencies.packageRequests?.prepare === undefined || dependencies.assets?.ensureAssetRegistry === undefined || dependencies.materialization?.prepareForAuthoring === undefined) return unavailableMutation("Package preparation is not configured. Configure packageRequests, assets.ensureAssetRegistry and materialization.prepareForAuthoring in default startup, then refresh and retry.");
      if (preparingRequests.has(input.projectId)) return packageRequestConflict();
      preparingRequests.add(input.projectId);
      try {
        return await createPreparedPackageRequest(dependencies, structuredClone(input));
      } catch {
        return { status: "blocked", issues: [{ code: "package-preparation-failed", message: "Package preparation failed. Restore current inputs and preparation dependencies, refresh the request and retry; valid prepared records and prior tasks remain available.", recovery: "refresh-package-request" }] };
      } finally {
        preparingRequests.delete(input.projectId);
      }
    },
    async readPackageTaskStatus(input) {
      return mutate(dependencies.handoffs?.readTaskStatus, "Package handoff is not configured.", () =>
        dependencies.handoffs!.readTaskStatus!(input));
    },
    async importPackageOutput(input) {
      return mutate(dependencies.handoffs?.importTaskOutput, "Package import is not configured.", () =>
        dependencies.handoffs!.importTaskOutput!(input));
    },
    async generatePackageRerun(input) {
      return mutate(dependencies.handoffs?.generateRerunInstruction, "Package rerun guidance is not configured.", () =>
        dependencies.handoffs!.generateRerunInstruction!(input));
    },
    async approvePackage(input) {
      return mutate(dependencies.approvals?.approve, "Package approval is not configured.", () =>
        dependencies.approvals!.approve!({
          projectId: input.projectId,
          stage: "render_package",
          artifactVersion: input.packageVersion,
          artifactHash: input.packageHash,
          approver: input.approver,
          ...(input.notes === undefined ? {} : { notes: input.notes })
        }));
    },
    async startRender(input) {
      return mutate(dependencies.renderer?.startRender, "Technical rendering is not configured.", () =>
        dependencies.renderer!.startRender!(input));
    },
    async startAssessment(input) {
      return mutate(dependencies.quality?.startAssessment, "Quality assessment is not configured.", () =>
        dependencies.quality!.startAssessment!(input));
    },
    async readAssessment(input) {
      return mutate(dependencies.quality?.readAssessment, "Quality assessment reads are not configured.", () =>
        dependencies.quality!.readAssessment!(input));
    },
    async readRepresentativeFrame(input) {
      return mutate(dependencies.qualityEvidence?.readRepresentativeFrame, "Representative frame reads are not configured.", () =>
        dependencies.qualityEvidence!.readRepresentativeFrame!(input));
    },
    async acceptFrameBaseline(input) {
      return mutate(dependencies.quality?.acceptFrameBaseline, "Frame baseline review is not configured.", () =>
        dependencies.quality!.acceptFrameBaseline!(input));
    },
    async listFrameBaselines(input) {
      return mutate(dependencies.quality?.listFrameBaselines, "Frame baseline reads are not configured.", () =>
        dependencies.quality!.listFrameBaselines!(input));
    },
    async submitReviewDecision(input) {
      return mutate(dependencies.quality?.submitReviewDecision, "Publish review is not configured.", () =>
        dependencies.quality!.submitReviewDecision!(input));
    },
    async listReviewDecisions(input) {
      return mutate(dependencies.quality?.listReviewDecisions, "Publish review history is not configured.", () =>
        dependencies.quality!.listReviewDecisions!(input));
    }
  };
}

/** Revalidation and sequential preparation across public boundaries, not a cross-service transaction. */
async function createPreparedPackageRequest(
  dependencies: ProductionWorkflowServiceDependencies,
  input: CreateProductionPackageRequestInput
): Promise<CreateProductionPackageRequestResult> {
  const authorization = parseRenderPackageVisualAuthorization(input.request?.instructions);
  if (authorization === undefined || authorization.projectId !== input.projectId) return packageRequestConflict();
  const inspectInput = { projectId: input.projectId, operatorConstraints: authorization.operatorConstraints };
  const initial = await dependencies.packageRequests!.prepare(inspectInput);
  if (initial.status === "blocked") return initial;
  if (serializeAgentHandoffArtifact(initial.request) !== serializeAgentHandoffArtifact(input.request)) return packageRequestConflict();

  const registry = await dependencies.assets!.ensureAssetRegistry({ projectId: input.projectId });
  if (registry.status !== "ready") return { status: "blocked", issues: [{ code: "package-registry-preparation-failed", message: "Asset registry preparation failed. Inspect the current registry and workspace registration, restore valid evidence, then refresh and retry.", recovery: "inspect-registered-asset" }] };
  const ledger = await dependencies.materialization!.prepareForAuthoring({ projectId: input.projectId });
  if (ledger.status !== "saved" && ledger.status !== "unchanged") return { status: "blocked", issues: "issues" in ledger ? ledger.issues : [{ code: "package-materialization-preparation-failed", message: "Visual preparation failed. Restore current storyboard and workspace registration, then refresh and retry.", recovery: "retry-materialization-save" }] };

  const prepared = await dependencies.packageRequests!.prepare(inspectInput);
  if (prepared.status === "blocked") return prepared;
  if (prepared.preparation?.required !== false) return { status: "blocked", issues: [{ code: "package-preparation-incomplete", message: "Preparation did not register complete current ledger and registry evidence. Restore the domain registration boundaries, refresh and retry.", recovery: "restore-current-registration" }] };
  const currentAuthorization = parseRenderPackageVisualAuthorization(prepared.request.instructions);
  if (currentAuthorization === undefined) return packageRequestConflict();
  // Only newly prepared registry/ledger registrations may differ. Every prior
  // identity, approval and authorized requirement must still match.
  const priorIds = new Set(authorization.registrations.map((entry) => entry.artifactId));
  if (serializeAgentHandoffArtifact({ ...currentAuthorization, registrations: currentAuthorization.registrations.filter((entry) => priorIds.has(entry.artifactId)) }) !== serializeAgentHandoffArtifact(authorization)) return packageRequestConflict();
  const latest = await dependencies.packageRequests!.prepare(inspectInput);
  if (latest.status === "blocked") return latest;
  if (latest.preparation?.required !== false || serializeAgentHandoffArtifact(latest.request) !== serializeAgentHandoffArtifact(prepared.request)) return packageRequestConflict();
  return dependencies.handoffs!.createTaskRequest!({ projectId: input.projectId, request: latest.request });
}

function packageRequestConflict(): Extract<CreateProductionPackageRequestResult, { readonly status: "blocked" | "conflict" }> {
  return { status: "conflict", issues: [{ code: "package-request-conflict", message: "Current package inputs or bounded instructions differ from the submitted request. Refresh the production workflow and explicitly create a new prepared request; existing task history remains unchanged.", recovery: "refresh-package-request" }] };
}

async function readPackageHandoffs(
  handoffs: ProductionWorkflowServiceDependencies["handoffs"],
  input: ProductionWorkflowReadInput
): Promise<ProductionWorkflowResource<ProductionPackageHandoffCollection>> {
  if (handoffs?.listTasks === undefined) return unavailable("Package handoff discovery is not configured.");
  return safely("Package handoff discovery", async () => {
    const result = await handoffs.listTasks!({ projectId: input.projectId, taskKind: "render-package" });
    if (result.status !== "listed") {
      const code = "dependency" in result ? result.dependency : result.status;
      return blocked([{ code, message: "message" in result ? result.message : "Package handoff discovery is blocked." }]);
    }

    const recommended = result.tasks.find((task) => !task.resultAvailable) ?? result.tasks[0];
    const selection: ProductionPackageHandoffSelection = input.packageTaskId !== undefined
      ? { state: "explicit", taskId: input.packageTaskId }
      : recommended === undefined
        ? { state: "none" }
        : { state: "recommended", taskId: recommended.taskId };
    const collection: ProductionPackageHandoffCollection = {
      tasks: result.tasks,
      issues: result.issues,
      selection
    };
    return result.issues.length === 0
      ? available(collection)
      : blocked(result.issues.map(issueFromUnknown), collection);
  });
}

async function readPackageRequest(
  packageRequests: ProductionWorkflowServiceDependencies["packageRequests"],
  projectId: string
): Promise<ProductionPackageRequestResource> {
  if (packageRequests?.prepare === undefined) {
    return {
      state: "unavailable",
      code: "production-package-request-unavailable",
      message: "Render-package request preparation is not configured."
    };
  }
  return safely("Render-package request preparation", async () => {
    const result = await packageRequests.prepare!({ projectId });
    return result.status === "ready" ? { ...available(result.request), ...(result.preparation === undefined ? {} : { preparation: result.preparation }) } : blocked(result.issues);
  });
}

async function readPackageHandoff(
  handoffs: ProductionWorkflowServiceDependencies["handoffs"],
  input: ProductionWorkflowReadInput,
  collection: ProductionWorkflowResource<ProductionPackageHandoffCollection>,
  packageTaskId: string | undefined
): Promise<ProductionWorkflowResource<unknown>> {
  if (handoffs?.readTaskStatus === undefined) return unavailable("Package handoff is not configured.");
  if (packageTaskId === undefined) return empty("No render-package handoff task has been selected.");
  if (input.packageTaskId !== undefined && collectionHasValue(collection) &&
      !collection.value.tasks.some((task) => task.taskId === input.packageTaskId)) {
    return blocked([{
      code: "package-handoff-task-not-found",
      message: "The selected render-package handoff task was not found."
    }]);
  }
  return safely("Package handoff", async () => {
    const result = await handoffs.readTaskStatus!({ projectId: input.projectId, taskId: packageTaskId });
    if (result.status === "read") return available(result.taskStatus);
    if (result.status === "not-found") return empty("No render-package handoff task status exists.");
    if (result.status === "dependency-missing") return unavailable("Package handoff is not configured.");
    return blocked(issuesFrom(result));
  });
}

function selectedPackageTaskId(
  collection: ProductionWorkflowResource<ProductionPackageHandoffCollection>
): string | undefined {
  if (!collectionHasValue(collection)) return undefined;
  return collection.value.selection.state === "none" ? undefined : collection.value.selection.taskId;
}

function collectionHasValue(
  collection: ProductionWorkflowResource<ProductionPackageHandoffCollection>
): collection is Extract<typeof collection, { readonly state: "available" }> |
  (Extract<typeof collection, { readonly state: "blocked" }> & { readonly value: ProductionPackageHandoffCollection }) {
  return "value" in collection && collection.value !== undefined;
}

async function readPackagePreview(
  packages: ProductionWorkflowServiceDependencies["packages"],
  projectId: string
): Promise<ProductionWorkflowResource<RenderPackageStateResult>> {
  if (packages?.readState === undefined) return unavailable("Package preview is not configured.");
  return safely("Package preview", async () => {
    const result = await packages.readState!({ projectId });
    if (result.status === "active") return available(result);
    if (result.status === "missing") return empty("No render package has been imported.");
    return blocked(issuesFrom(result), result);
  });
}

async function readPackageReadiness(
  packages: ProductionWorkflowServiceDependencies["packages"],
  projectId: string
): Promise<ProductionWorkflowResource<RenderPackageReadinessResult>> {
  if (packages?.checkReadiness === undefined) return unavailable("Package readiness is not configured.");
  return safely<RenderPackageReadinessResult>("Package readiness", async () => {
    const result = await packages.checkReadiness!({ projectId });
    return result.status === "ready"
      ? available(result)
      : blocked(result.issues.map(issueFromUnknown), result);
  });
}

async function readPackageApproval(
  approvals: ProductionWorkflowServiceDependencies["approvals"],
  projectId: string
): Promise<ProductionWorkflowResource<unknown>> {
  if (approvals?.readApproval === undefined) return unavailable("Package approval is not configured.");
  return safely("Package approval", async () => {
    const result = await approvals.readApproval!({ projectId, stage: "render_package" });
    if (result.status === "current") return available(result.approval);
    if (result.status === "missing" || result.status === "not-found") return empty("The current render package is not approved.");
    if (result.status === "dependency-missing") return unavailable("Package approval is not configured.");
    return blocked(issuesFrom(result), result);
  });
}

async function readTechnicalRender(
  renderer: ProductionWorkflowServiceDependencies["renderer"],
  projectId: string
): Promise<ProductionWorkflowResource<RenderOutputDiscoveryResult>> {
  if (renderer?.discoverOutputs === undefined) return unavailable("Technical render discovery is not configured.");
  return safely("Technical render", async () => {
    const [result, status] = await Promise.all([
      renderer.discoverOutputs!({ projectId }),
      renderer.readStatus?.({ projectId })
    ]);
    if (result.outputs.length > 0) return available(result);
    if (status?.status === "failed" || status?.status === "blocked") {
      return blocked(status.blockingIssues.length > 0
        ? status.blockingIssues
        : [{ code: "technical-render-failed", message: "The technical render attempt failed." }]);
    }
    return empty("No successful technical render exists.");
  });
}

async function readQualityResources(
  quality: ProductionWorkflowServiceDependencies["quality"],
  projectId: string,
  output: (RenderOutputSummary & { readonly outputHash: string }) | undefined
): Promise<ProductionWorkflowQualityResources> {
  if (output === undefined) return emptyQualityResources("No exact technical-output identity is available for assessment evidence.");
  if (quality?.readCurrentReport === undefined || quality.listReviewDecisions === undefined || quality.readCandidateClassification === undefined) {
    return {
      report: unavailable("Quality reports are not configured."),
      frames: unavailable("Representative frames are not configured."),
      review: unavailable("Publish review is not configured.")
    };
  }
  return safelyQuality(async () => {
    const [reportResult, classification, decisions] = await Promise.all([
      quality.readCurrentReport!({ projectId, outputHash: output.outputHash }),
      quality.readCandidateClassification!({ projectId, outputHash: output.outputHash }),
      quality.listReviewDecisions!({ projectId, outputHash: output.outputHash })
    ]);
    const report: ProductionWorkflowReadModel["qualityReport"] = reportResult.status === "found"
      ? available(reportResult.value)
      : reportResult.status === "missing"
        ? empty("No quality report exists for this technical output.")
        : blocked<PublishCandidateQualityReport>(reportResult.issues, reportResult.lastKnown);
    const frames: ProductionWorkflowReadModel["frames"] = reportResult.status === "found" && reportResult.value.representativeFrames.length > 0
      ? available(reportResult.value.representativeFrames)
      : reportResult.status === "recovery" && reportResult.lastKnown !== undefined
        ? blocked(reportResult.issues, reportResult.lastKnown.representativeFrames)
        : empty("No representative frames exist for this technical output.");
    const review: ProductionWorkflowReadModel["review"] = classification.status === "blocked"
      ? blocked(classification.issues, { classification, decisions })
      : classification.status === "stale"
        ? blocked(classification.issues, { classification, decisions })
        : available({ classification, decisions });
    return { report, frames, review };
  });
}

async function safely<T>(
  label: string,
  read: () => Promise<ProductionWorkflowResource<T>>
): Promise<ProductionWorkflowResource<T>> {
  try {
    return await read();
  } catch {
    return unavailable(`${label} is temporarily unavailable.`);
  }
}

async function safelyQuality(
  read: () => Promise<ProductionWorkflowQualityResources>
): Promise<ProductionWorkflowQualityResources> {
  try {
    return await read();
  } catch {
    return {
      report: unavailable("Quality reports are temporarily unavailable."),
      frames: unavailable("Representative frames are temporarily unavailable."),
      review: unavailable("Publish review is temporarily unavailable.")
    };
  }
}

function emptyQualityResources(message: string): ProductionWorkflowQualityResources {
  return {
    report: empty<PublishCandidateQualityReport>(message),
    frames: empty<PublishCandidateQualityReport["representativeFrames"]>(message),
    review: empty<ProductionWorkflowReviewResource>(message)
  };
}

function hasOutputHash(output: RenderOutputSummary): output is RenderOutputSummary & { readonly outputHash: string } {
  return typeof output.outputHash === "string" && output.outputHash.length > 0;
}

function available<T>(value: T): ProductionWorkflowResource<T> {
  return { state: "available", value };
}

function blocked<T>(issues: readonly ProductionWorkflowIssue[], value?: T): ProductionWorkflowResource<T> {
  return { state: "blocked", issues, ...(value === undefined ? {} : { value }) };
}

function empty<T>(message: string): ProductionWorkflowResource<T> {
  return { state: "empty", message };
}

function unavailable<T>(message: string): ProductionWorkflowResource<T> {
  return { state: "unavailable", code: "production-workflow-subread-failed", message };
}

async function mutate<T>(
  method: unknown,
  message: string,
  run: () => Promise<T>
): Promise<ProductionWorkflowMutationResult<T>> {
  if (typeof method !== "function") return unavailableMutation(message);
  try {
    return await run();
  } catch {
    return unavailableMutation(message.replace(/ (is|are) not configured\.$/u, (_match, verb: string) => ` ${verb} temporarily unavailable.`));
  }
}

function unavailableMutation(message: string): ProductionWorkflowUnavailableMutation {
  return { status: "unavailable", code: "production-workflow-dependency-unavailable", message };
}

function issuesFrom(value: unknown): readonly ProductionWorkflowIssue[] {
  if (typeof value === "object" && value !== null && "issues" in value && Array.isArray(value.issues)) {
    return value.issues.map(issueFromUnknown);
  }
  if (typeof value === "object" && value !== null && "message" in value && typeof value.message === "string") {
    return [{ code: statusCode(value), message: value.message }];
  }
  return [{ code: statusCode(value), message: "The workflow resource is blocked." }];
}

function issueFromUnknown(value: unknown): ProductionWorkflowIssue {
  if (typeof value !== "object" || value === null) return { code: "workflow-blocked", message: "The workflow resource is blocked." };
  const record = value as { readonly code?: unknown; readonly message?: unknown; readonly sceneId?: unknown; readonly requirementId?: unknown; readonly recovery?: unknown; readonly field?: unknown };
  return {
    code: typeof record.code === "string" ? record.code : "workflow-blocked",
    message: typeof record.message === "string" ? record.message : "The workflow resource is blocked.",
    ...(typeof record.sceneId === "string" ? { sceneId: record.sceneId } : {}),
    ...(typeof record.requirementId === "string" ? { requirementId: record.requirementId } : {}),
    ...(typeof record.recovery === "string" ? { recovery: record.recovery } : {}),
    ...(typeof record.field === "string" ? { field: record.field } : {})
  };
}

function statusCode(value: unknown): string {
  if (typeof value === "object" && value !== null && "status" in value && typeof value.status === "string") return value.status;
  return "workflow-blocked";
}
