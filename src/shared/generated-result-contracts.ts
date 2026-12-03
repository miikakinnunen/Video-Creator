import type { GeneratedCandidate, GeneratedResultFailure, GeneratedResultSnapshot } from "../artifacts/generated-result-service.js";
import type { ApprovalRecord } from "../approvals/index.js";
import type { ApproveArtifactResult } from "../approvals/approval-workflow-service.js";
import { generatedResultLimits } from "../artifacts/generated-result-contract.js";

export interface GeneratedCandidateDto extends GeneratedCandidate {
  readonly previewUrl: string;
}

export interface GeneratedResultDto extends Omit<GeneratedResultSnapshot, "candidates"> {
  readonly candidates: readonly GeneratedCandidateDto[];
}

export type GeneratedResultHttpFailure = Omit<GeneratedResultFailure, "issues"> & {
  readonly issues: readonly (GeneratedResultFailure["issues"][number] | {
    readonly code: "invalid-request" | "generated-results-unavailable";
    readonly message: string;
  })[];
};

export type ImportGeneratedResultResponseDto =
  | { readonly status: "imported"; readonly result: GeneratedResultDto }
  | GeneratedResultHttpFailure;

export type ReadGeneratedResultResponseDto =
  | { readonly status: "ready"; readonly result: GeneratedResultDto }
  | { readonly status: "empty" }
  | GeneratedResultHttpFailure;

export function generatedResultUrl(projectId: string): string {
  return `/api/projects/${encodeURIComponent(projectId)}/artifacts/generated-results`;
}

export function generatedResultPreviewUrl(projectId: string, resultId: string, candidateId: string): string {
  return `${generatedResultUrl(projectId)}/${encodeURIComponent(resultId)}/images/${encodeURIComponent(candidateId)}`;
}

export function generatedResultConfirmationUrl(projectId: string, resultId: string): string {
  return `${generatedResultUrl(projectId)}/${encodeURIComponent(resultId)}/confirmation`;
}

export interface GeneratedSelection {
  readonly resultId: string;
  readonly candidateIds: readonly string[];
  /** Required when explicitly confirming against an existing storyboard approval. */
  readonly approvalId?: string;
}

export interface GeneratedConfirmation {
  readonly projectId: string;
  readonly resultId: string;
  readonly artifactVersion: GeneratedResultDto["artifactVersion"];
  readonly approval: Pick<ApprovalRecord, "approvalId" | "artifactVersion" | "artifactHash">;
  readonly candidateIds: readonly string[];
}

export interface GeneratedConfirmationFailure {
  readonly status: "invalid" | "conflict" | "unavailable";
  readonly issues: readonly {
    readonly code: "invalid-generated-selection" | "generated-review-changed" | "confirmation-storage-unavailable" | "generated-confirmation-unavailable";
    readonly message: string;
  }[];
}

export type SavedGeneratedConfirmation = { readonly status: "confirmed"; readonly confirmation: GeneratedConfirmation };
export type ReadGeneratedConfirmationResponseDto = SavedGeneratedConfirmation | { readonly status: "unconfirmed" } | GeneratedConfirmationFailure;

export type ApproveGeneratedStoryboardResponseDto =
  | { readonly status: "approved"; readonly approval: ApprovalRecord;
      readonly generatedConfirmation: SavedGeneratedConfirmation | GeneratedConfirmationFailure;
      readonly generatedAttachment?: GeneratedAttachmentResponseDto }
  | Exclude<ApproveArtifactResult, { readonly status: "approved" }>
  | GeneratedConfirmationFailure;

export function isGeneratedSelection(value: unknown): value is GeneratedSelection {
  return isRecord(value) && Object.keys(value).every(key => ["resultId", "candidateIds", "approvalId"].includes(key)) &&
    isGeneratedIdentity(value.resultId) && Array.isArray(value.candidateIds) && value.candidateIds.length <= generatedResultLimits.imageCount &&
    value.candidateIds.every(isGeneratedIdentity) && new Set(value.candidateIds).size === value.candidateIds.length &&
    (value.approvalId === undefined || typeof value.approvalId === "string" && value.approvalId.trim().length > 0 && value.approvalId.length <= 256);
}

export function isGeneratedIdentity(value: unknown): value is string {
  return typeof value === "string" && /^[a-f0-9]{64}$/u.test(value);
}

export function isGeneratedConfirmation(value: unknown): value is GeneratedConfirmation {
  if (!isRecord(value) || typeof value.projectId !== "string" ||
      !isRecord(value.artifactVersion) || !isRecord(value.approval)) return false;
  const { artifactVersion, approval } = value;
  return Number.isSafeInteger(artifactVersion.version) && (artifactVersion.version as number) > 0 &&
    approval.artifactVersion === artifactVersion.version && isContentHash(artifactVersion.hash) && isContentHash(approval.artifactHash) &&
    typeof approval.approvalId === "string" && isGeneratedSelection({ resultId: value.resultId, candidateIds: value.candidateIds, approvalId: approval.approvalId });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isContentHash(value: unknown): boolean {
  return typeof value === "string" && /^sha256:[a-f0-9]{64}$/u.test(value);
}

export interface GeneratedAttachmentIssue {
  readonly code: string;
  readonly message: string;
  readonly recovery?: string;
}

export type GeneratedAttachmentOutcome = Pick<GeneratedCandidateDto, "candidateId" | "sceneId" | "requirementId"> & (
  | { readonly status: "attached" | "preserved" }
  | { readonly status: "failed"; readonly issues: readonly GeneratedAttachmentIssue[] }
);

export type GeneratedAttachmentResponseDto = {
  readonly projectId: string;
  readonly resultId: string;
  readonly outcomes: readonly GeneratedAttachmentOutcome[];
} & (
  | { readonly status: "complete" | "partial" }
  | { readonly status: "pending-reconciliation" | "conflict" | "unavailable"; readonly issues: readonly GeneratedAttachmentIssue[] }
);

export function generatedResultRetryUrl(projectId: string, resultId: string): string {
  return `${generatedResultUrl(projectId)}/${encodeURIComponent(resultId)}/retry`;
}

export function isGeneratedResultDto(value: unknown, projectId: string): value is GeneratedResultDto {
  if (!isRecord(value) || value.projectId !== projectId || !isGeneratedIdentity(value.resultId) ||
      !isRecord(value.artifactVersion) || !positive(value.artifactVersion.version) || !isContentHash(value.artifactVersion.hash) ||
      !Array.isArray(value.candidates) || value.candidates.length > generatedResultLimits.imageCount) return false;
  const { resultId } = value;
  const ids = new Set<string>();
  const scenes = new Set<string>();
  return value.candidates.every(candidate => {
    if (!isRecord(candidate) || !isGeneratedIdentity(candidate.candidateId) || !isGeneratedIdentity(candidate.contentSha256) ||
        typeof candidate.sceneId !== "string" || candidate.sceneId.length === 0 || typeof candidate.requirementId !== "string" ||
        candidate.requirementId.length === 0 || ids.has(candidate.candidateId) || scenes.has(candidate.sceneId) ||
        candidate.previewUrl !== generatedResultPreviewUrl(projectId, resultId, candidate.candidateId) ||
        (candidate.fit !== "contain" && candidate.fit !== "cover") || !positive(candidate.byteSize) || !positive(candidate.width) ||
        !positive(candidate.height) || !["image/png", "image/jpeg", "image/webp"].includes(String(candidate.mediaType)) ||
        !isRecord(candidate.provenance) || candidate.provenance.kind !== "ai-generated" || typeof candidate.provenance.prompt !== "string" ||
        [candidate.provenance.tool, candidate.provenance.model].some(text => text !== undefined && typeof text !== "string")) return false;
    ids.add(candidate.candidateId);
    scenes.add(candidate.sceneId);
    return true;
  });
}

export function isGeneratedAttachmentResponse(value: unknown, projectId: string, resultId?: string): value is GeneratedAttachmentResponseDto {
  if (!isRecord(value) || value.projectId !== projectId || !isGeneratedIdentity(value.resultId) ||
      (resultId !== undefined && resultId !== value.resultId) ||
      !Array.isArray(value.outcomes) || value.outcomes.length > generatedResultLimits.imageCount) return false;
  if (value.status !== "complete" && value.status !== "partial" &&
      (!["conflict", "unavailable", "pending-reconciliation"].includes(String(value.status)) || !isGeneratedIssues(value.issues))) return false;
  return value.outcomes.every(item => isRecord(item) && isGeneratedIdentity(item.candidateId) &&
    typeof item.sceneId === "string" && typeof item.requirementId === "string" &&
    (item.status === "attached" || item.status === "preserved" || item.status === "failed" && isGeneratedIssues(item.issues)));
}

export function isGeneratedIssues(value: unknown): value is readonly GeneratedAttachmentIssue[] {
  return Array.isArray(value) && value.every(issue => isRecord(issue) && typeof issue.code === "string" &&
    typeof issue.message === "string" && (issue.recovery === undefined || typeof issue.recovery === "string"));
}

function positive(value: unknown): boolean {
  return Number.isSafeInteger(value) && typeof value === "number" && value > 0;
}
