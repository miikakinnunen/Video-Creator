import type { SetNumericPronunciationRequestBody, RevokeNumericPronunciationRequestBody, ReadNumericSpeechResult, MutateNumericSpeechResult,
  ReadNumericPronunciationPreviewResult, ReadNumericSpeechPreparationResult, SaveNumericSpeechReviewBatchRequestBody,
  SaveNumericSpeechReviewBatchResult, RevokeNumericSpeechReviewRequestBody, RevokeNumericSpeechReviewResult } from "../shared/numeric-speech-contracts.js";
import type { BoundaryReviewClient, ReadBoundaryAudioResult } from "../shared/boundary-review-contracts.js";
/**
 * Typed API client for the local React operator shell.
 * This module owns browser-to-backend route calls and JSON body construction,
 * but it does not read project files or implement workflow domain decisions.
 */
import type {
  ResolveReviewFlagRequestBody,
  ResolveReviewFlagResponseDto,
  AddManualSourceUrlRequestBody,
  AddManualSourceUrlResponseDto,
  ApproveStageRequestBody,
  ApproveSourceReadinessRequestBody,
  ApproveSourceReadinessResponseDto,
  CaptureSourcesRequestBody,
  CaptureSourcesResponseDto,
  AcceptProductionBaselineRequestBody,
  ApproveProductionPackageRequestBody,
  ChooseRecoveryRequestBody,
  CreateShellProjectRequestBody,
  CreateProductionPackageRequestBody,
  ShellCreateProductionPackageRequestResponseDto,
  DiscoverSourcesRequestBody,
  DiscoverSourcesResponseDto,
  EditArtifactRequestBody,
  EditStageNoteRequestBody,
  ImportArtifactRequestBody,
  ImportProductionPackageRequestBody,
  RequestRegenerationBody,
  ResumeShellStageRequestBody,
  ShellDashboardDto,
  ShellGenerateNarrationResponseDto,
  ShellNarrationPreviewDto,
  ShellNarrationReadinessDto,
  ShellNarrationMutationResponseDto,
  ShellNarrationRenderPreflightDto,
  ShellProjectListDto,
  ShellProjectDiscoveryDto,
  ShellProjectWorkspaceDto,
  ShellProductionWorkflowDto,
  ShellProviderSummaryDto,
  ShellRenderAttemptObservationDto,
  ShellRenderLogsDto,
  ShellRenderOutputDiscoveryDto,
  ShellRenderPreflightDto,
  ShellRenderStageDataDto,
  ShellRenderStatusDto,
  ShellStartRenderResponseDto,
  ShellSubtitleExportResponseDto,
  ShellSubtitleTimingResponseDto,
  GenerateSubtitleTimingRequestBody,
  StartProductionAssessmentRequestBody,
  SubmitProductionReviewRequestBody,
  UploadSourceScreenshotRequestBody
} from "../shared/index.js";
import { isReadCorrectionGuidanceRequestBody, isShellCorrectionGuidanceResponse, type ReadCorrectionGuidanceRequestBody, type ShellCorrectionGuidanceResponseDto } from "../shared/correction-guidance-contracts.js";
import { isAttachSceneImageMetadata, isChangeSceneImagePresentationBody, isReconcileSceneImagesBody,
  isSceneVisualStateResponse, isSceneImageReviewResponse, isSceneImageMutationResponse,
  type AttachSceneImageMetadata, type ChangeSceneImagePresentationBody, type ReconcileSceneImagesBody,
  type SceneVisualStateResponseDto, type SceneImageReviewResponseDto, type SceneImageMutationResponseDto } from "../shared/scene-image-contracts.js";
import { generatedResultUrl, generatedResultConfirmationUrl, generatedResultRetryUrl, isGeneratedAttachmentResponse, isGeneratedConfirmation,
  isGeneratedIssues, isGeneratedResultDto, isGeneratedSelection, type ApproveGeneratedStoryboardResponseDto,
  type GeneratedAttachmentResponseDto, type GeneratedResultDto, type GeneratedSelection, type SavedGeneratedConfirmation } from "../shared/generated-result-contracts.js";

/** Transport function injected for tests or supplied by the browser runtime. */
export type ShellFetch = (input: string, init?: RequestInit) => Promise<Response>;

/** Error thrown when the backend returns a non-2xx shell response. */
export class ShellApiError extends Error {
  /** Route literal that produced the failed response. */
  readonly route: string;
  /** HTTP status returned by the local backend. */
  readonly statusCode: number;
  /** Parsed JSON response body, when available. */
  readonly payload: unknown;

  /**
   * Creates an API error that preserves the typed backend payload.
   *
   * @param route - Backend route that failed.
   * @param statusCode - HTTP status returned by the backend.
   * @param payload - Parsed JSON body, or undefined if the body could not be decoded.
   */
  constructor(route: string, statusCode: number, payload: unknown) {
    super(`Shell API ${route} failed with HTTP ${statusCode}`);
    this.name = "ShellApiError";
    this.route = route;
    this.statusCode = statusCode;
    this.payload = payload;
  }
}

/** A request failed before it received an HTTP response. */
export class ShellNetworkError extends Error {
  constructor(readonly route: string, cause: unknown) {
    super("Could not connect to the workflow service.", { cause });
    this.name = "ShellNetworkError";
  }
}

/** A successful response could not be decoded. */
export class ShellInvalidResponseError extends Error {
  constructor(readonly route: string, cause: unknown) {
    super("The workflow service returned an invalid response.", { cause });
    this.name = "ShellInvalidResponseError";
  }
}

/** Source issue/readiness payload returned by the current source route. */
export type ShellSourceIssuesResponse = unknown;

/** Active artifact payload returned by the current artifact route. */
export type ShellActiveArtifactsResponse = unknown;

/** Generic mutation response for route-backed workflow actions. */
export type ShellActionResponse = unknown;

/** Stable output identity used to construct server-owned delivery URLs. */
export interface ShellOutputIdentity {
  readonly projectId: string;
  readonly attemptId: string;
  readonly outputHash: string;
}

export type ShellOutputCaptionKind = "captions-vtt" | "captions-srt";
export type ShellOutputDownloadKind = "video" | ShellOutputCaptionKind;

/** Public client contract consumed by the React app and frontend smoke tests. */
export interface ShellApiClient extends BoundaryReviewClient {
  /** Lists manifest metadata without domain workflow projection. */
  discoverProjects(): Promise<ShellProjectDiscoveryDto>;
  readNumericSpeech(projectId: string, options?: { readonly signal?: AbortSignal }): Promise<ReadNumericSpeechResult>;
  setNumericPronunciation(projectId: string, body: SetNumericPronunciationRequestBody, options?: { readonly signal?: AbortSignal }): Promise<MutateNumericSpeechResult>;
  revokeNumericPronunciation(projectId: string, body: RevokeNumericPronunciationRequestBody, options?: { readonly signal?: AbortSignal }): Promise<MutateNumericSpeechResult>;
  readNumericSpeechPreparation(projectId: string, options?: { readonly signal?: AbortSignal }): Promise<ReadNumericSpeechPreparationResult>;
  saveNumericSpeechReviewBatch(projectId: string, body: SaveNumericSpeechReviewBatchRequestBody, options?: { readonly signal?: AbortSignal }): Promise<SaveNumericSpeechReviewBatchResult>;
  revokeNumericSpeechReview(projectId: string, body: RevokeNumericSpeechReviewRequestBody, options?: { readonly signal?: AbortSignal }): Promise<RevokeNumericSpeechReviewResult>;
  readNumericPronunciationPreview(projectId: string, input: { readonly expressionId: string; readonly binding: string }, options?: { readonly signal?: AbortSignal }): Promise<ReadNumericPronunciationPreviewResult>;

  /** Optional for older injected shell clients; production always provides image routes. */
  readSceneVisuals?(projectId: string, options?: { readonly signal?: AbortSignal }): Promise<SceneVisualStateResponseDto>;
  attachSceneImage?(projectId: string, metadata: AttachSceneImageMetadata, image: Blob, options?: { readonly signal?: AbortSignal }): Promise<SceneImageMutationResponseDto>;
  changeSceneImagePresentation?(projectId: string, body: ChangeSceneImagePresentationBody, options?: { readonly signal?: AbortSignal }): Promise<SceneImageMutationResponseDto>;
  reviewSceneImages?(projectId: string, options?: { readonly signal?: AbortSignal }): Promise<SceneImageReviewResponseDto>;
  reconcileSceneImages?(projectId: string, body: ReconcileSceneImagesBody, options?: { readonly signal?: AbortSignal }): Promise<SceneImageMutationResponseDto>;
  importGeneratedResult?(projectId: string): Promise<GeneratedResultDto>;
  readGeneratedResult?(projectId: string, options?: { readonly signal?: AbortSignal }): Promise<GeneratedResultDto | undefined>;
  readGeneratedConfirmation?(projectId: string, resultId: string, options?: { readonly signal?: AbortSignal }): Promise<SavedGeneratedConfirmation["confirmation"] | undefined>;
  approveGeneratedStoryboard?(projectId: string, body: ApproveStageRequestBody & { readonly generatedSelection: GeneratedSelection }):
    Promise<Extract<ApproveGeneratedStoryboardResponseDto, { status: "approved" }>>;
  retryGeneratedImages?(projectId: string, resultId: string): Promise<GeneratedAttachmentResponseDto>;
  /** Optional for compatibility with older shell integrations. */
  resolveReviewFlag?(projectId: string, flagId: string, body: ResolveReviewFlagRequestBody): Promise<ResolveReviewFlagResponseDto>;
  /** Lists valid and invalid projects for the first-screen browser. */
  listProjects(): Promise<ShellProjectListDto>;
  /** Creates a project and returns the backend creation response. */
  createProject(body: CreateShellProjectRequestBody): Promise<{ readonly project: ShellProjectListDto["projects"][number] }>;
  /** Reads the current manifest metadata used to enter a workspace. */
  readProjectWorkspace(projectId: string, options?: { readonly signal?: AbortSignal }): Promise<ShellProjectWorkspaceDto>;
  /** Opens a project dashboard by project ID. */
  openProject(projectId: string, options?: { readonly signal?: AbortSignal }): Promise<ShellDashboardDto>;
  /** Selects a project and returns its dashboard state. */
  selectProject(projectId: string): Promise<ShellDashboardDto>;
  /** Resumes a project stage, defaulting to the backend's last valid stage. */
  resumeProject(projectId: string, body: ResumeShellStageRequestBody): Promise<{ readonly projectId: string; readonly stageId: string }>;
  /** Reads provider configuration state for dashboard display. */
  readProviders(): Promise<ShellProviderSummaryDto>;
  /** Reads stage readiness badges for the selected project. */
  readReadiness(projectId: string, options?: { readonly signal?: AbortSignal }): Promise<unknown>;
  /** Reads source issue cards for the Sources tab. */
  readSourceIssues(projectId: string, options?: { readonly signal?: AbortSignal }): Promise<ShellSourceIssuesResponse>;
  /** Discovers candidate sources from the configured discovery provider. */
  discoverSources(projectId: string, body: DiscoverSourcesRequestBody): Promise<DiscoverSourcesResponseDto>;
  /** Adds one operator-supplied URL to the source workflow. */
  addManualSourceUrl(projectId: string, body: AddManualSourceUrlRequestBody): Promise<AddManualSourceUrlResponseDto>;
  /** Captures pending or selected source records. */
  captureSources(projectId: string, body: CaptureSourcesRequestBody): Promise<CaptureSourcesResponseDto>;
  /** Approves the current source set for downstream stages. */
  approveSourceReadiness(
    projectId: string,
    body: ApproveSourceReadinessRequestBody
  ): Promise<ApproveSourceReadinessResponseDto>;
  /** Retries one source issue. */
  retrySource(projectId: string, sourceId: string): Promise<ShellActionResponse>;
  /** Removes one source from active workflow state. */
  removeSource(projectId: string, sourceId: string): Promise<ShellActionResponse>;
  /** Attaches pasted source text as a fallback. */
  pasteSourceText(projectId: string, sourceId: string, text: string): Promise<ShellActionResponse>;
  /** Attaches screenshot metadata as a fallback. */
  uploadSourceScreenshot(projectId: string, sourceId: string, body: UploadSourceScreenshotRequestBody): Promise<ShellActionResponse>;
  /** Continues after accepting a source warning. */
  continueSourceWithWarning(projectId: string, sourceId: string, note?: string): Promise<ShellActionResponse>;
  /** Reads the active artifact set for artifact-backed tabs. */
  readActiveArtifacts(projectId: string, options?: { readonly signal?: AbortSignal }): Promise<ShellActiveArtifactsResponse>;
  /** Imports a handoff or manual JSON artifact set. */
  importArtifacts(projectId: string, body: ImportArtifactRequestBody): Promise<ShellActionResponse>;
  /** Edits one artifact field through the backend route. */
  editArtifact(projectId: string, body: EditArtifactRequestBody): Promise<ShellActionResponse>;
  /** Edits a stage note through the shell route. */
  editStageNote(projectId: string, body: EditStageNoteRequestBody): Promise<ShellActionResponse>;
  /** Approves a reviewable stage. */
  approveStage(projectId: string, body: ApproveStageRequestBody): Promise<ShellActionResponse>;
  /** Requests regeneration for a reviewable stage. */
  requestRegeneration(projectId: string, body: RequestRegenerationBody): Promise<ShellActionResponse>;
  /** Reads route-backed narration segment preview rows. */
  readNarrationPreview(projectId: string, options?: { readonly signal?: AbortSignal }): Promise<ShellNarrationPreviewDto>;
  readCaptionWarningAudio(projectId: string, previewId: string, options?: { readonly signal?: AbortSignal }): Promise<Blob>;
  acceptCaptionWording?(projectId: string, previewId: string, options?: {
    readonly signal?: AbortSignal; readonly decision?: import("../shared/shell-contracts.js").CaptionWordingDecision;
  }): Promise<{ readonly status: "accepted" }>;
  /** Generates narration for every approved script segment. */
  generateNarration(projectId: string): Promise<ShellGenerateNarrationResponseDto>;
  /** Regenerates one approved script segment. */
  regenerateNarrationSegment(projectId: string, segmentId: string): Promise<ShellGenerateNarrationResponseDto>;
  /** Generates speech timing, or explicitly refreshes captions from cached alignment. */
  generateSubtitleTiming(projectId: string, body?: GenerateSubtitleTimingRequestBody): Promise<ShellSubtitleTimingResponseDto>;
  /** Exports generated subtitle timing to subtitle files. */
  exportSubtitles(projectId: string): Promise<ShellSubtitleExportResponseDto>;
  /** Generates the canonical production timeline from current narration-stage inputs. */
  generateProductionTimeline(projectId: string): Promise<ShellNarrationMutationResponseDto>;
  /** Reads burned-in subtitle readiness. */
  readNarrationReadiness(projectId: string): Promise<ShellNarrationReadinessDto>;
  /** Reads narration/subtitle preflight state for future render. */
  readNarrationRenderPreflight(projectId: string): Promise<ShellNarrationRenderPreflightDto>;
  /** Reads storyboard renderer preflight state for the Render tab. */
  readRenderPreflight(projectId: string, options?: { readonly signal?: AbortSignal }): Promise<ShellRenderPreflightDto>;
  /** Reads independently available preflight, attempt, log, and output state. */
  readRenderStage(projectId: string, options?: { readonly signal?: AbortSignal }): Promise<ShellRenderStageDataDto>;
  /** Starts a storyboard render attempt. */
  startRender(projectId: string): Promise<ShellStartRenderResponseDto>;
  /** Reads current or latest storyboard render status. */
  readRenderStatus(projectId: string): Promise<ShellRenderStatusDto>;
  /** Observes the project's durable current attempt on an abortable, dedicated read. */
  readRenderAttemptObservation(projectId: string, options?: { readonly signal?: AbortSignal }): Promise<ShellRenderAttemptObservationDto>;
  /** Reads preserved storyboard render logs. */
  readRenderLogs(projectId: string): Promise<ShellRenderLogsDto>;
  /** Discovers current storyboard render outputs for the Outputs tab. */
  discoverRenderOutputs(projectId: string, options?: { readonly signal?: AbortSignal }): Promise<ShellRenderOutputDiscoveryDto>;
  /** Builds an identity-based URL for browser MP4 playback. */
  buildOutputMediaUrl(identity: ShellOutputIdentity): string;
  /** Builds an identity-based URL for one associated caption track. */
  buildOutputCaptionUrl(identity: ShellOutputIdentity & { readonly captionKind: ShellOutputCaptionKind }): string;
  /** Builds an identity-based attachment URL for a discovered artifact. */
  buildOutputDownloadUrl(identity: ShellOutputIdentity & { readonly artifactKind: ShellOutputDownloadKind }): string;
  readProductionWorkflow(projectId: string, packageTaskId?: string, options?: { readonly includeRender?: boolean; readonly signal?: AbortSignal }): Promise<ShellProductionWorkflowDto>;
  readProductionPackageReadiness(projectId: string, packageTaskId?: string, options?: { readonly signal?: AbortSignal }): Promise<import("../shared/shell-contracts.js").ShellProductionPackageReadinessDto>;
  readProductionCorrectionGuidance(projectId: string, body: ReadCorrectionGuidanceRequestBody, options?: { readonly signal?: AbortSignal }): Promise<ShellCorrectionGuidanceResponseDto>;
  createProductionPackageRequest(projectId: string, body: CreateProductionPackageRequestBody): Promise<ShellCreateProductionPackageRequestResponseDto>;
  readProductionPackageTask(projectId: string, taskId: string): Promise<ShellActionResponse>;
  importProductionPackage(projectId: string, body: ImportProductionPackageRequestBody): Promise<ShellActionResponse>;
  generateProductionPackageRerun(projectId: string, taskId: string): Promise<ShellActionResponse>;
  approveProductionPackage(projectId: string, body: ApproveProductionPackageRequestBody): Promise<ShellActionResponse>;
  startProductionRender(projectId: string): Promise<ShellActionResponse>;
  startProductionAssessment(projectId: string, body: StartProductionAssessmentRequestBody): Promise<ShellActionResponse>;
  readProductionAssessment(projectId: string, assessmentId: string, options?: { readonly signal?: AbortSignal }): Promise<ShellActionResponse>;
  readProductionFrame(
    projectId: string,
    assessmentId: string,
    frameId: string,
    options?: { readonly signal?: AbortSignal }
  ): Promise<ShellActionResponse>;
  acceptProductionBaseline(projectId: string, body: AcceptProductionBaselineRequestBody): Promise<ShellActionResponse>;
  listProductionBaselines(projectId: string, outputHash: string): Promise<ShellActionResponse>;
  submitProductionReview(projectId: string, body: SubmitProductionReviewRequestBody): Promise<ShellActionResponse>;
  listProductionReviews(projectId: string, outputHash: string): Promise<ShellActionResponse>;
  runRepresentativeSample(projectId: string): Promise<ShellActionResponse>;
  /** Sends one guided recovery choice to the backend. */
  chooseRecovery(projectId: string, body: ChooseRecoveryRequestBody): Promise<ShellActionResponse>;
}

/** Options for constructing the browser API client. */
export interface ShellApiClientOptions {
  /** Backend origin or relative prefix used before every `/api/*` route. */
  readonly baseUrl?: string;
  /** Fetch implementation, injected in tests and defaulting to `globalThis.fetch`. */
  readonly fetch?: ShellFetch;
}

/**
 * Creates a typed local-shell API client.
 *
 * @param options - Optional base URL and fetch dependency.
 * @returns Client methods for every route consumed by the frontend shell.
 */
export function createShellApiClient(options: ShellApiClientOptions = {}): ShellApiClient {
  const baseUrl = options.baseUrl ?? "";
  const fetchImpl = options.fetch ?? globalThis.fetch.bind(globalThis);

  return {
    async readSceneVisuals(projectId, options) {
      const payload: unknown = await request(fetchImpl, baseUrl, imageRoute(projectId), { signal: options?.signal });
      if (!isSceneVisualStateResponse(payload, projectId)) throw invalidImageResponse();
      return payload;
    },
    async attachSceneImage(projectId, metadata, image, options) {
      if (!isAttachSceneImageMetadata(metadata)) throw new Error("Invalid image metadata. Refresh, review the scene and retry.");
      const body = new FormData();
      body.append("metadata", JSON.stringify(metadata));
      body.append("image", image, "scene-image");
      const payload: unknown = await request(fetchImpl, baseUrl, `${imageRoute(projectId)}/images`, { method: "POST", body, signal: options?.signal });
      if (!isSceneImageMutationResponse(payload)) throw invalidImageResponse();
      return payload;
    },
    async changeSceneImagePresentation(projectId, body, options) {
      if (!isChangeSceneImagePresentationBody(body)) throw new Error("Invalid image framing. Refresh, review the scene and retry.");
      const payload: unknown = await request(fetchImpl, baseUrl, `${imageRoute(projectId)}/presentation`, { method: "POST", body, signal: options?.signal });
      if (!isSceneImageMutationResponse(payload)) throw invalidImageResponse();
      return payload;
    },
    async reviewSceneImages(projectId, options) {
      const payload: unknown = await request(fetchImpl, baseUrl, `${imageRoute(projectId)}/reconciliation`, { signal: options?.signal });
      if (!isSceneImageReviewResponse(payload)) throw invalidImageResponse();
      return payload;
    },
    async reconcileSceneImages(projectId, body, options) {
      if (!isReconcileSceneImagesBody(body)) throw new Error("Invalid image review. Refresh and review assignments again.");
      const payload: unknown = await request(fetchImpl, baseUrl, `${imageRoute(projectId)}/reconciliation`, { method: "POST", body, signal: options?.signal });
      if (!isSceneImageMutationResponse(payload) ||
          payload.generatedAttachment !== undefined && !isGeneratedAttachmentResponse(payload.generatedAttachment, projectId)) throw invalidImageResponse();
      return payload;
    },
    async importGeneratedResult(projectId) {
      const payload: unknown = await request(fetchImpl, baseUrl, generatedResultUrl(projectId), { method: "POST" });
      if (!record(payload) || payload.status !== "imported" || !isGeneratedResultDto(payload.result, projectId)) throw invalidGeneratedResponse();
      return payload.result;
    },
    async readGeneratedResult(projectId, options) {
      const payload: unknown = await request(fetchImpl, baseUrl, generatedResultUrl(projectId), { signal: options?.signal });
      if (record(payload) && payload.status === "empty") return undefined;
      if (!record(payload) || payload.status !== "ready" || !isGeneratedResultDto(payload.result, projectId)) throw invalidGeneratedResponse();
      return payload.result;
    },
    async readGeneratedConfirmation(projectId, resultId, options) {
      const payload: unknown = await request(fetchImpl, baseUrl, generatedResultConfirmationUrl(projectId, resultId), { signal: options?.signal });
      if (record(payload) && payload.status === "unconfirmed") return undefined;
      if (!record(payload) || payload.status !== "confirmed" || !isGeneratedConfirmation(payload.confirmation) ||
          payload.confirmation.projectId !== projectId || payload.confirmation.resultId !== resultId) throw invalidGeneratedResponse();
      return payload.confirmation;
    },
    async approveGeneratedStoryboard(projectId, body) {
      if (body.stage !== "storyboard" || !isGeneratedSelection(body.generatedSelection)) throw invalidGeneratedResponse();
      const route = `/api/projects/${encodeURIComponent(projectId)}/approvals`;
      const payload: unknown = await request(fetchImpl, baseUrl, route, { method: "POST", body });
      if (!record(payload) || payload.status !== "approved") throw new ShellApiError(route, 200, payload);
      const { resultId, candidateIds, approvalId } = body.generatedSelection;
      const { approval, generatedConfirmation, generatedAttachment } = payload;
      if (!record(approval) || approval.stage !== "storyboard" || approval.artifactVersion !== body.artifactVersion ||
          approval.artifactHash !== body.artifactHash || typeof approval.approvalId !== "string" ||
          (approvalId !== undefined && approval.approvalId !== approvalId) ||
          typeof approval.artifactId !== "string" || typeof approval.approver !== "string" || typeof approval.approvedAt !== "string" ||
          !record(generatedConfirmation)) throw invalidGeneratedResponse();
      if (generatedConfirmation.status === "confirmed") {
        const { confirmation } = generatedConfirmation;
        if (!isGeneratedConfirmation(confirmation) || confirmation.projectId !== projectId || confirmation.resultId !== resultId ||
            confirmation.approval.approvalId !== approval.approvalId || confirmation.approval.artifactHash !== body.artifactHash ||
            JSON.stringify(confirmation.candidateIds) !== JSON.stringify(candidateIds)) throw invalidGeneratedResponse();
      } else if (!["invalid", "conflict", "unavailable"].includes(String(generatedConfirmation.status)) ||
          !isGeneratedIssues(generatedConfirmation.issues)) throw invalidGeneratedResponse();
      if (generatedAttachment !== undefined && !isGeneratedAttachmentResponse(generatedAttachment, projectId, resultId)) throw invalidGeneratedResponse();
      return payload as unknown as Extract<ApproveGeneratedStoryboardResponseDto, { status: "approved" }>;
    },
    async retryGeneratedImages(projectId, resultId) {
      const payload: unknown = await request(fetchImpl, baseUrl, generatedResultRetryUrl(projectId, resultId), { method: "POST" });
      if (!isGeneratedAttachmentResponse(payload, projectId, resultId)) throw invalidGeneratedResponse();
      return payload;
    },
    resolveReviewFlag: (projectId, flagId, body) => request(fetchImpl, baseUrl,
      `/api/projects/${encodeURIComponent(projectId)}/artifacts/review-flags/${encodeURIComponent(flagId)}/resolve`, { method: "POST", body }),
    discoverProjects: () => request(fetchImpl, baseUrl, "/api/projects/discovery"),
    listProjects: () => request(fetchImpl, baseUrl, "/api/projects"),
    createProject: (body) => request(fetchImpl, baseUrl, "/api/projects", { method: "POST", body }),
    readProjectWorkspace: (projectId, options) => request(fetchImpl, baseUrl,
      `/api/projects/${encodeURIComponent(projectId)}/workspace`, { signal: options?.signal }),
    openProject: (projectId, options) => request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}`, { signal: options?.signal }),
    selectProject: (projectId) => request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/select`, { method: "POST" }),
    resumeProject: (projectId, body) =>
      request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/resume`, { method: "POST", body }),
    readProviders: () => request(fetchImpl, baseUrl, "/api/providers"),
    readReadiness: (projectId, options) => request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/readiness`, { signal: options?.signal }),
    readSourceIssues: (projectId, options) => request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/sources/issues`, { signal: options?.signal }),
    discoverSources: (projectId, body) =>
      request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/sources/discover`, { method: "POST", body }),
    addManualSourceUrl: (projectId, body) =>
      request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/sources/manual-url`, { method: "POST", body }),
    captureSources: (projectId, body) =>
      request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/sources/capture`, { method: "POST", body }),
    approveSourceReadiness: (projectId, body) =>
      request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/sources/approve-readiness`, { method: "POST", body }),
    retrySource: (projectId, sourceId) =>
      request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/sources/${encodeURIComponent(sourceId)}/retry`, {
        method: "POST"
      }),
    removeSource: (projectId, sourceId) =>
      request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/sources/${encodeURIComponent(sourceId)}/remove`, {
        method: "POST"
      }),
    pasteSourceText: (projectId, sourceId, text) =>
      request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/sources/${encodeURIComponent(sourceId)}/paste-text`, {
        method: "POST",
        body: { sourceId, text }
      }),
    uploadSourceScreenshot: (projectId, sourceId, body) =>
      request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/sources/${encodeURIComponent(sourceId)}/upload-screenshot`, {
        method: "POST",
        body
      }),
    continueSourceWithWarning: (projectId, sourceId, note) =>
      request(
        fetchImpl,
        baseUrl,
        `/api/projects/${encodeURIComponent(projectId)}/sources/${encodeURIComponent(sourceId)}/continue-with-warning`,
        { method: "POST", body: { sourceId, action: "continue-without-source", note } }
      ),
    readActiveArtifacts: (projectId, options) => request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/artifacts/active`, { signal: options?.signal }),
    importArtifacts: (projectId, body) =>
      request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/artifacts/import`, { method: "POST", body }),
    editArtifact: (projectId, body) =>
      request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/artifacts/edit`, { method: "POST", body }),
    editStageNote: (projectId, body) =>
      request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/artifacts/stage-note`, { method: "POST", body }),
    approveStage: (projectId, body) =>
      request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/approvals`, { method: "POST", body }),
    requestRegeneration: (projectId, body) =>
      request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/regenerate`, { method: "POST", body }),
    readBoundaryReview: (projectId, boundaryId, options) => request(fetchImpl, baseUrl, boundaryRoute(projectId, boundaryId, "review"), { signal: options?.signal }),
    confirmBoundaryReview: (projectId, boundaryId, body, options) => request(fetchImpl, baseUrl, boundaryRoute(projectId, boundaryId, "review"), { method: "POST", body, signal: options?.signal }),
    revokeBoundaryReview: (projectId, boundaryId, body, options) => request(fetchImpl, baseUrl, boundaryRoute(projectId, boundaryId, "review"), { method: "DELETE", body, signal: options?.signal }),
    readBoundaryAudio: async (projectId, boundaryId, query, options) => {
      const route = `${boundaryRoute(projectId, boundaryId, "audio")}?${new URLSearchParams(query)}`;
      const response = await fetchImpl(`${baseUrl}${route}`, { signal: options?.signal });
      if (!response.ok || !response.headers.get("content-type")?.startsWith("audio/wav")) {
        const payload = await response.json();
        if (!response.ok) throw new ShellApiError(route, response.status, payload);
        return payload as ReadBoundaryAudioResult;
      }
      const metadata = JSON.parse(response.headers.get("x-boundary-preview") ?? "null");
      if (!metadata || metadata.status !== "preview" || metadata.projectId !== projectId || metadata.boundaryId !== boundaryId
        || metadata.preview?.previewId !== query.previewId || metadata.preview?.bindingHash !== query.expectedBindingHash)
        throw new Error("Boundary preview identity changed; reload current audio before listening.");
      const bytes = new Uint8Array(await response.arrayBuffer());
      options?.signal?.throwIfAborted();
      return { ...metadata, bytes };
    },
    readNumericSpeech: (projectId, options) => request(fetchImpl, baseUrl, numericRoute(projectId), { signal: options?.signal }),
    setNumericPronunciation: (projectId, body, options) => request(fetchImpl, baseUrl, numericRoute(projectId), { method: "POST", body, signal: options?.signal }),
    revokeNumericPronunciation: (projectId, body, options) => request(fetchImpl, baseUrl, numericRoute(projectId), { method: "DELETE", body, signal: options?.signal }),
    readNumericSpeechPreparation: (projectId, options) =>
      request(fetchImpl, baseUrl, `${numericRoute(projectId)}/preparation`, { signal: options?.signal }),
    saveNumericSpeechReviewBatch: (projectId, body, options) =>
      request(fetchImpl, baseUrl, `${numericRoute(projectId)}/preparation`, { method: "POST", body, signal: options?.signal }),
    revokeNumericSpeechReview: (projectId, body, options) =>
      request(fetchImpl, baseUrl, `${numericRoute(projectId)}/preparation`, { method: "DELETE", body, signal: options?.signal }),
    readNumericPronunciationPreview: async (projectId, input, options) => {
      const route = `${numericRoute(projectId)}/preview?${new URLSearchParams(input)}`;
      const response = await fetchImpl(`${baseUrl}${route}`, { signal: options?.signal });
      if (!response.ok || !response.headers.get("content-type")?.startsWith("audio/wav")) {
        const payload = await response.json();
        if (!response.ok) throw new ShellApiError(route, response.status, payload);
        return payload as ReadNumericPronunciationPreviewResult;
      }
      const metadata = JSON.parse(response.headers.get("x-numeric-preview") ?? "null");
      if (!metadata || metadata.status !== "ready" || metadata.expressionId !== input.expressionId || metadata.binding !== input.binding)
        throw new Error("Numeric preview identity changed; reload pronunciation state before listening.");
      const bytes = new Uint8Array(await response.arrayBuffer());
      options?.signal?.throwIfAborted();
      return { ...metadata, bytes };
    },
    readNarrationPreview: (projectId, options) =>
      request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/narration/preview`, { signal: options?.signal }),
    readCaptionWarningAudio: async (projectId, previewId, options) => {
      const route = `/api/projects/${encodeURIComponent(projectId)}/narration/caption-warning-audio/${encodeURIComponent(previewId)}`;
      const response = await fetchImpl(`${baseUrl}${route}`, { signal: options?.signal });
      if (!response.ok) throw new ShellApiError(route, response.status, await response.json().catch(() => undefined));
      if (!response.headers.get("content-type")?.startsWith("audio/wav")) throw new Error("Expected a narration WAV clip.");
      return response.blob();
    },
    acceptCaptionWording: (projectId, previewId, options) => request(fetchImpl, baseUrl,
      `/api/projects/${encodeURIComponent(projectId)}/narration/caption-wording/${encodeURIComponent(previewId)}/accept`,
      { method: "POST", body: { listened: true, ...(options?.decision ? { decision: options.decision } : {}) }, signal: options?.signal }),
    generateNarration: (projectId) =>
      request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/narration/generate`, { method: "POST" }),
    regenerateNarrationSegment: (projectId, segmentId) =>
      request(
        fetchImpl,
        baseUrl,
        `/api/projects/${encodeURIComponent(projectId)}/narration/segments/${encodeURIComponent(segmentId)}/generate`,
        { method: "POST" }
      ),
    generateSubtitleTiming: (projectId, body) =>
      request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/narration/timing`, { method: "POST", ...(body === undefined ? {} : { body }) }),
    exportSubtitles: (projectId) =>
      request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/narration/export`, { method: "POST" }),
    generateProductionTimeline: (projectId) =>
      request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/narration/timeline`, { method: "POST" }),
    readNarrationReadiness: (projectId) =>
      request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/narration/readiness`),
    readNarrationRenderPreflight: (projectId) =>
      request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/narration/render-preflight`),
    readRenderStage: (projectId, options) => request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/render`, { signal: options?.signal }),
    readRenderPreflight: (projectId, options) => request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/render/preflight`, { signal: options?.signal }),
    startRender: (projectId) => request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/render/start`, { method: "POST" }),
    readRenderStatus: (projectId) => request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/render/status`),
    async readRenderAttemptObservation(projectId, options) {
      try {
        return await request<ShellRenderAttemptObservationDto>(
          fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/render/attempt-observation`, { signal: options?.signal }
        );
      } catch (error) {
        if (error instanceof ShellApiError && error.statusCode === 503 && record(error.payload)) {
          const { status, code, message, projectId: responseProjectId } = error.payload;
          if (status === "unavailable" && code === "renderer-unavailable" && typeof message === "string" && responseProjectId === projectId) {
            return { status, code, message, projectId };
          }
        }
        throw error;
      }
    },
    readRenderLogs: (projectId) => request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/render/logs`),
    discoverRenderOutputs: (projectId, options) => request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/outputs`, { signal: options?.signal }),
    buildOutputMediaUrl: (identity) => outputDeliveryUrl(baseUrl, identity, "video", "media"),
    buildOutputCaptionUrl: ({ captionKind, ...identity }) => outputDeliveryUrl(baseUrl, identity, captionKind, "media"),
    buildOutputDownloadUrl: ({ artifactKind, ...identity }) => outputDeliveryUrl(baseUrl, identity, artifactKind, "download"),
    readProductionPackageReadiness: (projectId, packageTaskId, options) => request(fetchImpl, baseUrl,
      `/api/projects/${encodeURIComponent(projectId)}/production-workflow/package-readiness${packageTaskId === undefined ? "" : `?packageTaskId=${encodeURIComponent(packageTaskId)}`}`, { signal: options?.signal }),
    readProductionWorkflow: (projectId, packageTaskId, options) => {
      const query = [packageTaskId === undefined ? undefined : `packageTaskId=${encodeURIComponent(packageTaskId)}`,
        options?.includeRender ? "includeRender=true" : undefined].filter(value => value !== undefined).join("&");
      return request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/production-workflow${query ? `?${query}` : ""}`, { signal: options?.signal });
    },
    async readProductionCorrectionGuidance(projectId, body, options) {
      if (!isReadCorrectionGuidanceRequestBody(body)) throw new Error("Invalid correction guidance request. Refresh exact quality evidence and select its package task.");
      // Freeze selection before awaiting transport so a caller cannot rebind it.
      const expected = structuredClone({ ...body, projectId });
      const { projectId: _projectId, ...requestBody } = expected;
      const payload: unknown = await request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/production-workflow/quality/correction-guidance`,
        { method: "POST", body: requestBody, signal: options?.signal });
      if (!isShellCorrectionGuidanceResponse(payload, expected)) throw new Error("Invalid correction guidance response. Refresh exact quality evidence before requesting guidance again.");
      return payload;
    },
    createProductionPackageRequest: (projectId, body) => request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/production-workflow/package/request`, { method: "POST", body }),
    readProductionPackageTask: (projectId, taskId) => request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/production-workflow/package/tasks/${encodeURIComponent(taskId)}`),
    importProductionPackage: (projectId, body) => request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/production-workflow/package/import`, { method: "POST", body }),
    generateProductionPackageRerun: (projectId, taskId) => request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/production-workflow/package/tasks/${encodeURIComponent(taskId)}/rerun`, { method: "POST" }),
    approveProductionPackage: (projectId, body) => request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/production-workflow/package/approve`, { method: "POST", body }),
    startProductionRender: (projectId) => request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/production-workflow/render/start`, { method: "POST" }),
    startProductionAssessment: (projectId, body) => request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/production-workflow/quality/assessments`, { method: "POST", body }),
    readProductionAssessment: (projectId, assessmentId, options) => request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/production-workflow/quality/assessments/${encodeURIComponent(assessmentId)}`, { signal: options?.signal }),
    readProductionFrame: (projectId, assessmentId, frameId, options) => request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/production-workflow/quality/frames/${encodeURIComponent(assessmentId)}/${encodeURIComponent(frameId)}`, { signal: options?.signal }),
    acceptProductionBaseline: (projectId, body) => request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/production-workflow/quality/baselines`, { method: "POST", body }),
    listProductionBaselines: (projectId, outputHash) => request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/production-workflow/quality/baselines?outputHash=${encodeURIComponent(outputHash)}`),
    submitProductionReview: (projectId, body) => request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/production-workflow/quality/reviews`, { method: "POST", body }),
    listProductionReviews: (projectId, outputHash) => request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/production-workflow/quality/reviews?outputHash=${encodeURIComponent(outputHash)}`),
    runRepresentativeSample: (projectId) => request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/production-workflow/sample`, { method: "POST" }),
    chooseRecovery: (projectId, body) =>
      request(fetchImpl, baseUrl, `/api/projects/${encodeURIComponent(projectId)}/recovery`, { method: "POST", body })
  };
}

function outputDeliveryUrl(
  baseUrl: string,
  identity: ShellOutputIdentity,
  artifactKind: ShellOutputDownloadKind,
  deliveryMode: "media" | "download"
): string {
  return `${baseUrl}/api/projects/${encodeURIComponent(identity.projectId)}/outputs/${encodeURIComponent(identity.attemptId)}/${encodeURIComponent(identity.outputHash)}/${artifactKind}/${deliveryMode}`;
}

interface RequestOptions {
  readonly method?: "GET" | "POST" | "DELETE";
  readonly body?: unknown;
  readonly signal?: AbortSignal;
}

async function request<T>(fetchImpl: ShellFetch, baseUrl: string, route: string, options: RequestOptions = {}): Promise<T> {
  const multipart = options.body instanceof FormData;
  const init: RequestInit = {
    method: options.method ?? "GET",
    headers: options.body === undefined || multipart ? undefined : { "content-type": "application/json" },
    body: multipart ? options.body as FormData : options.body === undefined ? undefined : JSON.stringify(options.body),
    signal: options.signal
  };
  options.signal?.throwIfAborted();
  let response: Response;
  try {
    response = await fetchImpl(`${baseUrl}${route}`, init);
  } catch (error) {
    options.signal?.throwIfAborted();
    throw new ShellNetworkError(route, error);
  }

  options.signal?.throwIfAborted();
  let payload: T;
  try {
    payload = (await response.json()) as T;
  } catch (error) {
    options.signal?.throwIfAborted();
    if (!response.ok) throw new ShellApiError(route, response.status, undefined);
    throw new ShellInvalidResponseError(route, error);
  }
  options.signal?.throwIfAborted();
  if (!response.ok) {
    throw new ShellApiError(route, response.status, payload);
  }

  return payload;
}

function imageRoute(projectId: string): string { return `/api/projects/${encodeURIComponent(projectId)}/visuals`; }
function invalidImageResponse(): Error { return new Error("Invalid scene image response. Refresh and review current scene assignments before retrying."); }
function invalidGeneratedResponse(): Error { return new Error("Invalid generated result response. Refresh Storyboard and review the current result."); }
function record(value: unknown): value is Record<string, unknown> { return value !== null && typeof value === "object" && !Array.isArray(value); }

function numericRoute(projectId: string) { return `/api/projects/${encodeURIComponent(projectId)}/narration/numeric-speech`; }

function boundaryRoute(projectId: string, boundaryId: string, kind: "review" | "audio") {
  return `/api/projects/${encodeURIComponent(projectId)}/narration/boundaries/${encodeURIComponent(boundaryId)}/${kind}`;
}
