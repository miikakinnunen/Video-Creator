import { reviewableArtifactStageIds, type ShellStageId } from "../shared/index.js";
import type { ShellApiClient } from "./api-client.js";
import { loadStoryboardImageResources } from "./scene-image-state.js";
import { inspectionWorkflowReadBudgetMs, lightWorkflowReadBudgetMs, readWithDeadline, workflowReadDelayMs } from "./read-with-deadline.js";

/** Observes one ordinary stage read under the shell's selection lifetime. */
export async function observeStageData(
  apiClient: ShellApiClient,
  projectId: string,
  stageId: ShellStageId,
  packageTaskId: string | undefined,
  lifetime: AbortSignal,
  onDelayed: () => void
): Promise<unknown> {
  if (stageId === "storyboard") {
    // Its resource deadlines settle independently and return readable siblings.
    const timer = setTimeout(() => { if (!lifetime.aborted) onDelayed(); }, workflowReadDelayMs);
    try {
      return await loadStageData(apiClient, projectId, stageId, packageTaskId, lifetime);
    } finally {
      clearTimeout(timer);
    }
  }
  // Narration verifies audio and alignment files, which can be large on long projects.
  const lightRead = stageId === "sources" || stageId === "research_brief" || stageId === "script";
  const budgetMs = lightRead ? lightWorkflowReadBudgetMs : inspectionWorkflowReadBudgetMs;
  return readWithDeadline(signal => loadStageData(apiClient, projectId, stageId, packageTaskId, signal),
    lifetime, budgetMs, { delayMs: workflowReadDelayMs, onDelayed });
}

/** Reads the current stage from its workflow route, preserving the selected package task. */
export async function loadStageData(
  apiClient: ShellApiClient,
  projectId: string,
  stageId: ShellStageId,
  packageTaskId?: string,
  signal?: AbortSignal
): Promise<unknown> {
  const options = signal === undefined ? [] as const : [{ signal }] as const;
  if (stageId === "sources") {
    return apiClient.readSourceIssues(projectId, ...options);
  }

  if (stageId === "storyboard") return loadStoryboardImageResources(apiClient, projectId, signal);

  if (reviewableArtifactStageIds.includes(stageId as (typeof reviewableArtifactStageIds)[number])) {
    return apiClient.readActiveArtifacts(projectId, ...options);
  }

  if (stageId === "narration_subtitles") {
    return apiClient.readNarrationPreview(projectId, ...options);
  }

  if (stageId === "render" || stageId === "outputs") {
    const { render, ...productionWorkflow } = await apiClient.readProductionWorkflow(projectId, packageTaskId, {
      includeRender: true, ...options[0]
    });
    return { ...render, productionWorkflow };
  }

  return apiClient.readReadiness(projectId, ...options);
}
