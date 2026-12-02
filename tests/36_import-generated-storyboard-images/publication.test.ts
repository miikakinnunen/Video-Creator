import { readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { beforeEach, afterEach, describe, expect, it } from "vitest";
import { createGeneratedResultService } from "../../src/artifacts/generated-result-service.js";
import { createResearchScriptStoryboardArtifactService, type ArtifactSourceCollectionReader } from "../../src/artifacts/research-script-storyboard-artifact-service.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createStaticSceneImageDecoder } from "../../src/visual-materialization/static-scene-image-decoder.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";
import { createArtifactCommandDependencies } from "../06_research-script-storyboard-artifacts/helpers/artifact-command-dependencies.js";
import { publishGeneratedHandoff, publishManifest, sha256 } from "./fixtures/generated-handoff.js";

function signal() {
  let resolve!: () => void;
  const promise = new Promise<void>(done => { resolve = done; });
  return { promise, resolve };
}

async function setup() {
  const temporary = await createTempWorkspace();
  const workspace = createWorkspaceService({ workspaceRoot: temporary.rootPath });
  const project = await workspace.createProject({ source: { kind: "topic", value: "Generated results" } });
  const { projectPath, projectId } = project;
  const input = { projectId };
  const resolveProject = async () => ({ status: "ready" as const, projectPath });
  const decoder = createStaticSceneImageDecoder();
  let failRegistration = false;
  const dependencies = createArtifactCommandDependencies({ workspace: {
    ...workspace,
    async registerArtifact(request) {
      if (failRegistration) throw Error("Injected storage interruption");
      return workspace.registerArtifact(request);
    }
  } });
  const makeServices = (sourceCollectionReader?: ArtifactSourceCollectionReader) => {
    const artifacts = createResearchScriptStoryboardArtifactService({ ...dependencies, sourceCollectionReader: sourceCollectionReader ?? dependencies.sourceCollectionReader });
    const generated = createGeneratedResultService({ artifacts, decoder, resolveProject });
    return { generated, artifacts };
  };
  return { temporary, input, projectPath, makeServices, dependencies, setRegistrationFailure: (value: boolean) => { failRegistration = value; } };
}

describe("generated-result publication against the normal editorial service", () => {
  let state: Awaited<ReturnType<typeof setup>>;
  beforeEach(async () => { state = await setup(); });
  afterEach(async () => { await state.temporary.cleanup(); });

  it("binds an exact version, deduplicates repeat imports, and freezes preview bytes across producer rewrites and restart", async () => {
    const { input, projectPath, makeServices } = state;
    const { manifest } = await publishGeneratedHandoff(projectPath, input.projectId);
    const { generated, artifacts } = makeServices();
    const first = await generated.importResult(input);
    expect(first).toMatchObject({ status: "imported", result: { candidates: [{ sceneId: "scene-1" }, { sceneId: "scene-2" }] } });
    if (first.status !== "imported") throw Error(JSON.stringify(first));
    const active = await artifacts.loadActiveArtifactSet(input);
    expect(active).toMatchObject({ status: "loaded", artifactSet: { version: first.result.artifactVersion } });
    expect(await generated.importResult(input)).toEqual(first);
    expect(await readdir(join(projectPath, "artifacts/research-script-storyboard/versions"))).toEqual(["v1.json"]);

    const imagePath = join(projectPath, manifest.images[0].path);
    const original = await readFile(imagePath);
    await writeFile(imagePath, "Changed producer output");
    const { generated: restarted } = makeServices();
    expect(await restarted.readResult(input)).toEqual({ status: "ready", result: first.result });
    const preview = { ...input, resultId: first.result.resultId, candidateId: first.result.candidates[0].candidateId };
    expect(await restarted.readPreview(preview)).toMatchObject({ status: "ready", bytes: original, mediaType: "image/png" });
    expect(await restarted.importResult(input)).toMatchObject({ status: "invalid", issues: [{ code: "identity-mismatch" }] });
    expect(await restarted.readResult(input)).toEqual({ status: "ready", result: first.result });
  });

  it("keeps the active editorial version for a different manifest over the same editorial content", async () => {
    const { input, projectPath, makeServices } = state;
    const { manifest } = await publishGeneratedHandoff(projectPath, input.projectId);
    const { generated } = makeServices();
    const first = await generated.importResult(input);
    if (first.status !== "imported") throw Error(JSON.stringify(first));
    await publishManifest(projectPath, { ...manifest, images: [{ ...manifest.images[0], fit: "contain" }] });
    const second = await generated.importResult(input);
    if (second.status !== "imported") throw Error(JSON.stringify(second));
    expect(second.result.resultId).not.toBe(first.result.resultId);
    expect(second.result.artifactVersion).toEqual(first.result.artifactVersion);
    expect(second.result.candidates).toMatchObject([{ fit: "contain" }]);
    expect(await generated.readPreview({ ...input, resultId: first.result.resultId, candidateId: first.result.candidates[0].candidateId })).toMatchObject({ status: "conflict" });
  });

  it("keeps an interrupted receipt private and repairs version registration on retry after restart", async () => {
    const { input, projectPath, makeServices, setRegistrationFailure } = state;
    const { manifest } = await publishGeneratedHandoff(projectPath, input.projectId);
    const { generated } = makeServices();
    setRegistrationFailure(true);
    expect(await generated.importResult(input)).toMatchObject({ status: "unavailable", issues: [{ code: "publication-pending" }] });
    const { generated: restarted } = makeServices();
    expect(await restarted.readResult(input)).toMatchObject({ status: "unavailable", issues: [{ code: "publication-pending" }] });
    setRegistrationFailure(false);
    const recovered = await restarted.importResult(input);
    expect(recovered).toMatchObject({ status: "imported", result: { artifactVersion: { version: 1 } } });
    if (recovered.status !== "imported") throw Error(JSON.stringify(recovered));
    expect(await restarted.readResult(input)).toEqual({ status: "ready", result: recovered.result });
    expect(recovered.result.candidates[0].contentSha256).toBe(sha256(await readFile(join(projectPath, manifest.images[0].path))));
    expect(await readdir(join(projectPath, "artifacts/research-script-storyboard/versions"))).toEqual(["v1.json"]);
  });

  it("rejects a producer result when a normal editorial mutation wins during inspection", async () => {
    const { input, projectPath, makeServices, dependencies } = state;
    const { editorial } = await publishGeneratedHandoff(projectPath, input.projectId);
    const { artifacts } = makeServices();
    let reads = 0;
    const inspected = signal();
    const resume = signal();
    const { generated } = makeServices({ async read(request) {
      if (++reads === 1) {
        inspected.resolve();
        await resume.promise;
      }
      return dependencies.sourceCollectionReader.read(request);
    } });
    // Establish the saved version observed before the generated result is inspected.
    const initial = await artifacts.importArtifactSet({ ...input, artifactSet: editorial });
    expect(initial.status).toBe("imported");
    const importing = generated.importResult(input);
    await Promise.race([inspected.promise, importing.then(result => { throw Error(JSON.stringify(result)); })]);
    try {
      const manual = await artifacts.importArtifactSet({ ...input, artifactSet: { ...editorial, researchBrief: { ...editorial.researchBrief, topic: "Concurrent editor topic" } } });
      expect(manual.status).toBe("imported");
    } finally { resume.resolve(); }
    expect(await importing).toMatchObject({ status: "conflict", issues: [{ code: "editorial-changed" }] });
    expect(await artifacts.loadActiveArtifactSet(input)).toMatchObject({ status: "loaded", artifactSet: { researchBrief: { topic: "Concurrent editor topic" } } });
  });
});
