/** Public image requests echo saved-state guards, never file paths or byte evidence. */
import type { ResolveSceneImageCandidateInput } from "../visual-materialization/visual-media-candidate-intake-service.js";
import type { ReconcileVisualAssignmentsInput } from "../visual-materialization/visual-reconciliation-service.js";
import { approvalStatuses, assetTypes, rightsStatuses } from "../assets/index.js";
import type { ApprovalStatus, AssetAttribution, AssetSourceReference, AssetWarning, RightsStatus } from "../assets/index.js";
import type { VisualRequirementKind } from "../artifacts/index.js";
import type { ImagePresentation } from "../visual-materialization/index.js";
import type { SceneImageLimits } from "../visual-materialization/static-scene-image-decoder.js";

export interface SceneImageIssueDto { readonly code: string; readonly message: string; readonly recovery?: string }
export interface SceneVisualStateDto {
  readonly sceneId: string;
  readonly requirementId: string;
  readonly kind: VisualRequirementKind;
  readonly brief: string;
  readonly readiness: "ready" | "unresolved" | "blocked" | "stale";
  readonly canAttach: boolean;
  readonly canChangePresentation: boolean;
  readonly expected?: AttachSceneImageMetadata["expected"];
  readonly issues: readonly SceneImageIssueDto[];
  readonly assignment?: {
    readonly assetId: string;
    readonly contentHash: string;
    readonly presentation: ImagePresentation;
    readonly mediaType?: string;
    readonly byteSize?: number;
    readonly width?: number;
    readonly height?: number;
    readonly previewUrl?: string;
    readonly rightsStatus?: RightsStatus;
    readonly approvalStatus?: ApprovalStatus;
    readonly rightsNotes?: string;
    readonly attribution?: AssetAttribution;
    readonly sourceReference?: AssetSourceReference;
    readonly warnings: readonly AssetWarning[];
  };
}
export interface SceneVisualStateResponseDto {
  readonly status: "ready" | "blocked";
  readonly projectId: string;
  readonly approvalCurrent: boolean;
  readonly reviewRequired: boolean;
  readonly limits: Readonly<SceneImageLimits>;
  readonly scenes: readonly SceneVisualStateDto[];
  readonly issues: readonly SceneImageIssueDto[];
}

export type AttachSceneImageMetadata = Omit<ResolveSceneImageCandidateInput, "projectId" | "candidate">;
export type ChangeSceneImagePresentationBody = Pick<AttachSceneImageMetadata, "sceneId" | "requirementId" | "expected" | "presentation">;
export type ReconcileSceneImagesBody = Omit<ReconcileVisualAssignmentsInput, "projectId">;

export function isAttachSceneImageMetadata(value: unknown): value is AttachSceneImageMetadata {
  return object(value) && keys(value, ["sceneId", "requirementId", "expected", "presentation", "asset", "replaceAssetId"]) && target(value) &&
    (value.replaceAssetId === undefined || text(value.replaceAssetId)) && imageAsset(value.asset);
}
export function isChangeSceneImagePresentationBody(value: unknown): value is ChangeSceneImagePresentationBody {
  return object(value) && keys(value, ["sceneId", "requirementId", "expected", "presentation"]) && target(value);
}
export function isReconcileSceneImagesBody(value: unknown): value is ReconcileSceneImagesBody {
  return object(value) && keys(value, ["expected", "mode", "reviewed"]) &&
    (value.mode === "reset" || value.mode === "carry-forward") && object(value.expected) &&
    keys(value.expected, ["storyboard", "registryHash", "materializationHash"]) && storyboard(value.expected.storyboard) &&
    hash(value.expected.registryHash) && hash(value.expected.materializationHash) && Array.isArray(value.reviewed) && value.reviewed.length <= 1000 &&
    value.reviewed.every(item => object(item) && keys(item, ["sceneId", "requirementId"]) && text(item.sceneId) && text(item.requirementId));
}
function target(value: Record<string, unknown>): boolean {
  return text(value.sceneId) && text(value.requirementId) && object(value.presentation) && keys(value.presentation, ["fit"]) &&
    (value.presentation.fit === "contain" || value.presentation.fit === "cover") && object(value.expected) &&
    keys(value.expected, ["storyboard", "registryHash", "materializationHash", "previousFulfillmentHash"]) && storyboard(value.expected.storyboard) &&
    hashOrAbsent(value.expected.registryHash) && hashOrAbsent(value.expected.materializationHash) && hashOrAbsent(value.expected.previousFulfillmentHash);
}
function storyboard(value: unknown): boolean {
  return object(value) && keys(value, ["artifactId", "artifactVersion", "artifactHash", "approvalId", "approvedAt"]) && text(value.artifactId) &&
    Number.isSafeInteger(value.artifactVersion) && (value.artifactVersion as number) > 0 && hash(value.artifactHash) && text(value.approvalId) && text(value.approvedAt);
}
function imageAsset(value: unknown): boolean {
  return object(value) && keys(value, ["type", "sourceReference", "attribution", "rightsStatus", "rightsNotes", "approvalStatus"]) &&
    assetTypes.filter(type => !type.endsWith("clip")).includes(value.type as never) &&
    (value.rightsStatus === undefined || rightsStatuses.includes(value.rightsStatus as never)) &&
    (value.approvalStatus === undefined || approvalStatuses.includes(value.approvalStatus as never)) &&
    (value.rightsNotes === undefined || boundedString(value.rightsNotes)) &&
    stringMap(value.sourceReference, ["sourceId", "url", "title", "publisher"]) && stringMap(value.attribution, ["text", "url", "license", "licenseUrl"]);
}
function stringMap(value: unknown, allowed: string[]): boolean { return value === undefined || (object(value) && keys(value, allowed) && Object.values(value).every(boundedString)); }
function boundedString(value: unknown): boolean { return typeof value === "string" && value.length <= 2048; }
function text(value: unknown): boolean { return typeof value === "string" && value.trim().length > 0 && value.length <= 256; }
function hash(value: unknown): boolean { return typeof value === "string" && /^sha256:[a-f0-9]{64}$/.test(value); }
function hashOrAbsent(value: unknown): boolean { return value === "absent" || hash(value); }
function object(value: unknown): value is Record<string, unknown> { return value !== null && typeof value === "object" && !Array.isArray(value); }
function keys(value: Record<string, unknown>, allowed: string[]): boolean { return Object.keys(value).every(key => allowed.includes(key)); }
