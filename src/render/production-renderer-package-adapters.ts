/**
 * Bridges the production package lifecycle into renderer-owned readiness,
 * approval, and launch seams. It resolves execution paths only for the
 * internal worker boundary; package persistence paths remain private.
 */
import { join, relative } from "node:path";

import type { ApprovalWorkflowService } from "../approvals/approval-workflow-service.js";
import type { RenderPackageService } from "../render-package/index.js";
import type { WorkspaceService } from "../workspace/workspace-service.js";
import type {
  RendererApprovedExecutionInputReader,
  RendererPackageApprovalReader,
  RendererPackageReadinessReader
} from "./storyboard-renderer-service.js";

export interface ProductionRendererPackageAdaptersDependencies {
  readonly packages: Pick<RenderPackageService, "checkReadiness" | "resolveExecutionInput">;
  readonly workspace: Pick<WorkspaceService, "loadProject">;
  readonly approvals: Pick<ApprovalWorkflowService, "readApproval">;
}

export interface ProductionRendererPackageAdapters {
  readonly packageReadinessReader: RendererPackageReadinessReader;
  readonly packageApprovalReader: RendererPackageApprovalReader;
  readonly executionInputReader: RendererApprovedExecutionInputReader;
}

/** Creates renderer-facing adapters over one production package identity. */
export function createProductionRendererPackageAdapters(
  dependencies: ProductionRendererPackageAdaptersDependencies
): ProductionRendererPackageAdapters {
  return {
    packageReadinessReader: {
      checkReadiness: (input) => dependencies.packages.checkReadiness(input)
    },
    packageApprovalReader: {
      readApproval: (input) => dependencies.approvals.readApproval(input)
    },
    executionInputReader: {
      async resolveExecutionInput(input) {
        const resolved = await dependencies.packages.resolveExecutionInput(input);
        if (resolved.status === "blocked") return resolved;
        const loaded = await dependencies.workspace.loadProject(input);
        if (loaded.status !== "loaded") {
          return {
            status: "blocked",
            issues: [{
              code: "package-not-ready",
              message: "The render-package project could not be located for execution.",
              recovery: "import-render-package"
            }]
          };
        }
        return {
          status: "ready",
          input: {
            ...resolved.input,
            packageRoot: join(loaded.snapshot.projectPath, resolved.input.packageRoot),
            entrypoint: relative(resolved.input.packageRoot, resolved.input.entrypoint)
          }
        };
      }
    }
  };
}
