/** Persisted package, handoff, render and quality evidence; no service doubles. */
import { mkdir, writeFile, readFile, readdir } from "node:fs/promises";
import { join, dirname, relative } from "node:path";
import {
  createWorkspaceService, createAgentSkillHandoffService, createRenderPackagePersistence,
  createRenderPackageMemberValidator, hashRenderPackageManifest, createProjectLocalRenderAttemptRepository,
  createDurableRenderOutputDiscovery, createProjectLocalQualityEvidenceRepository,
  createRevalidatingQualityEvidenceRepository, createPublishCandidateQualityService,
  createProductionWorkflowService, renderVideoArtifactId,
  type RenderPackageManifest, type RenderAttemptSummary, type RenderOutputSummary,
  type QualityCurrentInputResult
} from "../../src/index.js";
import { createNodeRenderPackageFileInspector } from "../../src/render-package/node-file-inspector.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";
import { createValidRenderPackageManifestFixture, representativePackageFiles } from "../15_render-package-handoff-lifecycle/fixtures/render-package-fixtures.js";
import { createDurableRenderAttemptFixture } from "../17_complete-local-render-runtime/fixtures/render-runtime-fixtures.js";
import { createAgentHandoffRequestFixture, createAgentHandoffStatusFixture, createAgentHandoffResultFixture } from "../05_agent-skill-handoff/fixtures/agent-handoff-fixtures.js";
import { failedReport } from "./fixtures.js";

export async function guidanceProject() {
  const temporary = await createTempWorkspace();
  try {
    const workspace = createWorkspaceService({ workspaceRoot: temporary.rootPath });
    const created = await workspace.createProject({ source: { kind: "topic", value: "Quality recovery" } });
    const projectId = created.projectId;
    const loaded = await workspace.loadProject({ projectId });
    if (loaded.status !== "loaded") throw new Error("Project not loaded");
    const projectPath = loaded.snapshot.projectPath;
    const now = () => "2026-10-14T09:00:00.000Z";
    const write = async (path: string, value: unknown) => {
      const full = join(projectPath, path);
      await mkdir(dirname(full), { recursive: true });
      await writeFile(full, typeof value === "string" ? value : JSON.stringify(value));
    };
    for (const [path, content] of Object.entries(representativePackageFiles)) await write(path, content);
    let manifest = { ...createValidRenderPackageManifestFixture(), projectId } as unknown as RenderPackageManifest;
    manifest = { ...manifest, packageHash: hashRenderPackageManifest(manifest) };
    const packages = createRenderPackagePersistence({
      now, createAttemptId: () => "activate-1", projectLocator: { resolve: async () => ({ status: "ready", projectPath }) },
      memberValidator: createRenderPackageMemberValidator({ fileInspector: createNodeRenderPackageFileInspector(), referenceInspector: {
        inspectReferences: async member => ({ sourcePath: member.path, localReferences: [], remoteReferences: [] })
      } }),
      registry: {
        async registerActive(input) {
          const result = await workspace.registerArtifact({ projectId, artifactId: "render-package", stageId: "render", path: input.manifestPath, type: "video-render-package" });
          if (result.status !== "registered") throw new Error(JSON.stringify(result));
        },
        async restoreActive() { await workspace.unregisterArtifacts({ projectId, artifactIds: ["render-package"] }); }
      }
    });
    const active = await packages.activate({ projectId, manifest });
    if (active.status !== "activated") throw new Error(JSON.stringify(active));
    const taskId = "task-1";
    const request = createAgentHandoffRequestFixture({ taskKind: "render-package", expectedInputs: [], projectArtifacts: [],
      expectedOutputs: [{ outputId: "manifest", type: "structured-json", path: "render-package/manifest.json", schemaId: "video-render-package.v1" }],
      instructions: "Preserve all approved supplied input bytes; correct only identified package layout and motion." });
    const taskStatus = createAgentHandoffStatusFixture({ taskKind: "render-package", status: "imported" });
    const taskResult = createAgentHandoffResultFixture({ taskKind: "render-package", status: "imported",
      renderPackage: { manifestOutputId: "manifest", identity: active.identity } });
    await write(`agent-handoff/tasks/${taskId}/request.json`, request);
    await write(`agent-handoff/tasks/${taskId}/status.json`, taskStatus);
    await write(`agent-handoff/tasks/${taskId}/result.json`, taskResult);
    const handoffs = createAgentSkillHandoffService({ workspace, now, createId: () => "unused", fileReferences: { exists: async () => true } });
    const fixture = failedReport();
    const output: RenderOutputSummary = { artifactId: renderVideoArtifactId, artifactRef: "artifacts/render/output.mp4",
      outputHash: fixture.inputs.output.outputHash, sizeBytes: 4, attemptId: fixture.inputs.output.attemptId,
      renderedAt: fixture.inputs.output.renderedAt, sourceStoryboardVersion: 1, sourceStoryboardHash: manifest.upstream.storyboardApproval.artifactHash, subtitleArtifactRefs: [] };
    await write(output.artifactRef, "test");
    const registered = await workspace.registerArtifact({ projectId, artifactId: renderVideoArtifactId, stageId: "render", path: output.artifactRef, type: "render-video" });
    if (registered.status !== "registered") throw new Error(JSON.stringify(registered));
    const attempts = createProjectLocalRenderAttemptRepository({ projectLocator: { resolveProjectPath: async () => projectPath } });
    const attempt = createDurableRenderAttemptFixture("succeeded", { projectId, attemptId: output.attemptId, successfulOutputs: [output], renderPackage: undefined }) as unknown as RenderAttemptSummary;
    const storedAttempt = await attempts.createAttempt({ projectId, attempt });
    if (storedAttempt.status !== "created") throw new Error(JSON.stringify(storedAttempt));
    const renderer = createDurableRenderOutputDiscovery({ workspace, attemptRepository: attempts });
    const base = createProjectLocalQualityEvidenceRepository({ projectLocator: { resolveProjectPath: async () => projectPath } });
    const inputs = { ...fixture.inputs, packageId: manifest.packageId, packageVersion: manifest.packageVersion, packageHash: manifest.packageHash,
      output: { ...fixture.inputs.output, projectId, artifactId: renderVideoArtifactId } };
    const current = { status: "current", identity: { input: inputs, policyId: fixture.policy.policyId } };
    await write("current-input.json", current);
    const currentInputReader = { readCurrent: async (): Promise<QualityCurrentInputResult> => JSON.parse(await readFile(join(projectPath, "current-input.json"), "utf8")) };
    const repository = createRevalidatingQualityEvidenceRepository({ repository: base, currentInputReader });
    const published = await repository.publishReport({ ...fixture, inputs });
    if (published.status !== "found") throw new Error(JSON.stringify(published));
    const report = published.value;
    const quality = createPublishCandidateQualityService({ repository, currentInputReader, policy: report.policy,
      scheduler: { schedule() { throw new Error("Guidance must not schedule assessments"); } }, analyzers: [], now,
      createAssessmentId: () => "unused", createReportId: () => "unused" });
    const dependencies = { workspace, packages, handoffs, renderer, quality };
    const service = createProductionWorkflowService(dependencies);
    const scope = { projectId, taskId, packageId: inputs.packageId, packageVersion: inputs.packageVersion, packageHash: inputs.packageHash,
      artifactId: inputs.output.artifactId, attemptId: inputs.output.attemptId, outputHash: inputs.output.outputHash,
      reportId: report.reportId, reportHash: report.reportHash, assessmentId: report.assessmentId, policyId: report.policy.policyId };
    return { ...temporary, projectId, projectPath, dependencies, service, scope, report, repository, base, current, taskResult, write };
  } catch (error) { await temporary.cleanup(); throw error; }
}

export async function projectBytes(root: string): Promise<Record<string, string>> {
  const bytes: Record<string, string> = {};
  async function visit(path: string): Promise<void> {
    for (const entry of await readdir(path, { withFileTypes: true })) {
      const full = join(path, entry.name);
      if (entry.isDirectory()) await visit(full);
      else bytes[relative(root, full)] = (await readFile(full)).toString("base64");
    }
  }
  await visit(root);
  return bytes;
}
