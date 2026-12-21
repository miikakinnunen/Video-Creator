import { registerNumericSpeechRoutes } from "./numeric-speech-routes.js";
import type { NumericSpeechService } from "../narration/numeric-speech-service.js";
import { registerBoundaryReviewRoutes } from "./boundary-review-routes.js";
import type { BoundaryReviewOperations } from "../shared/boundary-review-contracts.js";
import { resolve } from "node:path";
import { traceDiagnostic } from "../diagnostics/read-inspection.js";
import { observeWorkflowRead, type WorkflowReadLog, type WorkflowReadRoute } from "./workflow-read-diagnostics.js";
/**
 * Fastify server factory for the local frontend/backend shell.
 * It owns HTTP route registration and dependency injection wiring, but it does
 * not construct domain services, persist project files, or implement workflow
 * business rules directly.
 */
import cors from "@fastify/cors";
import { registerSceneImageRoutes } from "./scene-image-routes.js";
import { generatedConfirmationUnavailable, registerGeneratedResultRoutes } from "./generated-result-routes.js";
import type { GeneratedResultService } from "../artifacts/generated-result-service.js";
import type { GeneratedImageConfirmationService } from "../artifacts/generated-image-confirmation-service.js";
import type { GeneratedImageAttachmentService } from "../visual-materialization/generated-image-attachment-service.js";
import Fastify, { type FastifyInstance, type FastifyRequest, type FastifyReply } from "fastify";

import {
  createShellApprovalSummaries,
  createShellArtifactReviewSummaries,
  createShellProjectSummary
} from "./workflow-summaries.js";
import { projectShellWorkflow } from "./workflow-projection.js";
import type { ArtifactReadinessResult } from "../artifacts/index.js";
import { editableFieldKinds, scriptSectionKinds } from "../artifacts/index.js";
import type { ProductionWorkflowResource } from "../production-workflow/production-workflow-service.js";
import type { AgentSkillHandoffService } from "../agent-handoff/agent-skill-handoff-service.js";
import type { ApprovalWorkflowService } from "../approvals/approval-workflow-service.js";
import type { ResearchScriptStoryboardArtifactService } from "../artifacts/research-script-storyboard-artifact-service.js";
import type { AssetRightsRegistryService } from "../assets/asset-rights-registry-service.js";
import type { ProductionSceneImageService } from "../visual-materialization/production-scene-images.js";
import type { NarrationSubtitleService } from "../narration/narration-subtitle-service.js";
import type { ProviderConfigurationService } from "../providers/provider-configuration-service.js";
import type { StoryboardRendererService } from "../render/storyboard-renderer-service.js";
import type { RenderPackageService } from "../render-package/index.js";
import type { PublishCandidateQualityService } from "../quality/index.js";
import type { ProductionWorkflowService } from "../production-workflow/production-workflow-service.js";
import type { ProductionTimelineService } from "../timeline/production-timeline-service.js";
import type { OutputArtifactKind, OutputDeliveryService } from "./output-delivery-service.js";
import type { ProjectManifest } from "../schemas/manifest.js";
import { reviewableArtifactStageIds, isReadCorrectionGuidanceRequestBody, isSceneImageIntentEditBody } from "../shared/index.js";
import { correctionGuidanceSchemaId } from "../production-workflow/correction-guidance.js";
import type { ReadCorrectionGuidanceRequestBody, ShellCorrectionGuidanceResponseDto } from "../shared/index.js";
import type {
  AcceptProductionBaselineRequestBody,
  ApproveProductionPackageRequestBody,
  CreateShellProjectRequestBody,
  CreateProductionPackageRequestBody,
  ShellCreateProductionPackageRequestResponseDto,
  ShellProductionWorkflowUnavailableDto,
  ContinueSourceWithWarningRequestBody,
  AddManualSourceUrlRequestBody,
  ApproveStageRequestBody,
  ApproveSourceReadinessRequestBody,
  CaptureSourcesRequestBody,
  ChooseRecoveryRequestBody,
  DiscoverSourcesRequestBody,
  EditArtifactRequestBody,
  EditStageNoteRequestBody,
  ImportArtifactRequestBody,
  ImportProductionPackageRequestBody,
  PasteSourceTextRequestBody,
  RequestRegenerationBody,
  ResolveReviewFlagRequestBody,
  ResolveReviewFlagResponseDto,
  StartProductionAssessmentRequestBody,
  SubmitProductionReviewRequestBody,
  ShellDashboardDto,
  ShellProjectSummaryDto,
  ShellProjectDiscoveryDto,
  ShellProjectWorkspaceDto,
  ShellRecoveryDto,
  ShellProviderSummaryDto,
  ShellRenderAttemptObservationDto,
  ShellRenderStageDataDto,
  ShellRenderStageResourceDto,
  ShellRendererUnavailableDto,
  ShellSourceWorkflowRowDto,
  ShellSourceWorkflowReadModelDto,
  UploadAssetMetadataRequestBody,
  UploadSourceScreenshotRequestBody
} from "../shared/index.js";
import type { SourceCollection, SourceReadinessResult, SourceRecord } from "../sources/index.js";
import { calculateSourceReadiness, type SourceDiscoveryCaptureService } from "../sources/source-discovery-capture-service.js";
import type { ProjectSummary, WorkspaceService } from "../workspace/workspace-service.js";

/** Dependencies injected into the local shell server factory. */
export interface LocalShellServerDependencies {
  /** Default runtime lifecycle owner, invoked before waiting for active requests. */
  readonly shutdown?: () => Promise<void>;
  /** Workspace service boundary that owns project discovery and manifest operations. */
  readonly workspace: Pick<WorkspaceService, "capability" | "discoverProjects"> & Partial<WorkspaceService>;
  /** Provider configuration service boundary that owns provider reads and validation. */
  readonly providerConfiguration: Pick<
    ProviderConfigurationService,
    "loadSelections" | "selectProvider" | "validateConfiguration"
  >;
  /** Source service boundary for route-backed source issue operations. */
  readonly sources?: Partial<SourceDiscoveryCaptureService>;
  /** Asset service boundary for route-backed asset registry operations. */
  readonly assets?: Partial<AssetRightsRegistryService>;
  /** Image mutations own recovery; absent in deliberately focused shells. */
  readonly sceneImages?: ProductionSceneImageService;
  readonly generatedResults?: GeneratedResultService;
  readonly generatedImageConfirmations?: GeneratedImageConfirmationService;
  readonly generatedImageAttachments?: GeneratedImageAttachmentService;
  /** Artifact service boundary for route-backed artifact import/edit operations. */
  readonly artifacts?: Partial<ResearchScriptStoryboardArtifactService>;
  /** Approval service boundary for approval and regeneration operations. */
  readonly approvals?: Partial<ApprovalWorkflowService>;
  /** Agent handoff service boundary for regeneration/import task status. */
  readonly handoffs?: Partial<AgentSkillHandoffService>;
  /** Narration/subtitle service boundary for route-backed media preparation operations. */
  readonly narration?: Partial<NarrationSubtitleService>;
  readonly numericSpeech?: NumericSpeechService;
  readonly boundaryReviews?: BoundaryReviewOperations;
  /** Production timeline boundary used by the narration-stage operator workflow. */
  readonly timeline?: Pick<ProductionTimelineService, "generate">;
  /** Storyboard renderer service boundary for route-backed render and output operations. */
  readonly renderer?: Partial<StoryboardRendererService>;
  /** Active render-package lifecycle boundary used by production workflow routes. */
  readonly renderPackages?: Partial<RenderPackageService>;
  /** Durable publish-candidate quality boundary used by production workflow routes. */
  readonly quality?: Partial<PublishCandidateQualityService>;
  /** Aggregate production workflow facade; absent in focused shells by design. */
  readonly productionWorkflow?: Partial<ProductionWorkflowService>;
  /** Project-contained renderer artifact delivery used by media/download routes. */
  readonly outputDelivery?: Partial<OutputDeliveryService>;
  /** Supplies ISO timestamps for deterministic route tests and diagnostics. */
  readonly now?: () => string;
}

/** Local shell server options used by tests and startup. */
export interface LocalShellServerOptions {
  /** Whether Fastify should emit request logs. */
  readonly logger?: boolean;
  readonly workflowReadLog?: (event: WorkflowReadLog) => void;
}

/**
 * Creates a Fastify instance for the local shell.
 *
 * @param dependencies - Existing domain service boundaries used by route handlers.
 * @param options - Local server options such as logging.
 * @returns Configured Fastify instance ready for injection or listening.
 */
export function createLocalShellServer(
  dependencies: LocalShellServerDependencies,
  options: LocalShellServerOptions = {}
): FastifyInstance {
  const server = Fastify({ logger: options.logger ?? false });
  async function observeRead<T>(request: FastifyRequest<{ Params: { projectId: string } }>, reply: FastifyReply,
    route: WorkflowReadRoute, read: () => Promise<T>, signal?: AbortSignal): Promise<T> {
    if (!options.workflowReadLog) return read();
    const cancellation = signal === undefined ? requestCancellation(request, reply) : undefined;
    try {
      return await observeWorkflowRead(request.params.projectId, route, signal ?? cancellation!.signal, options.workflowReadLog, read);
    } finally { cancellation?.dispose(); }
  }
  server.addHook("preClose", async () => { await Promise.all([dependencies.shutdown?.(), dependencies.productionWorkflow?.shutdownReads?.()]); });
  void server.register(cors, { origin: true, exposedHeaders: ["x-numeric-preview", "x-boundary-preview"] });
  registerSceneImageRoutes(server, dependencies.sceneImages, dependencies.generatedImageAttachments);
  registerGeneratedResultRoutes(server, dependencies.generatedResults, dependencies.generatedImageConfirmations, dependencies.generatedImageAttachments);
  registerNumericSpeechRoutes(server, dependencies.numericSpeech);
  registerBoundaryReviewRoutes(server, dependencies.boundaryReviews);
  server.addHook("onReady", async () => {
    if (dependencies.sceneImages === undefined) return;
    const discovered = await dependencies.workspace.discoverProjects();
    for (const project of discovered.projects) {
      // A blocked project retains evidence and reports recovery on its image
      // operation; it must not prevent sibling projects/resources from opening.
      await dependencies.sceneImages.recover({ projectId: project.projectId });
    }
  });

  server.get("/api/health", async () => ({
    status: "ok",
    mode: "local",
    services: {
      workspace: dependencies.workspace.capability
    }
  }));

  server.get<{ Params: { projectId: string }; Querystring: { packageTaskId?: string } }>("/api/projects/:projectId/production-workflow/package-readiness", async (request, reply) => {
    const cancellation = requestCancellation(request, reply);
    try { return await observeRead(request, reply, "package-readiness", () =>
      runProductionOperation(dependencies, "Package readiness is not configured.", workflow => workflow.readPackageReadiness?.({
        projectId: request.params.projectId, signal: cancellation.signal,
        ...(request.query.packageTaskId === undefined ? {} : { packageTaskId: request.query.packageTaskId })
      })), cancellation.signal); } finally { cancellation.dispose(); }
  });
  server.get<{ Params: { projectId: string }; Querystring: { packageTaskId?: string; includeRender?: string } }>("/api/projects/:projectId/production-workflow", async (request, reply) => {
    const cancellation = requestCancellation(request, reply);
    try { return await observeRead(request, reply, "production-workflow", () =>
      runProductionOperation(dependencies, "Production workflow is not configured.", workflow => workflow.read?.({
        projectId: request.params.projectId,
        signal: cancellation.signal,
        ...(request.query.includeRender === "true" ? { includeRender: true } : {}),
        ...(request.query.packageTaskId === undefined ? {} : { packageTaskId: request.query.packageTaskId })
      })), cancellation.signal); } finally { cancellation.dispose(); }
  });
  server.post<{ Params: { projectId: string }; Body: CreateProductionPackageRequestBody; Reply: ShellCreateProductionPackageRequestResponseDto }>("/api/projects/:projectId/production-workflow/package/request", async (request) =>
    runProductionOperation(dependencies, "Package handoff is not configured.", (workflow) => workflow.createPackageRequest?.({ projectId: request.params.projectId, request: request.body.request })));
  server.get<{ Params: { projectId: string; taskId: string } }>("/api/projects/:projectId/production-workflow/package/tasks/:taskId", async (request) =>
    runProductionOperation(dependencies, "Package handoff is not configured.", (workflow) => workflow.readPackageTaskStatus?.({ projectId: request.params.projectId, taskId: request.params.taskId })));
  server.post<{ Params: { projectId: string }; Body: ImportProductionPackageRequestBody }>("/api/projects/:projectId/production-workflow/package/import", async (request) =>
    runProductionOperation(dependencies, "Package import is not configured.", (workflow) => workflow.importPackageOutput?.({ projectId: request.params.projectId, taskId: request.body.taskId, outputRefs: request.body.outputRefs })));
  server.post<{ Params: { projectId: string; taskId: string } }>("/api/projects/:projectId/production-workflow/package/tasks/:taskId/rerun", async (request) =>
    runProductionOperation(dependencies, "Package rerun guidance is not configured.", (workflow) => workflow.generatePackageRerun?.({ projectId: request.params.projectId, taskId: request.params.taskId })));
  server.post<{ Params: { projectId: string }; Body: ApproveProductionPackageRequestBody }>("/api/projects/:projectId/production-workflow/package/approve", async (request) =>
    runProductionOperation(dependencies, "Package approval is not configured.", (workflow) => workflow.approvePackage?.({ projectId: request.params.projectId, ...request.body })));
  server.post<{ Params: { projectId: string } }>("/api/projects/:projectId/production-workflow/render/start", async (request) =>
    runProductionOperation(dependencies, "Technical rendering is not configured.", (workflow) => workflow.startRender?.({ projectId: request.params.projectId })));
  // POST carries the expected identity tuple; this operation performs reads only.
  server.post<{ Params: { projectId: string }; Body: ReadCorrectionGuidanceRequestBody; Reply: ShellCorrectionGuidanceResponseDto }>("/api/projects/:projectId/production-workflow/quality/correction-guidance", async (request, reply) => {
    if (!isReadCorrectionGuidanceRequestBody(request.body)) return reply.code(400).send({
      schemaId: correctionGuidanceSchemaId, status: "blocked", issues: [{ code: "correction-guidance-invalid-request",
        message: "Provide the selected task, package version/hash, output/attempt, report/hash, assessment and policy identities. Refresh exact quality evidence and retry.", recovery: "refresh-quality-evidence" }]
    });
    return runProductionOperation(dependencies, "Correction guidance is not configured. Restore default production startup and retry.",
      workflow => workflow.readCorrectionGuidance?.({ ...request.body, projectId: request.params.projectId }));
  });
  server.post<{ Params: { projectId: string }; Body: StartProductionAssessmentRequestBody }>("/api/projects/:projectId/production-workflow/quality/assessments", async (request) =>
    runProductionOperation(dependencies, "Quality assessment is not configured.", (workflow) => workflow.startAssessment?.({ projectId: request.params.projectId, outputHash: request.body.outputHash })));
  server.get<{ Params: { projectId: string; assessmentId: string } }>("/api/projects/:projectId/production-workflow/quality/assessments/:assessmentId", async (request) =>
    runProductionOperation(dependencies, "Quality assessment reads are not configured.", (workflow) => workflow.readAssessment?.({ projectId: request.params.projectId, assessmentId: request.params.assessmentId })));
  server.get<{ Params: { projectId: string; assessmentId: string; frameId: string } }>("/api/projects/:projectId/production-workflow/quality/frames/:assessmentId/:frameId", async (request) =>
    runProductionOperation(dependencies, "Representative frame reads are not configured.", (workflow) => workflow.readRepresentativeFrame?.({ projectId: request.params.projectId, assessmentId: request.params.assessmentId, frameId: request.params.frameId })));
  server.post<{ Params: { projectId: string }; Body: AcceptProductionBaselineRequestBody }>("/api/projects/:projectId/production-workflow/quality/baselines", async (request) =>
    runProductionOperation(dependencies, "Frame baseline review is not configured.", (workflow) => workflow.acceptFrameBaseline?.({ projectId: request.params.projectId, ...request.body })));
  server.get<{ Params: { projectId: string }; Querystring: { outputHash: string } }>("/api/projects/:projectId/production-workflow/quality/baselines", async (request) =>
    runProductionOperation(dependencies, "Frame baseline reads are not configured.", (workflow) => workflow.listFrameBaselines?.({ projectId: request.params.projectId, outputHash: request.query.outputHash })));
  server.post<{ Params: { projectId: string }; Body: SubmitProductionReviewRequestBody }>("/api/projects/:projectId/production-workflow/quality/reviews", async (request) =>
    runProductionOperation(dependencies, "Publish review is not configured.", (workflow) => workflow.submitReviewDecision?.({ projectId: request.params.projectId, ...request.body })));
  server.get<{ Params: { projectId: string }; Querystring: { outputHash: string } }>("/api/projects/:projectId/production-workflow/quality/reviews", async (request) =>
    runProductionOperation(dependencies, "Publish review history is not configured.", (workflow) => workflow.listReviewDecisions?.({ projectId: request.params.projectId, outputHash: request.query.outputHash })));
  server.post<{ Params: { projectId: string } }>("/api/projects/:projectId/production-workflow/sample", async () => ({
    status: "unavailable",
    code: "representative-sample-unavailable",
    message: "Representative sample execution is not configured."
  }));

  server.get<{ Reply: ShellProjectDiscoveryDto }>("/api/projects/discovery", async () => {
    const discovery = await dependencies.workspace.discoverProjects();
    return {
      projects: discovery.projects.map(({ projectId, folderName, title, source, updatedAt }) => ({
        projectId, folderName, title, source, updatedAt, workflowStatus: "pending" as const
      })),
      invalidProjects: discovery.invalidProjects.map(({ folderName, reason, recoveryOptions }) => ({
        folderName, reason, recoveryOptions
      }))
    };
  });

  server.get("/api/projects", async () => {
    const discovery = await dependencies.workspace.discoverProjects();
    return {
      projects: await Promise.all(discovery.projects.map(async (project) => (await readProjectedProject(dependencies, project)).project)),
      invalidProjects: discovery.invalidProjects.map((project) => ({
        folderName: project.folderName,
        reason: project.reason,
        recoveryOptions: project.recoveryOptions
      }))
    };
  });

  server.get("/api/providers", async () => readProviderSummary(dependencies));

  server.post<{ Body: CreateShellProjectRequestBody }>("/api/projects", async (request, reply) => {
    if (dependencies.workspace.createProject === undefined) {
      return reply.code(501).send({ kind: "not-found", message: "workspace.createProject is not available.", choices: [] });
    }

    const created = await dependencies.workspace.createProject({ source: request.body.source });
    const { project } = await readProjectedProject(dependencies, projectSummaryFromManifest(created.folderName, created.projectPath, created.manifest));
    return reply.code(201).send({ project });
  });

  server.get<{ Params: { projectId: string } }>("/api/projects/:projectId", async (request, reply) =>
    observeRead(request, reply, "dashboard", () => openProjectDashboard(dependencies, request.params.projectId, reply))
  );

  server.get<{ Params: { projectId: string }; Reply: ShellProjectWorkspaceDto | ShellRecoveryDto }>(
    "/api/projects/:projectId/workspace", async (request, reply) => {
      const result = await dependencies.workspace.loadProject?.({ projectId: request.params.projectId });
      if (result?.status !== "loaded") {
        return reply.code(404).send({
          kind: "not-found", message: "The project manifest is missing or invalid. Reload the project to try again.",
          choices: ["reload-project"]
        });
      }

      const { projectId, title, updatedAt } = result.snapshot.manifest;
      return { projectId, title, updatedAt, workflowStatus: "pending" };
    }
  );

  server.get<{ Params: { projectId: string } }>("/api/projects/:projectId/readiness", async (request, reply) => {
    const dashboard = await observeRead(request, reply, "dashboard", () => readProjectDashboard(dependencies, request.params.projectId));
    if (dashboard === undefined) {
      return reply.code(404).send({ kind: "not-found", message: "Project was not found.", choices: ["reload-project"] });
    }

    return {
      projectId: request.params.projectId,
      readiness: dashboard.readiness
    };
  });

  server.get<{ Params: { projectId: string } }>("/api/projects/:projectId/sources/issues", async (request, reply) => {
    if (dependencies.sources?.readReadiness === undefined || dependencies.sources.ensureSourceCollection === undefined) {
      return reply.code(501).send(createSourceWorkflowUnavailableResponse());
    }

    return readSourceWorkflow(dependencies, request.params.projectId);
  });

  server.post<{ Params: { projectId: string }; Body: DiscoverSourcesRequestBody }>(
    "/api/projects/:projectId/sources/discover",
    async (request, reply) => {
      if (dependencies.sources?.discoverSources === undefined) {
        return reply.code(501).send(createSourceWorkflowUnavailableResponse());
      }

      return sourceOperationResponse(
        dependencies,
        request.params.projectId,
        await dependencies.sources.discoverSources({
          projectId: request.params.projectId,
          query: request.body.query
        })
      );
    }
  );

  server.post<{ Params: { projectId: string }; Body: AddManualSourceUrlRequestBody }>(
    "/api/projects/:projectId/sources/manual-url",
    async (request, reply) => {
      if (dependencies.sources?.addManualUrl === undefined) {
        return reply.code(501).send(createSourceWorkflowUnavailableResponse());
      }

      return sourceOperationResponse(
        dependencies,
        request.params.projectId,
        await dependencies.sources.addManualUrl({
          projectId: request.params.projectId,
          url: request.body.url
        })
      );
    }
  );

  server.post<{ Params: { projectId: string }; Body: CaptureSourcesRequestBody }>(
    "/api/projects/:projectId/sources/capture",
    async (request, reply) => {
      if (dependencies.sources?.captureSources === undefined) {
        return reply.code(501).send(createSourceWorkflowUnavailableResponse());
      }

      const { projectId } = request.params;
      const result = await dependencies.sources.captureSources({ projectId, sourceIds: request.body.sourceIds });
      if (result.status !== "captured") return sourceOperationResponse(dependencies, projectId, result);

      return {
        result,
        workflow: createSourceWorkflowReadModel(projectId, result.collection, calculateSourceReadiness(result.collection))
      };
    }
  );

  server.post<{ Params: { projectId: string }; Body: ApproveSourceReadinessRequestBody }>(
    "/api/projects/:projectId/sources/approve-readiness",
    async (request, reply) => {
      if (dependencies.sources?.approveReadiness === undefined) {
        return reply.code(501).send(createSourceWorkflowUnavailableResponse());
      }

      return sourceOperationResponse(
        dependencies,
        request.params.projectId,
        await dependencies.sources.approveReadiness({
          projectId: request.params.projectId,
          approver: request.body.approver
        })
      );
    }
  );

  server.post<{ Params: { projectId: string; sourceId: string } }>(
    "/api/projects/:projectId/sources/:sourceId/retry",
    async (request, reply) => {
      if (dependencies.sources?.retrySource === undefined) {
        return reply.code(501).send({ kind: "not-found", message: "source retry is not available.", choices: [] });
      }

      return dependencies.sources.retrySource({ projectId: request.params.projectId, sourceId: request.params.sourceId });
    }
  );

  server.post<{ Params: { projectId: string; sourceId: string } }>(
    "/api/projects/:projectId/sources/:sourceId/remove",
    async (request, reply) => {
      if (dependencies.sources?.removeSource === undefined) {
        return reply.code(501).send({ kind: "not-found", message: "source removal is not available.", choices: [] });
      }

      return dependencies.sources.removeSource({ projectId: request.params.projectId, sourceId: request.params.sourceId });
    }
  );

  server.post<{ Params: { projectId: string; sourceId: string }; Body: PasteSourceTextRequestBody }>(
    "/api/projects/:projectId/sources/:sourceId/paste-text",
    async (request, reply) => {
      if (dependencies.sources?.attachFallback === undefined) {
        return reply.code(501).send({ kind: "not-found", message: "source fallback is not available.", choices: [] });
      }

      return dependencies.sources.attachFallback({
        projectId: request.params.projectId,
        sourceId: request.params.sourceId,
        kind: "pasted-text",
        text: request.body.text
      });
    }
  );

  server.post<{ Params: { projectId: string; sourceId: string }; Body: UploadSourceScreenshotRequestBody }>(
    "/api/projects/:projectId/sources/:sourceId/upload-screenshot",
    async (request, reply) => {
      if (dependencies.sources?.attachFallback === undefined) {
        return reply.code(501).send({ kind: "not-found", message: "source fallback is not available.", choices: [] });
      }

      return dependencies.sources.attachFallback({
        projectId: request.params.projectId,
        sourceId: request.params.sourceId,
        kind: "screenshot",
        data: new Uint8Array(request.body.sizeBytes)
      });
    }
  );

  server.post<{ Params: { projectId: string; sourceId: string }; Body: ContinueSourceWithWarningRequestBody }>(
    "/api/projects/:projectId/sources/:sourceId/continue-with-warning",
    async (request, reply) => {
      if (dependencies.sources?.continueWithoutSource === undefined) {
        return reply.code(501).send({ kind: "not-found", message: "source continue-with-warning is not available.", choices: [] });
      }

      return dependencies.sources.continueWithoutSource({
        projectId: request.params.projectId,
        sourceId: request.params.sourceId
      });
    }
  );

  server.get<{ Params: { projectId: string } }>("/api/projects/:projectId/assets/warnings", async (request, reply) => {
    if (dependencies.assets?.readWarnings === undefined) {
      return reply.code(501).send({ kind: "not-found", message: "asset warning routes are not available.", choices: [] });
    }

    return dependencies.assets.readWarnings({ projectId: request.params.projectId });
  });

  server.post<{ Params: { projectId: string }; Body: UploadAssetMetadataRequestBody }>(
    "/api/projects/:projectId/assets",
    async (request, reply) => {
      if (dependencies.assets?.registerAsset === undefined) {
        return reply.code(501).send({ kind: "not-found", message: "asset upload routes are not available.", choices: [] });
      }

      return dependencies.assets.registerAsset({
        projectId: request.params.projectId,
        type: request.body.type,
        reference: { kind: "project-file", path: request.body.reference },
        contentHash: request.body.contentHash,
        byteSize: request.body.byteSize,
        ...(request.body.mediaType === undefined ? {} : { mediaType: request.body.mediaType }),
        intendedUsages: request.body.intendedUsages,
        rightsStatus: request.body.rightsStatus
      });
    }
  );

  server.get<{ Params: { projectId: string } }>("/api/projects/:projectId/artifacts/active", async (request, reply) => {
    if (dependencies.artifacts?.loadActiveArtifactSet === undefined) {
      return reply.code(501).send({ kind: "not-found", message: "artifact read routes are not available.", choices: [] });
    }

    return readArtifactReview(dependencies, request.params.projectId);
  });

  server.post<{ Params: { projectId: string; flagId: string }; Body: ResolveReviewFlagRequestBody }>(
    "/api/projects/:projectId/artifacts/review-flags/:flagId/resolve",
    async (request, reply) => {
      const notes = typeof request.body?.notes === "string" ? request.body.notes.trim() : "";
      if (notes.length === 0) return reply.code(400).send({ status: "invalid", issues: [{ code: "resolution-notes-required", message: "Provide non-empty resolution notes." }] });
      const artifacts = dependencies.artifacts;
      if (artifacts?.loadActiveArtifactSet === undefined || artifacts.editArtifact === undefined) {
        return reply.code(501).send({ status: "unavailable", message: "Review-flag resolution is unavailable; start the complete local backend." });
      }
      const { projectId, flagId } = request.params;
      const loaded = await artifacts.loadActiveArtifactSet({ projectId });
      if (loaded.status !== "loaded") return reply.code(loaded.status === "not-found" ? 404 : 503).send(loaded);
      const flag = loaded.artifactSet.reviewFlags.find((candidate) => candidate.flagId === flagId);
      if (flag === undefined) return reply.code(404).send({ status: "not-found", message: "Review flag not found; refresh the active artifact bundle." });
      const edited = await artifacts.editArtifact({ projectId, edit: {
        field: "review_flag_resolution_notes", artifactKind: flag.artifactKind, path: flagId, value: notes
      } });
      if (edited.status !== "edited") return reply.code(edited.status === "invalid" ? 400 : 503).send(edited);
      const review = await readArtifactReview(dependencies, projectId);
      if (!("artifacts" in review)) return reply.code(503).send(review);
      const dashboard = await readProjectDashboard(dependencies, projectId);
      if (dashboard === undefined) return reply.code(503).send({ status: "unavailable", message: "Project dashboard is unavailable; reload the project." });
      const response: ResolveReviewFlagResponseDto = { status: "resolved", flagId,
        artifactVersion: edited.artifactSet.version!.version, artifacts: review.artifacts, approvals: review.approvals, dashboard };
      return response;
    }
  );

  server.post<{ Params: { projectId: string }; Body: ImportArtifactRequestBody }>(
    "/api/projects/:projectId/artifacts/import",
    async (request, reply) => {
      if (request.body.source === "handoff" && request.body.taskId !== undefined) {
        if (dependencies.artifacts?.importFromHandoff === undefined) {
          return reply.code(501).send({ kind: "not-found", message: "artifact handoff import is not available.", choices: [] });
        }

        return dependencies.artifacts.importFromHandoff({ projectId: request.params.projectId, taskId: request.body.taskId });
      }

      if (dependencies.artifacts?.importArtifactSet === undefined) {
        return reply.code(501).send({ kind: "not-found", message: "artifact import routes are not available.", choices: [] });
      }

      return dependencies.artifacts.importArtifactSet({
        projectId: request.params.projectId,
        artifactSet: request.body.artifactSet as never
      });
    }
  );

  server.post<{ Params: { projectId: string }; Body: EditArtifactRequestBody }>(
    "/api/projects/:projectId/artifacts/edit",
    async (request, reply) => {
      if (dependencies.artifacts?.editArtifact === undefined) {
        return reply.code(501).send({ kind: "not-found", message: "artifact edit routes are not available.", choices: [] });
      }

      if (request.body?.kind === "storyboard_scene_visual_requirement") {
        if (!isSceneImageIntentEditBody(request.body)) return reply.code(400).send({ status: "invalid", issues: [{ code: "image-intent-invalid", message: "Review a non-empty image brief and save against the current Storyboard bundle identity. Refresh before retrying." }] });
        const result = await dependencies.artifacts.editArtifact({ projectId: request.params.projectId,
          expectedVersion: request.body.expectedVersion,
          edit: { field: "storyboard_scene_visual_requirement", artifactKind: "storyboard", path: request.body.path, value: request.body.value } });
        if (result.status === "invalid") return reply.code(result.issues.some(issue => issue.code === "artifact-edit-conflict") ? 409 : 400).send(result);
        return result;
      }

      if (request.body?.kind === "linked_scene_narration") {
        const { stageId, path, expectedVersion, value } = request.body;
        if (stageId !== "storyboard" || typeof path !== "string" || !path ||
            !Number.isInteger(expectedVersion?.version) || expectedVersion.version < 1 ||
            typeof expectedVersion.hash !== "string" || !/^sha256:[a-f0-9]{64}$/.test(expectedVersion.hash) ||
            typeof value?.narration !== "string" || !Array.isArray(value.sections) || !value.sections.length ||
            !value.sections.every((section) => section && scriptSectionKinds.includes(section.kind) && typeof section.text === "string")) {
          return reply.code(400).send({ status: "invalid", issues: [{ code: "malformed-field", message: "Supply the scene narration, linked script sections, and current bundle identity." }] });
        }
        const result = await dependencies.artifacts.editArtifact({
          projectId: request.params.projectId, expectedVersion,
          edit: { field: "linked_scene_narration", artifactKind: "storyboard", path, value }
        });
        if (result.status === "invalid") return reply.code(result.issues.some(issue => issue.code === "artifact-edit-conflict") ? 409 : 400).send(result);
        return result;
      }

      const body = request.body;
      if (!body || !reviewableArtifactStageIds.includes(body.stageId) || !editableFieldKinds.includes(body.kind) ||
          typeof body.path !== "string" || typeof body.value !== "string" ||
          body.kind === "storyboard_scene_script_sections" || body.kind === "storyboard_scene_visual_requirement") {
        return reply.code(400).send({ status: "invalid", issues: [{ code: "malformed-field", message: "Supply a valid inline edit field and replacement text." }] });
      }
      return dependencies.artifacts.editArtifact({
        projectId: request.params.projectId,
        edit: {
          field: body.kind,
          artifactKind: body.stageId,
          path: body.path,
          value: body.value
        }
      });
    }
  );

  server.post<{ Params: { projectId: string }; Body: EditStageNoteRequestBody }>(
    "/api/projects/:projectId/artifacts/stage-note",
    async (request) => ({
      status: "updated",
      stageId: request.body.stageId,
      note: request.body.note
    })
  );

  server.post<{ Params: { projectId: string }; Body: ApproveStageRequestBody }>(
    "/api/projects/:projectId/approvals",
    async (request, reply) => {
      if (dependencies.approvals?.approve === undefined) {
        return reply.code(501).send({ kind: "not-found", message: "approval routes are not available.", choices: [] });
      }

      const input = {
        projectId: request.params.projectId,
        stage: request.body.stage,
        artifactVersion: request.body.artifactVersion,
        artifactHash: request.body.artifactHash,
        approver: request.body.approver,
        notes: request.body.notes
      };
      if (request.body.generatedSelection === undefined) return dependencies.approvals.approve(input);
      if (dependencies.generatedImageConfirmations === undefined) return reply.code(501).send(generatedConfirmationUnavailable);
      const result = await dependencies.generatedImageConfirmations.approve({ ...input, generatedSelection: request.body.generatedSelection });
      if (result.status === "conflict") reply.code(409);
      else if (result.status === "invalid") reply.code(400);
      else if (result.status === "unavailable") reply.code(503);
      if (result.status === "approved" && result.generatedConfirmation.status === "confirmed" && dependencies.generatedImageAttachments !== undefined) {
        const expected = result.generatedConfirmation.confirmation;
        const generatedAttachment = await dependencies.generatedImageAttachments.apply({ projectId: input.projectId, resultId: expected.resultId, expected });
        return { ...result, generatedAttachment };
      }
      return result;
    }
  );

  server.post<{ Params: { projectId: string }; Body: RequestRegenerationBody }>(
    "/api/projects/:projectId/regenerate",
    async (request, reply) => {
      if (dependencies.approvals?.requestRegenerate === undefined) {
        return reply.code(501).send({ kind: "not-found", message: "regeneration routes are not available.", choices: [] });
      }

      return dependencies.approvals.requestRegenerate({
        projectId: request.params.projectId,
        stage: request.body.stage,
        requestedBy: request.body.requestedBy,
        requestedAt: dependencies.now?.() ?? new Date().toISOString(),
        reason: "regenerate-requested",
        notes: request.body.notes
      });
    }
  );

  server.get<{ Params: { projectId: string } }>("/api/projects/:projectId/narration/preview", async (request, reply) => {
    const narration = dependencies.narration;
    if (narration?.readPreview === undefined) {
      return reply.code(501).send({ kind: "not-found", message: "narration preview route is not available.", choices: [] });
    }

    const input = { projectId: request.params.projectId };
    return observeRead(request, reply, "narration-preview", async () => {
      const preview = await traceDiagnostic("narration.preview", () => narration.readPreview!(input));
      return narration.readStage === undefined
        ? preview
        : { ...preview, stage: await traceDiagnostic("narration.stage", () => narration.readStage!(input)) };
    });
  });

  server.get<{ Params: { projectId: string; previewId: string } }>("/api/projects/:projectId/narration/caption-warning-audio/:previewId", async (request, reply) => {
    reply.header("cache-control", "no-store");
    if (!/^sha256:[a-f0-9]{64}$/.test(request.params.previewId) || Object.keys(request.query as object).length)
      return reply.code(400).send({ message: "Choose a current caption diagnostic to listen to its original audio." });
    const cancellation = requestCancellation(request, reply);
    try {
      const result = await dependencies.narration?.readCaptionWarningAudio?.({ ...request.params, signal: cancellation.signal });
      if (!result) return reply.code(501).send({ message: "Caption playback is unavailable." });
      if (result.status !== "ready") return reply.code(result.status === "stale" ? 409 : 404).send({ message: result.message });
      return reply.type("audio/wav").send(result.bytes);
    } finally { cancellation.dispose(); }
  });

  server.post<{ Params: { projectId: string; previewId: string };
    Body: { listened: true; decision?: import("../shared/shell-contracts.js").CaptionWordingDecision } }>(
    "/api/projects/:projectId/narration/caption-wording/:previewId/accept", async (request, reply) => {
      const body = request.body;
      if (!/^sha256:[a-f0-9]{64}$/.test(request.params.previewId) || body?.listened !== true ||
          (body.decision !== undefined && body.decision !== "wording-and-sentence-break") ||
          Object.keys(body).length !== (body.decision ? 2 : 1))
        return reply.code(400).send({ message: "Listen to the complete current excerpt before accepting the approved wording." });
      const result = await dependencies.narration?.acceptCaptionWording?.(
        body.decision ? { ...request.params, decision: body.decision } : request.params);
      if (!result) return reply.code(501).send({ message: "Caption wording review is unavailable." });
      return result.status === "accepted" ? result : reply.code(result.status === "stale" ? 409 : 503).send(result);
    });

  server.post<{ Params: { projectId: string } }>("/api/projects/:projectId/narration/generate", async (request, reply) => {
    if (dependencies.narration?.generateNarration === undefined) {
      return reply.code(501).send({ kind: "not-found", message: "narration generation route is not available.", choices: [] });
    }

    return sendNarrationStageResult(dependencies, reply, request.params.projectId, "generate-audio", await dependencies.narration.generateNarration({ projectId: request.params.projectId }));
  });

  server.post<{ Params: { projectId: string; segmentId: string } }>(
    "/api/projects/:projectId/narration/segments/:segmentId/generate",
    async (request, reply) => {
      if (dependencies.narration?.generateSegment === undefined) {
        return reply.code(501).send({ kind: "not-found", message: "narration segment generation route is not available.", choices: [] });
      }

      return sendNarrationStageResult(
        dependencies, reply, request.params.projectId, "regenerate-segment",
        await dependencies.narration.generateSegment({
          projectId: request.params.projectId,
          segmentId: request.params.segmentId
        })
      );
    }
  );

  server.post<{ Params: { projectId: string }; Body: import("../shared/index.js").GenerateSubtitleTimingRequestBody | undefined }>("/api/projects/:projectId/narration/timing", async (request, reply) => {
    const body = request.body;
    if (body !== undefined && (body === null || typeof body !== "object" || Array.isArray(body)
      || Object.keys(body).some(key => key !== "alignmentMode")
      || (body.alignmentMode !== undefined && body.alignmentMode !== "generate" && body.alignmentMode !== "reuse-current"))) {
      return reply.code(400).send({ status: "blocked", issues: [{ code: "malformed-field",
        message: "Choose alignmentMode generate or reuse-current. Cached caption refresh never falls back to speech recognition." }] });
    }
    if (dependencies.narration?.generateSubtitleTiming === undefined) {
      return reply.code(501).send({ kind: "not-found", message: "subtitle timing route is not available.", choices: [] });
    }

    return sendNarrationStageResult(dependencies, reply, request.params.projectId, "generate-timing", await dependencies.narration.generateSubtitleTiming({
      projectId: request.params.projectId, ...(body?.alignmentMode === undefined ? {} : { alignmentMode: body.alignmentMode })
    }));
  });

  server.post<{ Params: { projectId: string } }>("/api/projects/:projectId/narration/export", async (request, reply) => {
    if (dependencies.narration?.exportSubtitles === undefined) {
      return reply.code(501).send({ kind: "not-found", message: "subtitle export route is not available.", choices: [] });
    }

    return sendNarrationStageResult(dependencies, reply, request.params.projectId, "export-subtitles", await dependencies.narration.exportSubtitles({ projectId: request.params.projectId }));
  });

  server.post<{ Params: { projectId: string } }>("/api/projects/:projectId/narration/timeline", async (request, reply) => {
    if (dependencies.timeline === undefined) {
      return reply.code(501).send({
        status: "blocked",
        issues: [{ code: "timeline-not-configured", message: "Production timeline generation is not configured for the local shell." }]
      });
    }

    return sendNarrationStageResult(
      dependencies,
      reply,
      request.params.projectId,
      "generate-timeline",
      await dependencies.timeline.generate({ projectId: request.params.projectId, nonSpeech: [] })
    );
  });

  server.get<{ Params: { projectId: string } }>("/api/projects/:projectId/narration/readiness", async (request) => {
    if (dependencies.narration?.readReadiness === undefined) {
      return {
        status: "blocked",
        issues: [{ code: "not-found", message: "narration readiness route is not available." }],
        warnings: [],
        audioArtifactRefs: [],
        subtitleExportRefs: []
      };
    }

    const input = { projectId: request.params.projectId };
    const readiness = await dependencies.narration.readReadiness(input);
    return { ...readiness, ...(dependencies.narration.readStage === undefined ? {} : { stage: await dependencies.narration.readStage(input) }) };
  });

  server.get<{ Params: { projectId: string } }>("/api/projects/:projectId/narration/render-preflight", async (request) => {
    if (dependencies.narration?.readRenderPreflight === undefined) {
      return {
        status: "blocked",
        issues: [{ code: "not-found", message: "narration render preflight route is not available." }]
      };
    }

    return dependencies.narration.readRenderPreflight({ projectId: request.params.projectId });
  });

  server.get<{ Params: { projectId: string } }>("/api/projects/:projectId/render", async (request, reply) => {
    const cancellation = requestCancellation(request, reply);
    const input = { projectId: request.params.projectId, signal: cancellation.signal };
    try {
      const [preflight, attempt, logs, outputs] = await Promise.all([
        readRenderStageResource(
          dependencies.renderer?.readPreflight === undefined ? undefined : () => dependencies.renderer!.readPreflight!(input),
          "preflight",
          (result) => result.status === "blocked" ? "blocked" : "available"
        ),
        readRenderStageResource(
          dependencies.renderer?.readStatus === undefined ? undefined : () => dependencies.renderer!.readStatus!(input),
          "attempt status",
          (result) => result.status === "none" ? "empty" : result.status === "blocked" ? "blocked" : "available"
        ),
        readRenderStageResource(
          dependencies.renderer?.readLogs === undefined ? undefined : () => dependencies.renderer!.readLogs!(input),
          "logs",
          (result) => result.status === "no-render-attempt" ? "empty" : "available"
        ),
        readRenderStageResource(
          dependencies.renderer?.discoverOutputs === undefined ? undefined : () => dependencies.renderer!.discoverOutputs!(input),
          "outputs",
          (result) => result.status === "no-outputs-yet" ? "empty" : "available"
        )
      ]);

      return { preflight, attempt, logs, outputs } satisfies ShellRenderStageDataDto;
    } finally { cancellation.dispose(); }
  });

  server.get<{ Params: { projectId: string } }>("/api/projects/:projectId/render/preflight", async (request, reply) => {
    if (dependencies.renderer?.readPreflight === undefined) {
      return reply.code(503).send(createRendererUnavailableResponse());
    }

    const cancellation = requestCancellation(request, reply);
    try {
      return await dependencies.renderer.readPreflight({ projectId: request.params.projectId, signal: cancellation.signal });
    } finally { cancellation.dispose(); }
  });

  server.post<{ Params: { projectId: string } }>("/api/projects/:projectId/render/start", async (request, reply) => {
    if (dependencies.renderer?.startRender === undefined) {
      return reply.code(503).send(createRendererUnavailableResponse());
    }

    return dependencies.renderer.startRender({ projectId: request.params.projectId });
  });

  server.get<{ Params: { projectId: string } }>("/api/projects/:projectId/render/status", async (request, reply) => {
    if (dependencies.renderer?.readStatus === undefined) {
      return reply.code(503).send(createRendererUnavailableResponse());
    }

    return dependencies.renderer.readStatus({ projectId: request.params.projectId });
  });

  server.get<{ Params: { projectId: string }; Reply: ShellRenderAttemptObservationDto }>(
    "/api/projects/:projectId/render/attempt-observation", async (request, reply) => {
      const { projectId } = request.params;
      if (dependencies.renderer?.readAttemptObservation === undefined) {
        return reply.code(503).send({ ...createRendererUnavailableResponse(), projectId });
      }

      return dependencies.renderer.readAttemptObservation({ projectId });
    });

  server.get<{ Params: { projectId: string } }>("/api/projects/:projectId/render/logs", async (request, reply) => {
    if (dependencies.renderer?.readLogs === undefined) {
      return reply.code(503).send(createRendererUnavailableResponse());
    }

    return dependencies.renderer.readLogs({ projectId: request.params.projectId });
  });

  server.get<{ Params: { projectId: string } }>("/api/projects/:projectId/outputs", async (request, reply) => {
    if (dependencies.renderer?.discoverOutputs === undefined) {
      return reply.code(503).send(createRendererUnavailableResponse());
    }

    return dependencies.renderer.discoverOutputs({ projectId: request.params.projectId });
  });

  server.route<{
    Params: {
      projectId: string;
      attemptId: string;
      outputHash: string;
      artifactKind: OutputArtifactKind;
      deliveryMode: "media" | "download";
    };
  }>({
    method: "GET",
    url: "/api/projects/:projectId/outputs/:attemptId/:outputHash/:artifactKind/:deliveryMode",
    exposeHeadRoute: true,
    async handler(request, reply) {
      if (request.params.deliveryMode !== "media" && request.params.deliveryMode !== "download") {
        return reply.code(404).send({ status: "not-found", code: "output-route-not-found", message: "The requested output route was not found." });
      }
      if (dependencies.outputDelivery?.resolveArtifact === undefined) {
        return reply.code(503).send({ status: "unavailable", code: "output-delivery-unavailable", message: "Output delivery is not configured." });
      }

      const result = await dependencies.outputDelivery.resolveArtifact({
        projectId: request.params.projectId,
        attemptId: request.params.attemptId,
        outputHash: request.params.outputHash,
        artifactKind: request.params.artifactKind
      });
      if (result.status !== "resolved") {
        return reply.code(result.status === "stale" ? 409 : 404).send(result);
      }

      const range = parseOutputByteRange(request.headers.range, result.metadata.contentLength, result.metadata.acceptsByteRanges);
      if (range.status === "malformed") {
        return reply.code(400).send({ status: "invalid-range", code: "malformed-range", message: "The request must contain one valid byte range." });
      }
      if (range.status === "unsatisfiable") {
        return reply
          .header("content-range", `bytes */${result.metadata.contentLength}`)
          .code(416)
          .send({ status: "invalid-range", code: "unsatisfiable-range", message: "The requested byte range is outside the current artifact." });
      }

      const contentLength = range.status === "partial"
        ? range.end - range.start + 1
        : result.metadata.contentLength;
      reply
        .header("content-type", result.metadata.contentType)
        .header("content-length", String(contentLength))
        .header("content-disposition", outputContentDisposition(request.params.deliveryMode, result.metadata.fileName));
      if (result.metadata.acceptsByteRanges) reply.header("accept-ranges", "bytes");
      if (range.status === "partial") reply.header("content-range", `bytes ${range.start}-${range.end}/${result.metadata.contentLength}`);

      const statusCode = range.status === "partial" ? 206 : 200;
      if (request.method === "HEAD") {
        reply.code(statusCode);
        reply.raw.statusCode = statusCode;
        for (const [name, value] of Object.entries(reply.getHeaders())) {
          if (value !== undefined) reply.raw.setHeader(name, value);
        }
        reply.hijack();
        reply.raw.end();
        return reply;
      }
      return reply.code(statusCode).send(result.openStream(range.status === "partial" ? { start: range.start, end: range.end } : undefined));
    }
  });

  server.post<{ Params: { projectId: string }; Body: ChooseRecoveryRequestBody }>(
    "/api/projects/:projectId/recovery",
    async (request, reply) => {
      if (
        request.body.choice === "import-backup" &&
        request.body.backupPath !== undefined &&
        dependencies.workspace.loadProject !== undefined &&
        dependencies.workspace.importBackup !== undefined
      ) {
        const loadedProject = await dependencies.workspace.loadProject({ projectId: request.params.projectId });
        if (loadedProject.status !== "loaded") {
          return reply.code(404).send({ kind: "not-found", message: "Project was not found.", choices: ["reload-project"] });
        }

        return dependencies.workspace.importBackup({
          projectPath: loadedProject.snapshot.projectPath,
          backupManifestPath: request.body.backupPath
        });
      }

      return reply.code(200).send({
        status: "accepted",
        recovery: {
          kind: request.body.kind,
          message: `Recovery choice ${request.body.choice} accepted.`,
          choices: [request.body.choice],
          ...(request.body.stageId === undefined ? {} : { stageId: request.body.stageId })
        }
      });
    }
  );

  server.post<{ Params: { projectId: string } }>("/api/projects/:projectId/select", async (request, reply) =>
    openProjectDashboard(dependencies, request.params.projectId, reply)
  );

  server.post<{ Params: { projectId: string }; Body: { readonly stageId?: string } }>(
    "/api/projects/:projectId/resume",
    async (request, reply) => {
      const dashboard = await readProjectDashboard(dependencies, request.params.projectId);
      if (dashboard === undefined) {
        return reply.code(404).send({ kind: "not-found", message: "Project was not found.", choices: ["reload-project"] });
      }

      return {
        projectId: request.params.projectId,
        stageId: request.body.stageId ?? dashboard.selectedStage
      };
    }
  );

  return server;
}

async function sendNarrationStageResult(
  dependencies: LocalShellServerDependencies,
  reply: { code(statusCode: number): { send(payload: unknown): unknown } },
  projectId: string,
  action: "generate-audio" | "regenerate-segment" | "generate-timing" | "export-subtitles" | "generate-timeline",
  result: { readonly status: string; readonly issues?: readonly unknown[] }
): Promise<unknown> {
  if (dependencies.narration?.readStage === undefined) {
    return result.status === "blocked" ? reply.code(409).send(result) : result;
  }
  const stage = await dependencies.narration.readStage({ projectId });
  if (result.status === "blocked") {
    return reply.code(409).send({ status: "blocked", issues: result.issues ?? [], stage });
  }
  const invalidatedKinds = action === "generate-timeline"
    ? [] as const
    : action === "generate-timing"
    ? ["subtitle-srt", "subtitle-vtt", "production-timeline"] as const
    : action === "generate-audio" || action === "regenerate-segment"
      ? ["speech-timing", "rich-captions", "subtitle-srt", "subtitle-vtt", "production-timeline"] as const
      : ["production-timeline"] as const;
  const completedAt = dependencies.now?.() ?? new Date().toISOString();
  return {
    status: "succeeded",
    outcome: {
      action,
      status: "succeeded",
      completedAt,
      changedSegmentIds: [],
      invalidated: invalidatedKinds.map((kind) => ({ kind, current: false, invalidatedAt: completedAt, reason: `${action}-completed` }))
    },
    stage
  };
}

function createRendererUnavailableResponse(): ShellRendererUnavailableDto {
  return {
    status: "unavailable",
    code: "renderer-unavailable",
    message: "Renderer service is not configured for the local shell."
  };
}

async function runProductionOperation<T>(
  dependencies: LocalShellServerDependencies,
  message: string,
  operation: (workflow: Partial<ProductionWorkflowService>) => Promise<T> | undefined
): Promise<T | ShellProductionWorkflowUnavailableDto> {
  if (dependencies.productionWorkflow === undefined) return productionWorkflowUnavailable(message);
  try {
    return await operation(dependencies.productionWorkflow) ?? productionWorkflowUnavailable(message);
  } catch {
    return productionWorkflowUnavailable(temporaryUnavailableMessage(message));
  }
}

function productionWorkflowUnavailable(message: string) {
  return { status: "unavailable" as const, code: "production-workflow-unavailable" as const, message };
}

function temporaryUnavailableMessage(message: string): string {
  return message.replace(/ (is|are) not configured\.$/u, (_match, verb: string) => ` ${verb} temporarily unavailable.`);
}

/** A normal response close is not cancellation; an abandoned socket is. */
function requestCancellation(request: FastifyRequest, reply: FastifyReply) {
  const controller = new AbortController();
  const abort = () => controller.abort();
  const close = () => { if (!reply.raw.writableEnded) abort(); };
  request.raw.once("aborted", abort);
  reply.raw.once("close", close);
  if (request.raw.aborted || reply.raw.destroyed) abort();
  return { signal: controller.signal, dispose() {
    request.raw.removeListener("aborted", abort);
    reply.raw.removeListener("close", close);
  } };
}

async function readRenderStageResource<T>(
  read: (() => Promise<T>) | undefined,
  label: string,
  classify: (result: T) => "available" | "blocked" | "empty"
): Promise<ShellRenderStageResourceDto<T>> {
  if (read === undefined) {
    return {
      state: "unavailable",
      code: "renderer-unavailable",
      message: `Render ${label} is unavailable because the renderer service is not configured.`
    };
  }

  try {
    const data = await read();
    return { state: classify(data), data };
  } catch {
    return {
      state: "unavailable",
      code: "render-subread-failed",
      message: `Render ${label} is temporarily unavailable.`
    };
  }
}

function createSourceWorkflowUnavailableResponse(): ShellSourceWorkflowReadModelDto {
  return {
    status: "unavailable",
    code: "source-workflow-unavailable",
    message: "Source workflow service is not configured for the local shell."
  };
}

async function readSourceWorkflow(
  dependencies: LocalShellServerDependencies,
  projectId: string
): Promise<ShellSourceWorkflowReadModelDto | unknown> {
  const [collectionResult, readinessResult] = await Promise.all([
    dependencies.sources!.ensureSourceCollection!({ projectId }),
    dependencies.sources!.readReadiness!({ projectId })
  ]);
  if (collectionResult.status !== "ready" || readinessResult.status !== "ready") {
    return readinessResult.status === "ready" ? collectionResult : readinessResult;
  }

  return createSourceWorkflowReadModel(projectId, collectionResult.collection, readinessResult.readiness);
}

async function sourceOperationResponse(
  dependencies: LocalShellServerDependencies,
  projectId: string,
  result: unknown
): Promise<{ readonly result: unknown; readonly workflow: ShellSourceWorkflowReadModelDto | unknown }> {
  return {
    result,
    workflow: await readSourceWorkflow(dependencies, projectId)
  };
}

function createSourceWorkflowReadModel(
  projectId: string,
  collection: SourceCollection,
  readiness: SourceReadinessResult
): ShellSourceWorkflowReadModelDto {
  return {
    status: "ready",
    projectId,
    readiness: {
      readyCount: readiness.ready.length,
      pendingCount: readiness.partial.length,
      issueCount: countIssueSources(readiness),
      readySourceIds: readiness.ready,
      activeSourceIds: readiness.activeSourceIds,
      issueBuckets: readiness.issueBuckets
    },
    approval: readiness.approval,
    sources: Object.values(collection.sources).map(createSourceWorkflowRow),
    issues: []
  };
}

function createSourceWorkflowRow(source: SourceRecord): ShellSourceWorkflowRowDto {
  return {
    sourceId: source.sourceId,
    url: source.url,
    ...(typeof source.title === "string" ? { title: source.title } : {}),
    status: source.status,
    origin: source.origin,
    ...(source.attribution?.resolvedUrl === undefined ? {} : { resolvedUrl: source.attribution.resolvedUrl }),
    ...(source.attribution?.publisher === undefined ? {} : { publisher: source.attribution.publisher }),
    ...(source.attribution?.fetchedAt === undefined ? {} : { fetchedAt: source.attribution.fetchedAt }),
    artifacts: source.artifacts.map((artifact) => ({
      kind: artifact.kind,
      path: artifact.path,
      hash: artifact.hash,
      createdAt: artifact.createdAt
    })),
    issues: source.issues.map((issue) => ({
      code: issue.code,
      message: issue.message,
      actions: issue.actions,
      recordedAt: issue.recordedAt
    }))
  };
}

function countIssueSources(readiness: SourceReadinessResult): number {
  return new Set([
    ...readiness.failed,
    ...readiness.duplicate,
    ...readiness.lowQuality,
    ...readiness.paywalled,
    ...readiness.blocked
  ]).size;
}

async function openProjectDashboard(
  dependencies: LocalShellServerDependencies,
  projectId: string,
  reply: { code(statusCode: number): { send(payload: unknown): unknown } }
): Promise<unknown> {
  const dashboard = await readProjectDashboard(dependencies, projectId);
  if (dashboard === undefined) {
    return reply.code(404).send({ kind: "not-found", message: "Project was not found.", choices: ["reload-project"] });
  }

  return dashboard;
}

async function readProjectDashboard(
  dependencies: LocalShellServerDependencies,
  projectId: string
): Promise<ShellDashboardDto | undefined> {
  if (dependencies.workspace.loadProject === undefined) {
    return undefined;
  }

  const result = await traceDiagnostic("dashboard.manifest", () => dependencies.workspace.loadProject!({ projectId }));
  if (result.status !== "loaded") {
    return undefined;
  }

  const folderName = result.snapshot.projectPath.split("/").at(-1) ?? result.snapshot.manifest.projectId;
  const [projected, providers] = await Promise.all([
    readProjectedProject(dependencies, projectSummaryFromManifest(folderName, result.snapshot.projectPath, result.snapshot.manifest)),
    traceDiagnostic("dashboard.providers", () => readProviderSummary(dependencies))
  ]);
  return { ...projected, providers };
}

/** All project routes use one read composition; only the domain services touch project files. */
async function readProjectedProject(
  dependencies: LocalShellServerDependencies,
  discovered: ProjectSummary
): Promise<Pick<ShellDashboardDto, "project" | "selectedStage" | "readiness" | "editorialHandoff">> {
  const input = { projectId: discovered.projectId };
  // Source reads may create/register the collection. Finish that before consumers read its evidence.
  const sources = await readWorkflowResource(dependencies.sources?.readReadiness === undefined
    ? undefined : () => dependencies.sources!.readReadiness!(input), "sources");
  const [artifacts, approvalEntries, narration, production, rendererStatus] = await Promise.all([
    traceDiagnostic("dashboard.artifacts", () => readArtifactProjectionEvidence(dependencies, input.projectId)),
    traceDiagnostic("dashboard.approvals", () => readEditorialApprovalEvidence(dependencies, input.projectId)),
    readWorkflowResource(dependencies.narration?.readStage === undefined
      ? undefined : () => dependencies.narration!.readStage!(input), "narration"),
    readWorkflowResource(dependencies.productionWorkflow?.read === undefined
      ? undefined : () => dependencies.productionWorkflow!.read!(input), "production"),
    readWorkflowResource(dependencies.renderer?.readStatus === undefined
      ? undefined : () => dependencies.renderer!.readStatus!(input), "render-status")
  ]);
  // Domain "ensure" reads can register metadata. Return the current manifest summary, not the pre-read snapshot.
  const loaded = await traceDiagnostic("dashboard.manifest-refresh", async () => dependencies.workspace.loadProject?.(input));
  const project = loaded?.status === "loaded"
    ? projectSummaryFromManifest(discovered.folderName, loaded.snapshot.projectPath, loaded.snapshot.manifest)
    : discovered;
  const projection = projectShellWorkflow({ project, sources, artifacts, approvals: approvalEntries, narration, production, rendererStatus });
  const canHandOff = artifacts.state === "empty" &&
    projection.readiness.some((stage) => stage.stageId === "sources" && stage.status === "completed");
  return {
    project: createShellProjectSummary(project, projection),
    selectedStage: projection.lastValidStage,
    readiness: projection.readiness,
    ...(canHandOff ? { editorialHandoff: { projectPath: resolve(project.projectPath) } } : {})
  };
}

async function readEditorialApprovalEvidence(dependencies: LocalShellServerDependencies, projectId: string) {
  const entries = {} as Record<typeof reviewableArtifactStageIds[number], ProductionWorkflowResource<Awaited<ReturnType<ApprovalWorkflowService["readApproval"]>>>>;
  // First-use approval reads share one state file; serial reads avoid competing initialization writes.
  for (const stage of reviewableArtifactStageIds) {
    entries[stage] = await readWorkflowResource(dependencies.approvals?.readApproval === undefined
      ? undefined : () => dependencies.approvals!.readApproval!({ projectId, stage }), `${stage}-approval`);
  }
  return entries;
}

async function readArtifactProjectionEvidence(
  dependencies: LocalShellServerDependencies, projectId: string
): Promise<ProductionWorkflowResource<ArtifactReadinessResult>> {
  if (dependencies.artifacts?.loadActiveArtifactSet === undefined) return workflowUnavailable("artifacts");
  try {
    const loaded = await dependencies.artifacts.loadActiveArtifactSet({ projectId });
    if (loaded.status === "not-found") return { state: "empty", message: "No active editorial bundle." };
    if (loaded.status === "invalid") return { state: "blocked", issues: loaded.issues };
    if (loaded.status !== "loaded") return workflowUnavailable("artifacts");
    return readWorkflowResource(dependencies.artifacts.readReadiness === undefined
      ? undefined : () => dependencies.artifacts!.readReadiness!({ projectId }), "artifacts");
  } catch {
    return workflowUnavailable("artifacts", true);
  }
}

/** Failure recovery is scoped to one resource and never includes private transport/error text. */
async function readWorkflowResource<T>(read: (() => Promise<T>) | undefined, label: string): Promise<ProductionWorkflowResource<T>> {
  if (read === undefined) return workflowUnavailable(label);
  try {
    return { state: "available", value: await traceDiagnostic(label, read) };
  } catch {
    return workflowUnavailable(label, true);
  }
}

function workflowUnavailable(label: string, temporary = false) {
  return {
    state: "unavailable" as const,
    code: `workflow-${label}-unavailable`,
    message: temporary ? `${label} state is temporarily unavailable; retry or reload the project.`
      : `${label} service is not configured; start the complete local backend and reload the project.`
  };
}

async function readProviderSummary(dependencies: LocalShellServerDependencies): Promise<ShellProviderSummaryDto> {
  const providerSelections = await dependencies.providerConfiguration.loadSelections();
  const providerValidation = await dependencies.providerConfiguration.validateConfiguration();
  return {
    selections: providerSelections,
    providers: providerValidation.providers.map((provider) => ({
      stage: provider.stage,
      providerId: provider.providerId,
      configured: provider.configured,
      requiredSettings: provider.requiredSettings,
      issues: provider.issues.map((issue) => ({
        code: issue.code,
        field: issue.settingName,
        message: issue.message
      }))
    }))
  };
}

function projectSummaryFromManifest(folderName: string, projectPath: string, manifest: ProjectManifest): ProjectSummary {
  return {
    projectId: manifest.projectId,
    folderName,
    projectPath,
    title: manifest.title,
    source: manifest.source,
    updatedAt: manifest.updatedAt,
    stageState: Object.fromEntries(Object.entries(manifest.stages).map(([stageId, stage]) => [stageId, stage.status]))
  };
}

type ParsedOutputByteRange =
  | { readonly status: "complete" }
  | { readonly status: "partial"; readonly start: number; readonly end: number }
  | { readonly status: "malformed" }
  | { readonly status: "unsatisfiable" };

function parseOutputByteRange(
  header: string | undefined,
  contentLength: number,
  acceptsByteRanges: boolean
): ParsedOutputByteRange {
  if (header === undefined) return { status: "complete" };
  if (!acceptsByteRanges || header.includes(",")) return { status: "malformed" };
  const match = /^bytes=(\d*)-(\d*)$/u.exec(header);
  if (match === null || (match[1] === "" && match[2] === "")) return { status: "malformed" };

  const startText = match[1]!;
  const endText = match[2]!;
  if (startText === "") {
    const suffixLength = Number(endText);
    if (!Number.isSafeInteger(suffixLength)) return { status: "malformed" };
    if (suffixLength <= 0 || contentLength <= 0) return { status: "unsatisfiable" };
    return { status: "partial", start: Math.max(contentLength - suffixLength, 0), end: contentLength - 1 };
  }

  const start = Number(startText);
  const requestedEnd = endText === "" ? contentLength - 1 : Number(endText);
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(requestedEnd)) return { status: "malformed" };
  if (start >= contentLength || requestedEnd < start || contentLength <= 0) return { status: "unsatisfiable" };
  return { status: "partial", start, end: Math.min(requestedEnd, contentLength - 1) };
}

function outputContentDisposition(mode: "media" | "download", fileName: string): string {
  const safeFileName = fileName.replace(/["\\\r\n]/gu, "_");
  return `${mode === "download" ? "attachment" : "inline"}; filename="${safeFileName}"`;
}

/** Shared review composition keeps read and mutation responses on the same domain evidence. */
async function readArtifactReview(dependencies: LocalShellServerDependencies, projectId: string) {
  const loaded = await dependencies.artifacts!.loadActiveArtifactSet!({ projectId });
  if (loaded.status !== "loaded") {
    return loaded;
  }

  const readiness =
    dependencies.artifacts!.readReadiness === undefined
      ? { status: "ready" as const, issues: [], unresolvedBlockingFlags: [] }
      : await dependencies.artifacts!.readReadiness({ projectId });
  const metadataResults =
    dependencies.artifacts!.readApprovalMetadata === undefined
      ? []
      : await Promise.all(
          reviewableArtifactStageIds.map((stage) =>
            dependencies.artifacts!.readApprovalMetadata!({ projectId, stage })
          )
        );
  const approvalMetadata = metadataResults.flatMap((result) =>
    result.status === "available" ? [result.metadata] : []
  );
  const approvalResults = [];
  if (dependencies.approvals?.readApproval !== undefined) {
    for (const stage of reviewableArtifactStageIds) {
      approvalResults.push(await dependencies.approvals.readApproval({ projectId, stage }));
    }
  }

  return {
    artifactSetVersion: loaded.artifactSet.version === undefined ? undefined : {
      version: loaded.artifactSet.version.version, hash: loaded.artifactSet.version.hash
    },
    artifacts: createShellArtifactReviewSummaries(loaded.artifactSet, readiness, approvalMetadata),
    approvals: createShellApprovalSummaries(approvalResults, readiness.status),
    handoffs: []
  };
}
