/** Task 4.4 default generation/readiness proof. Controlled external model
 * output and simulated listening; no actual listening/phoneme acceptance claim. */
import assert from "node:assert/strict";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { pacingShellFixture } from "../../../../tests/29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.js";
import { createLocalShellServerDependencies } from "../../../../src/backend/start.js";
import { boundaryReviewId } from "../../../../src/timeline/boundary-preview-reader.js";
import { sceneSpeechEdgeRuntime } from "../../../../src/timeline/scene-acoustic-boundaries.js";
import type { NarrationProcessExecutor } from "../../../../src/narration/narration-process.js";
import { prepareRequest, recordAllGraphics, structuralPackage, seal } from "../../../../tests/23_repair-render-package-input-preparation/helpers/persisted-package.js";
import { createStoryboardRendererService } from "../../../../src/render/storyboard-renderer-service.js";
import { createStoryboardRendererDependenciesFixture, createDrainableRenderAttemptScheduler } from "../../../../tests/10_storyboard-renderer-output/fixtures/render-fixtures.js";
import { createProductionInspectionReaders } from "../../../../src/render/production-inspection-readers.js";
import { createProductionRenderToolAdapters } from "../../../../src/render/production-render-tool-adapters.js";
import { productionTimelineActivePath } from "../../../../src/timeline/index.js";
import { boundaryReviewDocumentPath } from "../../../../src/shared/boundary-review-contracts.js";
const f = await pacingShellFixture({ reviewableBoundary: true, generatedGraphics: true });
const graphs: ReturnType<typeof createLocalShellServerDependencies>[] = [];
const renderers: ReturnType<typeof createStoryboardRendererService>[] = [];
let workerCalls = 0;
const executor: NarrationProcessExecutor = { async execute(input) {
  workerCalls++;
  const wire = JSON.parse(input.stdin);
  const data = { status: "verified", runtime: sceneSpeechEdgeRuntime,
    boundaries: wire.payload.contexts.map((context: any) => ({
      outgoingSceneId: context.outgoingSceneId, incomingSceneId: context.incomingSceneId,
      crops: context.crops.map((crop: any) => {
        const word = (side: "outgoing" | "incoming") => {
          const wordId = context[`${side}WordId`];
          const group = crop.groups.find((g: any) => g.wordIds.includes(wordId));
          const startSeconds = side === "outgoing" ? 2.03 : 2.96;
          const endSeconds = side === "outgoing" ? 2.28 : 3.4;
          const characterProbabilities = Array(group.referenceText.replaceAll(" ", "").length).fill(.99);
          if (side === "incoming") characterProbabilities[2] = .1;
          return { wordId, referenceText: group.referenceText, startSeconds, endSeconds,
            originalSupport: { startSeconds, endSeconds }, intersectedSupport: { startSeconds, endSeconds }, characterProbabilities };
        };
        return { paddingSeconds: crop.paddingSeconds, outgoing: word("outgoing"), incoming: word("incoming") };
      })
    })) };
  await writeFile(join(wire.outputDirectory, "evidence.json"), JSON.stringify(data));
  return { status: "exited", exitCode: 0, stderr: "", stdout: JSON.stringify({ schemaVersion: 1,
    requestId: wire.requestId, status: "completed", outputFile: "evidence.json", data }) };
} };

try {
  await f.client.generateNarration(f.projectId);
  await f.client.generateSubtitleTiming(f.projectId);
  await f.client.exportSubtitles(f.projectId);
  const loaded = await f.dependencies.workspace.loadProject({ projectId: f.projectId });
  assert.equal(loaded.status, "loaded");
  if (loaded.status !== "loaded") throw new Error("Missing disposable project");
  const root = loaded.snapshot.projectPath, temporaryRoot = join(f.root, "review-workers");
  await mkdir(temporaryRoot);
  const connect = (pause = 1) => {
    const graph = createLocalShellServerDependencies({ workspaceRoot: f.root,
    pacingPolicy: { algorithmVersion: 5, scenePauseSeconds: pause, sceneVisualLeadInSeconds: .4 },
    speechEdgeOptions: { executor, temporaryRoot } });
    graphs.push(graph); return graph;
  };
  let dependencies = connect();
  const boundaryId = boundaryReviewId({ outgoingSceneId: "scene-1", incomingSceneId: "scene-2" });
  const state = await dependencies.timeline.readBoundaryReview({ projectId: f.projectId, boundaryId });
  assert.equal(state.status, "ready");
  if (state.status !== "ready") throw new Error(JSON.stringify(state));
  assert.equal(state.candidates.length, 1, JSON.stringify(state.diagnostics));
  const saved = await dependencies.timeline.confirmBoundaryReview({ projectId: f.projectId, boundaryId,
    expectedBindingHash: state.binding.bindingHash, expectedRevision: 0, candidateId: state.candidates[0].candidateId,
    previewPairId: state.previews[0].previewPairId, listeningConfirmed: true, actor: "automated-runtime-fixture",
    note: "Simulated confirmation on synthetic PCM; no human listening claim." });
  assert.equal(saved.status, "saved");
  const result = await dependencies.timeline.generate({ projectId: f.projectId, nonSpeech: [] });
  assert.equal(result.status, "generated", JSON.stringify(result));
  if (result.status !== "generated") throw new Error(JSON.stringify(result));
  assert.equal(result.timeline.pacing?.schemaVersion, 5);
  const outcomes = (result.timeline.pacing as any).boundaries.map((b: any) => b.recovery.outcome);
  assert.equal(outcomes.filter((s: string) => s === "operator-reviewed").length, 1);
  assert.ok(outcomes.includes("automatic"));
  const beforeReads = workerCalls;
  assert.equal((await dependencies.timeline.readiness({ projectId: f.projectId })).status, "ready");
  assert.equal(workerCalls, beforeReads, "readiness must not run the model");
  dependencies = connect(1.2);
  const retuned = await dependencies.timeline.generate({ projectId: f.projectId, nonSpeech: [] });
  assert.equal(retuned.status, "generated", JSON.stringify(retuned));
  assert.equal(workerCalls, beforeReads, "pause-only generation must reuse current saved acoustic observations");
  assert.equal((await dependencies.timeline.readiness({ projectId: f.projectId })).status, "ready");
  // The separate producer command uses the default production policy.
  dependencies = connect();
  assert.equal((await dependencies.timeline.readiness({ projectId: f.projectId })).status, "stale");
  const restored = await dependencies.timeline.generate({ projectId: f.projectId, nonSpeech: [] });
  assert.equal(restored.status, "generated", JSON.stringify(restored));
  assert.equal(workerCalls, beforeReads, "restoring the default pause must also reuse current acoustic observations");
  if (restored.status !== "generated" || restored.timeline.pacing?.schemaVersion !== 5) throw new Error("Expected current recovery pacing");
  const reviewPath = join(root, boundaryReviewDocumentPath), reviewBytes = await readFile(reviewPath);
  const sourcePath = join(root, restored.timeline.pacing.sourceRanges[0].sourceAudioArtifactRef);
  const captions = restored.timeline.inputs.captions;
  const priorSuccessorPaths = ["project.json", productionTimelineActivePath,
    captions.richJsonArtifactRef, captions.srtArtifactRef, captions.vttArtifactRef];
  const readSuccessor = () => Promise.all(priorSuccessorPaths.map(path => readFile(join(root, path))));
  const priorSuccessor = await readSuccessor();
  for (const path of [reviewPath, sourcePath]) {
    const bytes = await readFile(path);
    const racing = connect(1.1);
    const register = racing.workspace.registerArtifact.bind(racing.workspace);
    let changed = false;
    racing.workspace.registerArtifact = async input => {
      const result = await register(input);
      if (input.artifactId === "production-timeline" && result.status === "registered") {
        await writeFile(path, Buffer.concat([bytes, Buffer.from("\n")]));
        changed = true;
      }
      return result;
    };
    try {
      const generation = await racing.timeline.generate({ projectId: f.projectId, nonSpeech: [] });
      assert.equal(changed, true, `Expected to change ${path} after timeline registration`);
      assert.equal(generation.status, "blocked", JSON.stringify(generation));
      assert.ok(generation.issues.some(issue => issue.code === "pacing-publication-failed"), JSON.stringify(generation));
      assert.deepEqual(await readSuccessor(), priorSuccessor);
      assert.deepEqual(await readFile(path), Buffer.concat([bytes, Buffer.from("\n")]));
    } finally {
      await writeFile(path, bytes);
    }
  }
  assert.equal((await dependencies.timeline.readiness({ projectId: f.projectId })).status, "ready");
  assert.equal(workerCalls, beforeReads);
  const unexpected = async (): Promise<never> => { throw new Error("Worker-safe timeline reads cannot execute tools"); };
  const readers = createProductionInspectionReaders({ workspaceRoot: f.root,
    speechEdgeOptions: { executable: "/missing/python", modelDirectory: "/missing/model" } },
    createProductionRenderToolAdapters({ repositoryRoot: process.cwd(), resolveProjectPath: unexpected,
      browserCandidates: () => [], pathExists: unexpected, run: unexpected, availableDiskBytes: unexpected, minimumDiskBytes: 0 }));
  assert.equal((await readers.timeline.readiness({ projectId: f.projectId })).status, "ready");
  graphs.push({ shutdown: readers.runtime.shutdown } as any);
  await f.restart();
  const p = { projectId: f.projectId, projectPath: root, client: f.client, runtime: () => f.dependencies } as any;
  const task = await prepareRequest(p);
  const { current } = await recordAllGraphics(root, task.requestPath);
  await structuralPackage(p, current); const sealed = await seal(root);
  const imported = await f.client.importProductionPackage(f.projectId, { taskId: task.request.taskId,
    outputRefs: ["render-package/manifest.json", "render-package/report.md"] });
  assert.equal(imported.status, "imported", JSON.stringify(imported));
  const manifest = JSON.parse(await readFile(join(root, "render-package/manifest.json"), "utf8"));
  assert.equal((await f.client.approveStage(f.projectId, { stage: "render_package", artifactVersion: sealed.packageVersion,
    artifactHash: manifest.packageHash, approver: "automated-runtime-fixture" }) as any).status, "approved");
  const frozen = await Promise.all(manifest.members.map(async (m: any) => [m.path, await readFile(join(root, m.path))] as const));
  const base = (f.dependencies.renderer as any).dependencies, tools = createStoryboardRendererDependenciesFixture();
  let commands = 0;
  const common = { ...base, inspectionExecutor: undefined,
    hyperframes: tools.hyperframes, browser: tools.browser, ffmpeg: tools.ffmpeg, ffprobe: tools.ffprobe, disk: tools.disk,
    attemptScheduler: createDrainableRenderAttemptScheduler(), commandExecutor: { async run() { commands++; throw new Error("Stale authority must not launch a command"); } } };
  const renderer = createStoryboardRendererService(common); renderers.push(renderer);
  const ready = await renderer.readPreflight({ projectId: f.projectId });
  assert.equal(ready.status, "ready", JSON.stringify(ready));
  const worker = await f.dependencies.renderer!.readPackageInspection!({ projectId: f.projectId }, { domainOnly: true });
  assert.equal(worker.packageReadiness?.status, "ready", JSON.stringify(worker));
  await writeFile(reviewPath, Buffer.concat([reviewBytes, Buffer.from("\n")]));
  assert.equal((await dependencies.timeline.readiness({ projectId: f.projectId })).status, "stale");
  const enqueue = createStoryboardRendererService({ ...common, inspectionExecutor: { start() {
    return { result: Promise.resolve(ready), stop: async () => undefined };
  } } }); renderers.push(enqueue);
  assert.equal((await enqueue.startRender({ projectId: f.projectId })).status, "blocked");
  await writeFile(reviewPath, reviewBytes);
  let commandBuilt = false;
  const launch = createStoryboardRendererService({ ...common, renderCommandBuilder: { async build(input: any) {
    await writeFile(reviewPath, Buffer.concat([reviewBytes, Buffer.from("\n")]));
    commandBuilt = true;
    return { command: "must-not-run", args: [], cwd: input.cwd };
  } } }); renderers.push(launch);
  assert.equal((await launch.startRender({ projectId: f.projectId })).status, "started");
  await (common.attemptScheduler as any).drain();
  assert.equal(commandBuilt, true);
  assert.equal((await launch.readStatus({ projectId: f.projectId })).status, "failed");
  assert.equal(commands, 0);
  const combined = await f.client.readProductionWorkflow(f.projectId, task.request.taskId, { includeRender: true });
  const narrow = await f.client.readProductionPackageReadiness(f.projectId, task.request.taskId);
  assert.notEqual(combined.render?.preflight.state, "available");
  assert.notEqual(narrow.render.preflight.state, "available");
  for (const [path, bytes] of frozen) assert.deepEqual(await readFile(join(root, path)), bytes);
  assert.equal(workerCalls, beforeReads, "No model calls are allowed in readiness, workers or launch validation");
  assert.deepEqual(await readdir(temporaryRoot), []);
  console.log(JSON.stringify({ status: "passed", outcomes, workerCalls, packageImportedAndApproved: true,
    workerDomainReadiness: "ready", changedReview: "stale", enqueue: "blocked", launch: "failed-before-command",
    commands, combinedAndNarrow: "blocked", frozenMembersUnchanged: frozen.length, publicationRacesRolledBack: 2,
    limitation: "Controlled model, simulated listening and external render-tool checks; no human listening or actual render." }));
} finally {
  try {
    const cleanup = await Promise.allSettled([
      ...renderers.map(renderer => renderer.shutdownInspections()),
      ...graphs.map(graph => graph.shutdown?.()),
    ]);
    const failures = cleanup.flatMap(result => result.status === "rejected" ? [result.reason] : []);
    if (failures.length) throw new AggregateError(failures, "Runtime smoke cleanup failed");
  } finally {
    await f.cleanup();
  }
}
