/** Public image requests echo saved-state guards, never file paths or byte evidence. */
import type { ResolveSceneImageCandidateInput } from "../visual-materialization/visual-media-candidate-intake-service.js";
import type { ReconcileVisualAssignmentsInput } from "../visual-materialization/visual-reconciliation-service.js";
import { approvalStatuses, assetTypes, rightsStatuses, warningCodes } from "../assets/index.js";
import type { ApprovalStatus, AssetAttribution, AssetSourceReference, AssetWarning, RightsStatus } from "../assets/index.js";
import type { VisualRequirementKind } from "../artifacts/index.js";
import type { ImagePresentation } from "../visual-materialization/index.js";
import type { SceneImageLimits } from "../visual-materialization/static-scene-image-decoder.js";
import type { GeneratedAttachmentResponseDto } from "./generated-result-contracts.js";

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

export function isSceneImageIntentEditBody(value: unknown): value is Extract<import("./shell-contracts.js").EditArtifactRequestBody, { kind: "storyboard_scene_visual_requirement" }> {
  return object(value) && keys(value, ["stageId", "path", "kind", "value", "expectedVersion"]) && value.stageId === "storyboard" &&
    value.kind === "storyboard_scene_visual_requirement" && text(value.path) && object(value.value) &&
    keys(value.value, ["kind", "requirementId", "brief"]) && value.value.kind === "supplied-image" && text(value.value.requirementId) &&
    typeof value.value.brief === "string" && value.value.brief.trim().length > 0 && object(value.expectedVersion) &&
    keys(value.expectedVersion, ["version", "hash"]) && positive(value.expectedVersion.version) && hash(value.expectedVersion.hash);
}

export type SceneImageReviewResponseDto =
  | { readonly status: "review"; readonly expected: ReconcileSceneImagesBody["expected"]; readonly historyAvailable: boolean;
      readonly entries: readonly { readonly sceneId: string; readonly requirementId: string; readonly canCarryForward: boolean;
        readonly reason: "unchanged-verified" | "requirement-changed" | "history-unavailable" | "fulfillment-unverified" | "unresolved";
        readonly issues: readonly SceneImageIssueDto[] }[] }
  | { readonly status: "blocked"; readonly issues: readonly SceneImageIssueDto[] };

/** Success is mutation evidence only; callers must refresh authoritative scene/workflow state. */
export interface SceneImageMutationResponseDto {
  readonly status: "materialized" | "saved" | "unchanged";
  readonly asset?: { readonly assetId: string; readonly contentHash: string; readonly byteSize: number; readonly mediaType: string };
  readonly materialization: { readonly version: number; readonly hash: string };
  readonly refreshRequired: true;
  readonly generatedAttachment?: GeneratedAttachmentResponseDto;
}

/** Validate remote state before it can enable controls or supply saved-state guards. */
export function isSceneVisualStateResponse(value: unknown, projectId: string): value is SceneVisualStateResponseDto {
  if (!object(value) || value.projectId !== projectId || !["ready", "blocked"].includes(value.status as string) ||
      typeof value.approvalCurrent !== "boolean" || typeof value.reviewRequired !== "boolean" || !issues(value.issues) ||
      !object(value.limits) || !["maxEncodedBytes", "maxPixels", "maxDimension", "maxFrames"].every(key => positive(value.limits && (value.limits as Record<string, unknown>)[key])) ||
      !Array.isArray(value.scenes)) return false;
  const identities = new Set<string>();
  return value.scenes.every(scene => {
    if (!object(scene) || !text(scene.sceneId) || !text(scene.requirementId) || identities.has(scene.sceneId as string) ||
        !["supplied-image", "generated-graphic", "source-capture", "approved-asset", "footage-placeholder", "typography-only"].includes(scene.kind as string) ||
        typeof scene.brief !== "string" || !["ready", "unresolved", "blocked", "stale"].includes(scene.readiness as string) ||
        typeof scene.canAttach !== "boolean" || typeof scene.canChangePresentation !== "boolean" || !issues(scene.issues)) return false;
    identities.add(scene.sceneId as string);
    if (scene.expected !== undefined && !target({ ...scene, presentation: { fit: "contain" } })) return false;
    if ((scene.canAttach || scene.canChangePresentation) && (scene.expected === undefined || !value.approvalCurrent || value.reviewRequired)) return false;
    if (scene.assignment === undefined) return !scene.canChangePresentation;
    const assignment = scene.assignment;
    return object(assignment) && text(assignment.assetId) && hash(assignment.contentHash) && presentation(assignment.presentation) &&
      (assignment.previewUrl === undefined || assignment.previewUrl === `/api/projects/${encodeURIComponent(projectId)}/visuals/images/${encodeURIComponent(assignment.assetId as string)}`) &&
      (assignment.mediaType === undefined || ["image/png", "image/jpeg", "image/webp"].includes(assignment.mediaType as string)) &&
      ["byteSize", "width", "height"].every(key => assignment[key] === undefined || positive(assignment[key])) &&
      (assignment.rightsStatus === undefined || rightsStatuses.includes(assignment.rightsStatus as never)) &&
      (assignment.approvalStatus === undefined || approvalStatuses.includes(assignment.approvalStatus as never)) &&
      (assignment.rightsNotes === undefined || boundedString(assignment.rightsNotes)) &&
      stringMap(assignment.attribution, ["text", "url", "license", "licenseUrl"]) && stringMap(assignment.sourceReference, ["sourceId", "url", "title", "publisher"]) &&
      Array.isArray(assignment.warnings) && assignment.warnings.every(warning => object(warning) && warningCodes.includes(warning.code as never) &&
        warning.assetId === assignment.assetId && typeof warning.message === "string" && warning.severity === "warning");
  });
}

export function isSceneImageReviewResponse(value: unknown): value is SceneImageReviewResponseDto {
  if (!object(value)) return false;
  if (value.status === "blocked") return issues(value.issues);
  if (value.status !== "review" || typeof value.historyAvailable !== "boolean" ||
      !isReconcileSceneImagesBody({ expected: value.expected, mode: "reset", reviewed: [] }) || !Array.isArray(value.entries)) return false;
  const identities = new Set<string>();
  return value.entries.every(entry => {
    if (!object(entry) || !text(entry.sceneId) || !text(entry.requirementId) || identities.has(entry.sceneId as string) ||
        typeof entry.canCarryForward !== "boolean" || !issues(entry.issues) ||
        !["unchanged-verified", "requirement-changed", "history-unavailable", "fulfillment-unverified", "unresolved"].includes(entry.reason as string)) return false;
    identities.add(entry.sceneId as string);
    return entry.canCarryForward === (entry.reason === "unchanged-verified") && (!entry.canCarryForward || value.historyAvailable === true);
  });
}

export function isSceneImageMutationResponse(value: unknown): value is SceneImageMutationResponseDto {
  return object(value) && ["materialized", "saved", "unchanged"].includes(value.status as string) && value.refreshRequired === true &&
    object(value.materialization) && positive(value.materialization.version) && hash(value.materialization.hash) &&
    (value.asset === undefined ? value.status !== "materialized" : object(value.asset) && text(value.asset.assetId) && hash(value.asset.contentHash) &&
      positive(value.asset.byteSize) && ["image/png", "image/jpeg", "image/webp"].includes(value.asset.mediaType as string));
}

function positive(value: unknown): boolean { return Number.isSafeInteger(value) && (value as number) > 0; }
function presentation(value: unknown): boolean { return object(value) && keys(value, ["fit"]) && (value.fit === "contain" || value.fit === "cover"); }
function issues(value: unknown): boolean {
  return Array.isArray(value) && value.every(issue => object(issue) && text(issue.code) && typeof issue.message === "string" &&
    (issue.recovery === undefined || typeof issue.recovery === "string"));
}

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
