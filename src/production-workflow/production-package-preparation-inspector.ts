/**
 * Owns nonmutating authoring eligibility over public current-input boundaries.
 * Missing records are preparation opportunities; this module never initializes
 * files, records fulfillment, allocates tasks, or grants render eligibility.
 */
import { currentSceneImages } from "../render-package/scene-image-uses.js";
import type { RenderPackageSceneImageInput } from "../render-package/index.js";
import type { AssetFileReferenceChecker, AssetRightsRegistryService, InspectAssetRegistryResult } from "../assets/asset-rights-registry-service.js";
import type { ProductionTimelineService } from "../timeline/production-timeline-service.js";
import { productionTimelineActivePath, productionTimelineArtifactId, productionTimelineArtifactType, type ProductionTimelineReadinessResult } from "../timeline/index.js";
import type { ProjectSnapshot, WorkspaceService } from "../workspace/workspace-service.js";
import type { VisualMaterializationPersistence } from "../visual-materialization/materialization-persistence.js";
import type { VisualMaterializationAssetFileInput, VisualMaterializationStoryboardInput, VisualMaterializationStoryboardRequirementInput, VisualMaterializationUpstreamReader } from "../visual-materialization/materialization-input-reader.js";
import { deriveVisualMaterializationReadiness } from "../visual-materialization/materialization-readiness.js";
import { visualMaterializationActivePath, visualMaterializationArtifactId, visualMaterializationArtifactType, type VisualMaterializationFile, type VisualMaterializationIssue } from "../visual-materialization/index.js";
import { serializeVisualMaterialization } from "../visual-materialization/visual-materialization.js";
import { hashText } from "../schemas/manifest-serialization.js";

export interface ProductionPackagePreparationIssue {
  readonly code: string;
  readonly message: string;
  readonly recovery?: string;
  readonly sceneId?: string;
  readonly requirementId?: string;
  readonly field?: string;
}

export interface ProductionPackagePreparationInspectorDependencies {
  readonly workspace: Pick<WorkspaceService, "loadProject">;
  /** Supplies current editorial metadata, approval identity, and structured requirements. */
  readonly storyboard: VisualMaterializationUpstreamReader<VisualMaterializationStoryboardInput>;
  /** Includes current narration, captions, verified audio, and editorial bindings. */
  readonly timeline: Pick<ProductionTimelineService, "readiness">;
  readonly assets: Pick<AssetRightsRegistryService, "inspectAssetRegistry">;
  readonly materialization: Pick<VisualMaterializationPersistence, "read">;
  readonly fileReferences: Pick<AssetFileReferenceChecker, "inspectIdentity">;
}

export type InspectProductionPackagePreparationResult =
  | {
      readonly status: "authorable";
      readonly snapshot: ProjectSnapshot;
      readonly storyboard: VisualMaterializationStoryboardInput;
      readonly timeline: Extract<ProductionTimelineReadinessResult, { readonly status: "ready" }>;
      readonly assets?: Extract<InspectAssetRegistryResult, { readonly status: "ready" }>;
      readonly materialization?: VisualMaterializationFile;
      readonly preparationRequired: { readonly registry: boolean; readonly materialization: boolean };
      readonly sceneImages: readonly RenderPackageSceneImageInput[];
      readonly pendingGraphics: readonly VisualMaterializationStoryboardRequirementInput[];
      /** Visual readiness alone never establishes package/import/approval/render eligibility. */
      readonly visualReadiness: "ready" | "blocked";
      readonly warnings: readonly VisualMaterializationIssue[];
    }
  | { readonly status: "blocked"; readonly issues: readonly ProductionPackagePreparationIssue[] };

export interface ProductionPackagePreparationInspector {
  inspect(input: { readonly projectId: string }): Promise<InspectProductionPackagePreparationResult>;
}

/** Creates a read-only inspector; incomplete dependency injection returns actionable diagnostics. */
export function createProductionPackagePreparationInspector(
  dependencies: Partial<ProductionPackagePreparationInspectorDependencies>
): ProductionPackagePreparationInspector {
  return {
    async inspect(input) {
      const missing = [
        ["workspace.loadProject", dependencies.workspace?.loadProject],
        ["storyboard.readCurrent", dependencies.storyboard?.readCurrent],
        ["timeline.readiness", dependencies.timeline?.readiness],
        ["assets.inspectAssetRegistry", dependencies.assets?.inspectAssetRegistry],
        ["materialization.read", dependencies.materialization?.read]
      ].filter(([, method]) => typeof method !== "function");
      if (missing.length > 0) return blocked(missing.map(([name]) => ({ code: "preparation-dependency-missing", message: `Configure ${name} in the production preparation dependency factory, then retry inspection.` })));
      try {
        const [loaded, storyboard, timeline, assets, persisted] = await Promise.all([
          dependencies.workspace!.loadProject(input), dependencies.storyboard!.readCurrent(input),
          dependencies.timeline!.readiness(input), dependencies.assets!.inspectAssetRegistry(input), dependencies.materialization!.read(input)
        ]);
        const issues: ProductionPackagePreparationIssue[] = [];
        if (loaded.status !== "loaded") issues.push({ code: "project-not-found", message: "Open a valid project before preparing render-package inputs." });
        if (storyboard.status === "blocked") issues.push(...storyboard.issues);
        if (timeline.status !== "ready") issues.push(...timeline.issues);
        if (assets.status !== "ready" && assets.status !== "missing") issues.push({ code: "asset-registry-invalid", message: assets.status === "invalid" ? assets.issues.join("; ") : `Asset registry inspection is ${assets.status}; configure the registry boundary or restore current evidence.`, recovery: "inspect-registered-asset" });
        if (persisted.status === "invalid") issues.push(...persisted.issues);
        if (issues.length > 0 || loaded.status !== "loaded" || storyboard.status !== "current" || timeline.status !== "ready" || (assets.status !== "ready" && assets.status !== "missing") || persisted.status === "invalid") return blocked(issues);

        const registration = loaded.snapshot.manifest.artifacts[productionTimelineArtifactId];
        if (registration?.path !== productionTimelineActivePath || registration.type !== productionTimelineArtifactType || timeline.timeline.version === undefined) issues.push({ code: "production-timeline-invalid", message: "Regenerate and register the canonical current production timeline." });
        const bound = timeline.timeline.inputs.storyboardApproval;
        if (Object.entries(storyboard.value.identity).some(([key, value]) => bound[key as keyof typeof bound] !== value)) issues.push({ code: "stale-storyboard", message: "The timeline no longer matches the approved storyboard. Regenerate the production timeline.", recovery: "rematerialize-current-storyboard" });
        const registryRegistration = loaded.snapshot.manifest.artifacts["asset-registry"];
        if (assets.status === "missing" && registryRegistration !== undefined) issues.push({ code: "asset-registry-missing", message: "Restore the previously registered asset registry before preparing another request.", recovery: "restore-registered-asset" });
        if (assets.status === "ready" && registryRegistration !== undefined &&
            (registryRegistration.path !== assets.path || registryRegistration.type !== "asset-registry" || registryRegistration.hash !== assets.contentHash)) issues.push({ code: "asset-registry-registration-invalid", message: "Registry bytes or registration no longer match. Inspect and restore valid current registry evidence before retrying.", recovery: "inspect-registered-asset" });
        const ledgerRegistration = loaded.snapshot.manifest.artifacts[visualMaterializationArtifactId];
        if (persisted.status === "missing" && ledgerRegistration !== undefined) issues.push({ code: "missing-materialization", message: "Restore the previously registered visual ledger; first-run preparation cannot replace missing fulfillment.", recovery: "rematerialize-current-storyboard" });
        if (persisted.status === "current" &&
            (ledgerRegistration?.path !== visualMaterializationActivePath || ledgerRegistration.type !== visualMaterializationArtifactType || ledgerRegistration.hash !== hashText(serializeVisualMaterialization(persisted.materialization)))) issues.push({ code: "materialization-registration-invalid", message: "Restore the canonical current ledger registration through workspace.registerArtifact after verifying its evidence, then retry.", recovery: "restore-current-registration" });
        if (persisted.status === "current" && persisted.materialization.projectId !== input.projectId) issues.push({ code: "malformed-field", field: "projectId", message: "Restore the current project's visual ledger; this ledger belongs to a different project.", recovery: "rematerialize-current-storyboard" });

        const assetFiles: VisualMaterializationAssetFileInput[] = [];
        if (assets.status === "ready" && persisted.status === "current") {
          const assetIds = new Set(persisted.materialization.entries.flatMap((entry) => entry.status === "fulfilled" && entry.fulfillment.kind === "registered-asset" ? [entry.fulfillment.assetId] : []));
          for (const assetId of assetIds) {
            const asset = assets.registry.assets[assetId];
            if (asset === undefined) continue;
            const inspect = dependencies.fileReferences?.inspectIdentity;
            if (inspect === undefined) {
              issues.push({ code: "preparation-dependency-missing", message: `Configure fileReferences.inspectIdentity to verify frozen asset ${assetId} before authoring.`, recovery: "inspect-registered-asset" });
              continue;
            }
            const inspected = await inspect({ projectPath: assets.projectPath, path: asset.reference.path });
            assetFiles.push(inspected.status === "verified" && inspected.byteSize !== asset.byteSize
              ? { assetId, status: "unsupported", message: "Frozen asset byte size differs from its registry identity. Inspect and restore the registered asset." }
              : { assetId, ...inspected });
          }
        }
        const materialization = persisted.status === "current" ? persisted.materialization : undefined;
        const readiness = deriveVisualMaterializationReadiness({
          storyboard: storyboard.value,
          registry: assets.status === "ready" ? assets.registry : { schemaVersion: 2, projectId: input.projectId, assets: {}, createdAt: loaded.snapshot.manifest.createdAt, updatedAt: loaded.snapshot.manifest.updatedAt },
          assetFiles, ...(materialization === undefined ? {} : { materialization })
        });
        // Ignore only explicitly unresolved entries. Failed entries may also use
        // fulfillment-required, so eligibility is decided by entry status below.
        if (readiness.status === "stale") issues.push(...readiness.issues);
        else if (readiness.status === "blocked") issues.push(...readiness.issues.filter((issue) => materialization === undefined ? issue.code !== "missing-materialization" : issue.code !== "fulfillment-required"));
        const pendingGraphics: VisualMaterializationStoryboardRequirementInput[] = [];
        for (const requirement of storyboard.value.requirements) {
          const entry = materialization?.entries.find((candidate) => candidate.sceneId === requirement.sceneId && candidate.requirementId === requirement.requirementId);
          if (entry?.status === "fulfilled") continue;
          if (entry?.status === "failed") {
            issues.push({ ...entry.issue, sceneId: entry.sceneId, requirementId: entry.requirementId });
            continue;
          }
          if (requirement.kind !== "typography-only" && requirement.kind !== "generated-graphic") issues.push({ code: "unsupported-visual-authoring", sceneId: requirement.sceneId, requirementId: requirement.requirementId, message: `Resolve ${requirement.kind} through the visual media workflow before requesting external graphics authoring.`, recovery: "resolve-visual-requirement" });
          else pendingGraphics.push(requirement);
        }
        if (issues.length > 0) return blocked(issues);
        return {
          status: "authorable", snapshot: loaded.snapshot, storyboard: storyboard.value, timeline,
          ...(assets.status === "ready" ? { assets } : {}), ...(materialization === undefined ? {} : { materialization }),
          preparationRequired: { registry: assets.status === "missing" || registryRegistration === undefined, materialization: materialization === undefined },
          sceneImages: currentSceneImages(materialization, assets.status === "ready" ? assets.registry : undefined),
          pendingGraphics, visualReadiness: readiness.status === "ready" ? "ready" : "blocked", warnings: readiness.warnings
        };
      } catch (error) {
        return blocked([{ code: "preparation-inspection-failed", message: `Current input inspection failed: ${error instanceof Error ? error.message : String(error)}. Restore the affected input or dependency and retry.` }]);
      }
    }
  };
}

function blocked(issues: readonly ProductionPackagePreparationIssue[]): Extract<InspectProductionPackagePreparationResult, { readonly status: "blocked" }> {
  const seen = new Set<string>();
  return { status: "blocked", issues: issues.filter((issue) => { const key = JSON.stringify(issue); if (seen.has(key)) return false; seen.add(key); return true; }) };
}
