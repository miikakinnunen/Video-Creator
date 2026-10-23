/**
 * Constructs the production render-package lifecycle over workspace-owned
 * project location/registration and node filesystem inspection. Renderer
 * execution and local tool ownership remain separate adapters.
 */
import type { ApprovalWorkflowService } from "../approvals/approval-workflow-service.js";
import type { AssetRightsRegistryService } from "../assets/asset-rights-registry-service.js";
import type { ProductionTimelineService } from "../timeline/production-timeline-service.js";
import type { VisualMaterializationService } from "../visual-materialization/visual-materialization-service.js";
import type { WorkspaceService } from "../workspace/workspace-service.js";
import {
  renderPackageArtifactId,
  renderPackageArtifactType,
  type RenderPackageApprovalReader,
  type RenderPackageProjectLocator,
  type RenderPackageReferenceInspector,
  type RenderPackageService,
  type RenderPackageUpstreamReader
} from "./index.js";
import { createNodeRenderPackageFileInspector } from "./node-file-inspector.js";
import { createProductionRenderPackageUpstreamReader } from "./production-upstream-reader.js";
import { createRenderPackageInputReader } from "./render-package-input-reader.js";
import { createRenderPackageMemberValidator } from "./render-package-members.js";
import { createRenderPackagePersistence } from "./render-package-persistence.js";
import { createRenderPackageService } from "./render-package-service.js";
import { createPacingPackagePlacementInspector } from "./pacing-package-placement.js";

export interface ProductionRenderPackageAdaptersDependencies {
  readonly now: () => string;
  readonly createId: () => string;
  readonly workspace: Pick<WorkspaceService, "loadProject" | "registerArtifact" | "unregisterArtifacts">;
  readonly approvals: Pick<ApprovalWorkflowService, "readApproval">;
  readonly timeline: Pick<ProductionTimelineService, "readiness">;
  readonly materialization: Pick<VisualMaterializationService, "readState">;
  readonly assets: Pick<AssetRightsRegistryService, "ensureAssetRegistry">;
  readonly referenceInspector: RenderPackageReferenceInspector;
  /** Deterministic override for focused tests; production uses public current services. */
  readonly upstreamReader?: RenderPackageUpstreamReader;
}

export interface ProductionRenderPackageAdapters {
  readonly service: RenderPackageService;
}

/** Creates production package persistence, validation, approval, and service adapters. */
export function createProductionRenderPackageAdapters(
  dependencies: ProductionRenderPackageAdaptersDependencies
): ProductionRenderPackageAdapters {
  const projectLocator: RenderPackageProjectLocator = {
    async resolve(input) {
      const loaded = await dependencies.workspace.loadProject(input);
      return loaded.status === "loaded"
        ? { status: "ready", projectPath: loaded.snapshot.projectPath }
        : { status: "not-found" };
    }
  };
  const memberValidator = createRenderPackageMemberValidator({
    fileInspector: createNodeRenderPackageFileInspector(),
    referenceInspector: dependencies.referenceInspector
  });
  const upstreamReader = dependencies.upstreamReader ?? createProductionRenderPackageUpstreamReader({
    workspace: dependencies.workspace,
    timeline: dependencies.timeline,
    materialization: dependencies.materialization,
    assets: dependencies.assets
  });
  const approvalReader: RenderPackageApprovalReader = {
    async readCurrent(input) {
      const approval = await dependencies.approvals.readApproval({
        projectId: input.projectId,
        stage: "render_package"
      });
      if (approval.status !== "current") {
        const status = approval.status === "stale" || approval.status === "invalidated" || approval.status === "superseded"
          ? approval.status
          : "missing";
        return {
          status,
          ...("approval" in approval && approval.approval !== undefined
            ? { approvalId: approval.approval.approvalId }
            : {})
        };
      }
      return {
        status: "current",
        approvalId: approval.approval.approvalId,
        packageVersion: approval.approval.artifactVersion,
        packageHash: approval.approval.artifactHash
      };
    }
  };
  const persistence = createRenderPackagePersistence({
    now: dependencies.now,
    createAttemptId: dependencies.createId,
    projectLocator,
    memberValidator,
    registry: {
      async registerActive(input) {
        const registered = await dependencies.workspace.registerArtifact({
          projectId: input.projectId,
          stageId: "render",
          artifactId: renderPackageArtifactId,
          path: input.manifestPath,
          type: renderPackageArtifactType
        });
        if (registered.status !== "registered") throw new Error("Render-package workspace registration failed.");
      },
      async restoreActive(input) {
        if (input.previous === undefined) {
          const restored = await dependencies.workspace.unregisterArtifacts({
            projectId: input.projectId,
            artifactIds: [renderPackageArtifactId]
          });
          if (restored.status !== "unregistered") throw new Error("Render-package workspace registration restore failed.");
          return;
        }
        const restored = await dependencies.workspace.registerArtifact({
          projectId: input.projectId,
          stageId: "render",
          artifactId: renderPackageArtifactId,
          path: input.previous.manifestPath,
          type: renderPackageArtifactType
        });
        if (restored.status !== "registered") throw new Error("Render-package workspace registration restore failed.");
      }
    }
  });
  return {
    service: createRenderPackageService({
      projectLocator,
      persistence,
      inputReader: createRenderPackageInputReader({ upstreamReader, memberValidator, pacingInspector: createPacingPackagePlacementInspector() }),
      approvalReader
    })
  };
}
