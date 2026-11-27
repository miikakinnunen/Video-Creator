/** Default startup lifecycle proof over real disposable production inputs.
 * Only external acoustic process output is controlled. Confirmation is an
 * automated transport fixture, not human listening or phoneme acceptance. */
import assert from "node:assert/strict";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { pacingShellFixture } from "../../../../tests/29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.js";
import { createLocalShellServerDependencies } from "../../../../src/backend/start.js";
import { createLocalShellServer } from "../../../../src/backend/server.js";
import { createShellApiClient } from "../../../../src/frontend/api-client.js";
import { boundaryReviewId } from "../../../../src/timeline/boundary-preview-reader.js";
import { sceneSpeechEdgeRuntime } from "../../../../src/timeline/scene-acoustic-boundaries.js";
import type { NarrationProcessExecutor } from "../../../../src/narration/narration-process.js";

const f = await pacingShellFixture();
let server: ReturnType<typeof createLocalShellServer> | undefined;
let workerCalls = 0;
let suspend = false;
let signalStarted!: () => void;
let signalSettled!: () => void;
const started = new Promise<void>(resolve => { signalStarted = resolve; });
const settled = new Promise<void>(resolve => { signalSettled = resolve; });
const executor: NarrationProcessExecutor = { async execute(input) {
  workerCalls++;
  if (suspend) {
    signalStarted();
    await new Promise<void>(resolve => {
      if (input.signal?.aborted) resolve();
      else input.signal?.addEventListener("abort", () => resolve(), { once: true });
    });
    signalSettled();
    return { status: "cancelled" };
  }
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
  const calls = [f.audioCalls, f.alignmentCalls];
  const loaded = await f.dependencies.workspace.loadProject({ projectId: f.projectId });
  assert.equal(loaded.status, "loaded");
  if (loaded.status !== "loaded") throw new Error("Missing disposable project");
  const root = loaded.snapshot.projectPath;
  const temporaryRoot = join(f.root, "review-workers");
  await mkdir(temporaryRoot);
  const before = await readFile(join(root, "artifacts/narration/active.json"));
  const boundaryId = boundaryReviewId({ outgoingSceneId: "scene-1", incomingSceneId: "scene-2" });
  async function connect() {
    const dependencies = createLocalShellServerDependencies({ workspaceRoot: f.root, speechEdgeOptions: { executor, temporaryRoot } });
    server = createLocalShellServer(dependencies);
    const address = await server.listen({ host: "127.0.0.1", port: 0 });
    return createShellApiClient({ baseUrl: address });
  }
  let client = await connect();
  const state = await client.readBoundaryReview(f.projectId, boundaryId);
  assert.equal(state.status, "ready");
  if (state.status !== "ready") throw new Error(JSON.stringify(state));
  assert.equal(state.candidates.length, 1, JSON.stringify(state.diagnostics));
  for (const previewId of [state.previews[0].original.previewId, state.previews[0].proposed.previewId]) {
    const audio = await client.readBoundaryAudio(f.projectId, boundaryId, { expectedBindingHash: state.binding.bindingHash, previewId });
    assert.equal(audio.status, "preview");
  }
  const saved = await client.confirmBoundaryReview(f.projectId, boundaryId, {
    expectedBindingHash: state.binding.bindingHash, expectedRevision: 0, candidateId: state.candidates[0].candidateId,
    previewPairId: state.previews[0].previewPairId, listeningConfirmed: true, actor: "automated-transport-fixture",
    note: "Simulated confirmation on synthetic PCM for runtime wiring proof; no human listening claim." });
  assert.equal(saved.status, "saved");
  if (saved.status !== "saved") throw new Error(JSON.stringify(saved));
  await server!.close(); client = await connect();
  const restarted = await client.readBoundaryReview(f.projectId, boundaryId);
  assert.equal(restarted.status, "ready");
  if (restarted.status !== "ready") throw new Error(JSON.stringify(restarted));
  assert.equal(restarted.revision, 1); assert.equal(restarted.decisions[0].state, "saved");
  const revoked = await client.revokeBoundaryReview(f.projectId, boundaryId, { expectedBindingHash: restarted.binding.bindingHash,
    expectedRevision: 1, decisionId: saved.decision.decisionId, actor: "automated-transport-fixture", reason: "Withdraw simulated transport decision." });
  assert.equal(revoked.status, "revoked");
  const reviewPath = join(root, "artifacts/production-timeline/boundary-reviews.json");
  const reviewBytes = await readFile(reviewPath);
  suspend = true;
  const controller = new AbortController();
  const pending = client.readBoundaryReview(f.projectId, boundaryId, { signal: controller.signal });
  // Attach a rejection handler before intentionally aborting the socket.
  const cancelled = pending.then(() => false, error => error instanceof Error && error.name === "AbortError");
  const within = async (work: Promise<unknown>) => {
    let timer: ReturnType<typeof setTimeout>;
    try { await Promise.race([work, new Promise((_, reject) => { timer = setTimeout(() => reject(new Error("Cancellation did not settle")), 10_000); })]); }
    finally { clearTimeout(timer!); }
  };
  await within(started); controller.abort(); await within(settled);
  assert.equal(await cancelled, true);
  const cleanupDeadline = Date.now() + 10_000;
  while ((await readdir(temporaryRoot)).length && Date.now() < cleanupDeadline) await new Promise(resolve => setTimeout(resolve, 20));
  assert.deepEqual(await readdir(temporaryRoot), []);
  assert.deepEqual(await readFile(reviewPath), reviewBytes);
  assert.deepEqual(await readFile(join(root, "artifacts/narration/active.json")), before);
  assert.deepEqual([f.audioCalls, f.alignmentCalls], calls);
  console.log(JSON.stringify({ status: "passed", initialRevision: 0, savedRevision: 1, revokedRevision: 2,
    previewKinds: ["original", "proposed"], restartedDecision: "saved", workerCalls,
    sourceNarrationUnchanged: true, speechCallsUnchanged: true, socketCancellationSettled: true, workerTemporaryRootEmpty: true,
    limitation: "Real default domain/native/storage/HTTP/client wiring; controlled external model output and simulated confirmation, no human listening or successor." }));
} finally {
  await server?.close();
  await f.cleanup();
}
