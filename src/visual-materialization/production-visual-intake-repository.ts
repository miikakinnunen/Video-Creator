/** Owns exact persisted image-intake authority and historical evidence. Reads do
 * not initialize state. A separate commit adapter owns locking, journal recovery,
 * promotion and coordinated registrations; startup owns constructing that adapter.
 */
import { createHash } from "node:crypto";
import { lstat, readFile, realpath } from "node:fs/promises";
import { isAbsolute, join, relative, resolve } from "node:path";
import { hashArtifactSet, validateArtifactSet } from "../artifacts/artifact-set.js";
import { hashApprovalStageArtifact } from "../artifacts/research-script-storyboard-artifact-service.js";
import { hashAssetRegistry, validateAssetRegistry } from "../assets/asset-registry.js";
import type { AssetRightsRegistryService } from "../assets/asset-rights-registry-service.js";
import type { WorkspaceService } from "../workspace/workspace-service.js";
import { visualMaterializationActivePath } from "./index.js";
import type { VisualMaterializationProjectLocator, VisualMaterializationPersistence } from "./materialization-persistence.js";
import type { VisualMaterializationStoryboardInput, VisualMaterializationUpstreamReader } from "./materialization-input-reader.js";
import type { VisualMaterializationAssetFileInput } from "./materialization-input-reader.js";
import type { VisualReconciliationDependencies } from "./visual-reconciliation-service.js";
import type { ActivateVisualMaterializationIntakeResult, ReadVisualMaterializationIntakeResult, VisualMaterializationIntakeRepository, VisualIntakeActivationIdentity } from "./visual-media-candidate-intake-service.js";
import { canonicalIdentity, sceneImageConflict } from "./scene-image-authority.js";
import { validateVisualMaterialization } from "./visual-materialization.js";

const registryPath = "assets/asset-registry.json";
const editorialPath = "artifacts/research-script-storyboard/active.json";
const approvalPath = "approvals/approval-workflow/state.json";
const observedPaths = ["project.json", registryPath, visualMaterializationActivePath, editorialPath, approvalPath] as const;

export interface VisualIntakeCommitInput extends Omit<Parameters<VisualMaterializationIntakeRepository["activate"]>[0], "expected"> {
  readonly projectPath: string;
  readonly expected: VisualIntakeActivationIdentity;
  /** Must be called under the project lease before any write/promotion. */
  readonly verifyCurrent: () => Promise<boolean>;
}

export interface VisualIntakeCommitAdapter {
  commit(input: VisualIntakeCommitInput): Promise<ActivateVisualMaterializationIntakeResult>;
}

export interface ProductionVisualIntakeRepositoryDependencies {
  readonly workspace: Pick<WorkspaceService, "loadProject">;
  readonly projectLocator: VisualMaterializationProjectLocator;
  readonly storyboard: VisualMaterializationUpstreamReader<VisualMaterializationStoryboardInput>;
  readonly assets: Pick<AssetRightsRegistryService, "inspectAssetRegistry">;
  readonly persistence: Pick<VisualMaterializationPersistence, "read">;
  readonly activation?: VisualIntakeCommitAdapter;
}

export function createProductionVisualIntakeRepository(dependencies: ProductionVisualIntakeRepositoryDependencies): VisualMaterializationIntakeRepository & { readonly history: VisualReconciliationDependencies["history"] } {
  const repository: VisualMaterializationIntakeRepository = {
    async read(input) {
      try {
        const [located, loaded] = await Promise.all([dependencies.projectLocator.resolve(input), dependencies.workspace.loadProject(input)]);
        if (located.status !== "ready" || loaded.status !== "loaded") return blocked("preparation-input-failed", "Restore the existing project and refresh before attaching an image.");
        const projectPath = await realpath(located.projectPath);
        if (projectPath !== resolve(located.projectPath) || projectPath !== await realpath(loaded.snapshot.projectPath)) return blocked("preparation-input-failed", "Configure the real project root matching the workspace and refresh.");
        const before = await readDocuments(projectPath);
        if (before[editorialPath] === undefined || before[approvalPath] === undefined) return blocked("stale-storyboard-approval", "Save and approve the current storyboard, then refresh before attaching an image.");
        const artifact = validateArtifactSet(JSON.parse(before[editorialPath]!.toString("utf8")));
        const approvals: unknown = JSON.parse(before[approvalPath]!.toString("utf8"));
        if (!artifact.valid || artifact.artifactSet.projectId !== input.projectId || !artifact.artifactSet.version || hashArtifactSet(artifact.artifactSet) !== artifact.artifactSet.version.hash ||
            !record(approvals) || approvals.schemaVersion !== 1 || approvals.projectId !== input.projectId) return blocked("stale-storyboard-approval", "Restore valid storyboard and approval evidence, then refresh and review again.");
        const [storyboard, registry, ledger] = await Promise.all([dependencies.storyboard.readCurrent(input), dependencies.assets.inspectAssetRegistry(input), dependencies.persistence.read(input)]);
        if (storyboard.status !== "current") return storyboard;
        const identity = storyboard.value.identity;
        if (identity.artifactId !== artifact.artifactSet.storyboard.metadata.artifactId || identity.artifactVersion !== artifact.artifactSet.version.version || identity.artifactHash !== hashApprovalStageArtifact(artifact.artifactSet, "storyboard") ||
            !record(approvals.activeApprovals) || !approvalMatches(approvals.activeApprovals.storyboard, identity)) return sceneImageConflict();
        if (registry.status !== "ready" && registry.status !== "missing") return blocked("missing-asset", "Restore a valid asset registry without resetting existing state, then refresh.");
        if (ledger.status === "invalid") return { status: "blocked", issues: ledger.issues };
        if (ledger.status === "current" && ledger.materialization.projectId !== input.projectId) return blocked("materialization-conflict", "Restore this project's visual ledger and refresh.");
        for (const [path, id] of [[registryPath, "asset-registry"], [visualMaterializationActivePath, "visual-materialization"]] as const) {
          const registration = loaded.snapshot.manifest.artifacts[id];
          const bytes = before[path];
          // Existing registry mutations can leave an older registration hash until
          // explicit preparation. Capture it for activation guards; do not reset or
          // reject valid registry content solely for that repairable registration.
          if ((bytes === undefined && registration !== undefined) || (registration !== undefined && registration.path !== path)) return blocked("preparation-input-failed", `Restore the current ${id} workspace registration and bytes, then refresh. Existing state was preserved.`);
        }
        const after = await readDocuments(projectPath);
        if (canonicalIdentity(documentIdentities(before)) !== canonicalIdentity(documentIdentities(after))) return sceneImageConflict();
        const value = registry.status === "ready" ? registry.registry : { schemaVersion: 2 as const, projectId: input.projectId, assets: {}, createdAt: loaded.snapshot.manifest.createdAt, updatedAt: loaded.snapshot.manifest.createdAt };
        const assetFiles: VisualMaterializationAssetFileInput[] = await Promise.all(Object.values(value.assets).map(async asset => {
          try {
            const bytes = await readContainedDocument(projectPath, asset.reference.path);
            if (bytes === undefined) return { assetId: asset.assetId, status: "missing" as const };
            const contentHash = digest(bytes);
            return contentHash === asset.contentHash && bytes.length === asset.byteSize
              ? { assetId: asset.assetId, status: "verified" as const, contentHash, byteSize: bytes.length, mediaType: asset.mediaType }
              : { assetId: asset.assetId, status: "unsupported" as const, message: "Frozen image bytes differ from their registry identity." };
          } catch { return { assetId: asset.assetId, status: "unsafe" as const }; }
        }));
        return { status: "ready", projectPath, storyboard: storyboard.value, registry: value, registryHash: registry.status === "missing" ? "absent" : hashAssetRegistry(value),
          assetFiles,
          ...(ledger.status !== "current" ? {} : { materialization: ledger.materialization }),
          activationIdentity: { storyboard: identity, documents: documentIdentities(after) } };
      } catch {
        return blocked("preparation-input-failed", "Image authority could not be read safely. Restore contained, readable project files and current registrations, then refresh.");
      }
    },
    async activate(input) {
      const current = await repository.read({ projectId: input.projectId });
      if (current.status !== "ready" || input.expected === undefined || canonicalIdentity(current.activationIdentity) !== canonicalIdentity(input.expected)) return sceneImageConflict();
      const registry = validateAssetRegistry(input.registry);
      const ledger = validateVisualMaterialization(input.materialization, { expectedRequirements: current.storyboard.requirements });
      if (!registry.valid || !ledger.valid || input.registry.projectId !== input.projectId || input.materialization.projectId !== input.projectId || canonicalIdentity(input.materialization.storyboard) !== canonicalIdentity(current.storyboard.identity)) return blocked("materialization-conflict", "Proposed image state does not match current project authority. Refresh, review the scene, and retry.");
      if (dependencies.activation === undefined) return { status: "failed", issue: { code: "persistence-failed", reason: "promotion-failed", message: "Configure coordinated image activation with the shared project lock and recovery adapter, then restart and retry.", recovery: "retry-materialization-save" } };
      return dependencies.activation.commit({ ...input, expected: input.expected, projectPath: current.projectPath,
        async verifyCurrent() { const latest = await repository.read({ projectId: input.projectId }); return latest.status === "ready" && canonicalIdentity(latest.activationIdentity) === canonicalIdentity(input.expected); }
      });
    }
  };
  return { ...repository, history: {
    async read(input) {
      try {
        if (!Number.isSafeInteger(input.identity.artifactVersion) || input.identity.artifactVersion < 1) return { status: "unavailable" };
        const [located, loaded] = await Promise.all([dependencies.projectLocator.resolve(input), dependencies.workspace.loadProject(input)]);
        if (located.status !== "ready" || loaded.status !== "loaded" || await realpath(located.projectPath) !== await realpath(loaded.snapshot.projectPath)) return { status: "unavailable" };
        const raw = await readContainedDocument(located.projectPath, `artifacts/research-script-storyboard/versions/v${input.identity.artifactVersion}.json`);
        const approvalsRaw = await readContainedDocument(located.projectPath, approvalPath);
        if (raw === undefined || approvalsRaw === undefined) return { status: "unavailable" };
        const artifact = validateArtifactSet(JSON.parse(raw.toString("utf8")));
        const approvals: unknown = JSON.parse(approvalsRaw.toString("utf8"));
        if (!artifact.valid || !artifact.artifactSet.version || artifact.artifactSet.projectId !== input.projectId || artifact.artifactSet.version.version !== input.identity.artifactVersion ||
            hashArtifactSet(artifact.artifactSet) !== artifact.artifactSet.version.hash || artifact.artifactSet.storyboard.metadata.artifactId !== input.identity.artifactId || hashApprovalStageArtifact(artifact.artifactSet, "storyboard") !== input.identity.artifactHash ||
            !record(approvals) || approvals.schemaVersion !== 1 || approvals.projectId !== input.projectId) return { status: "unavailable" };
        const records = [record(approvals.activeApprovals) ? approvals.activeApprovals.storyboard : undefined, ...(Array.isArray(approvals.history) ? approvals.history.filter(record).map(entry => entry.record) : [])];
        if (!records.some(item => approvalMatches(item, input.identity))) return { status: "unavailable" };
        return { status: "available", storyboard: { identity: input.identity, requirements: artifact.artifactSet.storyboard.scenes.map(scene => ({ sceneId: scene.sceneId, requirementId: scene.visualRequirement.requirementId, kind: scene.visualRequirement.kind, definition: scene.visualRequirement })) } };
      } catch { return { status: "unavailable" }; }
    }
  } };
}

function blocked(code: "preparation-input-failed" | "stale-storyboard-approval" | "materialization-conflict" | "missing-asset", message: string): Extract<ReadVisualMaterializationIntakeResult, { status: "blocked" }> {
  return { status: "blocked", issues: [{ code, message, recovery: code === "stale-storyboard-approval" ? "refresh-storyboard-approval" : "retry-materialization-save" }] };
}

function approvalMatches(value: unknown, identity: VisualMaterializationStoryboardInput["identity"]): boolean {
  return record(value) && value.stage === "storyboard" && Object.entries(identity).every(([key, item]) => value[key] === item);
}

function record(value: unknown): value is Record<string, unknown> { return value !== null && typeof value === "object" && !Array.isArray(value); }
function digest(bytes: Buffer): string { return `sha256:${createHash("sha256").update(bytes).digest("hex")}`; }
function documentIdentities(documents: Readonly<Record<string, Buffer | undefined>>): Record<string, string> { return Object.fromEntries(Object.entries(documents).map(([path, bytes]) => [path, bytes === undefined ? "absent" : digest(bytes)])); }
async function readDocuments(projectPath: string): Promise<Record<string, Buffer | undefined>> { return Object.fromEntries(await Promise.all(observedPaths.map(async path => [path, await readContainedDocument(projectPath, path)]))); }

async function readContainedDocument(projectPath: string, path: string): Promise<Buffer | undefined> {
  const root = await realpath(projectPath);
  const child = relative(root, resolve(root, path));
  if (!child || child.startsWith("..") || isAbsolute(child)) throw new Error("Unsafe document path");
  let current = root;
  try {
    for (const segment of child.split("/")) { current = join(current, segment); if ((await lstat(current)).isSymbolicLink()) throw new Error("Symbolic document path"); }
    return await readFile(current);
  } catch (error) { if (error instanceof Error && "code" in error && error.code === "ENOENT") return undefined; throw error; }
}
