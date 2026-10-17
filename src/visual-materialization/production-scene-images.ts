/** Composes production image authority, intake and reviewed reconciliation.
 * Recovery owns stale private files; registry/ledger activation remains journaled.
 * Authority snapshots are server-internal and must be shaped before HTTP delivery.
 */
import { randomUUID } from "node:crypto";
import { lstat, open, readdir, rm, rmdir } from "node:fs/promises";
import { join } from "node:path";
import { containedProjectFile } from "../filesystem/contained-project-files.js";
import type { ProductionVisualRuntimeDependencies } from "./production-visual-runtime.js";
import type { AssetRightsRegistryService } from "../assets/asset-rights-registry-service.js";
import type { VisualMaterializationPersistence } from "./materialization-persistence.js";
import type { VisualMaterializationInputReader, VisualMaterializationStoryboardInput, VisualMaterializationUpstreamReader } from "./materialization-input-reader.js";
import { createCoordinatedVisualIntakeActivation } from "./coordinated-visual-intake-activation.js";
import { createProductionVisualIntakeRepository } from "./production-visual-intake-repository.js";
import { createLocalSceneImageCandidateStore } from "./media-candidate-store.js";
import { createStaticSceneImageDecoder } from "./static-scene-image-decoder.js";
import { createVisualMaterializationCandidateIntakeService, type ResolveSceneImageCandidateInput, type ResolveVisualMediaCandidateResult } from "./visual-media-candidate-intake-service.js";
import { createVisualReconciliationService, type ReconcileVisualAssignmentsInput } from "./visual-reconciliation-service.js";
import type { ProjectVisualMutationCoordinator } from "./project-visual-mutation-coordinator.js";
import type { ChangeSceneImagePresentationBody, SceneVisualStateDto, SceneVisualStateResponseDto } from "../shared/scene-image-contracts.js";
import { createRegisteredSceneImageReader } from "./registered-scene-image-reader.js";
import { canonicalIdentity, createSceneImageExpectedIdentity } from "./scene-image-authority.js";
import { deriveVisualMaterializationReadiness } from "./materialization-readiness.js";

type Dependencies = ProductionVisualRuntimeDependencies & {
  readonly assets: AssetRightsRegistryService;
  readonly storyboard: VisualMaterializationUpstreamReader<VisualMaterializationStoryboardInput>;
  readonly persistence: VisualMaterializationPersistence;
  readonly inputReader: VisualMaterializationInputReader;
  readonly mutations: ProjectVisualMutationCoordinator;
};
export type ProductionSceneImageService = ReturnType<typeof createProductionSceneImages>;
type Recovery = { readonly status: "recovered" } | { readonly status: "blocked"; readonly message: string };

export function createProductionSceneImages(dependencies: Dependencies) {
  const decoder = createStaticSceneImageDecoder(dependencies.sceneImageOptions);
  const activation = createCoordinatedVisualIntakeActivation({ ...dependencies, createId: randomUUID });
  const repository = createProductionVisualIntakeRepository({ ...dependencies, activation });
  const intake = createVisualMaterializationCandidateIntakeService({ now: dependencies.now, createAssetId: randomUUID, repository,
    mediaStore: createLocalSceneImageCandidateStore({ ...dependencies.sceneImageOptions, allowedTemporaryRoots: [] }) });
  const reconciliation = createVisualReconciliationService({ ...dependencies, history: repository.history });
  const registeredImages = createRegisteredSceneImageReader(dependencies);

  async function readState(input: { readonly projectId: string }): Promise<SceneVisualStateResponseDto> {
    const [authority, artifact, persisted, registry] = await Promise.all([repository.read(input), dependencies.artifacts.loadActiveArtifactSet(input), dependencies.persistence.read(input), dependencies.assets.inspectAssetRegistry(input)]);
    const current = authority.status === "ready" ? authority : undefined;
    const ledger = current?.materialization ?? (persisted.status === "current" ? persisted.materialization : undefined);
    const assets = current?.registry.assets ?? (registry.status === "ready" ? registry.registry.assets : {});
    const reviewRequired = current !== undefined && ledger !== undefined && canonicalIdentity(ledger.storyboard) !== canonicalIdentity(current.storyboard.identity);
    const readiness = current === undefined ? undefined : deriveVisualMaterializationReadiness({ storyboard: current.storyboard, registry: current.registry, assetFiles: current.assetFiles ?? [], materialization: ledger });
    const globalIssues = authority.status === "blocked" ? authority.issues : [];
    const scenes = artifact.status === "loaded" ? artifact.artifactSet.storyboard.scenes : [];
    return { status: current === undefined ? "blocked" : "ready", projectId: input.projectId, approvalCurrent: current !== undefined, reviewRequired, limits: decoder.limits,
      issues: [...globalIssues.map(issue => ({ code: issue.code, message: issue.message, ...("recovery" in issue ? { recovery: issue.recovery } : {}) })), ...(decoder.configurationIssue === undefined ? [] : [{ code: decoder.configurationIssue.reason, message: decoder.configurationIssue.message }])],
      scenes: await Promise.all(scenes.map(async (scene): Promise<SceneVisualStateDto> => {
        const target = { sceneId: scene.sceneId, requirementId: scene.visualRequirement.requirementId };
        const entry = ledger?.entries.find(item => item.sceneId === target.sceneId && item.requirementId === target.requirementId);
        const fulfillment = entry?.status === "fulfilled" && entry.fulfillment.kind === "registered-asset" ? entry.fulfillment : undefined;
        const asset = fulfillment === undefined ? undefined : assets[fulfillment.assetId];
        const image = asset?.mediaType?.startsWith("image/") ? await registeredImages.read({ ...input, assetId: asset.assetId }) : undefined;
        const issues = [...globalIssues, ...(readiness?.issues.filter(issue => issue.sceneId === scene.sceneId || (issue.sceneId === undefined && ledger !== undefined)) ?? []), ...(image !== undefined && image.status !== "verified" ? image.issues : [])].map(issue => ({ code: issue.code, message: issue.message, ...("recovery" in issue ? { recovery: issue.recovery } : {}) }));
        const status = current === undefined ? "blocked" : reviewRequired ? "stale" : entry?.status !== "fulfilled" ? "unresolved" : issues.length > 0 ? "blocked" : "ready";
        return { ...target, kind: scene.visualRequirement.kind, brief: scene.visualRequirement.brief, readiness: status,
          canAttach: current !== undefined && !reviewRequired && decoder.configurationIssue === undefined && ["supplied-image", "source-capture", "approved-asset"].includes(scene.visualRequirement.kind),
          canChangePresentation: status === "ready" && image?.status === "verified",
          ...(current === undefined ? {} : { expected: createSceneImageExpectedIdentity(current, target) }), issues,
          ...(fulfillment === undefined ? {} : { assignment: { assetId: fulfillment.assetId, contentHash: fulfillment.contentHash, presentation: fulfillment.presentation ?? { fit: "contain" },
            warnings: asset?.warnings ?? [], ...(asset === undefined ? {} : { mediaType: asset.mediaType, byteSize: asset.byteSize, rightsStatus: asset.rightsStatus, approvalStatus: asset.approvalStatus, rightsNotes: asset.rightsNotes, attribution: asset.attribution, sourceReference: asset.sourceReference }),
            ...(image?.status !== "verified" ? {} : { width: image.width, height: image.height, previewUrl: `/api/projects/${encodeURIComponent(input.projectId)}/visuals/images/${encodeURIComponent(fulfillment.assetId)}` }) } }) };
      })) };
  }

  async function recover(input: { readonly projectId: string }): Promise<Recovery> {
    try {
      const located = await dependencies.projectLocator.resolve(input);
      if (located.status !== "ready") return { status: "blocked", message: "Restore the project workspace and refresh before image recovery." };
      const result = await dependencies.mutations.run({ projectPath: located.projectPath, recovery: true }, async (): Promise<Recovery> => {
        // Incomplete atomic journal writes have no authority. Only stale private
        // files are removed; a recent/unknown file keeps its recovery evidence.
        await cleanJournalPartials(located.projectPath);
        const recovered = await activation.recover({ projectPath: located.projectPath });
        if (recovered.status !== "recovered") return recovered;
        await cleanStaleFiles(located.projectPath, "assets/media", /^\.[a-f0-9]{64}\.[a-zA-Z0-9_-]+\.partial$/);
        await cleanStaleFiles(located.projectPath, "tmp/image-intake", /^upload-[a-zA-Z0-9_-]+\.partial$/);
        // A real exclusive write discovers permissions/storage failures early.
        const probe = await containedProjectFile(located.projectPath, `.image-storage-probe-${randomUUID()}`);
        const handle = await open(probe, "wx");
        try { await handle.sync(); } finally { await handle.close(); await rm(probe); }
        return { status: "recovered" };
      });
      return result.status === "completed" ? result.value : result;
    } catch {
      return { status: "blocked", message: "Image storage/recovery is unavailable. Restore writable contained intake, media and transaction directories without symbolic links; preserve journals and frozen media, then retry recovery and refresh." };
    }
  }
  const blocked = (message: string) => ({ status: "blocked" as const, issues: [{ code: "materialization-conflict" as const, message, recovery: "retry-materialization-save" as const }] });
  return {
    limits: decoder.limits,
    configurationIssue: decoder.configurationIssue,
    readState,
    readRegisteredImage: registeredImages.read,
    recover,
    readAuthority: repository.read,
    review: reconciliation.review,
    async resolveImageCandidate(input: ResolveSceneImageCandidateInput): Promise<ResolveVisualMediaCandidateResult> {
      const recovered = await recover(input);
      if (recovered.status === "blocked") return blocked(recovered.message);
      return intake.resolveImageCandidate(input);
    },
    async changePresentation(input: ChangeSceneImagePresentationBody & { readonly projectId: string }): Promise<ResolveVisualMediaCandidateResult> {
      const recovered = await recover(input);
      if (recovered.status === "blocked") return blocked(recovered.message);
      const current = await repository.read(input);
      if (current.status !== "ready") return current;
      const entry = current.materialization?.entries.find(entry => entry.sceneId === input.sceneId && entry.requirementId === input.requirementId);
      if (entry?.status !== "fulfilled" || entry.fulfillment.kind !== "registered-asset") return blocked("Attach a current image before changing Fit/Fill; refresh and review the scene.");
      const asset = current.registry.assets[entry.fulfillment.assetId];
      if (asset === undefined) return blocked("Restore the registered image, refresh and review before changing Fit/Fill.");
      return intake.resolveImageCandidate({ ...input, candidate: { kind: "project-file", path: asset.reference.path }, replaceAssetId: asset.assetId,
        asset: { type: asset.type, sourceReference: asset.sourceReference, attribution: asset.attribution, rightsStatus: asset.rightsStatus, rightsNotes: asset.rightsNotes, approvalStatus: asset.approvalStatus } });
    },
    async reconcile(input: ReconcileVisualAssignmentsInput) {
      const recovered = await recover(input);
      if (recovered.status === "blocked") return blocked(recovered.message);
      const located = await dependencies.projectLocator.resolve(input);
      if (located.status !== "ready") return blocked("Restore project storage and refresh before reconciliation.");
      const result = await dependencies.mutations.run({ projectPath: located.projectPath }, () => reconciliation.reconcile(input));
      return result.status === "completed" ? result.value : blocked(result.message);
    }
  };
}

// Twenty-four hours prevents a second runtime from deleting a recent upload or
// staged candidate. Startup and retries share the same project exclusion lease.
const staleBefore = () => Date.now() - 24 * 60 * 60 * 1000;
async function cleanStaleFiles(root: string, directory: string, pattern: RegExp): Promise<number> {
  const path = await containedProjectFile(root, `${directory}/entry`);
  let names: string[];
  try { names = await readdir(join(path, "..")); }
  catch (error) { if (missing(error)) return 0; throw error; }
  let removed = 0;
  for (const name of names) {
    if (!pattern.test(name)) continue;
    const file = await containedProjectFile(root, `${directory}/${name}`);
    const details = await lstat(file);
    if (details.isFile() && details.mtimeMs < staleBefore()) { await rm(file); removed++; }
  }
  return removed;
}
async function cleanJournalPartials(root: string): Promise<void> {
  const directory = "artifacts/visual-materialization/intake-transactions";
  const path = await containedProjectFile(root, `${directory}/entry`);
  let names: string[];
  try { names = await readdir(join(path, "..")); }
  catch (error) { if (missing(error)) return; throw error; }
  for (const name of names) {
    if (!/^[a-zA-Z0-9_-]+$/.test(name)) continue;
    const child = `${directory}/${name}`;
    const removed = await cleanStaleFiles(root, child, /^journal\.json\.[a-f0-9-]{36}\.partial$/);
    const childPath = await containedProjectFile(root, `${child}/entry`);
    if (removed > 0 && (await readdir(join(childPath, ".."))).length === 0) await rmdir(join(childPath, ".."));
  }
}
function missing(error: unknown): boolean { return error instanceof Error && "code" in error && error.code === "ENOENT"; }
