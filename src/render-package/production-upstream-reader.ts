import { traceInspection } from "../diagnostics/read-inspection.js";
import { shareInspectionRead } from "../diagnostics/read-inspection-operation.js";
/**
 * Adapts current public capability reads into the exact upstream identity
 * snapshot used by render-package freshness checks. Persistence layout stays
 * owned by each upstream service and the workspace manifest.
 */
import { currentSceneImages } from "./scene-image-uses.js";
import { readPacingPackageInputs } from "./pacing-package-inputs.js";
import type { AssetRightsRegistryService } from "../assets/asset-rights-registry-service.js";
import type { ProductionTimelineService } from "../timeline/production-timeline-service.js";
import type { VisualMaterializationService } from "../visual-materialization/visual-materialization-service.js";
import type { WorkspaceService } from "../workspace/workspace-service.js";
import type {
  RenderPackageIssue,
  RenderPackageUpstreamArtifactIdentity,
  RenderPackageUpstreamReader
} from "./index.js";

export interface ProductionRenderPackageUpstreamReaderDependencies {
  readonly workspace: Pick<WorkspaceService, "loadProject">;
  readonly timeline: Pick<ProductionTimelineService, "readiness">;
  readonly materialization: Pick<VisualMaterializationService, "readState">;
  readonly assets: Pick<AssetRightsRegistryService, "ensureAssetRegistry"> & Partial<Pick<AssetRightsRegistryService, "inspectAssetRegistry">>;
}

/** Creates the production current-upstream adapter used by package readiness. */
export function createProductionRenderPackageUpstreamReader(
  dependencies: ProductionRenderPackageUpstreamReaderDependencies
): RenderPackageUpstreamReader {
  return {
    async readCurrent(projectId) {
      const [loaded, timeline, materialization, assets] = await Promise.all([
        traceInspection("package-upstream.workspace.loadProject", async () => dependencies.workspace.loadProject({ projectId })),
        traceInspection("package-upstream.timeline.readiness", () => shareInspectionRead(projectId, dependencies.timeline, () => dependencies.timeline.readiness({ projectId }))),
        traceInspection("package-upstream.materialization.readState", async () => dependencies.materialization.readState({ projectId })),
        // Concurrent renderer readiness/approval reads must not acquire a
        // mutation lease merely to inspect an already prepared registry.
        dependencies.assets.inspectAssetRegistry !== undefined
          ? dependencies.assets.inspectAssetRegistry({ projectId })
          : dependencies.assets.ensureAssetRegistry({ projectId })
      ]);
      const issues: RenderPackageIssue[] = [];
      if (timeline.status !== "ready") issues.push(missing("productionTimeline", "The canonical production timeline is not current."));
      if (materialization.status !== "ready") issues.push(missing("visualMaterialization", "Visual materialization is not current."));
      if (assets.status !== "ready") issues.push(missing("assetRegistry", "The asset registry is not current."));
      if (loaded.status !== "loaded") {
        if (issues.length === 0) issues.push(missing("project", "The project workspace is unavailable."));
        return { status: "blocked", issues };
      }
      if (timeline.status !== "ready" || materialization.status !== "ready" || assets.status !== "ready") {
        return { status: "blocked", issues };
      }

      const timelineVersion = timeline.timeline.version;
      const materializationVersion = materialization.materialization.version;
      const registrations = Object.values(loaded.snapshot.manifest.artifacts);
      const timelineRegistration = byPath(registrations, timeline.artifactRef);
      const narrationRegistration = byPath(registrations, timeline.timeline.inputs.narration.artifactRef);
      const captionRegistration = byPath(registrations, timeline.timeline.inputs.captions.richJsonArtifactRef);
      const materializationRegistration = byPath(registrations, materialization.artifactRef);
      const assetRegistration = byPath(registrations, assets.path);
      for (const [field, value] of [
        ["productionTimeline", timelineVersion === undefined ? undefined : timelineRegistration],
        ["narration", narrationRegistration],
        ["captions", captionRegistration],
        ["visualMaterialization", materializationVersion === undefined ? undefined : materializationRegistration],
        ["assetRegistry", assetRegistration]
      ] as const) {
        if (value === undefined) issues.push(missing(field, `Current ${field} identity is not registered in the workspace.`));
      }
      if (issues.length > 0 || timelineVersion === undefined || materializationVersion === undefined ||
        timelineRegistration === undefined || narrationRegistration === undefined || captionRegistration === undefined ||
        materializationRegistration === undefined || assetRegistration === undefined) {
        return { status: "blocked", issues };
      }

      let pacing;
      try { pacing = await traceInspection("package-upstream.readPacingPackageInputs", async () => readPacingPackageInputs(loaded.snapshot.projectPath, timeline.timeline)); }
      catch { return { status: "blocked", issues: [missing("pacing", "Restore current mapped caption bytes or regenerate the pacing timeline before preparing a package.")] }; }
      return {
        status: "current",
        ...(pacing ? { pacing } : {}),
        sceneImages: currentSceneImages(materialization.materialization, assets.registry),
        identities: {
          storyboardApproval: {
            approvalId: timeline.timeline.inputs.storyboardApproval.approvalId,
            approvedAt: timeline.timeline.inputs.storyboardApproval.approvedAt,
            artifactId: timeline.timeline.inputs.storyboardApproval.artifactId,
            artifactVersion: timeline.timeline.inputs.storyboardApproval.artifactVersion,
            artifactHash: timeline.timeline.inputs.storyboardApproval.artifactHash
          },
          productionTimeline: {
            artifactId: timelineRegistration.artifactId,
            artifactVersion: timelineVersion.version,
            artifactHash: timelineVersion.hash,
            durationMs: Math.round(timeline.timeline.coverage.totalDurationSeconds * 1_000)
          },
          narration: identity(narrationRegistration),
          captions: identity(captionRegistration),
          visualMaterialization: identity(materializationRegistration),
          assetRegistry: identity(assetRegistration)
        }
      };
    }
  };
}

function byPath(
  artifacts: readonly { readonly artifactId: string; readonly path: string; readonly version: number; readonly hash: string }[],
  path: string
) {
  return artifacts.find((artifact) => artifact.path === path);
}

function identity(
  registration: { readonly artifactId: string; readonly version: number; readonly hash: string }
): RenderPackageUpstreamArtifactIdentity {
  return {
    artifactId: registration.artifactId,
    artifactVersion: registration.version,
    artifactHash: registration.hash
  };
}

function missing(field: string, message: string): RenderPackageIssue {
  return {
    code: "missing-upstream-input",
    field,
    message,
    recovery: "regenerate-render-package"
  };
}
