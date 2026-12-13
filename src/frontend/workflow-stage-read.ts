import { reviewableArtifactStageIds, type ShellStageId } from "../shared/index.js";
import type { ShellApiClient } from "./api-client.js";
import { loadStoryboardImageResources } from "./scene-image-state.js";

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
