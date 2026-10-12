/**
 * Shared production visual composition root. Domain services own persistence,
 * registration and preparation; this factory needs no server or media provider.
 * The explicit locator and workspace must identify the same project.
 */
import { createHash } from "node:crypto";
import { readFile, realpath, stat } from "node:fs/promises";
import { isAbsolute, relative, resolve } from "node:path";
import type { ApprovalWorkflowService } from "../approvals/approval-workflow-service.js";
import type { ResearchScriptStoryboardArtifactService } from "../artifacts/research-script-storyboard-artifact-service.js";
import { createAssetRightsRegistryService, type AssetFileReferenceChecker, type AssetFileIdentityInspectionResult } from "../assets/asset-rights-registry-service.js";
import type { WorkspaceService } from "../workspace/workspace-service.js";
import { createVisualMaterializationInputReader, type VisualMaterializationStoryboardInput, type VisualMaterializationUpstreamReader } from "./materialization-input-reader.js";
import { createVisualMaterializationPersistence, type VisualMaterializationProjectLocator } from "./materialization-persistence.js";
import { createVisualMaterializationService } from "./visual-materialization-service.js";

export interface ProductionVisualRuntimeDependencies {
  readonly workspace: Pick<WorkspaceService, "capability" | "loadProject" | "registerArtifact">;
  readonly projectLocator: VisualMaterializationProjectLocator;
  readonly artifacts: Pick<ResearchScriptStoryboardArtifactService, "loadActiveArtifactSet" | "readApprovalMetadata">;
  readonly approvals: Pick<ApprovalWorkflowService, "readApproval">;
  readonly now: () => string;
  readonly createId: () => string;
}

export type ProductionVisualRuntime = ReturnType<typeof createProductionVisualRuntime>;

export function createProductionVisualRuntime(dependencies: ProductionVisualRuntimeDependencies) {
  const projectLocator: VisualMaterializationProjectLocator = {
    async resolve(input) {
      const [located, loaded] = await Promise.all([dependencies.projectLocator.resolve(input), dependencies.workspace.loadProject(input)]);
      if (located.status !== "ready" || loaded.status !== "loaded") return { status: "not-found" };
      if (await realpath(located.projectPath) !== await realpath(loaded.snapshot.projectPath)) throw new Error("Visual project locator disagrees with workspace; configure the exact project root.");
      return located;
    }
  };
  const fileReferences: AssetFileReferenceChecker = {
    exists: async (input) => (await inspectProductionVisualFile(input)).status === "verified",
    inspectIdentity: inspectProductionVisualFile
  };
  const assets = createAssetRightsRegistryService({ ...dependencies, fileReferences });
  const storyboard: VisualMaterializationUpstreamReader<VisualMaterializationStoryboardInput> = {
    async readCurrent(input) {
      const [artifact, metadata, approval] = await Promise.all([
        dependencies.artifacts.loadActiveArtifactSet(input),
        dependencies.artifacts.readApprovalMetadata({ ...input, stage: "storyboard" }),
        dependencies.approvals.readApproval({ ...input, stage: "storyboard" })
      ]);
      if (artifact.status !== "loaded" || metadata.status !== "available" || approval.status !== "current") return {
        status: "blocked", issues: [{ code: "stale-storyboard-approval", message: "Current approved storyboard inputs are unavailable.", recovery: "refresh-storyboard-approval" }]
      };
      return { status: "current", value: {
        identity: { artifactId: metadata.metadata.artifactId, artifactVersion: metadata.metadata.artifactVersion, artifactHash: metadata.metadata.artifactHash, approvalId: approval.approval.approvalId, approvedAt: approval.approval.approvedAt },
        requirements: artifact.artifactSet.storyboard.scenes.map((scene) => ({ sceneId: scene.sceneId, requirementId: scene.visualRequirement.requirementId, kind: scene.visualRequirement.kind }))
      } };
    }
  };
  const inputReader = createVisualMaterializationInputReader({
    storyboard,
    registry: { async readCurrent(input) {
      const result = await assets.inspectAssetRegistry(input);
      return result.status === "ready" ? { status: "current", value: result.registry } : { status: "blocked", issues: [{ code: "missing-asset", message: "Prepare the asset registry explicitly through package-request creation before authoring.", recovery: "inspect-registered-asset" }] };
    } },
    assetFiles: { async readCurrent(input) {
      const result = await assets.inspectAssetRegistry(input);
      if (result.status !== "ready") return { status: "blocked", issues: [{ code: "missing-asset", message: "Prepare a current asset registry before inspecting visual fulfillment.", recovery: "inspect-registered-asset" }] };
      return { status: "current", value: await Promise.all(Object.values(result.registry.assets).map(async (asset) => {
        const inspected = await inspectProductionVisualFile({ projectPath: result.projectPath, path: asset.reference.path });
        return inspected.status === "verified" && (inspected.byteSize !== asset.byteSize || inspected.contentHash !== asset.contentHash)
          ? { assetId: asset.assetId, status: "unsupported" as const, message: "Asset file identity no longer matches the registry." }
          : { assetId: asset.assetId, ...inspected };
      })) };
    } }
  });
  const persistence = createVisualMaterializationPersistence({ now: dependencies.now, createAttemptId: dependencies.createId, projectLocator,
    registry: { async registerActive(input) {
      const result = await dependencies.workspace.registerArtifact({ projectId: input.projectId, stageId: "storyboard", artifactId: input.artifactId, path: input.path, type: input.type });
      if (result.status !== "registered") throw new Error("Visual materialization registration failed.");
    } }
  });
  const materialization = createVisualMaterializationService({ now: dependencies.now, inputReader, persistence });
  return { assets, storyboard, persistence, materialization, fileReferences, projectLocator };
}

/** Workspace registrations hash UTF-8 text; frozen asset identities hash bytes. */
export async function inspectProductionVisualFile(input: { readonly projectPath: string; readonly path: string }, registrationIdentity = false): Promise<AssetFileIdentityInspectionResult> {
  const contained = (root: string, path: string) => { const part = relative(resolve(root), resolve(root, path)); return part.length > 0 && part !== ".." && !part.startsWith(`..${process.platform === "win32" ? "\\" : "/"}`) && !isAbsolute(part); };
  if (!contained(input.projectPath, input.path)) return { status: "unsafe", message: "Input reference escapes the project workspace." };
  try {
    const root = await realpath(input.projectPath);
    const file = await realpath(resolve(input.projectPath, input.path));
    if (!contained(root, file)) return { status: "unsafe", message: "Input reference escapes the project through a symbolic link." };
    if (!(await stat(file)).isFile()) return { status: "unsupported", message: "Input reference is not a regular file." };
    const bytes = await readFile(file);
    return { status: "verified", contentHash: `sha256:${createHash("sha256").update(registrationIdentity ? Buffer.from(bytes.toString("utf8")) : bytes).digest("hex")}`, byteSize: bytes.length };
  } catch { return { status: "missing", message: "Input reference is missing or unreadable." }; }
}
