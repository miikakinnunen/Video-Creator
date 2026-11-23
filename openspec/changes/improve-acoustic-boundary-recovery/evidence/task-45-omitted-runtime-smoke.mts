/** Default generation, registered audio and package readiness with a mixed
 * automatic/omitted plan. Acoustic measurements use a controlled executor. */
import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createLocalShellServerDependencies } from "../../../../src/backend/start.js";
import { sceneSpeechEdgeRuntime } from "../../../../src/timeline/scene-acoustic-boundaries.js";
import { pacingShellFixture } from "../../../../tests/29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.js";
import { prepareRequest, recordAllGraphics, seal, structuralPackage } from "../../../../tests/23_repair-render-package-input-preparation/helpers/persisted-package.js";

const fixture = await pacingShellFixture({ reviewableBoundary: true, generatedGraphics: true });
let runtime: ReturnType<typeof createLocalShellServerDependencies> | undefined;
let modelCalls = 0;
try {
  await fixture.client.generateNarration(fixture.projectId);
  await fixture.client.generateSubtitleTiming(fixture.projectId);
  await fixture.client.exportSubtitles(fixture.projectId);
  const loaded = await fixture.dependencies.workspace.loadProject({ projectId: fixture.projectId });
  if (loaded.status !== "loaded") throw new Error("Disposable project unavailable");
  const projectPath = loaded.snapshot.projectPath;
  const temporaryRoot = join(fixture.root, "omission-worker");
  await mkdir(temporaryRoot);
  runtime = createLocalShellServerDependencies({ workspaceRoot: fixture.root,
    speechEdgeOptions: { temporaryRoot, executor: { async execute(input) {
      modelCalls++;
      const request = JSON.parse(input.stdin);
      const boundaries = request.payload.contexts.map((context: any) => ({
        outgoingSceneId: context.outgoingSceneId, incomingSceneId: context.incomingSceneId,
        crops: context.crops.map((crop: any) => {
          const observe = (side: "outgoing" | "incoming", startSeconds: number, endSeconds: number) => {
            const wordId = context[`${side}WordId`];
            const group = crop.groups.find((item: any) => item.wordIds.includes(wordId));
            const characterProbabilities = Array(group.referenceText.replaceAll(" ", "").length).fill(.99);
            if (side === "incoming") characterProbabilities[2] = .1;
            return { wordId, referenceText: group.referenceText, startSeconds, endSeconds,
              originalSupport: { startSeconds, endSeconds }, intersectedSupport: { startSeconds, endSeconds }, characterProbabilities };
          };
          return { paddingSeconds: crop.paddingSeconds, outgoing: observe("outgoing", 2.03, 2.28), incoming: observe("incoming", 2.96, 3.4) };
        }),
      }));
      const data = { status: "verified", runtime: sceneSpeechEdgeRuntime, boundaries };
      await writeFile(join(request.outputDirectory, "evidence.json"), JSON.stringify(data));
      return { status: "exited", exitCode: 0, stderr: "", stdout: JSON.stringify({ schemaVersion: 1,
        requestId: request.requestId, status: "completed", outputFile: "evidence.json", data }) };
    } } },
  });

  const request = { projectId: fixture.projectId };
  const result = await runtime.timeline.generate({ ...request, nonSpeech: [] });
  assert.equal(result.status, "generated", JSON.stringify(result));
  if (result.status !== "generated" || result.timeline.pacing?.schemaVersion !== 5) throw new Error("Expected V5 generation");
  const plan = result.timeline.pacing;
  const outcomes = plan.boundaries.map(boundary => boundary.recovery.outcome);
  assert.equal(outcomes.filter(outcome => outcome === "pause-omitted").length, 1);
  assert.equal(outcomes.filter(outcome => outcome === "automatic").length, 10);
  for (const sourceRef of new Set(plan.sourceRanges.map(range => range.sourceAudioArtifactRef))) {
    const pieces = await Promise.all(plan.sourceRanges.filter(range => range.sourceAudioArtifactRef === sourceRef)
      .map(async range => (await readFile(join(projectPath, range.derivedMedia!.artifactRef))).subarray(44)));
    assert.deepEqual(Buffer.concat(pieces), (await readFile(join(projectPath, sourceRef))).subarray(44));
  }

  const activePath = join(projectPath, "artifacts/production-timeline/active.json");
  const active = await readFile(activePath);
  const blocked = await runtime.timeline.generate({ ...request, nonSpeech: [{ kind: "pause", spanId: "specific-editorial-beat",
    afterSceneId: "scene-1", reason: "Editorial beat", durationSeconds: .5 }] });
  assert.equal(blocked.status, "blocked");
  if (blocked.status !== "blocked") throw new Error("Expected placement blocker");
  assert.equal(blocked.issues[0].code, "invalid-span-order");
  assert.equal(blocked.issues[0].spanId, "specific-editorial-beat");
  assert.match(blocked.issues[0].message, /scene-1 and scene-2/);
  assert.deepEqual(await readFile(activePath), active);

  const beforeReads = modelCalls;
  await fixture.restart();
  const readiness = await fixture.dependencies.timeline.readiness({ projectId: fixture.projectId });
  assert.equal(readiness.status, "ready", JSON.stringify(readiness));
  const project = { projectId: fixture.projectId, projectPath, client: fixture.client, runtime: () => fixture.dependencies } as unknown as Parameters<typeof prepareRequest>[0];
  const task = await prepareRequest(project);
  const { current } = await recordAllGraphics(projectPath, task.requestPath);
  await structuralPackage(project, current);
  const sealed = await seal(projectPath);
  const imported = await fixture.client.importProductionPackage(fixture.projectId, { taskId: task.request.taskId,
    outputRefs: ["render-package/manifest.json", "render-package/report.md"] });
  assert.equal(imported.status, "imported", JSON.stringify(imported));
  const manifest = JSON.parse(await readFile(join(projectPath, "render-package/manifest.json"), "utf8"));
  const approved = await fixture.client.approveStage(fixture.projectId, { stage: "render_package", artifactVersion: sealed.packageVersion,
    artifactHash: manifest.packageHash, approver: "automated-runtime-fixture" });
  assert.equal(approved.status, "approved");
  const worker = await fixture.dependencies.renderer!.readPackageInspection!({ projectId: fixture.projectId }, { domainOnly: true });
  assert.equal(worker.packageReadiness?.status, "ready", JSON.stringify(worker));
  assert.equal(modelCalls, beforeReads);
  console.log(JSON.stringify({ status: "passed", outcomes, modelCalls, unchangedActiveAfterBlock: true,
    exactNativeSampleCoverage: true, workerPackageReadiness: "ready", frozenMembers: manifest.members.length }));
} finally {
  try { await runtime?.shutdown?.(); }
  finally { await fixture.cleanup(); }
}
