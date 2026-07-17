/**
 * Backend-owned render-package request preparation.
 *
 * This module translates the current registered production timeline into the
 * canonical external-skill handoff request. It does not create a handoff task,
 * inspect project files directly, or author a render package.
 */
import type { CreateAgentHandoffTaskInput } from "../agent-handoff/agent-skill-handoff-service.js";
import {
  productionTimelineActivePath,
  productionTimelineArtifactId,
  productionTimelineArtifactType
} from "../timeline/index.js";
import type { WorkspaceService } from "../workspace/workspace-service.js";

export type ProductionPackageRequest = CreateAgentHandoffTaskInput["request"] & {
  readonly taskKind: "render-package";
};

export type PrepareProductionPackageRequestResult =
  | { readonly status: "ready"; readonly request: ProductionPackageRequest }
  | {
      readonly status: "blocked";
      readonly issues: readonly { readonly code: string; readonly message: string }[];
    };

export interface ProductionPackageRequestBuilder {
  prepare(input: { readonly projectId: string }): Promise<PrepareProductionPackageRequestResult>;
}

export interface ProductionPackageRequestBuilderDependencies {
  readonly workspace: Pick<WorkspaceService, "capability" | "loadProject">;
}

/** Creates the request builder consumed by the aggregate production workflow. */
export function createProductionPackageRequestBuilder(
  dependencies: ProductionPackageRequestBuilderDependencies
): ProductionPackageRequestBuilder {
  return {
    async prepare(input) {
      const loaded = await dependencies.workspace.loadProject(input);
      if (loaded.status !== "loaded") {
        return blocked("project-not-found", "Open a valid project before requesting a render package.");
      }

      const timeline = loaded.snapshot.manifest.artifacts[productionTimelineArtifactId];
      if (timeline === undefined) {
        return blocked(
          "production-timeline-missing",
          "Generate the current production timeline before requesting a render package."
        );
      }
      if (timeline.path !== productionTimelineActivePath || timeline.type !== productionTimelineArtifactType) {
        return blocked(
          "production-timeline-invalid",
          "Regenerate the production timeline because its active artifact registration is not canonical."
        );
      }

      return {
        status: "ready",
        request: {
          taskKind: "render-package",
          targetSkill: "codex",
          expectedInputs: [{
            inputId: productionTimelineArtifactId,
            artifactId: timeline.artifactId,
            path: timeline.path,
            type: timeline.type
          }],
          expectedOutputs: [
            {
              outputId: "render-package-manifest",
              type: "structured-json",
              path: "render-package/manifest.json",
              schemaId: "video-render-package.v1"
            },
            {
              outputId: "render-package-report",
              type: "markdown-companion",
              path: "render-package/report.md"
            }
          ],
          projectArtifacts: [productionTimelineArtifactId]
        }
      };
    }
  };
}

function blocked(code: string, message: string): PrepareProductionPackageRequestResult {
  return { status: "blocked", issues: [{ code, message }] };
}
