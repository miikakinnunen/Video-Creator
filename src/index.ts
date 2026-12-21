/**
 * Public package entry point for project workspace and manifest operations.
 * It re-exports stable APIs for callers and does not own persistence,
 * schema validation, or recovery behavior directly.
 */

/** Identifies the OpenSpec capability implemented by this package. */
export const workspaceModuleName = "project-workspace-manifest";

export { workspaceManifestFileName } from "./filesystem/workspace-files.js";
export { runAssetCommand } from "./entrypoint/asset-command.js";
export { runAgentHandoffCommand } from "./entrypoint/agent-handoff-command.js";
export { runApprovalCommand } from "./entrypoint/approval-command.js";
export { runArtifactCommand } from "./entrypoint/artifact-command.js";
export { runProviderCommand } from "./entrypoint/provider-command.js";
export { runRenderPackageCommand } from "./entrypoint/render-package-command.js";
export { runRenderCommand } from "./entrypoint/render-command.js";
export { runNarrationCommand } from "./entrypoint/narration-command.js";
export { runTimelineCommand } from "./entrypoint/timeline-command.js";
export { runVisualMaterializationCommand } from "./entrypoint/visual-materialization-command.js";
export { runRenderPackageVisualCommand } from "./entrypoint/render-package-visual-command.js";
export type { RenderPackageVisualCommandInput, RenderPackageVisualCommandResult } from "./entrypoint/render-package-visual-command.js";
export { runSourceCommand } from "./entrypoint/source-command.js";
export { runWorkspaceCommand } from "./entrypoint/workspace-command.js";
export { validateRenderPackageManifest } from "./render-package/render-package-manifest.js";
export {
  createRenderPackageSemanticProjection,
  hashRenderPackageManifest
} from "./render-package/render-package-hashing.js";
export { createNodeRenderPackageFileInspector } from "./render-package/node-file-inspector.js";
export { createRenderPackageMemberValidator } from "./render-package/render-package-members.js";
export { createRenderPackageInputReader } from "./render-package/render-package-input-reader.js";
export { deriveRenderPackageReadiness } from "./render-package/render-package-readiness.js";
export { createRenderPackagePersistence } from "./render-package/render-package-persistence.js";
export { createRenderPackageService } from "./render-package/render-package-service.js";
export { createProductionRenderPackageUpstreamReader } from "./render-package/production-upstream-reader.js";
export { createProductionRenderPackageAdapters } from "./render-package/production-render-package-adapters.js";
export { createPacingPackagePlacementInspector } from "./render-package/pacing-package-placement.js";
export type { RenderPackagePacingInputs, RenderPackagePacingInspector } from "./render-package/index.js";
export {
  renderPackageArtifactId,
  renderPackageArtifactType,
  renderPackageIssueCodes,
  renderPackageMemberRoles,
  renderPackageReadinessStatuses,
  renderPackageRecoveryActions,
  renderPackageSchemaId,
  renderPackageSchemaVersion,
  renderPackageStateStatuses,
  renderPackageWarningSeverities
} from "./render-package/index.js";
export {
  hashAgentHandoffArtifact,
  serializeAgentHandoffArtifact,
  validateAgentHandoffImportedOutput,
  validateAgentHandoffRecoveryChoice,
  validateAgentHandoffRequest,
  validateAgentHandoffResult,
  validateAgentHandoffStatus,
  validateAgentHandoffValidationState
} from "./agent-handoff/agent-handoff-artifact.js";
export { createAgentSkillHandoffService } from "./agent-handoff/agent-skill-handoff-service.js";
export { createApprovalWorkflowService } from "./approvals/approval-workflow-service.js";
export { createApprovalWorkflowReader } from "./approvals/approval-workflow-service.js";
export {
  hashArtifactSet,
  proposeLegacyVisualRequirements,
  serializeArtifactSet,
  validateArtifactSet
} from "./artifacts/artifact-set.js";
export { createResearchScriptStoryboardArtifactService } from "./artifacts/research-script-storyboard-artifact-service.js";
export { createEditorialArtifactReader } from "./artifacts/research-script-storyboard-artifact-service.js";
export {
  agentHandoffOutputTypes,
  agentHandoffRecoveryChoiceKinds,
  agentHandoffRenderPackageContractIssueCodes,
  agentHandoffSchemaVersion,
  agentHandoffTargetSkills,
  agentHandoffTaskKinds,
  agentHandoffTaskStatuses,
  agentHandoffValidationIssueCodes
} from "./agent-handoff/index.js";
export {
  approvalInvalidationReasons,
  approvalReadStatuses,
  approvalStages,
  approvalValidationIssueCodes,
  unlockTargets
} from "./approvals/index.js";
export {
  artifactKinds,
  artifactReadinessStatuses,
  artifactSetSchemaVersion,
  artifactValidationIssueCodes,
  editableFieldKinds,
  editableStoryboardSceneFields,
  reviewFlagKinds,
  reviewFlagResolutionStatuses,
  scriptSectionKinds,
  visualRequirementKinds
} from "./artifacts/index.js";
export { hashAssetRegistry, inspectAssetRegistry, serializeAssetRegistry, validateAssetRegistry } from "./assets/asset-registry.js";
export { hashNarrationState, serializeNarrationState, validateNarrationState } from "./narration/narration-state.js";
export { hashSpeechTiming, serializeSpeechTiming, validateSpeechTiming } from "./narration/speech-timing.js";
export type { ValidateSpeechTimingOptions } from "./narration/speech-timing.js";
export {
  hashProductionTimeline,
  serializeProductionTimeline,
  validateProductionTimeline
} from "./timeline/timeline-state.js";
export {
  hashVisualCompositionDeclaration,
  hashVisualMaterialization,
  serializeVisualMaterialization,
  validateVisualMaterialization
} from "./visual-materialization/visual-materialization.js";
export type { ValidateVisualMaterializationOptions } from "./visual-materialization/visual-materialization.js";
export { createVisualMaterializationInputReader } from "./visual-materialization/materialization-input-reader.js";
export { deriveVisualMaterializationReadiness } from "./visual-materialization/materialization-readiness.js";
export { createLocalVisualMediaCandidateStore, createLocalSceneImageCandidateStore } from "./visual-materialization/media-candidate-store.js";
export { createStaticSceneImageDecoder, defaultSceneImageLimits } from "./visual-materialization/static-scene-image-decoder.js";
export type { SceneImageLimits, SceneImageRejectionReason, InspectSceneImageResult, StaticSceneImageDecoder, StaticSceneImageDecoderOptions } from "./visual-materialization/static-scene-image-decoder.js";
export type {
  LocalVisualMediaCandidate,
  LocalVisualMediaCandidateStoreOptions,
  PreparedVisualMedia,
  PrepareVisualMediaCandidateResult,
  VisualMediaCandidateIssue,
  VisualMediaCandidateRejectionReason,
  VisualMediaCandidateStore,
  VisualMediaPromotionResult
} from "./visual-materialization/media-candidate-store.js";
export { createVisualMaterializationCandidateIntakeService } from "./visual-materialization/visual-media-candidate-intake-service.js";
export { createProductionVisualIntakeRepository } from "./visual-materialization/production-visual-intake-repository.js";
export { createProjectVisualMutationCoordinator } from "./visual-materialization/project-visual-mutation-coordinator.js";
export type { ProjectVisualMutationCoordinator, VisualMutationLeaseResult } from "./visual-materialization/project-visual-mutation-coordinator.js";
export { createCoordinatedVisualIntakeActivation } from "./visual-materialization/coordinated-visual-intake-activation.js";
export type { CoordinatedVisualIntakeActivationDependencies, ImageActivationFaultPoint } from "./visual-materialization/coordinated-visual-intake-activation.js";
export type { ProductionVisualIntakeRepositoryDependencies, VisualIntakeCommitAdapter, VisualIntakeCommitInput } from "./visual-materialization/production-visual-intake-repository.js";
export { createSceneImageExpectedIdentity } from "./visual-materialization/scene-image-authority.js";
export type { SceneImageExpected } from "./visual-materialization/scene-image-authority.js";
export { createVisualReconciliationService } from "./visual-materialization/visual-reconciliation-service.js";
export type {
  ReconcileVisualAssignmentsInput,
  VisualReconciliationDependencies,
  VisualReconciliationExpected,
  VisualReconciliationReviewEntry,
  VisualReconciliationReviewResult,
  VisualReconciliationService
} from "./visual-materialization/visual-reconciliation-service.js";
export type {
  ActivateVisualMaterializationIntakeResult,
  VisualIntakeActivationIdentity,
  MaterializedVisualAssetIdentity,
  ReadVisualMaterializationIntakeResult,
  ResolveVisualMediaAssetMetadata,
  ResolveVisualMediaCandidateInput,
  ResolveSceneImageCandidateInput,
  SceneImageCandidateIntakeService,
  ResolveVisualMediaCandidateResult,
  VisualMaterializationCandidateIntakeDependencies,
  VisualMaterializationCandidateIntakeService,
  VisualMaterializationIntakeRepository,
  VisualMediaCandidate
} from "./visual-materialization/visual-media-candidate-intake-service.js";
export type {
  VisualMaterializationCommandDependencies,
  VisualMaterializationCommandInput,
  VisualMaterializationCommandResult
} from "./entrypoint/visual-materialization-command.js";
export type { DeriveVisualMaterializationReadinessInput } from "./visual-materialization/materialization-readiness.js";
export type {
  ReadVisualMaterializationInputsResult,
  VisualMaterializationAssetFileInput,
  VisualMaterializationCurrentInputs,
  VisualMaterializationInputReader,
  VisualMaterializationInputReaderDependencies,
  VisualMaterializationProjectInput,
  VisualMaterializationStoryboardInput,
  VisualMaterializationStoryboardRequirementInput,
  VisualMaterializationUpstreamReader,
  VisualMaterializationUpstreamReadResult
} from "./visual-materialization/materialization-input-reader.js";
export { createVisualMaterializationPersistence } from "./visual-materialization/materialization-persistence.js";
export type {
  ReadPersistedVisualMaterializationResult,
  SaveVisualMaterializationResult,
  VisualMaterializationPersistence,
  VisualMaterializationPersistenceDependencies,
  VisualMaterializationProjectLocator,
  VisualMaterializationRegistry
} from "./visual-materialization/materialization-persistence.js";
export { createVisualMaterializationService } from "./visual-materialization/visual-materialization-service.js";
export { createProductionVisualRuntime } from "./visual-materialization/production-visual-runtime.js";
export type { ProductionVisualRuntime, ProductionVisualRuntimeDependencies } from "./visual-materialization/production-visual-runtime.js";
export type { ProductionSceneImageService } from "./visual-materialization/production-scene-images.js";
export { createRenderPackageVisualProducer } from "./production-workflow/render-package-visual-producer.js";
export type { RenderPackageVisualProducer, RenderPackageVisualProducerDependencies, RenderPackageVisualProducerInput, RecordRenderPackageVisualInput, CurrentRenderPackageVisualInputs, InspectRenderPackageVisualResult, RecordRenderPackageVisualResult } from "./production-workflow/render-package-visual-producer.js";
export type {
  RecordCompositionDeclarationInput,
  RecordFailedVisualInput,
  RecordUnresolvedVisualInput,
  VisualMaterializationEntryMutationInput,
  VisualMaterializationMutationResult,
  VisualMaterializationService,
  VisualMaterializationServiceDependencies
} from "./visual-materialization/visual-materialization-service.js";
export type { ValidateProductionTimelineOptions } from "./timeline/timeline-state.js";
export { createProductionTimelineInputReader } from "./timeline/timeline-input-reader.js";
export type {
  ProductionTimelineCaptionCueInput,
  ProductionTimelineCaptionsInput,
  ProductionTimelineCurrentInputs,
  ProductionTimelineEditorialInput,
  ProductionTimelineInputReader,
  ProductionTimelineInputReaderDependencies,
  ProductionTimelineNarrationInput,
  ProductionTimelineNarrationSegmentInput,
  ProductionTimelineProjectInput,
  ProductionTimelineSpeechTimingInput,
  ProductionTimelineTimingSegmentInput,
  ProductionTimelineUpstreamReader,
  ProductionTimelineUpstreamReadResult,
  ReadProductionTimelineInputsResult
} from "./timeline/timeline-input-reader.js";
export { allocateProductionTimelineSpans } from "./timeline/timeline-allocation.js";
export type {
  AllocateProductionTimelineInput,
  AllocateProductionTimelineResult,
  ProductionTimelineNonSpeechInput
} from "./timeline/timeline-allocation.js";
export { validateProductionTimelineCoverage } from "./timeline/timeline-coverage.js";
export type { ValidateProductionTimelineCoverageOptions } from "./timeline/timeline-coverage.js";
export { createProductionTimelineService } from "./timeline/production-timeline-service.js";
export { createProductionTimelineRuntime, createProductionTimelineRuntimeInputReader } from "./timeline/production-timeline-runtime.js";
export { defaultScenePacingPolicy, productionScenePacingPolicy, resolveScenePacingPolicy } from "./timeline/scene-pacing-policy.js";
export type { ScenePacingPolicy, ScenePacingPolicyOverride, ResolveScenePacingPolicyResult } from "./timeline/scene-pacing-policy.js";
export { scenePacingPlanSchemaVersion } from "./timeline/scene-pacing-plan.js";
export type { ScenePacingPlan, LegacyScenePacingPlan, PacingEditorialInterval, PacingSourceRange, PacingInsertedSilence, PacingBoundaryDecision, PacingSceneVisibility, PacingCaptionMapping, PacingWordTiming, PacingUnitTiming } from "./timeline/scene-pacing-plan.js";
export type { ProductionTimelineRuntimeDependencies } from "./timeline/production-timeline-runtime.js";
export type {
  GenerateProductionTimelineInput,
  GenerateProductionTimelineResult,
  ProductionTimelineService,
  ProductionTimelineServiceDependencies
} from "./timeline/production-timeline-service.js";
export { createProductionTimelinePersistence } from "./timeline/timeline-persistence.js";
export type {
  InvalidateProductionTimelineResult,
  ProductionTimelineChangedInput,
  ProductionTimelinePersistence,
  ProductionTimelinePersistenceDependencies,
  ProductionTimelineProjectLocator,
  ProductionTimelineRegistry,
  ProductionTimelineStaleRecord,
  ReadPersistedProductionTimelineResult,
  SaveProductionTimelineResult
} from "./timeline/timeline-persistence.js";
export { createSpeechAlignmentProcessAdapter } from "./narration/speech-alignment-adapter.js";
export type {
  SpeechAlignmentInput,
  SpeechAlignmentIssue,
  SpeechAlignmentIssueCode,
  SpeechAlignmentProcessAdapterOptions,
  SpeechAlignmentResult,
  SpeechTimingAdapter
} from "./narration/speech-alignment-adapter.js";
export { createProductionSpeechTimingService } from "./narration/production-speech-timing-service.js";
export { createProductionSpeechTimingReader } from "./narration/production-speech-timing-service.js";
export type {
  GenerateProductionSpeechTimingResult,
  ProductionSpeechTimingInput,
  ProductionSpeechTimingIssue,
  ProductionSpeechTimingFailure,
  ProductionSpeechTimingIssueCode,
  ProductionSpeechTimingReadinessResult,
  ProductionSpeechTimingService,
  ProductionSpeechTimingServiceDependencies,
  ProductionSpeechTimingStore,
  ProductionTimingAudioHasher,
  ProductionTimingAudioResolver,
  ProductionTimingNarrationReader
} from "./narration/production-speech-timing-service.js";
export { formatCaptionCues } from "./narration/caption-formatter.js";
export type {
  CaptionFormatterOptions,
  CaptionFormattingIssue,
  CaptionFormattingResult
} from "./narration/caption-formatter.js";
export { generateSubtitleExportBundle } from "./narration/subtitle-export-bundle.js";
export type {
  SubtitleExportBundleIssue,
  SubtitleExportBundleOptions,
  SubtitleExportBundleResult
} from "./narration/subtitle-export-bundle.js";
export { createMockTtsProvider } from "./narration/mock-tts-provider.js";
export { createKokoroTtsProviderAdapter } from "./narration/kokoro-tts-provider.js";
export {
  createFfprobeMediaInspector,
  createFfprobeMediaProbe,
  createKokoroMediaPromotionBoundary
} from "./narration/media-inspector.js";
export {
  createNodeNarrationProcessExecutor,
  executeNarrationWorker,
  narrationProcessSchemaVersion
} from "./narration/narration-process.js";
export {
  createDefaultNarrationProviderFactory,
  createNarrationSubtitleService
} from "./narration/narration-subtitle-service.js";
export { composeNarrationStage } from "./narration/narration-stage.js";
export type { ComposeNarrationStageInput } from "./narration/narration-stage.js";
export { createStoryboardRendererService } from "./render/storyboard-renderer-service.js";
export { createProjectLocalRenderAttemptRepository } from "./render/project-local-render-attempt-repository.js";
export { createProductionRendererPackageAdapters } from "./render/production-renderer-package-adapters.js";
export {
  createHyperframesRenderCommand,
  createProductionRenderToolAdapters
} from "./render/production-render-tool-adapters.js";
export { createNodeRenderExecutionAdapters } from "./render/node-render-execution-adapters.js";
export { createRenderPackageExecutionPreparer } from "./render/render-package-execution-preparer.js";
export type { RenderPackageExecutionPreparer, PreparedRenderPackageExecution } from "./render/render-package-execution-preparer.js";
export { createFfprobeRenderOutputInspector } from "./render/ffprobe-render-output-inspector.js";
export { createProductionRenderOutputPromoter } from "./render/production-render-output-promoter.js";
export { createProductionRenderRuntime } from "./render/production-render-runtime.js";
export type {
  ProductionRenderRuntime,
  ProductionRenderRuntimeDependencies,
  ProductionRenderRuntimeOverrides
} from "./render/production-render-runtime.js";
export type {
  HyperframesRenderCommandInput,
  ProductionRenderToolAdapters,
  ProductionRenderToolAdaptersDependencies,
  RenderToolVersionCommand,
  RenderToolVersionCommandResult
} from "./render/production-render-tool-adapters.js";
export type {
  NodeRenderExecutionAdapters,
  NodeRenderExecutionAdaptersDependencies,
  RenderSpawnedChild,
  RenderSpawnedReadable,
  RenderSpawnOptions
} from "./render/node-render-execution-adapters.js";
export type {
  FfprobeRenderOutputCommandResult,
  FfprobeRenderOutputInspectorDependencies
} from "./render/ffprobe-render-output-inspector.js";
export type { ProductionRenderOutputPromoterDependencies } from "./render/production-render-output-promoter.js";
export { createDurableRenderOutputDiscovery } from "./render/durable-render-output-discovery.js";
export { createOutputDeliveryService, outputArtifactKinds } from "./backend/output-delivery-service.js";
export { generateSubtitleCues, serializeSrt, serializeVtt } from "./narration/subtitle-export.js";
export { createAssetRightsRegistryService } from "./assets/asset-rights-registry-service.js";
export {
  approvalStatuses,
  assetRegistrySchemaVersion,
  assetTypes,
  blockingIssueCodes,
  rightsStatuses,
  warningCodes
} from "./assets/index.js";
export {
  narrationGenerationStatuses,
  narrationReadinessStatuses,
  narrationSchemaVersion,
  speechTimingProvenances,
  speechTimingSchemaVersion,
  narrationTimingQualities,
  narrationValidationIssueCodes,
  subtitleExportFormats
} from "./narration/index.js";
export {
  productionTimelineActivePath,
  productionTimelineArtifactId,
  productionTimelineArtifactType,
  productionTimelineCapability,
  productionTimelineFailedAttemptsDirectory,
  productionTimelineIssueCodes,
  productionTimelineReadinessStatuses,
  productionTimelineSchemaVersion,
  productionTimelineSpanKinds,
  productionTimelineStalePath,
  productionTimelineVersionsDirectory
} from "./timeline/index.js";
export {
  compositionDeclarationKinds,
  visualMaterializationActivePath,
  visualMaterializationArtifactId,
  visualMaterializationArtifactType,
  visualMaterializationCapability,
  visualMaterializationEntryStatuses,
  visualMaterializationFailedAttemptsDirectory,
  visualMaterializationFulfillmentKinds,
  visualMaterializationIssueCodes,
  visualMaterializationReadinessStatuses,
  visualMaterializationRecoveryActions,
  visualMaterializationSchemaVersion,
  visualMaterializationServiceName,
  visualMaterializationServiceVersion,
  visualMaterializationVersionsDirectory
} from "./visual-materialization/index.js";
export {
  renderActiveAttemptStatuses,
  renderAttemptStatuses,
  renderIssueCodes,
  renderIssueSeverities,
  renderOutputDiscoveryStatuses,
  renderOutputStageId,
  renderRecoveryActions,
  renderSchemaVersion,
  renderStageId,
  renderStageNames,
  renderSrtSubtitleArtifactId,
  renderToolAvailabilityStatuses,
  renderTerminalAttemptStatuses,
  renderVideoArtifactId,
  renderVttSubtitleArtifactId,
  storyboardRendererCapability
} from "./render/index.js";
export { createProviderConfigurationService } from "./providers/provider-configuration-service.js";
export * from "./quality/index.js";
export {
  classifyRepresentativeFrameHash,
  inspectRepresentativeFrameEvidence,
  planRepresentativeFrames
} from "./quality/representative-frame-evidence.js";
export {
  createProductionRepresentativeFrameAnalyzer,
  createProductionRepresentativeFrameCaptureBoundary
} from "./quality/production-representative-frame-analyzer.js";
export type {
  ProductionRepresentativeFrameCaptureDependencies,
  QualityRepresentativeFrameCaptureBoundary,
  QualityRepresentativeFrameCaptureResult,
  QualityRepresentativeFrameInput,
  QualityRepresentativeFrameInputReader,
  QualityRepresentativeFrameInputReadResult
} from "./quality/production-representative-frame-analyzer.js";
export type {
  InspectRepresentativeFrameEvidenceResult,
  QualityRepresentativeFramePlan,
  RepresentativeFrameHashClassification
} from "./quality/representative-frame-evidence.js";
export { createProjectLocalQualityEvidenceRepository } from "./quality/project-local-quality-evidence-repository.js";
export type {
  ProjectLocalQualityEvidenceRepositoryDependencies,
  QualityEvidenceAtomicWriter,
  QualityEvidenceProjectLocator
} from "./quality/project-local-quality-evidence-repository.js";
export {
  createRevalidatingQualityEvidenceRepository,
  qualityAssessmentInputIdentity
} from "./quality/revalidating-quality-evidence-repository.js";
export { createPublishCandidateQualityService } from "./quality/publish-candidate-quality-service.js";
export type { PublishCandidateQualityServiceDependencies } from "./quality/publish-candidate-quality-service.js";
export { createProductionQualityRuntime } from "./quality/production-quality-runtime.js";
export type {
  ProductionQualityRuntime,
  ProductionQualityRuntimeDependencies
} from "./quality/production-quality-runtime.js";
export { createProductionWorkflowService } from "./production-workflow/production-workflow-service.js";
export { correctionGuidanceSchemaId } from "./production-workflow/correction-guidance.js";
export type { CorrectionGuidanceScope, CorrectionGuidanceResult, CorrectionGuidanceIssue, CorrectionRecoveryAction, CorrectionRecoveryKind } from "./production-workflow/correction-guidance.js";
export { createProductionPackageRequestBuilder } from "./production-workflow/production-package-request-builder.js";
export { createProductionPackagePreparationInspector } from "./production-workflow/production-package-preparation-inspector.js";
export { formatRenderPackageVisualAuthorization, parseRenderPackageVisualAuthorization, renderPackageVisualAuthorizationSchemaId } from "./production-workflow/render-package-visual-authorization.js";
export type { RenderPackageVisualAuthorization } from "./production-workflow/render-package-visual-authorization.js";
export type {
  InspectProductionPackagePreparationResult,
  ProductionPackagePreparationInspector,
  ProductionPackagePreparationInspectorDependencies,
  ProductionPackagePreparationIssue
} from "./production-workflow/production-package-preparation-inspector.js";
export {
  representativeSampleIssueCodes,
  representativeSampleProjectId,
  representativeSampleProfileSchemaId,
  representativeSampleSceneRoles,
  validateRepresentativeSampleInputs
} from "./production-workflow/representative-sample-profile.js";
export type {
  RepresentativeSampleFrozenAsset,
  RepresentativeSampleInputValidationResult,
  RepresentativeSampleIssue,
  RepresentativeSampleIssueCode,
  RepresentativeSampleProfile,
  RepresentativeSampleScene,
  RepresentativeSampleSceneRole
} from "./production-workflow/representative-sample-profile.js";
export type {
  PrepareProductionPackageRequestResult,
  ProductionPackageRequest,
  ProductionPackagePreparationSummary,
  ProductionPackageRequestBuilder,
  ProductionPackageRequestBuilderDependencies
} from "./production-workflow/production-package-request-builder.js";
export type {
  ApproveProductionPackageInput,
  CreateProductionPackageRequestInput,
  CreateProductionPackageRequestResult,
  ProductionPackageRequestResource,
  ProductionPackageHandoffCollection,
  ProductionPackageHandoffSelection,
  ProductionWorkflowIssue,
  ProductionWorkflowMutationResult,
  ProductionWorkflowReadInput,
  ProductionWorkflowReadModel,
  ProductionWorkflowResource,
  ProductionWorkflowReviewResource,
  ProductionWorkflowService,
  ProductionWorkflowServiceDependencies,
  ProductionWorkflowUnavailableMutation
} from "./production-workflow/production-workflow-service.js";
export {
  parseFfmpegBlackdetectOutput,
  parseFfmpegEbur128Output,
  parseFfmpegFreezedetectOutput,
  parseFfprobeQualityOutput
} from "./quality/media-output-parsers.js";
export type {
  QualityMediaParserResult,
  QualityMediaSpan,
  QualityProbeMetadata,
  QualityProbeStream
} from "./quality/media-output-parsers.js";
export {
  createNodeQualityMediaProcessExecutor,
  createProductionMediaQualityAnalyzer
} from "./quality/production-media-quality-analyzer.js";
export { createStructuredCaptionQualityAnalyzer } from "./quality/structured-caption-quality-analyzer.js";
export type {
  QualityCaptionCueInput,
  StructuredCaptionQualityAnalyzerDependencies,
  StructuredCaptionQualityInput,
  StructuredCaptionQualityInputReader,
  StructuredCaptionQualityInputReadResult
} from "./quality/structured-caption-quality-analyzer.js";
export { createAssetTraceabilityQualityAnalyzer } from "./quality/asset-traceability-quality-analyzer.js";
export type {
  AssetTraceabilityQualityAnalyzerDependencies,
  AssetTraceabilityQualityInput,
  AssetTraceabilityQualityInputReader,
  AssetTraceabilityQualityInputReadResult,
  QualityAssetMaterializationEvidence,
  QualityAssetRegistryEvidence,
  QualityRequiredAssetMember
} from "./quality/asset-traceability-quality-analyzer.js";
export { createPolicyEvaluatingQualityAnalyzer } from "./quality/policy-evaluating-quality-analyzer.js";
export type {
  PolicyEvaluatingQualityAnalyzerDependencies,
  QualityPolicyExpectedEvidence,
  QualityPolicyExpectedEvidenceReader,
  QualityPolicyExpectedEvidenceReadResult
} from "./quality/policy-evaluating-quality-analyzer.js";
export { createProductionQualityAnalyzer } from "./quality/production-quality-analyzer.js";
export type { ProductionQualityAnalyzerDependencies } from "./quality/production-quality-analyzer.js";
export type {
  ProductionMediaQualityAnalyzerDependencies,
  QualityMediaAnalysisInput,
  QualityMediaAnalysisInputReader,
  QualityMediaAnalysisInputReadResult,
  QualityMediaProcessExecutionInput,
  QualityMediaProcessExecutionResult,
  QualityMediaProcessExecutor,
  QualityMediaProcessOutputEntry
} from "./quality/production-media-quality-analyzer.js";
export type {
  QualityAssessmentInputIdentity,
  QualityCurrentInputReader,
  QualityCurrentInputResult,
  RevalidatingQualityEvidenceRepositoryDependencies
} from "./quality/revalidating-quality-evidence-repository.js";
export { createProviderRegistry } from "./providers/provider-registry.js";
export {
  createBraveSearchDiscoveryProvider,
  createReadableSourceExtractor,
  createRuntimeSourceFetcher
} from "./sources/runtime-adapters.js";
export { createSourceDiscoveryCaptureService } from "./sources/source-discovery-capture-service.js";
export { readProjectSourceCollection } from "./sources/source-discovery-capture-service.js";
export { sourceArtifactKinds, sourceCaptureStatuses, sourceCollectionSchemaVersion, sourceRecoveryActions } from "./sources/index.js";
export { validateNodeRuntime } from "./providers/runtime-validation.js";
export { loadProjectManifest } from "./workspace/project-loader.js";
export { hashManifest, serializeManifest } from "./schemas/manifest-serialization.js";
export { manifestSchemaVersion, validateProjectManifest } from "./schemas/manifest.js";
export { createWorkspaceService } from "./workspace/workspace-service.js";
export type { AssetCommandInput, AssetCommandResult } from "./entrypoint/asset-command.js";
export type { AgentHandoffCommandInput, AgentHandoffCommandResult } from "./entrypoint/agent-handoff-command.js";
export type { ApprovalCommandInput, ApprovalCommandResult } from "./entrypoint/approval-command.js";
export type { ArtifactCommandInput, ArtifactCommandResult } from "./entrypoint/artifact-command.js";
export type {
  RenderPackageCommandDependenciesInput,
  RenderPackageCommandInput,
  RenderPackageCommandResult
} from "./entrypoint/render-package-command.js";
export type { WorkspaceCommandResult } from "./entrypoint/workspace-command.js";
export { runQualityCommand } from "./entrypoint/quality-command.js";
export { runRepresentativeSampleCommand } from "./entrypoint/representative-sample-command.js";
export type {
  QualityCommandDependenciesInput,
  QualityCommandInput,
  QualityCommandResult
} from "./entrypoint/quality-command.js";
export type {
  RepresentativeSampleCommandInput,
  RepresentativeSampleCommandResult
} from "./entrypoint/representative-sample-command.js";
export type {
  ActivateRenderPackageInput,
  ActivateRenderPackageResult,
  ImportRenderPackageCandidateResult,
  ReadRenderPackageVersionResult,
  ReadRenderPackageApprovalMetadataResult,
  ResolveRenderPackageExecutionInputResult,
  RenderPackageApprovalMetadata,
  RenderPackageApprovalReader,
  RenderPackageApprovalReadResult,
  RenderPackageAudioTrack,
  RenderPackageCaptionTrack,
  RenderPackageCandidateInput,
  RenderPackageExecutionInput,
  RenderPackageFailedAttempt,
  RenderPackageFileListingInput,
  RenderPackageFileInspector,
  RenderPackageFrozenMediaReference,
  RenderPackageSceneImageUse,
  RenderPackageSceneImageInput,
  RenderPackageGeneratedVisualReference,
  RenderPackageGeneratorIdentity,
  RenderPackageIdentity,
  RenderPackageInputReader,
  RenderPackageInputReaderDependencies,
  RenderPackageInspectedMember,
  RenderPackageIssue,
  RenderPackageIssueCode,
  RenderPackageManifest,
  RenderPackageMember,
  RenderPackageMemberInspectionInput,
  RenderPackageMemberInspectionResult,
  RenderPackageMemberRole,
  RenderPackageMemberValidationInput,
  RenderPackageMemberValidationResult,
  RenderPackageMemberValidator,
  RenderPackageMemberValidatorDependencies,
  RenderPackagePersistence,
  RenderPackagePersistenceActivationStep,
  RenderPackagePersistenceDependencies,
  RenderPackagePreview,
  RenderPackageQualityAttributionIdentity,
  RenderPackageQualityCaptionRegion,
  RenderPackageQualityReviewDeclaration,
  RenderPackageQualityReviewPoint,
  RenderPackageQualityReviewRead,
  RenderPackageQualitySceneRole,
  RenderPackageQualityVisualRequirementRole,
  RenderPackageProjectInput,
  RenderPackageProjectLocator,
  RenderPackageProducerValidation,
  RenderPackageReadinessResult,
  RenderPackageReadinessStatus,
  RenderPackageRecoveryAction,
  RenderPackageReferenceInspection,
  RenderPackageReferenceInspector,
  RenderPackageRenderSettings,
  RenderPackageRegistry,
  RenderPackageRegistryRegistration,
  RenderPackageSemanticProjection,
  RenderPackageService,
  RenderPackageServiceDependencies,
  RenderPackageStateResult,
  RenderPackageStateStatus,
  RenderPackageStoryboardApprovalIdentity,
  RenderPackageTimelineIdentity,
  RenderPackageUpstreamArtifactIdentity,
  RenderPackageUpstreamIdentities,
  RenderPackageUpstreamReader,
  RenderPackageUpstreamReadResult,
  RenderPackageCurrentInputs,
  ReadRenderPackageInputsResult,
  RenderPackageValidationResult,
  RenderPackageWarning,
  RenderPackageWarningSeverity
} from "./render-package/index.js";
export type { ProviderCommandResult } from "./entrypoint/provider-command.js";
export type { RenderCommandInput, RenderCommandResult } from "./entrypoint/render-command.js";
export type { NarrationCommandInput, NarrationCommandResult } from "./entrypoint/narration-command.js";
export type { TimelineCommandInput, TimelineCommandResult } from "./entrypoint/timeline-command.js";
export type { SourceCommandResult } from "./entrypoint/source-command.js";
export type {
  AgentHandoffJsonValue,
  AgentHandoffValidationFailure,
  AgentHandoffValidationResult,
  AgentHandoffValidationSuccess
} from "./agent-handoff/agent-handoff-artifact.js";
export type {
  AgentHandoffExpectedInput,
  AgentHandoffExpectedOutput,
  AgentHandoffImportedOutput,
  AgentHandoffMarkdownCompanionOutput,
  AgentHandoffOutputType,
  AgentHandoffRecoveryChoice,
  AgentHandoffRecoveryChoiceKind,
  AgentHandoffRenderPackageContractIssueCode,
  AgentHandoffRenderPackageResult,
  AgentHandoffRequest,
  AgentHandoffResult,
  AgentHandoffResultVersion,
  AgentHandoffRerunInstruction,
  AgentHandoffStatus,
  AgentHandoffStructuredJsonOutput,
  AgentHandoffTargetSkill,
  AgentHandoffTaskKind,
  AgentHandoffTaskStatusValue,
  AgentHandoffValidationIssue,
  AgentHandoffValidationIssueCode,
  AgentHandoffValidationState
} from "./agent-handoff/index.js";
export type {
  AgentHandoffFileReferenceChecker,
  AgentHandoffFileReferenceCheckInput,
  AgentHandoffTaskDiscoveryArtifact,
  AgentHandoffTaskDiscoveryIssue,
  AgentHandoffTaskDiscoveryIssueCode,
  AgentHandoffTaskSummary,
  AgentHandoffOperationNotImplementedResult,
  AgentHandoffProjectInput,
  AgentHandoffSchemaValidationInput,
  AgentHandoffSchemaValidator,
  AgentHandoffTaskInput,
  AgentHandoffTaskIdentityCollisionResult,
  AgentHandoffTaskIdentityReservationFailure,
  AgentHandoffTaskWorkspace,
  AgentSkillHandoffDependencies,
  AgentSkillHandoffService,
  CreateAgentHandoffTaskInput,
  CreateAgentHandoffTaskResult,
  EnsureAgentHandoffTaskWorkspaceResult,
  GenerateAgentHandoffRerunInstructionResult,
  ImportAgentHandoffOutputInput,
  ImportAgentHandoffOutputResult,
  ListAgentHandoffTasksInput,
  ListAgentHandoffTasksResult,
  ReadAgentHandoffResult,
  ReadAgentHandoffStatusResult,
  RecordAgentHandoffRecoveryChoiceInput,
  RecordAgentHandoffRecoveryChoiceResult
} from "./agent-handoff/agent-skill-handoff-service.js";
export type {
  ApprovalArtifactMetadataReader,
  ApprovalArtifactReadinessReader,
  ApprovalOperationNotImplementedResult,
  ApprovalProjectInput,
  ApprovalWorkflowService,
  ApprovalWorkflowServiceDependencies,
  ApprovalWorkspace,
  ApproveArtifactInput,
  ApproveArtifactResult,
  EnsureApprovalWorkspaceInput,
  EnsureApprovalWorkspaceResult,
  InvalidateApprovalResult,
  ReadApprovalInput,
  ReadApprovalArtifactMetadataResult,
  ReadApprovalResult,
  ReadStaleApprovalWarningsInput,
  ReadStaleApprovalWarningsResult,
  ReadUnlockDecisionInput,
  RenderPackageApprovalMetadataReader,
  RequestRegenerateResult
} from "./approvals/approval-workflow-service.js";
export type {
  ApprovalArtifactMetadata,
  ApprovalHistoryEntry,
  ApprovalInvalidationReason,
  ApprovalReadStatus,
  ApprovalRecord,
  ApprovalStage,
  ApprovalStateFile,
  ApprovalValidationIssue,
  ApprovalValidationIssueCode,
  InvalidateApprovalInput,
  RegenerateApprovalRequest,
  StageUnlockDecision,
  StaleApprovalWarning,
  UnlockTarget
} from "./approvals/index.js";
export type {
  ArtifactKind,
  ArtifactEditOperation,
  ArtifactMetadata,
  ArtifactReadinessResult,
  ArtifactReadinessStatus,
  ArtifactSetValidationFailure,
  ArtifactSetValidationResult,
  ArtifactSetValidationSuccess,
  ArtifactSetVersion,
  ArtifactSourceReference,
  ArtifactValidationIssue,
  ArtifactValidationIssueCode,
  ClaimSourceLookupResult,
  EditableFieldKind,
  EditableStoryboardSceneField,
  ApprovedAssetVisualRequirement,
  SuppliedImageVisualRequirement,
  FootagePlaceholderVisualRequirement,
  GeneratedGraphicVisualRequirement,
  LegacyVisualRequirementProposalOptions,
  LegacyVisualRequirementProposalResult,
  ResearchBriefArtifact,
  ResearchBriefSummary,
  ResearchScriptStoryboardArtifactSet,
  ReviewFlag,
  ReviewFlagKind,
  ReviewFlagResolution,
  ReviewFlagResolutionStatus,
  ScriptArtifact,
  ScriptSection,
  ScriptSectionKind,
  SourceClaim,
  SourceClaimsMapArtifact,
  StoryboardArtifact,
  StoryboardScene,
  StoryboardVisualRequirementEditOperation,
  SourceCaptureVisualRequirement,
  TypographyOnlyVisualRequirement,
  VisualRequirement,
  VisualRequirementKind
} from "./artifacts/index.js";
export type {
  ArtifactHandoffResultReader,
  ArtifactProjectInput,
  ArtifactSourceCollectionReader,
  ArtifactWorkspace,
  EditArtifactInput,
  EditArtifactResult,
  EnsureArtifactWorkspaceResult,
  ImportArtifactSetFromHandoffInput,
  ImportArtifactSetInput,
  ImportArtifactSetResult,
  LoadActiveArtifactSetResult,
  LookupClaimSourcesInput,
  LookupClaimSourcesResult,
  ReadArtifactHandoffResult,
  ReadArtifactReadinessResult,
  ReadArtifactSourceCollectionResult,
  ResearchScriptStoryboardArtifactDependencies,
  ResearchScriptStoryboardArtifactService
} from "./artifacts/research-script-storyboard-artifact-service.js";
export type {
  AssetRegistryValidationFailure,
  AssetRegistryInspectionResult,
  AssetRegistryValidationResult,
  AssetRegistryValidationSuccess,
  LegacyAssetRecord,
  LegacyAssetRegistry
} from "./assets/asset-registry.js";
export type {
  NarrationStateValidationFailure,
  NarrationStateValidationResult,
  NarrationStateValidationSuccess
} from "./narration/index.js";
export type {
  TtsFailedSegmentResult,
  TtsGeneratedSegmentResult,
  TtsProviderAdapter,
  TtsProviderSegmentInput,
  TtsProviderSegmentResult
} from "./narration/mock-tts-provider.js";
export type {
  ExecuteNarrationWorkerInput,
  ExecuteNarrationWorkerResult,
  NarrationProcessExecutionInput,
  NarrationProcessExecutionResult,
  NarrationProcessExecutor,
  NarrationWorkerDependencies,
  NarrationWorkerIssue,
  NarrationWorkerIssueCode,
  NarrationWorkerRequest
} from "./narration/narration-process.js";
export type {
  InspectNarrationMediaInput,
  InspectNarrationMediaResult,
  MediaProbe,
  NarrationMediaInspector,
  NarrationMediaIssue,
  NarrationMediaIssueCode,
  NarrationMediaProperties
} from "./narration/media-inspector.js";
export type {
  AssetAttributionRead,
  AssetFileReferenceChecker,
  AssetFileReferenceCheckInput,
  AssetFileIdentityInspectionResult,
  AssetMutationInput,
  AssetOperationNotImplementedResult,
  AssetProjectInput,
  AssetRightsRegistryDependencies,
  AssetRightsRegistryService,
  AssetValidationIssue,
  CheckAssetUsageInput,
  CheckAssetUsageResult,
  EnsureAssetRegistryResult,
  InspectAssetRegistryResult,
  ReadAssetAttributionInput,
  ReadAssetAttributionResult,
  ReadAssetWarningsInput,
  ReadAssetWarningsResult,
  RegisterAssetInput,
  RegisterAssetResult,
  LegacyAssetUpgradeIssue,
  UpdateAssetMetadataInput,
  UpdateAssetResult,
  UpdateRightsInput,
  UpgradeLegacyAssetRegistryInput,
  UpgradeLegacyAssetRegistryResult
} from "./assets/asset-rights-registry-service.js";
export type {
  ApprovalStatus,
  AssetAttribution,
  AssetIntendedUsage,
  AssetRecord,
  AssetReference,
  AssetRegistry,
  AssetSourceReference,
  AssetType,
  AssetUsageBlockingIssue,
  AssetWarning,
  BlockingIssueCode,
  RightsStatus,
  UsageCheckResult,
  WarningCode
} from "./assets/index.js";
export type {
  FormattedCaptionCue,
  NarrationGenerationStatus,
  NarrationReadinessResult,
  NarrationReadinessStatus,
  NarrationRenderPreflightIssue,
  NarrationScriptApprovalMetadata,
  NarrationSegmentPreview,
  NarrationSegmentState,
  NarrationStateFile,
  NarrationStateVersion,
  NarrationTimingQuality,
  NarrationValidationIssue,
  NarrationValidationIssueCode,
  NarrationWarning,
  CaptionReplacementDetail,
  SpeechTimingEngineProvenance,
  SpeechTimingFile,
  SpeechTimingCorrection,
  SpeechTimingReconciliation,
  LegacySpeechTimingReconciliation,
  AnchoredSpeechTimingReconciliation,
  AnchoredCaptionSpanPolicy,
  ApprovedCaptionRange,
  CaptionSpanAnchor,
  CaptionSentenceBreak,
  CaptionCorrespondenceConflict,
  EffectiveCaptionUnitSupport,
  EffectiveMeasuredCaptionUnit,
  EffectiveReplacementCaptionUnit,
  EffectiveCaptionUnit,
  EffectiveCaptionSegment,
  AnchoredCaptionReplacement,
  SpeechTimingPhrase,
  SpeechTimingProvenance,
  SpeechTimingSegment,
  SpeechTimingValidationIssue,
  SpeechTimingValidationIssueCode,
  SpeechTimingValidationResult,
  SpeechTimingWord,
  SubtitleCue,
  SubtitleExportFormat,
  SubtitleExportRecord
} from "./narration/index.js";
export type {
  ProductionTimelineApprovalIdentity,
  ProductionTimelineArtifactIdentity,
  ProductionTimelineCaptionIdentity,
  ProductionTimelineCoverageSummary,
  ProductionTimelineFile,
  ProductionTimelineInputIdentities,
  ProductionTimelineIssue,
  ProductionTimelineIssueCode,
  ProductionTimelinePauseSpan,
  ProductionTimelineReadinessResult,
  ProductionTimelineReadinessStatus,
  ProductionTimelineSpan,
  ProductionTimelineSpanBase,
  ProductionTimelineSpanKind,
  ProductionTimelineSpokenSpan,
  ProductionTimelineTransitionSpan,
  ProductionTimelineValidationResult,
  ProductionTimelineVersion
} from "./timeline/index.js";
export type {
  CompositionDeclarationKind,
  CompositionGeneratedFulfillment,
  FailedVisualMaterializationEntry,
  FulfilledVisualMaterializationEntry,
  RegisteredAssetFulfillment,
  ImagePresentation,
  UnresolvedVisualMaterializationEntry,
  VisualCompositionDeclaration,
  VisualCompositionSourceReference,
  VisualMaterializationEntry,
  VisualMaterializationEntryIssue,
  VisualMaterializationEntryStatus,
  VisualMaterializationFile,
  VisualMaterializationGeneratorIdentity,
  VisualMaterializationEntryContext,
  VisualMaterializationFulfillment,
  VisualMaterializationFulfillmentKind,
  VisualMaterializationIssue,
  VisualMaterializationIssueCode,
  VisualMaterializationJsonValue,
  VisualMaterializationReadinessResult,
  VisualMaterializationReadinessStatus,
  VisualMaterializationRecoveryAction,
  VisualMaterializationRequirementIdentity,
  VisualMaterializationStoryboardIdentity,
  VisualMaterializationValidationResult,
  VisualMaterializationVersion
} from "./visual-materialization/index.js";
export type {
  ExportSubtitlesResult,
  GenerateNarrationInput,
  GenerateNarrationResult,
  GenerateNarrationSegmentInput,
  GenerateSubtitleTimingInput,
  GenerateSubtitleTimingResult,
  NarrationApprovalReader,
  NarrationProjectInput,
  NarrationProviderFactory,
  NarrationProviderSelection,
  NarrationRenderPreflightResult,
  NarrationScriptReader,
  NarrationSubtitleService,
  NarrationSubtitleServiceDependencies,
  ProviderUnavailableResult,
  ReadApprovedScriptResult,
  ReadApprovedScriptSuccess,
  ReadApprovedScriptUnavailable,
  ReadCurrentScriptApprovalResult,
  ReadNarrationPreviewResult,
  ReadScriptApprovalResult
} from "./narration/narration-subtitle-service.js";
export type {
  ReadRenderAssetUsageResult,
  ReadRenderAssetWarningsResult,
  ReadRenderStoryboardResult,
  ReadStoryboardApprovalResult,
  RenderAttemptStatus,
  RenderActiveAttemptStatus,
  RenderAttemptMemberMetadata,
  RenderAttemptPackageMetadata,
  RenderAttemptSummary,
  RenderRecoveryAction,
  RenderRecoveryEvidence,
  RenderRuntimeOwnerEvidence,
  RenderTerminalAttemptStatus,
  RenderCompositionPlan,
  RenderCompositionPlanResult,
  RenderIssue,
  RenderIssueCode,
  RenderIssueSeverity,
  RenderLogEntry,
  RenderLogsResult,
  RenderMaterializationEntryIdentity,
  RenderMaterializationSummary,
  RenderOutputDiscoveryResult,
  RenderOutputDiscoveryStatus,
  RenderOutputInspectionMetadata,
  RenderOutputQualityAssessmentEvidence,
  RenderOutputQualityEvidenceReader,
  RenderOutputStreamMetadata,
  RenderOutputSummary,
  RenderOutputUpstreamEvidence,
  RenderPackagePreflightSummary,
  RenderPlanItem,
  RenderPlanItemKind,
  RenderPreflightResult,
  RenderProjectInput,
  RenderStageName,
  RenderStatusResult,
  RenderAttemptObservation,
  RenderAttemptObservationResult,
  RenderStoryboardRead,
  RenderTimelineInvalidResult,
  RenderTimelineSummary,
  RenderTimelineValidResult,
  RenderTimelineValidationResult,
  RenderToolAvailability,
  RenderToolAvailabilityStatus,
  RenderToolCheckResult,
  StartRenderResult
} from "./render/index.js";
export type {
  ClaimRenderAttemptRepositoryResult,
  CreateRenderAttemptRepositoryResult,
  ReadRenderAttemptRepositoryResult,
  RenderAttemptRepository,
  RenderAttemptScheduler,
  RenderScheduledAttempt,
  TransitionRenderAttemptInput
} from "./render/render-attempt-repository.js";
export type {
  ProjectLocalRenderAttemptRepositoryDependencies,
  RenderAttemptProjectLocator
} from "./render/project-local-render-attempt-repository.js";
export type {
  DurableRenderOutputDiscovery,
  DurableRenderOutputDiscoveryDependencies
} from "./render/durable-render-output-discovery.js";
export type {
  OutputArtifactKind,
  OutputArtifactStreamRange,
  OutputDeliveryFileSystem,
  OutputDeliveryService,
  OutputDeliveryServiceDependencies,
  ResolveOutputArtifactInput,
  ResolveOutputArtifactResult,
  ResolvedOutputArtifactMetadata
} from "./backend/output-delivery-service.js";
export type {
  RenderAssetUsageReader,
  RenderAssetWarningReader,
  RenderAttemptWorkspace,
  RenderAttemptWorkspaceManager,
  RenderCommandExecution,
  RenderCommandExecutionResult,
  RenderCommandBuildInput,
  RenderCommandBuilder,
  RenderCommandOutputEntry,
  RenderCommandExecutor,
  RenderCompositionWorkspaceWrite,
  RenderCompositionWorkspaceWriteResult,
  RenderCompositionWorkspaceWriter,
  RenderOutputInspectionInput,
  RenderOutputInspectionResult,
  RenderOutputInspector,
  RenderOutputPromotionInput,
  RenderOutputPromoter,
  RenderProductionTimelineReader,
  RendererApprovedExecutionInputReader,
  RendererPackageApprovalReader,
  RendererPackageReadinessReader,
  RenderStoryboardApprovalReader,
  RenderStoryboardReader,
  RenderToolChecker,
  RenderVisualMaterializationReader,
  StoryboardRendererService,
  StoryboardRendererServiceDependencies
} from "./render/storyboard-renderer-service.js";
export type { LoadProjectManifestResult, LoadedManifestVersion } from "./workspace/project-loader.js";
export type { ProjectManifest, ProjectStage, ArtifactReference, ApprovalReference } from "./schemas/manifest.js";
export type {
  InvalidProviderSelectionResult,
  ProviderConfigurationService,
  ProviderConfigurationServiceOptions,
  ProviderConfigurationValidationResult,
  ProviderSelections,
  ProviderSelectionIssue,
  ProviderSettingValidationStatus,
  ProviderValidationIssue,
  ProviderValidationStatus,
  SelectedProviderResult,
  SelectProviderInput
} from "./providers/provider-configuration-service.js";
export type {
  ListProvidersInput,
  ProviderCostProfile,
  ProviderId,
  ProviderRecord,
  ProviderRegistry,
  ProviderRegistryOptions,
  ProviderSettingSource,
  ProviderStage,
  RequiredProviderSetting
} from "./providers/provider-registry.js";
export type {
  NodeRuntimeIssue,
  NodeRuntimeMetadata,
  NodeRuntimeValidationResult,
  ValidateNodeRuntimeInput
} from "./providers/runtime-validation.js";
export type {
  AddManualUrlInput,
  AddManualUrlResult,
  ApproveSourceReadinessInput,
  ApproveSourceReadinessResult,
  AttachSourceFallbackInput,
  CaptureSourcesInput,
  CaptureSourcesResult,
  DiscoverSourcesInput,
  DiscoverSourcesResult,
  EnsureSourceCollectionResult,
  MarkSourceIssueInput,
  ReadSourceReadinessResult,
  RetrySourceInput,
  RetrySourceResult,
  SourceDiscoveryCaptureDependencies,
  SourceDiscoveryCaptureService,
  SourceDiscoveryCandidate,
  SourceDiscoveryInput,
  SourceDiscoveryProvider,
  SourceExtractor,
  SourceFetcher,
  SourceFetchInput,
  SourceFetchResult,
  SourceOperationNotImplementedResult,
  SourceProjectInput,
  SourceScreenshotInput,
  SourceScreenshotResult,
  SourceScreenshotter,
  SourceUpdateResult
} from "./sources/source-discovery-capture-service.js";
export type {
  SourceArtifactKind,
  SourceArtifactReference,
  SourceAttribution,
  SourceCaptureAttempt,
  SourceCaptureStatus,
  SourceCollection,
  SourceIssue,
  SourceOrigin,
  SourceReadinessApproval,
  SourceReadinessResult,
  SourceRecord,
  SourceRecoveryAction
} from "./sources/index.js";
export type {
  CreatedProject,
  CreateProjectInput,
  CreateRepairedCopyInput,
  CreateRepairedCopyResult,
  DetectConflictsInput,
  DetectConflictsResult,
  ImportBackupInput,
  ImportBackupResult,
  InvalidProjectSummary,
  LoadProjectInput,
  LoadProjectResult,
  ProjectSnapshot,
  ProjectConflict,
  ProjectSummary,
  RegisterApprovalInput,
  RegisterApprovalResult,
  RegisterArtifactInput,
  RegisterArtifactResult,
  UpdateStageStatusInput,
  UpdateStageStatusResult,
  UnregisterArtifactsInput,
  UnregisterArtifactsResult,
  WorkspaceDiscovery,
  WorkspaceService,
  WorkspaceServiceOptions
} from "./workspace/workspace-service.js";
export { matchSceneSpeechBoundaries } from "./timeline/scene-speech-boundaries.js";
export type { SceneSpeechBoundary, MatchSceneSpeechBoundariesResult } from "./timeline/scene-speech-boundaries.js";
export { planSceneSilence } from "./timeline/scene-silence-planner.js";
export type { PacingPcmReader, PlanSceneSilenceInput, PlanSceneSilenceResult, VerifiedSceneSilence } from "./timeline/scene-silence-planner.js";
export { planScenePacing, mapPacingSourceTime } from "./timeline/scene-pacing-planner.js";
export { createSceneSpeechEdgeProvider, defaultSceneSpeechEdgeModelDirectory, acousticModelFiles } from "./timeline/scene-speech-edge-provider.js";
export type { SceneSpeechEdgeProcessOptions } from "./timeline/scene-speech-edge-provider.js";
export { resolveSceneAcousticBoundary, sceneSpeechEdgeBindingHash, hashSceneSpeechEdgeEvidence,
  validateSceneSpeechEdgeEvidence, sceneSpeechEdgeModel, sceneSpeechEdgeRuntime, sceneAcousticLimits } from "./timeline/scene-acoustic-boundaries.js";
export type { SceneSpeechEdgeProvider, SceneSpeechEdgeEvidence, SceneBoundarySpeechEdges, SceneSpeechEdgeCrop, SceneSpeechEdgeWord,
  NativeQuietRun, NativeQuietPoint, AcousticBoundaryDecision, RefinedBoundaryEvidence } from "./timeline/scene-acoustic-boundaries.js";
export type { PlanScenePacingResult } from "./timeline/scene-pacing-planner.js";

export { createPacingMediaAdapter } from "./timeline/pacing-media-adapter.js";
export type { PacingMediaAdapter, PacingMediaAdapterOptions, MaterializePacingMediaResult } from "./timeline/pacing-media-adapter.js";

export { formatPacedCaptions } from "./timeline/pacing-captions.js";
export type { FormatPacedCaptionsInput, FormatPacedCaptionsResult, PacedCaptionCue } from "./timeline/pacing-captions.js";

export { createPacingSuccessorPublication, pacingCaptionIdentity, pacingTransactionsPath } from "./timeline/pacing-successor-publication.js";
export type { PacingSuccessorPublication, PacingSuccessorPublicationDependencies, PacingPublicationFaultPoint, PublishPacingSuccessorInput, PublishPacingSuccessorResult, InspectPacingSuccessorResult } from "./timeline/pacing-successor-publication.js";

export { createPacedTimelineGeneration } from "./timeline/paced-timeline-generation.js";
export type { PacedTimelineGeneration, PacedTimelineGenerationDependencies } from "./timeline/paced-timeline-generation.js";

export { reconcileScriptSpeechTiming, resolveReconciledSpeechTiming } from "./narration/script-word-reconciliation.js";
export type { ScriptSpeechTimingInput, ReconcileScriptSpeechTimingResult } from "./narration/script-word-reconciliation.js";

export { createNumericSpeechService, numericPronunciationBinding, numericSpeechDocumentPath } from "./narration/numeric-speech-service.js";
export type { NumericSpeechService, NumericSpeechServiceDependencies, NumericSpeechSource, NumericSpeechSourceReader, NumericSpeechReadState, NumericSpeechBlocked, NumericPronunciationSetInput, NumericPronunciationRevokeInput, NumericPronunciationDecision, NumericPronunciationMode, ReadNumericSpeechResult, MutateNumericSpeechResult } from "./narration/numeric-speech-service.js";
export type { NumericSpeechPreparationSource, NumericSpeechPreparationSnapshot, ReadNumericSpeechPreparationResult } from "./narration/numeric-speech-service.js";
export type { NumericSpeechPreparationState, NumericPronunciationBatchDecision, NumericPronunciationHistoryEvent,
  NumericSpeechPreparationDecision, NumericPronunciationReviewRevocation, RevokeNumericSpeechReviewInput, RevokeNumericSpeechReviewResult,
  NumericSpeechReviewChoice, NumericSpeechReviewItem, NumericSpeechReviewBatchInput, SaveNumericSpeechReviewBatchResult } from "./narration/numeric-speech-service.js";
export { createNumericPronunciationPreviewAdapter, numericPronunciationPreviewLimits } from "./narration/numeric-pronunciation-preview.js";
export type { NumericPronunciationPreviewInput, ReadNumericPronunciationPreviewResult, NumericPronunciationPreviewAdapter, NumericPreviewRegisteredAudioReader } from "./narration/numeric-pronunciation-preview.js";
export { createNumericSpeechRuntime } from "./narration/numeric-speech-runtime.js";
export { runNumericSpeechCommand } from "./entrypoint/numeric-speech-command.js";
export type { NumericSpeechCommandInput } from "./entrypoint/numeric-speech-command.js";
export type { ReviewedWording } from "./shared/numeric-speech.js";
export * from "./shared/boundary-review-contracts.js";
export * from "./shared/acoustic-boundary-contracts.js";
export { createBoundaryReviewService } from "./timeline/boundary-review-service.js";
export { createBoundaryReviewStorage, boundaryReviewStorageLimits } from "./timeline/boundary-review-storage.js";
export { createBoundaryReviewReader } from "./timeline/boundary-review-reader.js";
export type { BoundaryReviewReader, BoundaryReviewReaderDependencies } from "./timeline/boundary-review-reader.js";
export { createBoundaryReviewSourceReader } from "./timeline/boundary-review-source-reader.js";
export type { BoundaryReviewSourceReaderDependencies } from "./timeline/boundary-review-source-reader.js";
export type { BoundaryReviewStorageDependencies } from "./timeline/boundary-review-storage.js";
export type { BoundaryReviewStorage, BoundaryReviewServiceDependencies, ReviewAwareProductionTimelineService } from "./timeline/boundary-review-service-contract.js";
export { createBoundaryPreviewReader, boundaryReviewId, boundaryPreviewLimits } from "./timeline/boundary-preview-reader.js";
export type { BoundaryPreviewReader, BoundaryPreviewReaderDependencies, BoundaryPreviewSource, BoundaryCandidateState } from "./timeline/boundary-preview-reader.js";
export { runBoundaryReviewCommand } from "./entrypoint/boundary-review-command.js";
export type { BoundaryReviewCommandInput, BoundaryReviewCommandResult } from "./entrypoint/boundary-review-command-contract.js";
