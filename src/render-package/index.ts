/**
 * Owns the stable render-package data contract. Validation, file inspection,
 * persistence, approval, and execution are implemented by deeper modules and
 * are deliberately not performed here.
 */

/** Canonical schema identifier accepted by this version of the package. */
export const renderPackageSchemaId = "video-render-package.v1" as const;

/** Numeric schema version retained for ordinary runtime discrimination. */
export const renderPackageSchemaVersion = 1 as const;

/** Roles that make every render-relevant package member explicit. */
export const renderPackageMemberRoles = [
  "composition-entrypoint",
  "composition-source",
  "audio",
  "captions",
  "frozen-media",
  "generated-visual",
  "preview",
  "attribution",
  "report"
] as const;

/** Stable machine-readable validation and freshness issue categories. */
export const renderPackageIssueCodes = [
  "unsupported-schema",
  "malformed-field",
  "inconsistent-render-contract",
  "duplicate-package-member",
  "duplicate-track-identity",
  "missing-member-reference",
  "unsafe-member-path",
  "missing-member",
  "changed-member-size",
  "changed-member-hash",
  "undeclared-package-file",
  "external-render-reference",
  "package-hash-mismatch",
  "missing-upstream-input",
  "stale-upstream-input",
  "member-inspection-failed",
  "package-not-ready",
  "package-approval-missing",
  "package-approval-stale",
  "package-approval-invalidated",
  "package-approval-superseded",
  "package-version-conflict",
  "package-persistence-failed",
  "package-registration-failed",
  "package-publication-failed",
  "pacing-placement-mismatch"
] as const;

/** Guided recovery actions suitable for commands, handoff, and UI adapters. */
export const renderPackageRecoveryActions = [
  "regenerate-render-package",
  "repair-render-package-manifest",
  "restore-package-member",
  "remove-undeclared-package-file",
  "freeze-external-render-input",
  "refresh-upstream-inputs",
  "import-render-package",
  "approve-render-package",
  "inspect-failed-package-attempt"
] as const;

export const renderPackageReadinessStatuses = ["ready", "stale", "blocked"] as const;
export const renderPackageStateStatuses = ["missing", "active", "failed"] as const;
export const renderPackageWarningSeverities = ["info", "warning"] as const;

export type RenderPackageMemberRole = (typeof renderPackageMemberRoles)[number];
export type RenderPackageIssueCode = (typeof renderPackageIssueCodes)[number];
export type RenderPackageRecoveryAction = (typeof renderPackageRecoveryActions)[number];
export type RenderPackageReadinessStatus = (typeof renderPackageReadinessStatuses)[number];
export type RenderPackageStateStatus = (typeof renderPackageStateStatuses)[number];
export type RenderPackageWarningSeverity = (typeof renderPackageWarningSeverities)[number];

/** Version/hash identity shared by every upstream artifact bound into a package. */
export interface RenderPackageUpstreamArtifactIdentity {
  readonly artifactId: string;
  readonly artifactVersion: number;
  readonly artifactHash: string;
}

/** Exact approved storyboard identity that authorizes package preparation. */
export interface RenderPackageStoryboardApprovalIdentity extends RenderPackageUpstreamArtifactIdentity {
  readonly approvalId: string;
  readonly approvedAt: string;
}

/** Canonical timeline identity also carries the duration that governs rendering. */
export interface RenderPackageTimelineIdentity extends RenderPackageUpstreamArtifactIdentity {
  /** Timeline duration in milliseconds; this is the sole package clock. */
  readonly durationMs: number;
}

/** Complete upstream identity snapshot frozen by the package manifest. */
export interface RenderPackageUpstreamIdentities {
  readonly storyboardApproval: RenderPackageStoryboardApprovalIdentity;
  readonly productionTimeline: RenderPackageTimelineIdentity;
  readonly narration: RenderPackageUpstreamArtifactIdentity;
  readonly captions: RenderPackageUpstreamArtifactIdentity;
  readonly visualMaterialization: RenderPackageUpstreamArtifactIdentity;
  readonly assetRegistry: RenderPackageUpstreamArtifactIdentity;
}

/** Deterministic settings consumed unchanged by the renderer. */
export interface RenderPackageRenderSettings {
  readonly entrypoint: string;
  readonly width: number;
  readonly height: number;
  readonly fps: number;
  readonly durationMs: number;
  readonly background: string;
  readonly audioMixPolicy: "replace" | "mix" | "mute";
}

/** One exhaustive package inventory record bound to current local bytes. */
export interface RenderPackageMember {
  readonly path: string;
  readonly role: RenderPackageMemberRole;
  readonly mediaType: string;
  readonly byteSize: number;
  readonly contentHash: string;
}

/** Ordered audio reference; array order remains semantically meaningful. */
export interface RenderPackageAudioTrack {
  readonly trackId: string;
  readonly order: number;
  readonly path: string;
  readonly gainDb: number;
}

/** Ordered caption artifact reference rendered from frozen package bytes. */
export interface RenderPackageCaptionTrack {
  readonly captionId: string;
  readonly order: number;
  readonly path: string;
  readonly format: "srt" | "vtt";
  readonly language: string;
}

/** Frozen registered media referenced by the composition. */
export interface RenderPackageFrozenMediaReference {
  readonly assetId: string;
  readonly path: string;
}

/** Per-scene image declaration. Paths refer to byte-identical frozen package members. */
export interface RenderPackageSceneImageUse {
  readonly sceneId: string;
  readonly requirementId: string;
  readonly assetId: string;
  readonly contentHash: string;
  readonly path: string;
  readonly fit: "contain" | "cover";
}

/** Current verified assignment from the ledger/registry; sourcePath is project-relative. */
export interface RenderPackageSceneImageInput extends Omit<RenderPackageSceneImageUse, "path"> {
  readonly sourcePath: string;
  readonly byteSize: number;
  readonly mediaType: string;
}

/** Composition-generated visual whose declaration is already reviewed. */
export interface RenderPackageGeneratedVisualReference {
  readonly declarationId: string;
  readonly declarationHash: string;
  readonly path?: string;
}

/** Human-review evidence owned by the immutable package. */
export interface RenderPackagePreview {
  readonly previewId: string;
  readonly kind: "snapshot" | "video" | "contact-sheet";
  readonly path: string;
  readonly timelineMs?: number;
}

/** Normalized frame region authored for deterministic caption layout review. */
export interface RenderPackageQualityCaptionRegion {
  readonly regionId: string;
  readonly captionId: string;
  readonly bounds: {
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
  };
}

export interface RenderPackageQualitySceneRole {
  readonly sceneId: string;
  readonly role: string;
}

export interface RenderPackageQualityVisualRequirementRole {
  readonly visualRequirementId: string;
  readonly sceneId: string;
  readonly role: string;
}

export interface RenderPackageQualityAttributionIdentity {
  readonly attributionId: string;
  readonly memberPath: string;
  readonly assetIds: readonly string[];
}

export interface RenderPackageQualityReviewPoint {
  readonly reviewPointId: string;
  readonly timestampMs: number;
  readonly sceneId: string;
  readonly visualRequirementId: string;
  readonly role: string;
  readonly expectedEvidenceMemberPaths: readonly string[];
  readonly attributionIds: readonly string[];
}

/** Structured evidence declaration quality analysis can consume without source parsing. */
export interface RenderPackageQualityReviewDeclaration {
  readonly captionRegions: readonly RenderPackageQualityCaptionRegion[];
  readonly sceneRoles: readonly RenderPackageQualitySceneRole[];
  readonly visualRequirementRoles: readonly RenderPackageQualityVisualRequirementRole[];
  readonly attributions: readonly RenderPackageQualityAttributionIdentity[];
  readonly reviewPoints: readonly RenderPackageQualityReviewPoint[];
}

export type RenderPackageQualityReviewRead =
  | { readonly status: "available"; readonly declaration: RenderPackageQualityReviewDeclaration }
  | {
      readonly status: "unavailable";
      readonly reason: "quality-review-declaration-missing";
      readonly recovery: "regenerate-render-package";
      readonly targetSkill: "video-render-package";
    };

/** Non-blocking authoring, attribution, or rights diagnostic. */
export interface RenderPackageWarning {
  readonly code: string;
  readonly severity: RenderPackageWarningSeverity;
  readonly message: string;
  readonly memberPath?: string;
  readonly assetId?: string;
}

/** Stable structured issue shared by validation, readiness, and recovery. */
export interface RenderPackageIssue {
  readonly code: RenderPackageIssueCode;
  readonly message: string;
  readonly recovery: RenderPackageRecoveryAction;
  readonly field?: string;
  readonly memberPath?: string;
  readonly upstream?: keyof RenderPackageUpstreamIdentities;
  readonly expectedIdentity?: string;
  readonly actualIdentity?: string;
}

/** Producer-reported validation is evidence, never a substitute for inspection. */
export interface RenderPackageProducerValidation {
  readonly status: "valid" | "invalid";
  readonly issues: readonly RenderPackageIssue[];
}

/** Generator identity retained for provenance and recovery guidance. */
export interface RenderPackageGeneratorIdentity {
  readonly skillId: string;
  readonly skillVersion: string;
}

/** Complete immutable `video-render-package.v1` producer contract. */
export interface RenderPackageManifest {
  readonly schemaId: typeof renderPackageSchemaId;
  readonly schemaVersion: typeof renderPackageSchemaVersion;
  readonly projectId: string;
  readonly packageId: string;
  readonly packageVersion: number;
  readonly packageHash: string;
  readonly packageRoot: string;
  readonly generator: RenderPackageGeneratorIdentity;
  readonly upstream: RenderPackageUpstreamIdentities;
  readonly renderSettings: RenderPackageRenderSettings;
  readonly audioTracks: readonly RenderPackageAudioTrack[];
  readonly captions: readonly RenderPackageCaptionTrack[];
  readonly compositionFiles: readonly string[];
  readonly generatedVisuals: readonly RenderPackageGeneratedVisualReference[];
  readonly frozenMedia: readonly RenderPackageFrozenMediaReference[];
  /** Required for current image fulfillments; absence retains legacy semantic identity. */
  readonly sceneImageUses?: readonly RenderPackageSceneImageUse[];
  readonly previews: readonly RenderPackagePreview[];
  /** Optional for backward-compatible technical rendering of legacy v1 packages. */
  readonly qualityReview?: RenderPackageQualityReviewDeclaration;
  readonly attributionRefs: readonly string[];
  readonly warnings: readonly RenderPackageWarning[];
  readonly validation: RenderPackageProducerValidation;
  readonly members: readonly RenderPackageMember[];
  readonly createdAt: string;
  readonly updatedAt: string;
}

/**
 * Meaningful package content used for deterministic identity. Activation
 * version, declared hash, and persistence timestamps are intentionally absent.
 */
export type RenderPackageSemanticProjection = Omit<
  RenderPackageManifest,
  "packageVersion" | "packageHash" | "createdAt" | "updatedAt"
>;

export type RenderPackageValidationResult =
  | { readonly valid: true; readonly manifest: RenderPackageManifest; readonly issues: readonly [] }
  | { readonly valid: false; readonly issues: readonly RenderPackageIssue[] };

/** Current immutable package identity exposed without private storage paths. */
export interface RenderPackageIdentity {
  readonly projectId: string;
  readonly packageId: string;
  readonly packageVersion: number;
  readonly packageHash: string;
}

/** Workspace artifact identity used for the active package manifest. */
export const renderPackageArtifactId = "render-package-manifest" as const;
export const renderPackageArtifactType = "video-render-package-manifest" as const;

/** Locates a project without coupling package persistence to workspace layout. */
export interface RenderPackageProjectLocator {
  resolve(input: { readonly projectId: string }): Promise<
    | { readonly status: "ready"; readonly projectPath: string }
    | { readonly status: "not-found" }
  >;
}

export interface RenderPackageRegistryRegistration extends RenderPackageIdentity {
  readonly artifactId: typeof renderPackageArtifactId;
  readonly artifactType: typeof renderPackageArtifactType;
  readonly manifestPath: string;
}

/** Registration boundary restored when coordinated package activation fails. */
export interface RenderPackageRegistry {
  registerActive(input: RenderPackageRegistryRegistration): Promise<void>;
  restoreActive(input: {
    readonly projectId: string;
    readonly previous?: RenderPackageRegistryRegistration;
  }): Promise<void>;
}

export interface RenderPackagePersistenceDependencies {
  readonly now: () => string;
  readonly createAttemptId: () => string;
  readonly projectLocator: RenderPackageProjectLocator;
  readonly memberValidator: RenderPackageMemberValidator;
  readonly registry: RenderPackageRegistry;
  /** Optional fault/diagnostic checkpoint around owned filesystem mutations. */
  readonly activationCheckpoint?: (step: RenderPackagePersistenceActivationStep) => void | Promise<void>;
}

export type RenderPackagePersistenceActivationStep = "stage" | "promote" | "publish";

export interface ActivateRenderPackageInput {
  readonly projectId: string;
  readonly manifest: RenderPackageManifest;
  readonly candidateRef?: string;
}

export type ActivateRenderPackageResult =
  | {
      readonly status: "activated";
      readonly identity: RenderPackageIdentity;
      readonly reusedPackageBytes: true;
      readonly previousActive?: RenderPackageIdentity;
    }
  | { readonly status: "idempotent"; readonly identity: RenderPackageIdentity }
  | {
      readonly status: "invalid" | "failed";
      readonly issues: readonly RenderPackageIssue[];
      readonly failedAttempt: RenderPackageFailedAttempt;
      readonly previousActive?: RenderPackageIdentity;
    }
  | { readonly status: "not-found"; readonly projectId: string };

export type ReadRenderPackageVersionResult =
  | { readonly status: "found"; readonly identity: RenderPackageIdentity; readonly manifest: RenderPackageManifest }
  | { readonly status: "missing" }
  | { readonly status: "not-found"; readonly projectId: string };

/** Deep immutable-version boundary; private paths never escape its results. */
export interface RenderPackagePersistence {
  activate(input: ActivateRenderPackageInput): Promise<ActivateRenderPackageResult>;
  rollbackActivation(input: {
    readonly projectId: string;
    readonly identity: RenderPackageIdentity;
    readonly previousActive?: RenderPackageIdentity;
    readonly reason: string;
  }): Promise<{ readonly status: "rolled-back" } | { readonly status: "not-found" | "conflict"; readonly projectId: string }>;
  readState(input: { readonly projectId: string }): Promise<RenderPackageStateResult>;
  readVersion(input: {
    readonly projectId: string;
    readonly packageVersion: number;
  }): Promise<ReadRenderPackageVersionResult>;
}

export type RenderPackageApprovalReadResult =
  | {
      readonly status: "current";
      readonly approvalId: string;
      readonly packageVersion: number;
      readonly packageHash: string;
    }
  | {
      readonly status: "missing" | "stale" | "invalidated" | "superseded";
      readonly approvalId?: string;
    };

/** Approval adapter supplied by the approval workflow in the next phase. */
export interface RenderPackageApprovalReader {
  readCurrent(input: RenderPackageIdentity & { readonly artifactId: typeof renderPackageArtifactId }): Promise<RenderPackageApprovalReadResult>;
}

export interface RenderPackageCandidateInput {
  readonly projectId: string;
  readonly projectPath: string;
  readonly manifest: RenderPackageManifest;
  readonly candidateRef?: string;
}

export type ImportRenderPackageCandidateResult =
  | ActivateRenderPackageResult
  | { readonly status: "rejected"; readonly issues: readonly RenderPackageIssue[] };

export type ReadRenderPackageApprovalMetadataResult =
  | { readonly status: "ready"; readonly metadata: RenderPackageApprovalMetadata }
  | { readonly status: "blocked"; readonly issues: readonly RenderPackageIssue[] };

export type ResolveRenderPackageExecutionInputResult =
  | { readonly status: "ready"; readonly input: RenderPackageExecutionInput }
  | { readonly status: "blocked"; readonly issues: readonly RenderPackageIssue[] };

export interface RenderPackageServiceDependencies {
  readonly projectLocator: RenderPackageProjectLocator;
  readonly persistence: RenderPackagePersistence;
  readonly inputReader: RenderPackageInputReader;
  readonly approvalReader: RenderPackageApprovalReader;
}

/** Public lifecycle boundary used by handoff, approval, commands, and render. */
export interface RenderPackageService {
  validateCandidate(input: RenderPackageCandidateInput): Promise<RenderPackageReadinessResult>;
  importCandidate(input: RenderPackageCandidateInput): Promise<ImportRenderPackageCandidateResult>;
  rollbackImport(input: {
    readonly projectId: string;
    readonly identity: RenderPackageIdentity;
    readonly previousActive?: RenderPackageIdentity;
    readonly reason: string;
  }): ReturnType<RenderPackagePersistence["rollbackActivation"]>;
  readState(input: { readonly projectId: string }): Promise<RenderPackageStateResult>;
  readVersion(input: { readonly projectId: string; readonly packageVersion: number }): Promise<ReadRenderPackageVersionResult>;
  checkReadiness(input: { readonly projectId: string }): Promise<RenderPackageReadinessResult>;
  readApprovalMetadata(input: { readonly projectId: string }): Promise<ReadRenderPackageApprovalMetadataResult>;
  resolveExecutionInput(input: { readonly projectId: string }): Promise<ResolveRenderPackageExecutionInputResult>;
}

/** Failed candidate evidence retained without replacing the active package. */
export interface RenderPackageFailedAttempt {
  readonly attemptId: string;
  readonly attemptedAt: string;
  readonly candidateRef?: string;
  readonly issues: readonly RenderPackageIssue[];
}

export type RenderPackageStateResult =
  | { readonly status: "missing"; readonly projectId: string; readonly recovery: RenderPackageRecoveryAction }
  | {
      readonly status: "active";
      readonly identity: RenderPackageIdentity;
      readonly manifest: RenderPackageManifest;
      readonly history: readonly RenderPackageIdentity[];
      readonly failedAttempts: readonly RenderPackageFailedAttempt[];
    }
  | {
      readonly status: "failed";
      readonly projectId: string;
      readonly previousActive?: RenderPackageIdentity;
      readonly failedAttempt: RenderPackageFailedAttempt;
    };

/** Inspected current bytes returned by an injected filesystem boundary. */
export interface RenderPackageInspectedMember {
  readonly path: string;
  readonly resolvedProjectPath: string;
  readonly byteSize: number;
  readonly contentHash: string;
}

export interface RenderPackageMemberInspectionInput {
  readonly projectPath: string;
  readonly packageRoot: string;
  readonly path: string;
}

export interface RenderPackageFileListingInput {
  readonly projectPath: string;
  readonly packageRoot: string;
}

export type RenderPackageMemberInspectionResult =
  | { readonly status: "verified"; readonly member: RenderPackageInspectedMember }
  | { readonly status: "missing" | "unsafe" | "failed"; readonly path: string; readonly message: string };

/** Filesystem boundary; implementations stream hashes and enforce real paths. */
export interface RenderPackageFileInspector {
  inspectMember(input: RenderPackageMemberInspectionInput): Promise<RenderPackageMemberInspectionResult>;
  listPackageFiles(input: RenderPackageFileListingInput): Promise<readonly string[]>;
}

/** Local references discovered from composition/package source members. */
export interface RenderPackageReferenceInspection {
  readonly sourcePath: string;
  readonly localReferences: readonly string[];
  readonly remoteReferences: readonly string[];
}

/** Format-specific parsing stays outside the package lifecycle. */
export interface RenderPackageReferenceInspector {
  inspectReferences(member: RenderPackageInspectedMember): Promise<RenderPackageReferenceInspection>;
}

export interface RenderPackageMemberValidationInput {
  readonly projectPath: string;
  readonly manifest: RenderPackageManifest;
}

export type RenderPackageMemberValidationResult =
  | { readonly valid: true; readonly members: readonly RenderPackageInspectedMember[]; readonly issues: readonly [] }
  | { readonly valid: false; readonly members: readonly RenderPackageInspectedMember[]; readonly issues: readonly RenderPackageIssue[] };

export interface RenderPackageMemberValidatorDependencies {
  readonly fileInspector: RenderPackageFileInspector;
  readonly referenceInspector: RenderPackageReferenceInspector;
}

export interface RenderPackageMemberValidator {
  validate(input: RenderPackageMemberValidationInput): Promise<RenderPackageMemberValidationResult>;
}

/** Current upstream snapshot returned by injected capability adapters. */
export type RenderPackageUpstreamReadResult =
  | { readonly status: "current"; readonly identities: RenderPackageUpstreamIdentities; readonly sceneImages?: readonly RenderPackageSceneImageInput[]; readonly pacing?: RenderPackagePacingInputs }
  | { readonly status: "blocked"; readonly issues: readonly RenderPackageIssue[] };

export interface RenderPackageUpstreamReader {
  readCurrent(projectId: string): Promise<RenderPackageUpstreamReadResult>;
}

export interface RenderPackageProjectInput {
  readonly projectId: string;
  readonly projectPath: string;
  readonly identity: RenderPackageIdentity;
  readonly manifest: RenderPackageManifest;
}

export interface RenderPackageCurrentInputs {
  readonly identity: RenderPackageIdentity;
  readonly manifest: RenderPackageManifest;
  readonly currentUpstream: RenderPackageUpstreamIdentities;
  readonly memberValidation: RenderPackageMemberValidationResult;
}

export type ReadRenderPackageInputsResult =
  | { readonly status: "ready"; readonly value: RenderPackageCurrentInputs }
  | { readonly status: "blocked"; readonly issues: readonly RenderPackageIssue[] };

export interface RenderPackageInputReaderDependencies {
  readonly upstreamReader: RenderPackageUpstreamReader;
  readonly memberValidator: RenderPackageMemberValidator;
  readonly pacingInspector?: RenderPackagePacingInspector;
}

/** Current application evidence, never producer-reported timing. */
export interface RenderPackagePacingInputs {
  readonly plan: import("../timeline/scene-pacing-plan.js").ScenePacingPlan;
  readonly captions: readonly { readonly cueId: string; readonly text: string }[];
  readonly subtitleHashes: { readonly srt: string; readonly vtt: string };
}

/** Read-only actual composition inspection after member identity validation. */
export interface RenderPackagePacingInspector {
  inspect(input: { readonly manifest: RenderPackageManifest; readonly members: readonly RenderPackageInspectedMember[]; readonly pacing: RenderPackagePacingInputs }): Promise<readonly RenderPackageIssue[]>;
}

export interface RenderPackageInputReader {
  read(input: RenderPackageProjectInput): Promise<ReadRenderPackageInputsResult>;
}

export type RenderPackageReadinessResult =
  | {
      readonly status: "ready";
      readonly identity: RenderPackageIdentity;
      readonly manifest: RenderPackageManifest;
      readonly members: readonly RenderPackageInspectedMember[];
      readonly qualityReview?: RenderPackageQualityReviewRead;
      readonly warnings: readonly RenderPackageWarning[];
      readonly issues: readonly [];
    }
  | {
      readonly status: "stale";
      readonly identity: RenderPackageIdentity;
      readonly manifest: RenderPackageManifest;
      readonly qualityReview?: RenderPackageQualityReviewRead;
      readonly issues: readonly RenderPackageIssue[];
      readonly warnings: readonly RenderPackageWarning[];
    }
  | {
      readonly status: "blocked";
      readonly identity?: RenderPackageIdentity;
      readonly issues: readonly RenderPackageIssue[];
      readonly warnings: readonly RenderPackageWarning[];
    };

/** Stable metadata consumed by approval without private package paths. */
export interface RenderPackageApprovalMetadata extends RenderPackageIdentity {
  readonly artifactId: string;
  readonly previews: readonly RenderPackagePreview[];
  readonly warnings: readonly RenderPackageWarning[];
}

/** Exact frozen input handed to deterministic renderer execution. */
export interface RenderPackageExecutionInput extends RenderPackageIdentity {
  readonly packageRoot: string;
  readonly entrypoint: string;
  readonly renderSettings: RenderPackageRenderSettings;
  readonly members: readonly RenderPackageInspectedMember[];
  readonly timelineIdentity: RenderPackageTimelineIdentity;
  /** Approved storyboard identity bound into the immutable package. */
  readonly storyboardIdentity?: RenderPackageStoryboardApprovalIdentity;
  readonly approvalId: string;
}
