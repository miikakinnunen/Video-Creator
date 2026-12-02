import type { GeneratedCandidate, GeneratedResultFailure, GeneratedResultSnapshot } from "../artifacts/generated-result-service.js";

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
