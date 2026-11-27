/** Run the normal production chain on disposable known PCM. External acoustic
 * observations and listening confirmation are controlled workflow inputs. */
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { setTimeout } from "node:timers/promises";
import { promisify } from "node:util";
import { reconcileScriptSpeechTiming, resolveReconciledSpeechTiming } from "../../../../src/narration/script-word-reconciliation.js";
import { generateSubtitleExportBundle } from "../../../../src/narration/subtitle-export-bundle.js";
import { boundaryReviewDocumentPath } from "../../../../src/shared/boundary-review-contracts.js";
import { boundaryReviewId } from "../../../../src/timeline/boundary-preview-reader.js";
import { productionTimelineActivePath } from "../../../../src/timeline/index.js";
import { createPacingFixture } from "../../../../tests/29_add-natural-scene-pauses/fixtures/pacing-fixtures.js";
import { pacingShellFixture } from "../../../../tests/29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.js";
import { prepareRequest, recordAllGraphics, seal, structuralPackage } from "../../../../tests/23_repair-render-package-input-preparation/helpers/persisted-package.js";
import { createReviewablePacingRuntime } from "../../../../tests/35_improve-acoustic-boundary-recovery/fixtures/reviewable-pacing-runtime.js";

const fixture = await pacingShellFixture({
  substituteWord: true, numeric: true, numericAtEnd: true, generatedGraphics: true,
  reviewableSegmentIds: ["script-hook", "script-context"]
});
const runtimes: Awaited<ReturnType<typeof createReviewablePacingRuntime>>[] = [];
const { projectId, client } = fixture;
const request = { projectId };
const isBusy = (issues: readonly { readonly code: string }[] | undefined) =>
  issues?.some(issue => issue.code === "inspection-busy") === true;
async function afterInspectionCleanup<T>(run: () => Promise<T>, busy: (result: T) => boolean): Promise<T> {
  const deadline = Date.now() + 10_000;
  let result = await run();
  while (busy(result) && Date.now() < deadline) {
    await setTimeout(150);
    result = await run();
  }
  return result;
}
const beginRuntime = async () => {
  const graph = await createReviewablePacingRuntime(fixture.root);
  runtimes.push(graph);
  return graph.runtime;
};

try {
  assert.equal((await client.generateNarration(projectId)).status, "succeeded");
  assert.equal((await client.generateSubtitleTiming(projectId)).status, "succeeded");
  const loaded = await fixture.dependencies.workspace.loadProject(request);
  assert.equal(loaded.status, "loaded");
  const projectPath = loaded.snapshot.projectPath;
  const bytes = (ref: string) => readFile(join(projectPath, ref));
  const json = async (ref: string) => JSON.parse((await bytes(ref)).toString("utf8"));
  const rawPath = "artifacts/narration/speech-alignment-raw.json";
  const timingPath = "artifacts/narration/speech-timing.json";
  const rawBytes = await bytes(rawPath);
  const raw = JSON.parse(rawBytes.toString("utf8"));
  const approvedText = createPacingFixture().inputs.narration.segments[0].text.replace("pattern.", "twelve.");
  const legacyInput = { timing: raw, approvedSegments: raw.segments.map(({ segmentId }: { segmentId: string }) => ({ segmentId, text: approvedText })) };
  const legacy = reconcileScriptSpeechTiming(legacyInput);
  assert.equal(legacy.status, "resolved", JSON.stringify(legacy));
  assert.equal(legacy.timing.reconciliation?.algorithmVersion, 3);
  assert.equal(resolveReconciledSpeechTiming({ ...legacyInput, timing: legacy.timing }).status, "resolved");
  await writeFile(join(projectPath, timingPath), JSON.stringify(legacy.timing));
  await fixture.restart();
  const calls = [fixture.audioCalls, fixture.alignmentCalls];
  assert.equal((await client.generateSubtitleTiming(projectId, { alignmentMode: "reuse-current" })).status, "succeeded");
  assert.deepEqual([fixture.audioCalls, fixture.alignmentCalls], calls);
  assert.deepEqual(await bytes(rawPath), rawBytes);
  const timing = await json(timingPath);
  assert.equal(timing.reconciliation.schemaVersion, 3);
  assert.equal(timing.reconciliation.algorithmVersion, 4);
  assert.ok(timing.reconciliation.corrections.length > 0);
  assert.equal(timing.segments[0].phrases[0].words[2].text, "a");
  assert.equal((await client.exportSubtitles(projectId)).status, "succeeded");

  const inspectCaptions = async (richRef: string, srtRef: string, vttRef: string, duration: number) => {
    const rich = await json(richRef);
    assert.deepEqual(rich.reconciliation, timing.reconciliation);
    assert.match(rich.cues.map((cue: { text: string }) => cue.text).join(" "), /Light creates the bright/);
    const serialized = generateSubtitleExportBundle(rich.cues, { totalAudioDurationSeconds: duration });
    assert.equal(serialized.status, "generated");
    assert.equal((await bytes(srtRef)).toString("utf8"), serialized.srt);
    assert.equal((await bytes(vttRef)).toString("utf8"), serialized.vtt);
    return rich.cues.length;
  };
  const totalSourceSeconds = timing.segments.reduce((seconds: number, segment: { durationSeconds: number }) => seconds + segment.durationSeconds, 0);
  const sourceCueCount = await inspectCaptions("artifacts/narration/subtitles.json",
    "artifacts/narration/subtitles.srt", "artifacts/narration/subtitles.vtt", totalSourceSeconds);
  console.log(JSON.stringify({ currentReconciliation: "3/4", legacyReplay: "2/3", sourceCueCount }));

  const generation = await beginRuntime();
  const boundaryId = boundaryReviewId({ outgoingSceneId: "scene-1", incomingSceneId: "scene-2" });
  const review = await generation.timeline.readBoundaryReview({ ...request, boundaryId });
  assert.equal(review.status, "ready", JSON.stringify(review));
  assert.equal(review.candidates.length, 1, JSON.stringify(review.diagnostics));
  for (const preview of [review.previews[0].original, review.previews[0].proposed]) {
    const audio = await generation.timeline.readBoundaryAudio({ ...request, boundaryId,
      expectedBindingHash: review.binding.bindingHash, previewId: preview.previewId });
    assert.equal(audio.status, "preview");
    assert.equal(Buffer.from(audio.bytes).toString("ascii", 0, 4), "RIFF");
  }
  const saved = await generation.timeline.confirmBoundaryReview({ ...request, boundaryId,
    expectedBindingHash: review.binding.bindingHash, expectedRevision: 0, candidateId: review.candidates[0].candidateId,
    previewPairId: review.previews[0].previewPairId, listeningConfirmed: true,
    actor: "automated-runtime-fixture", note: "Simulated listening confirmation on synthetic PCM for task 6.2." });
  assert.equal(saved.status, "saved", JSON.stringify(saved));
  await assert.rejects(bytes(productionTimelineActivePath), { code: "ENOENT" });
  const generated = await generation.timeline.generate({ ...request, nonSpeech: [] });
  assert.equal(generated.status, "generated", JSON.stringify(generated));
  const { timeline } = generated;
  const plan = timeline.pacing;
  assert.equal(plan?.schemaVersion, 5);
  const outcomes = plan.boundaries.map(row => row.recovery.outcome);
  assert.equal(outcomes.filter(outcome => outcome === "operator-reviewed").length, 1, JSON.stringify(plan.boundaries.map(row => row.recovery)));
  assert.equal(outcomes.filter(outcome => outcome === "pause-omitted").length, 1, JSON.stringify(outcomes));
  assert.equal(outcomes.filter(outcome => outcome === "automatic").length, 9, JSON.stringify(outcomes));
  for (const sourceRef of new Set(plan.sourceRanges.map(range => range.sourceAudioArtifactRef))) {
    const pieces = await Promise.all(plan.sourceRanges.filter(range => range.sourceAudioArtifactRef === sourceRef)
      .map(async (range) => (await bytes(range.derivedMedia!.artifactRef)).subarray(44)));
    assert.deepEqual(Buffer.concat(pieces), (await bytes(sourceRef)).subarray(44));
  }
  const captions = timeline.inputs.captions;
  const duration = timeline.coverage.totalDurationSeconds;
  const productionCueCount = await inspectCaptions(captions.richJsonArtifactRef, captions.srtArtifactRef,
    captions.vttArtifactRef, duration);
  console.log(JSON.stringify({ outcomes, productionCueCount, duration }));

  await generation.shutdown?.();
  await fixture.restart();
  assert.equal((await fixture.dependencies.timeline.readiness(request)).status, "ready");
  const project = { ...request, projectPath, client, runtime: () => fixture.dependencies } as unknown as Parameters<typeof prepareRequest>[0];
  const task = await prepareRequest(project);
  const { current } = await recordAllGraphics(projectPath, task.requestPath);
  await structuralPackage(project, current);
  const sealed = await seal(projectPath);
  const imported = await client.importProductionPackage(projectId, { taskId: task.request.taskId,
    outputRefs: ["render-package/manifest.json", "render-package/report.md"] });
  assert.equal(imported.status, "imported", JSON.stringify(imported));
  const manifest = await json("render-package/manifest.json");
  assert.deepEqual(await bytes(manifest.captions[0].path), await bytes(captions.vttArtifactRef));
  assert.equal((await client.approveStage(projectId, { stage: "render_package", artifactVersion: sealed.packageVersion,
    artifactHash: manifest.packageHash, approver: "automated-runtime-fixture" })).status, "approved");
  const frozen = await Promise.all(manifest.members.map(async ({ path }: { path: string }) => ({ path, content: await bytes(path) })));
  await fixture.restart();
  const readDirect = () => afterInspectionCleanup(() => client.readRenderPreflight(projectId),
    result => result.status === "blocked" && isBusy(result.blockingIssues));
  const direct = await readDirect();
  assert.equal(direct.status, "ready", JSON.stringify(direct));
  const combined = await afterInspectionCleanup(
    () => client.readProductionWorkflow(projectId, task.request.taskId, { includeRender: true }),
    result => isBusy(result.render?.preflight.data?.blockingIssues));
  const narrow = await afterInspectionCleanup(() => client.readProductionPackageReadiness(projectId, task.request.taskId),
    result => isBusy(result.render.preflight.data?.blockingIssues));
  assert.equal(combined.render?.preflight.state, "available", JSON.stringify(combined.render?.preflight));
  assert.equal(narrow.render.preflight.state, "available", JSON.stringify(narrow.render.preflight));
  console.log(JSON.stringify({ readyAfterRestart: [direct.status, combined.render?.preflight.state, narrow.render.preflight.state], frozen: frozen.length }));

  const active = await bytes(productionTimelineActivePath);
  const source = plan.sourceRanges[0].sourceAudioArtifactRef;
  for (const path of [source, boundaryReviewDocumentPath]) {
    const original = await bytes(path);
    const changed = path === source ? Buffer.from(original) : Buffer.concat([original, Buffer.from("\n")]);
    if (path === source) changed[changed.length - 1] ^= 1;
    await writeFile(join(projectPath, path), changed);
    try {
      const preflight = await readDirect();
      assert.equal(preflight.status, "blocked", JSON.stringify(preflight));
      assert.ok(preflight.blockingIssues.every(issue => !issue.code.startsWith("inspection-")), JSON.stringify(preflight));
      assert.deepEqual(await bytes(productionTimelineActivePath), active);
      assert.deepEqual(await bytes(path), changed);
    } finally {
      await writeFile(join(projectPath, path), original);
    }
  }
  console.log(JSON.stringify({ changedSourceAndReview: "blocked", activeTimelinePreserved: true }));

  const started = await afterInspectionCleanup(() => client.startRender(projectId),
    result => result.status === "blocked" && isBusy(result.issues));
  assert.equal(started.status, "started", JSON.stringify(started));
  console.log(JSON.stringify({ renderStarted: started.attempt.attemptId }));
  let status = await client.readRenderStatus(projectId);
  const deadline = Date.now() + 600_000;
  while (!["succeeded", "failed", "cancelled"].includes(status.status) && Date.now() < deadline) {
    await setTimeout(1_000);
    status = await client.readRenderStatus(projectId);
  }
  assert.equal(status.status, "succeeded", JSON.stringify({ status, logs: await client.readRenderLogs(projectId) }));
  const output = status.outputs[0];
  assert.ok(output?.sizeBytes && output.outputHash);
  const decoded = await promisify(execFile)("ffprobe", ["-v", "error", "-show_format", "-show_streams", "-of", "json", join(projectPath, output.artifactRef)]);
  const media = JSON.parse(decoded.stdout);
  assert.ok(media.streams.some((stream: { codec_type: string }) => stream.codec_type === "audio"));
  assert.ok(media.streams.some((stream: { codec_type: string }) => stream.codec_type === "video"));
  assert.ok(Math.abs(Number(media.format.duration) - duration) <= .15);
  console.log(JSON.stringify({ rendered: status.status, bytes: output.sizeBytes, sha: output.outputHash,
    codecs: media.streams.map((stream: { codec_name: string }) => stream.codec_name), seconds: media.format.duration }));

  const successor = await beginRuntime();
  const revoked = await successor.timeline.revokeBoundaryReview({ ...request, boundaryId, expectedBindingHash: review.binding.bindingHash,
    expectedRevision: saved.revision, decisionId: saved.decision.decisionId, actor: "automated-runtime-fixture", reason: "Withdrawal for currentness proof." });
  assert.equal(revoked.status, "revoked", JSON.stringify(revoked));
  assert.deepEqual(await bytes(productionTimelineActivePath), active);
  assert.equal((await successor.timeline.readiness(request)).status, "stale");
  const replaced = await successor.timeline.generate({ ...request, nonSpeech: [] });
  assert.equal(replaced.status, "generated", JSON.stringify(replaced));
  assert.equal(replaced.timeline.pacing?.schemaVersion, 5);
  const successorOutcomes = replaced.timeline.pacing.boundaries.map(row => row.recovery.outcome);
  assert.equal(successorOutcomes.filter(outcome => outcome === "pause-omitted").length, 2);
  const history = await json(boundaryReviewDocumentPath);
  assert.equal(history.history[0].decisionId, saved.decision.decisionId);
  assert.deepEqual(await bytes(rawPath), rawBytes);
  assert.deepEqual([fixture.audioCalls, fixture.alignmentCalls], calls);
  for (const { path, content } of frozen) assert.deepEqual(await bytes(path), content);
  console.log(JSON.stringify({ status: "passed", successorOutcomes, reviewRevision: history.revision, frozenMembersUnchanged: frozen.length }));
} finally {
  try { await Promise.all(runtimes.map(graph => graph.runtime.shutdown?.())); }
  finally { await fixture.cleanup(); }
}
