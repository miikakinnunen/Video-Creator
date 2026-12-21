/** Owns image resource reads and selection ownership; durable changes belong to the backend. */
import type { SceneVisualStateResponseDto } from "../shared/scene-image-contracts.js";
import { isGeneratedIssues, type GeneratedConfirmation, type GeneratedResultDto } from "../shared/generated-result-contracts.js";
import { ShellApiError, type ShellApiClient } from "./api-client.js";
import { lightWorkflowReadBudgetMs, ReadDeadlineError, readWithDeadline } from "./read-with-deadline.js";
import { workflowReadErrorMessage } from "./workflow-read-error.js";

export type SceneImageResource<T> = { readonly state: "available"; readonly value: T } | { readonly state: "unavailable"; readonly message: string };
export interface GeneratedStoryboardReview {
  readonly result: GeneratedResultDto;
  readonly confirmation?: GeneratedConfirmation;
  readonly confirmationIssue?: string;
}

type StoryboardRead = <T>(read: (signal: AbortSignal) => Promise<T>) => Promise<T>;

/** Gives independent resources one shared deadline and retains evidence that arrives before it. */
export async function loadStoryboardImageResources(
  client: ShellApiClient,
  projectId: string,
  lifetime: AbortSignal = new AbortController().signal
): Promise<Record<string, unknown>> {
  const deadline = performance.now() + lightWorkflowReadBudgetMs;
  const observe: StoryboardRead = async (read) => {
    lifetime.throwIfAborted();
    const remaining = deadline - performance.now();
    if (remaining <= 0) throw new ReadDeadlineError();
    return readWithDeadline(read, lifetime, Math.ceil(remaining));
  };
  const [editorial, visuals, generated] = await Promise.allSettled([
    observe(signal => client.readActiveArtifacts(projectId, { signal })),
    observe(signal => client.readSceneVisuals?.(projectId, { signal }) ??
      Promise.reject(new Error("Scene image service unavailable. Restart with the current backend/client."))),
    loadGeneratedReview(client, projectId, observe)
  ]);
  lifetime.throwIfAborted();
  return {
    ...(editorial.status === "fulfilled" && record(editorial.value) ? editorial.value : {}),
    editorialResource: resource(editorial),
    sceneVisuals: resource(visuals),
    generatedReview: generated.status === "fulfilled" ? resource(generated) : { state: "unavailable", message: generatedIssueMessage(generated.reason) ?? workflowReadErrorMessage(generated.reason) }
  };
}

async function loadGeneratedReview(client: ShellApiClient, projectId: string, observe: StoryboardRead): Promise<GeneratedStoryboardReview | undefined> {
  const result = await observe(async signal => client.readGeneratedResult?.(projectId, { signal }));
  if (result === undefined) return undefined;
  try {
    const confirmation = await observe(async signal => client.readGeneratedConfirmation?.(projectId, result.resultId, { signal }));
    if (confirmation !== undefined && (confirmation.artifactVersion.hash !== result.artifactVersion.hash ||
        confirmation.artifactVersion.version !== result.artifactVersion.version ||
        confirmation.candidateIds.some(id => !result.candidates.some(candidate => candidate.candidateId === id)))) {
      return { result, confirmationIssue: "Generated image confirmation changed. Refresh Storyboard and review the current result." };
    }
    return { result, confirmation };
  } catch (error) {
    return { result, confirmationIssue: generatedIssueMessage(error) ?? workflowReadErrorMessage(error) };
  }
}

export function generatedOperationMessage(error: unknown): string {
  return generatedIssueMessage(error) ?? (error instanceof Error ? error.message : "Refresh the storyboard and retry the generated image action.");
}

function generatedIssueMessage(error: unknown): string | undefined {
  if (error instanceof ShellApiError && record(error.payload) && isGeneratedIssues(error.payload.issues)) {
    return error.payload.issues.map(issue => issue.message).join(" ");
  }
  return undefined;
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
    { state: "unavailable", message: workflowReadErrorMessage(result.reason) };
}
function record(value: unknown): value is Record<string, unknown> { return value !== null && typeof value === "object" && !Array.isArray(value); }
