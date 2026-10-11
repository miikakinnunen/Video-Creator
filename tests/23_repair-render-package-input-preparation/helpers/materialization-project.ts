/** Disposable real persistence/registration, with current storyboard evidence injected at its boundary. */
import { createAssetRightsRegistryService, createVisualMaterializationPersistence, createVisualMaterializationService, createWorkspaceService, type VisualMaterializationStoryboardInput } from "../../../src/index.js";
import { access } from "node:fs/promises";
import { join } from "node:path";
import { createTempWorkspace } from "../../01_project-workspace-manifest/helpers/temp-workspace.js";

export const now = "2026-10-11T12:00:00.000Z";
export const approvedStoryboard: VisualMaterializationStoryboardInput = {
  identity: { artifactId: "storyboard", artifactVersion: 1, artifactHash: `sha256:${"a".repeat(64)}`, approvalId: "storyboard-approval-1", approvedAt: now },
  requirements: [
    { sceneId: "scene-1", requirementId: "graphic-1", kind: "generated-graphic" },
    { sceneId: "scene-2", requirementId: "graphic-2", kind: "typography-only" },
    { sceneId: "scene-3", requirementId: "graphic-3", kind: "generated-graphic" }
  ]
};

export async function materializationProject() {
  const temporary = await createTempWorkspace();
  const workspace = createWorkspaceService({ workspaceRoot: temporary.rootPath });
  const created = await workspace.createProject({ source: { kind: "topic", value: "Approved original graphics" } });
  const projectId = created.projectId;
  const loaded = await workspace.loadProject({ projectId });
  if (loaded.status !== "loaded") throw new Error("Expected temporary project");
  const projectPath = loaded.snapshot.projectPath;
  let storyboard = structuredClone(approvedStoryboard);
  let approvalCurrent = true;
  let failRegistration = false;
  let failAssetRegistration = false;
  let readHook: (() => Promise<void>) | undefined;
  let attempt = 0;
  const assets = createAssetRightsRegistryService({
    workspace: { ...workspace, registerArtifact: async (input) => {
      if (failAssetRegistration) throw new Error("Injected asset registration failure");
      return workspace.registerArtifact(input);
    } }, now: () => now, createId: () => `asset-${++attempt}`,
    fileReferences: { exists: async (input) => { try { await access(join(input.projectPath, input.path)); return true; } catch { return false; } } }
  });
  const persistence = createVisualMaterializationPersistence({
    now: () => now, createAttemptId: () => `attempt-${++attempt}`,
    projectLocator: { resolve: async () => ({ status: "ready", projectPath }) },
    registry: {
      async registerActive(input) {
        if (failRegistration) throw new Error("Injected registration failure");
        const result = await workspace.registerArtifact({ ...input, stageId: "storyboard" });
        if (result.status !== "registered") throw new Error("Workspace registration failed");
      }
    }
  });
  const service = createVisualMaterializationService({
    now: () => now, persistence,
    inputReader: {
      async read() {
        if (!approvalCurrent) return { status: "blocked", issues: [{ code: "stale-storyboard-approval", message: "Approve the current storyboard.", recovery: "refresh-storyboard-approval" }] };
        const registry = await assets.ensureAssetRegistry({ projectId });
        if (registry.status !== "ready") return { status: "blocked", issues: [{ code: "missing-asset", message: "Initialize the asset registry." }] };
        const result = { status: "ready" as const, value: { storyboard, registry: registry.registry, assetFiles: [] } };
        await readHook?.();
        return result;
      }
    }
  });
  return {
    projectId, projectPath, workspace, assets, service, persistence, cleanup: temporary.cleanup,
    storyboard: () => storyboard,
    setStoryboard: (value: VisualMaterializationStoryboardInput) => { storyboard = value; },
    setApprovalCurrent: (value: boolean) => { approvalCurrent = value; },
    setFailRegistration: (value: boolean) => { failRegistration = value; },
    setFailAssetRegistration: (value: boolean) => { failAssetRegistration = value; },
    setReadHook: (value: (() => Promise<void>) | undefined) => { readHook = value; }
  };
}
