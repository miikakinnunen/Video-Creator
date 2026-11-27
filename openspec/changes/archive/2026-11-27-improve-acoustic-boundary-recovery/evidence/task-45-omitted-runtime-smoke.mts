/** Default generation, registered audio and package readiness with a mixed
 * automatic/omitted plan. Acoustic measurements use a controlled executor. */
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { createReviewablePacingRuntime } from "../../../../tests/35_improve-acoustic-boundary-recovery/fixtures/reviewable-pacing-runtime.js";
import { pacingShellFixture } from "../../../../tests/29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.js";
import { prepareRequest, recordAllGraphics, seal, structuralPackage } from "../../../../tests/23_repair-render-package-input-preparation/helpers/persisted-package.js";

const fixture = await pacingShellFixture({ reviewableBoundary: true, generatedGraphics: true });
let runtime: Awaited<ReturnType<typeof createReviewablePacingRuntime>>["runtime"] | undefined;
try {
  await fixture.client.generateNarration(fixture.projectId);
  await fixture.client.generateSubtitleTiming(fixture.projectId);
  await fixture.client.exportSubtitles(fixture.projectId);
  const loaded = await fixture.dependencies.workspace.loadProject({ projectId: fixture.projectId });
  if (loaded.status !== "loaded") throw new Error("Disposable project unavailable");
  const projectPath = loaded.snapshot.projectPath;
  const reviewRuntime = await createReviewablePacingRuntime(fixture.root);
  runtime = reviewRuntime.runtime;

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
  assert.deepEqual(blocked.issues[0].boundarySceneIds, ["scene-1", "scene-2"]);
  assert.deepEqual(await readFile(activePath), active);

  const beforeReads = reviewRuntime.modelCalls();
  await fixture.restart();
  const readiness = await fixture.dependencies.timeline.readiness({ projectId: fixture.projectId });
  assert.equal(readiness.status, "ready", JSON.stringify(readiness));
  const omission = plan.boundaries.find(boundary => boundary.recovery.outcome === "pause-omitted")!.recovery;
  assert.equal(omission.outcome === "pause-omitted" && omission.reason, "review-unconfirmed");
  const narration = await fixture.client.readNarrationPreview(fixture.projectId);
  assert.equal(narration.status, "ready");
  assert.deepEqual(narration.stage?.pacing?.reviewTransitions, [{ boundaryId: omission.boundaryId,
    bindingHash: omission.binding.bindingHash, outgoing: omission.binding.outgoing, incoming: omission.binding.incoming }]);
  const presentedOutcomes = narration.stage?.pacing?.boundaryOutcomes;
  assert.equal(presentedOutcomes?.length, plan.boundaries.length);
  for (const { recovery } of plan.boundaries) {
    const projected = presentedOutcomes?.find(outcome => outcome.boundaryId === recovery.boundaryId);
    assert.equal(projected?.outcome, recovery.outcome);
    assert.equal(projected?.targetSilenceSeconds, recovery.targetSilenceSeconds);
    assert.equal(projected?.bindingHash, recovery.binding.bindingHash);
    if (recovery.outcome === "pause-omitted") {
      assert.equal(projected?.outcome === "pause-omitted" && projected.reason, recovery.reason);
      assert.equal(projected?.addedSilenceSeconds, 0);
      assert.equal(Object.hasOwn(projected!, "naturalSilenceSeconds"), false);
    } else {
      const rate = recovery.binding.sources.find(source => source.segmentId === recovery.evidence.decision.candidate.insertion.segmentId)!.sampleRate;
      assert.equal(projected?.outcome !== "pause-omitted" && projected?.naturalSilenceSeconds, recovery.existingSilenceSeconds);
      assert.equal(projected?.addedSilenceSeconds, recovery.insertedFrames / rate);
    }
  }
  assert.ok(narration.stage?.lastExportedAt);
  assert.equal(narration.stage?.recommendedNextAction, "prepare-package");
  const narrationReviewTransitions = narration.stage?.pacing?.reviewTransitions?.length;
  assert.equal(reviewRuntime.modelCalls(), beforeReads);
  if (process.argv.includes("--narration-review")) {
    console.log(JSON.stringify({ status: "passed", narrationReviewTransitions, boundaryOutcomes: presentedOutcomes?.length, nextAction: narration.stage?.recommendedNextAction,
      modelCallsDuringRead: reviewRuntime.modelCalls() - beforeReads }));
  } else {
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
    assert.equal(reviewRuntime.modelCalls(), beforeReads);
    console.log(JSON.stringify({ status: "passed", outcomes, modelCalls: reviewRuntime.modelCalls(), unchangedActiveAfterBlock: true,
      exactNativeSampleCoverage: true, workerPackageReadiness: "ready", frozenMembers: manifest.members.length,
      narrationReviewTransitions }));
  }
} finally {
  try { await runtime?.shutdown?.(); }
  finally { await fixture.cleanup(); }
}
