import { describe, expect, it } from "vitest";
import { createApprovalWorkflowService, createResearchScriptStoryboardArtifactService, hashArtifactSet, serializeArtifactSet, validateArtifactSet } from "../../src/index.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";
import { createArtifactSetFixture } from "../06_research-script-storyboard-artifacts/fixtures/artifact-fixtures.js";
import { imageFixtureNow } from "./fixtures/image-contract-fixtures.js";

const imageRequirement = { requirementId: "visual-scene-1", kind: "supplied-image", brief: "Show an operator supplied transit photograph." } as const;

describe("supplied image editorial intent", () => {
  it("accepts and round-trips image intent before any asset exists", () => {
    const candidate = createArtifactSetFixture();
    const scene = { ...candidate.storyboard.scenes[0], visualRequirement: imageRequirement };
    const value = { ...candidate, storyboard: { ...candidate.storyboard, scenes: [scene] } };
    const result = validateArtifactSet(value);
    expect(result).toMatchObject({ valid: true, issues: [] });
    if (!result.valid) throw new Error("Expected valid supplied image");
    const roundTrip = validateArtifactSet(JSON.parse(serializeArtifactSet(result.artifactSet)));
    expect(roundTrip).toEqual(result);
    expect(hashArtifactSet(result.artifactSet)).not.toBe(hashArtifactSet(candidate));
  });

  it.each(["", "   ", "\n\t"])("rejects an empty image brief %j", (brief) => {
    const candidate = createArtifactSetFixture();
    expect(validateArtifactSet({ ...candidate, storyboard: { ...candidate.storyboard, scenes: [{ ...candidate.storyboard.scenes[0], visualRequirement: { ...imageRequirement, brief } }] } }))
      .toMatchObject({ valid: false, issues: expect.arrayContaining([expect.objectContaining({ code: "malformed-visual-requirement", field: "storyboard.scenes.0.visualRequirement.brief" })]) });
  });

  it("atomically saves coherent intent, preserves linkage, preserves shared-version approval freshness, and keeps no-op versions", async () => {
    const h = await harness();
    try {
      const before = await h.load();
      for (const stage of ["research_brief", "script", "storyboard"] as const) {
        const metadata = await h.artifacts.readApprovalMetadata({ projectId: h.projectId, stage });
        if (metadata.status !== "available") throw new Error("Expected metadata");
        expect((await h.approvals.approve({ projectId: h.projectId, stage, artifactVersion: metadata.metadata.artifactVersion, artifactHash: metadata.metadata.artifactHash, approver: "operator" })).status).toBe("approved");
      }
      const edited = await h.artifacts.editArtifact(h.edit(before.version!));
      expect(edited.status).toBe("edited");
      if (edited.status !== "edited") throw new Error("Expected intent edit");
      expect(edited.artifactSet.storyboard.scenes[0]).toEqual({ ...before.storyboard.scenes[0], visualRequirement: imageRequirement, visualDescription: imageRequirement.brief });
      expect(edited.artifactSet.script).toEqual(before.script);
      expect(edited.artifactSet.versionHistory.map(v => v.version)).toEqual([1, 2]);
      expect(edited.approvalChanges.map(v => v.stage)).toEqual(["storyboard"]);
      expect((await h.approvals.readApproval({ projectId: h.projectId, stage: "script" })).status).toBe("stale");
      expect((await h.approvals.readApproval({ projectId: h.projectId, stage: "research_brief" })).status).toBe("stale");
      expect((await h.approvals.readApproval({ projectId: h.projectId, stage: "storyboard" })).status).toBe("stale");
      const manifestBefore = await h.workspace.loadProject({ projectId: h.projectId });
      const repeated = await h.artifacts.editArtifact(h.edit(edited.artifactSet.version!));
      expect(repeated).toMatchObject({ status: "edited", artifactSet: edited.artifactSet, approvalChanges: [] });
      expect(await h.workspace.loadProject({ projectId: h.projectId })).toEqual(manifestBefore);
      expect(await h.load()).toEqual(edited.artifactSet);
    } finally { await h.cleanup(); }
  });

  it.each(["stale", "missing", "changed-id", "blank"])("preserves active state on %s supplied-image edit", async (problem) => {
    const h = await harness();
    try {
      const before = await h.load();
      const input = h.edit(before.version!);
      if (problem === "stale") input.expectedVersion = { ...input.expectedVersion, hash: `sha256:${"f".repeat(64)}` };
      if (problem === "missing") delete (input as { expectedVersion?: unknown }).expectedVersion;
      if (problem === "changed-id") input.edit.value = { ...imageRequirement, requirementId: "different-id" };
      if (problem === "blank") input.edit.value = { ...imageRequirement, brief: "   " };
      const manifestBefore = await h.workspace.loadProject({ projectId: h.projectId });
      expect(await h.artifacts.editArtifact(input)).toMatchObject({ status: "invalid", issues: expect.arrayContaining([expect.objectContaining({
        code: problem === "stale" || problem === "missing" ? "artifact-edit-conflict" : "malformed-visual-requirement"
      })]) });
      expect(await h.load()).toEqual(before);
      expect(await h.workspace.loadProject({ projectId: h.projectId })).toEqual(manifestBefore);
    } finally { await h.cleanup(); }
  });

  it("rejects an edit when newer content is saved during its dependency reads", async () => {
    const h = await harness();
    try {
      const before = await h.load();
      let reads = 0;
      h.onSourceRead(async () => {
        if (++reads !== 2) return;
        h.onSourceRead(undefined);
        expect((await h.artifacts.editArtifact({ projectId: h.projectId, edit: {
          field: "storyboard_scene_field", artifactKind: "storyboard", path: "scene-1.notes", value: "A newer operator decision."
        } })).status).toBe("edited");
      });
      expect(await h.artifacts.editArtifact(h.edit(before.version!))).toMatchObject({ status: "invalid", issues: [expect.objectContaining({ code: "artifact-edit-conflict" })] });
      const after = await h.load();
      expect(after.version?.version).toBe(2);
      expect(after.storyboard.scenes[0].notes).toBe("A newer operator decision.");
      expect(after.storyboard.scenes[0].visualRequirement).toEqual(before.storyboard.scenes[0].visualRequirement);
    } finally { await h.cleanup(); }
  });
});

async function harness() {
  const temp = await createTempWorkspace();
  const workspace = createWorkspaceService({ workspaceRoot: temp.rootPath, idGenerator: () => "image-intent", now: () => imageFixtureNow });
  const project = await workspace.createProject({ source: { kind: "topic", value: "Supplied image editorial test" } });
  let nextId = 0;
  let sourceReadHook: (() => Promise<void>) | undefined;
  const artifacts = createResearchScriptStoryboardArtifactService({
    workspace, now: () => imageFixtureNow, createId: () => `attempt-${++nextId}`,
    sourceCollectionReader: { read: async () => {
      await sourceReadHook?.();
      return { status: "read", sourceIds: ["source-1", "source-2", "source-3"], sourceRecords: [], sourceCollectionHash: "sha256:source-collection", approvedSourceCollectionHash: "sha256:source-collection" };
    } },
    handoffResultReader: { readArtifactSet: async () => ({ status: "read", artifactSet: {} }) }
  });
  expect((await artifacts.importArtifactSet({ projectId: project.projectId, artifactSet: createArtifactSetFixture({ projectId: project.projectId, version: undefined, versionHistory: [] }) })).status).toBe("imported");
  const approvals = createApprovalWorkflowService({ workspace, now: () => imageFixtureNow, createId: () => `approval-${++nextId}`, artifactMetadataReader: artifacts, artifactReadinessReader: artifacts });
  return {
    workspace, artifacts, approvals, projectId: project.projectId, cleanup: temp.cleanup,
    onSourceRead(hook: (() => Promise<void>) | undefined) { sourceReadHook = hook; },
    async load() { const result = await artifacts.loadActiveArtifactSet({ projectId: project.projectId }); if (result.status !== "loaded") throw new Error("Expected active artifacts"); return result.artifactSet; },
    edit(version: { version: number; hash: string }) {
      return { projectId: project.projectId, expectedVersion: { version: version.version, hash: version.hash }, edit: { field: "storyboard_scene_visual_requirement" as const, artifactKind: "storyboard" as const, path: "scene-1", value: { ...imageRequirement, requirementId: String(imageRequirement.requirementId), brief: String(imageRequirement.brief) } } };
    }
  };
}
