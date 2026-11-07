import { vi } from "vitest";
import type { ShellApiClient } from "../../../src/frontend/api-client.js";

/** Builds a combined workflow response from independently configurable resource
 * fixtures. These callbacks construct test data; the App makes one API call. */
export function withWorkflowRenderFixture(client: ShellApiClient): ShellApiClient {
  const readWorkflow = client.readProductionWorkflow;
  client.readProductionWorkflow = vi.fn(async (projectId, taskId, options) => {
    const [workflow, render] = await Promise.all([
      readWorkflow(projectId, taskId, options),
      options?.includeRender ? client.readRenderStage(projectId) : undefined
    ]);
    return render === undefined ? workflow : { ...workflow, render };
  });
  return client;
}
