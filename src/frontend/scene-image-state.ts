/** Owns image resource reads and selection ownership; durable changes belong to the backend. */
import type { SceneVisualStateResponseDto } from "../shared/scene-image-contracts.js";
import { isGeneratedIssues, type GeneratedConfirmation, type GeneratedResultDto } from "../shared/generated-result-contracts.js";
import { ShellApiError, type ShellApiClient } from "./api-client.js";

export type SceneImageResource<T> = { readonly state: "available"; readonly value: T } | { readonly state: "unavailable"; readonly message: string };
export interface GeneratedStoryboardReview {
  readonly result: GeneratedResultDto;
  readonly confirmation?: GeneratedConfirmation;
  readonly confirmationIssue?: string;
}

/** Editorial and visual reads are independent: a failed sibling cannot erase available evidence. */
export async function loadStoryboardImageResources(client: ShellApiClient, projectId: string): Promise<Record<string, unknown>> {
  const [editorial, visuals, generated] = await Promise.allSettled([
    client.readActiveArtifacts(projectId),
    client.readSceneVisuals?.(projectId) ?? Promise.reject(new Error("Scene image service unavailable. Restart with the current backend/client.")),
    loadGeneratedReview(client, projectId)
  ]);
  return {
    ...(editorial.status === "fulfilled" && record(editorial.value) ? editorial.value : {}),
    editorialResource: resource(editorial),
    sceneVisuals: resource(visuals),
    generatedReview: generated.status === "fulfilled" ? resource(generated) : { state: "unavailable", message: generatedOperationMessage(generated.reason) }
  };
}

async function loadGeneratedReview(client: ShellApiClient, projectId: string): Promise<GeneratedStoryboardReview | undefined> {
  const result = await client.readGeneratedResult?.(projectId);
  if (result === undefined) return undefined;
  try {
    const confirmation = await client.readGeneratedConfirmation?.(projectId, result.resultId);
    if (confirmation !== undefined && (confirmation.artifactVersion.hash !== result.artifactVersion.hash ||
        confirmation.artifactVersion.version !== result.artifactVersion.version ||
        confirmation.candidateIds.some(id => !result.candidates.some(candidate => candidate.candidateId === id)))) {
      return { result, confirmationIssue: "Generated image confirmation changed. Refresh Storyboard and review the current result." };
    }
    return { result, confirmation };
  } catch (error) {
    return { result, confirmationIssue: generatedOperationMessage(error) };
  }
}

export function generatedOperationMessage(error: unknown): string {
  if (error instanceof ShellApiError && record(error.payload) && isGeneratedIssues(error.payload.issues)) {
    return error.payload.issues.map(issue => issue.message).join(" ");
  }
  return error instanceof Error ? error.message : "Refresh the storyboard and retry the generated image action.";
}

export interface SceneImageState {
  readonly projectId?: string;
  readonly sceneId?: string;
  readonly value?: SceneVisualStateResponseDto;
  readonly readToken?: string;
  readonly mutationToken?: string;
  readonly message?: string;
}
export const initialSceneImageState: SceneImageState = {};
export type SceneImageAction =
  | { readonly type: "select"; readonly projectId: string; readonly sceneId?: string }
  | { readonly type: "read-start"; readonly token: string }
  | { readonly type: "read-success"; readonly token: string; readonly value: SceneVisualStateResponseDto }
  | { readonly type: "read-failure"; readonly token: string; readonly message: string }
  | { readonly type: "mutation-start"; readonly token: string }
  | { readonly type: "mutation-complete"; readonly token: string; readonly message?: string };

/** Tokens must be unique per request. Selection invalidates ownership, never cancels a backend commit. */
export function sceneImageReducer(state: SceneImageState, action: SceneImageAction): SceneImageState {
  switch (action.type) {
    case "select":
      if (state.projectId === action.projectId && state.sceneId === action.sceneId) return state;
      return { projectId: action.projectId, sceneId: action.sceneId, value: state.projectId === action.projectId ? state.value : undefined };
    case "read-start": return { ...state, readToken: action.token };
    case "read-success":
      if (state.readToken !== action.token || state.projectId !== action.value.projectId) return state;
      return { ...state, value: action.value, readToken: undefined, message: undefined };
    case "read-failure":
      if (state.readToken !== action.token) return state;
      return { ...state, readToken: undefined, message: action.message };
    case "mutation-start": return { ...state, mutationToken: action.token, message: undefined };
    case "mutation-complete":
      if (state.mutationToken !== action.token) return state;
      return { ...state, mutationToken: undefined, message: action.message };
  }
}

function resource<T>(result: PromiseSettledResult<T>): SceneImageResource<T> {
  return result.status === "fulfilled" ? { state: "available", value: result.value } :
    { state: "unavailable", message: result.reason instanceof Error ? result.reason.message : "Resource unavailable. Refresh and retry." };
}
function record(value: unknown): value is Record<string, unknown> { return value !== null && typeof value === "object" && !Array.isArray(value); }
