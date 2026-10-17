import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { expect } from "vitest";
import * as api from "../../../src/index.js";
import { createWorkspaceService } from "../../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "../../01_project-workspace-manifest/helpers/temp-workspace.js";
import { createArtifactSetFixture } from "../../06_research-script-storyboard-artifacts/fixtures/artifact-fixtures.js";
import { createImageLedgerFixture, imageFixtureNow, imageFixturePath } from "./image-contract-fixtures.js";

/** Real workspace/editorial/approval/registry/persistence graph; only source evidence is supplied. */
export async function imageProject(sceneCount = 1) {
  const temp = await createTempWorkspace();
  let sequence = 0;
  const now = () => imageFixtureNow, createId = () => `image-authority-${++sequence}`;
  const workspace = createWorkspaceService({ workspaceRoot: temp.rootPath, now, idGenerator: createId });
  const created = await workspace.createProject({ source: { kind: "topic", value: "Image authority proof" } });
  const project = { projectId: created.projectId };
  const artifacts = api.createResearchScriptStoryboardArtifactService({ workspace, now, createId,
    sourceCollectionReader: { async read() { return { status: "read", sourceIds: ["source-1", "source-2", "source-3"], sourceRecords: [], sourceCollectionHash: "sha256:source-collection", approvedSourceCollectionHash: "sha256:source-collection" }; } },
    handoffResultReader: { async readArtifactSet() { return { status: "read", artifactSet: {} }; } }
  });
  const definition = { kind: "supplied-image", requirementId: "visual-scene-1", brief: "Show the supplied colored panels." } as const;
  const fixture = createArtifactSetFixture({ ...project, version: undefined, versionHistory: [] });
  const artifactSet = { ...fixture, storyboard: { ...fixture.storyboard, scenes: Array.from({ length: sceneCount }, (_, index) => {
    const scriptSectionIds = fixture.storyboard.scenes[0].scriptSectionIds.filter((_, sectionIndex, sections) => Math.floor(sectionIndex * sceneCount / sections.length) === index);
    return { ...fixture.storyboard.scenes[0], sceneId: `scene-${index + 1}`, order: index + 1, scriptSectionIds,
      narration: fixture.script.sections.filter(section => scriptSectionIds.includes(section.kind)).map(section => section.text).join(" "),
      startSeconds: index * 10, endSeconds: (index + 1) * 10, visualRequirement: { ...definition, requirementId: `visual-scene-${index + 1}` }, visualDescription: definition.brief };
  }) } };
  const imported = await artifacts.importArtifactSet({ ...project, artifactSet });
  if (imported.status !== "imported") { await temp.cleanup(); throw new Error(JSON.stringify(imported)); }
  const approvals = api.createApprovalWorkflowService({ workspace, now, createId, artifactMetadataReader: artifacts, artifactReadinessReader: artifacts });
  for (const stage of ["research_brief", "script", "storyboard"] as const) {
    const metadata = await artifacts.readApprovalMetadata({ ...project, stage });
    if (metadata.status !== "available") throw new Error("Missing fixture metadata");
    expect((await approvals.approve({ ...project, stage, artifactVersion: metadata.metadata.artifactVersion, artifactHash: metadata.metadata.artifactHash, approver: "operator" })).status).toBe("approved");
  }
  const dependencies = { workspace, artifacts, approvals, now, createId, projectLocator: { async resolve(input: { projectId: string }) { return input.projectId === project.projectId ? { status: "ready" as const, projectPath: created.projectPath } : { status: "not-found" as const }; } } };
  const runtime = () => api.createProductionVisualRuntime(dependencies);
  const repository = () => { const visual = runtime(); return api.createProductionVisualIntakeRepository({ ...dependencies, storyboard: visual.storyboard, assets: visual.assets, persistence: visual.persistence }); };
  const read = async () => { const result = await repository().read(project); if (result.status !== "ready") throw new Error(JSON.stringify(result)); return result; };
  const target = { sceneId: "scene-1", requirementId: definition.requirementId };
  const mediaStore = () => api.createLocalSceneImageCandidateStore({ allowedTemporaryRoots: [imageFixturePath(".")] });
  async function files() {
    const entries = await readdir(created.projectPath, { recursive: true, withFileTypes: true });
    return Object.fromEntries(await Promise.all(entries.filter(entry => entry.isFile()).map(async entry => {
      const path = join(entry.parentPath, entry.name);
      return [path, createHash("sha256").update(await readFile(path)).digest("hex")];
    })));
  }
  return { workspace, artifacts, approvals, project, path: created.projectPath, definition, runtime, repository, read, files, target, dependencies, mediaStore, cleanup: temp.cleanup,
    async input(sceneId = "scene-1") { const target = { sceneId, requirementId: `visual-${sceneId}` }; return { ...project, ...target, expected: api.createSceneImageExpectedIdentity(await read(), target), presentation: { fit: "contain" as const }, asset: { type: "uploaded-asset" as const }, candidate: { kind: "supplied-file" as const, path: imageFixturePath("three-panels.png") } }; },
    service(afterPrepare?: () => Promise<void>) { const store = mediaStore(); return api.createVisualMaterializationCandidateIntakeService({ now, createAssetId: createId, repository: repository(), mediaStore: { async prepare(input) { const prepared = await store.prepare(input); await afterPrepare?.(); return prepared; } } }); },
    async seed() {
      const prepared = await mediaStore().prepare({ projectPath: created.projectPath, candidate: { kind: "supplied-file", path: imageFixturePath("three-panels.png") } });
      if (prepared.status !== "prepared") throw new Error("Fixture failed to decode");
      await prepared.media.promote();
      const visual = runtime();
      const registered = await visual.assets.registerAsset({ ...project, type: "uploaded-asset", reference: prepared.media.reference, contentHash: prepared.media.contentHash, byteSize: prepared.media.byteSize, mediaType: prepared.media.mediaType, intendedUsages: [target] });
      if (registered.status !== "registered") throw new Error(JSON.stringify(registered));
      const storyboard = await visual.storyboard.readCurrent(project);
      if (storyboard.status !== "current") throw new Error("Missing approved storyboard");
      const ledger = { ...createImageLedgerFixture(), ...project, storyboard: storyboard.value.identity, entries: [{ ...target, status: "fulfilled" as const, fulfillment: { kind: "registered-asset" as const, assetId: registered.asset.assetId, contentHash: registered.asset.contentHash, presentation: { fit: "contain" as const } } }] };
      expect((await visual.persistence.save({ ...project, materialization: ledger })).status).toBe("saved");
    }
  };
}
