/**
 * Owns the public visual-materialization data contract. It does not inspect
 * files, read current upstream state, persist artifacts, or decide rights.
 */

export const visualMaterializationSchemaVersion = 1;
export const visualMaterializationCapability = "visual-asset-materialization";
export const visualMaterializationServiceName = "visual-materialization";
export const visualMaterializationServiceVersion = "1";
export const visualMaterializationActivePath = "artifacts/visual-materialization/active.json";
export const visualMaterializationVersionsDirectory = "artifacts/visual-materialization/versions";
export const visualMaterializationFailedAttemptsDirectory = "artifacts/visual-materialization/failed-attempts";
export const visualMaterializationArtifactId = "visual-materialization";
export const visualMaterializationArtifactType = "visual-materialization";

export const visualMaterializationEntryStatuses = ["fulfilled", "unresolved", "failed"] as const;
export const visualMaterializationFulfillmentKinds = ["registered-asset", "composition-generated"] as const;
export const compositionDeclarationKinds = ["typography", "layout", "diagram", "chart", "timeline", "map"] as const;
export const visualMaterializationReadinessStatuses = ["ready", "blocked", "stale"] as const;
export const visualMaterializationIssueCodes = [
  "unsupported-schema-version",
  "malformed-field",
  "incomplete-scene-coverage",
  "duplicate-scene-id",
  "duplicate-requirement-id",
  "unknown-requirement",
  "fulfillment-required",
  "candidate-inspection-failed",
  "image-requirement-mismatch",
  "missing-materialization",
  "materialization-hash-mismatch",
  "stale-storyboard",
  "stale-storyboard-approval",
  "missing-asset",
  "asset-usage-mismatch",
  "asset-hash-mismatch",
  "missing-asset-file",
  "asset-file-hash-mismatch",
  "invalid-composition-declaration",
  "declaration-hash-mismatch",
  "rights-warning",
  "persistence-failed",
  "materialization-conflict",
  "preparation-input-failed"
] as const;
export const visualMaterializationRecoveryActions = [
  "resolve-visual-requirement",
  "supply-readable-media",
  "refresh-storyboard-approval",
  "rematerialize-current-storyboard",
  "restore-registered-asset",
  "inspect-registered-asset",
  "correct-composition-declaration",
  "retry-materialization-save"
] as const;

export type VisualMaterializationEntryStatus = (typeof visualMaterializationEntryStatuses)[number];
export type VisualMaterializationFulfillmentKind = (typeof visualMaterializationFulfillmentKinds)[number];
export type CompositionDeclarationKind = (typeof compositionDeclarationKinds)[number];
export type VisualMaterializationReadinessStatus = (typeof visualMaterializationReadinessStatuses)[number];
export type VisualMaterializationIssueCode = (typeof visualMaterializationIssueCodes)[number];
export type VisualMaterializationRecoveryAction = (typeof visualMaterializationRecoveryActions)[number];
export type VisualMaterializationJsonValue =
  | null
  | boolean
  | number
  | string
  | readonly VisualMaterializationJsonValue[]
  | { readonly [key: string]: VisualMaterializationJsonValue };

export interface VisualMaterializationRequirementIdentity {
  readonly sceneId: string;
  readonly requirementId: string;
}

export interface VisualMaterializationGeneratorIdentity {
  readonly service: string;
  readonly version: string;
}

/** Review metadata remains referential and never implies legal approval. */
export interface VisualMaterializationEntryContext {
  readonly attributionRefs: readonly string[];
  readonly rightsWarningRefs: readonly string[];
  readonly assumptions: readonly string[];
}

export interface VisualMaterializationStoryboardIdentity {
  readonly artifactId: string;
  readonly artifactVersion: number;
  readonly artifactHash: string;
  readonly approvalId: string;
  readonly approvedAt: string;
}

export interface VisualCompositionSourceReference {
  readonly sourceId: string;
  readonly url?: string;
}

/** Reproducible local composition intent; the production timeline remains its only clock. */
export interface VisualCompositionDeclaration {
  readonly declarationId: string;
  readonly kind: CompositionDeclarationKind;
  readonly sourceRefs: readonly VisualCompositionSourceReference[];
  readonly dataIdentities: readonly string[];
  readonly parameters: Readonly<Record<string, VisualMaterializationJsonValue>>;
}

export interface RegisteredAssetFulfillment {
  readonly kind: "registered-asset";
  readonly assetId: string;
  readonly contentHash: string;
  /** Per-scene framing. Absence means contain; reads must preserve legacy hashes. */
  readonly presentation?: ImagePresentation;
}

export interface ImagePresentation {
  readonly fit: "contain" | "cover";
}

export interface CompositionGeneratedFulfillment {
  readonly kind: "composition-generated";
  readonly declaration: VisualCompositionDeclaration;
  readonly declarationHash: string;
}

export type VisualMaterializationFulfillment = RegisteredAssetFulfillment | CompositionGeneratedFulfillment;

export interface VisualMaterializationEntryIssue {
  readonly code: VisualMaterializationIssueCode;
  readonly message: string;
  readonly recovery: VisualMaterializationRecoveryAction;
}

export interface FulfilledVisualMaterializationEntry extends VisualMaterializationRequirementIdentity {
  readonly status: "fulfilled";
  readonly fulfillment: VisualMaterializationFulfillment;
  readonly context?: VisualMaterializationEntryContext;
}

export interface UnresolvedVisualMaterializationEntry extends VisualMaterializationRequirementIdentity {
  readonly status: "unresolved";
  readonly issue: VisualMaterializationEntryIssue;
  readonly context?: VisualMaterializationEntryContext;
}

export interface FailedVisualMaterializationEntry extends VisualMaterializationRequirementIdentity {
  readonly status: "failed";
  readonly issue: VisualMaterializationEntryIssue;
  readonly context?: VisualMaterializationEntryContext;
}

export type VisualMaterializationEntry =
  | FulfilledVisualMaterializationEntry
  | UnresolvedVisualMaterializationEntry
  | FailedVisualMaterializationEntry;

export interface VisualMaterializationVersion {
  readonly version: number;
  readonly hash: string;
  readonly artifactRef: string;
  readonly active: boolean;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface VisualMaterializationFile {
  readonly schemaVersion: typeof visualMaterializationSchemaVersion;
  readonly projectId: string;
  readonly generator: VisualMaterializationGeneratorIdentity;
  readonly storyboard: VisualMaterializationStoryboardIdentity;
  readonly entries: readonly VisualMaterializationEntry[];
  readonly version?: VisualMaterializationVersion;
  readonly versionHistory: readonly VisualMaterializationVersion[];
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface VisualMaterializationIssue {
  readonly code: VisualMaterializationIssueCode;
  readonly message: string;
  readonly field?: string;
  readonly sceneId?: string;
  readonly requirementId?: string;
  readonly assetId?: string;
  readonly declarationId?: string;
  readonly expectedHash?: string;
  readonly actualHash?: string;
  readonly recovery?: VisualMaterializationRecoveryAction;
}

export type VisualMaterializationValidationResult =
  | { readonly valid: true; readonly materialization: VisualMaterializationFile; readonly issues: readonly [] }
  | {
      readonly valid: false;
      readonly issues: readonly VisualMaterializationIssue[];
      readonly previousValidVersion?: VisualMaterializationVersion;
    };

export type VisualMaterializationReadinessResult =
  | {
      readonly status: "ready";
      readonly materialization: VisualMaterializationFile;
      readonly artifactRef: typeof visualMaterializationActivePath;
      readonly issues: readonly [];
      readonly warnings: readonly VisualMaterializationIssue[];
    }
  | {
      readonly status: "blocked";
      readonly issues: readonly VisualMaterializationIssue[];
      readonly warnings: readonly VisualMaterializationIssue[];
      readonly previousValidVersion?: VisualMaterializationVersion;
    }
  | {
      readonly status: "stale";
      readonly materialization: VisualMaterializationFile;
      readonly issues: readonly VisualMaterializationIssue[];
      readonly warnings: readonly VisualMaterializationIssue[];
    };
