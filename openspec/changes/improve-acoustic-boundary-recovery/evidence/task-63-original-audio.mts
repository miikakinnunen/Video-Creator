/** Verify the actual transition through default startup on a hash-bound copy.
 * Keep the explicitly allocated workspace and WAVs for independent listening. */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, open, readFile, realpath, writeFile } from "node:fs/promises";
import { join, relative } from "node:path";
import { createLocalShellServerDependencies } from "../../../../src/backend/start.js";
import { inspectPcmWave, pcmWaveHeader, readPcmBytes } from "../../../../src/filesystem/pcm-wave.js";
import { boundaryReviewId } from "../../../../src/timeline/boundary-preview-reader.js";
import { boundaryReviewDocumentPath } from "../../../../src/shared/boundary-review-contracts.js";

const record = JSON.parse(await readFile(new URL("./task-35-primary-measurements.json", import.meta.url), "utf8"));
const digest = (bytes: Uint8Array) => `sha256:${createHash("sha256").update(bytes).digest("hex")}`;
const root = await mkdtemp("/tmp/acoustic-task63-");
console.log(`Disposable listening workspace: ${root}`);
const workspaceRoot = join(root, "workspace");
const sourceRoot = await realpath(record.sourceManifest.sourceRoot);
const projectPath = join(workspaceRoot, "schr-dinger-s-cat-explained");
const files: { path: string; sha256: string; bytes: number }[] = record.sourceManifest.files;

for (const file of files) {
  const source = join(sourceRoot, file.path);
  assert.equal(relative(sourceRoot, await realpath(source)), file.path);
  const input = await readFile(source);
  assert.equal(input.length, file.bytes);
  assert.equal(digest(input), file.sha256, file.path);
  const destination = join(projectPath, file.path);
  await mkdir(join(destination, ".."), { recursive: true });
  await writeFile(destination, input, { flag: "wx" });
}

async function readWave(path: string) {
  const handle = await open(path, "r");
  try {
    const wave = await inspectPcmWave(handle);
    return { ...wave, pcm: await readPcmBytes(handle, wave.dataBytes, wave.dataOffset) };
  } finally {
    await handle.close();
  }
}

const boundary = { outgoingSceneId: "scene-1", incomingSceneId: "scene-2" };
const request = { projectId: "f93a2f73-d236-464e-ab56-6450b4687a11" };
const target = { ...request, boundaryId: boundaryReviewId(boundary) };
await mkdir(join(root, "workers"));
const runtime = createLocalShellServerDependencies({
  workspaceRoot,
  speechEdgeOptions: { temporaryRoot: join(root, "workers") }
});
try {
  const review = await runtime.timeline.readBoundaryReview(target);
  assert.equal(review.status, "ready", JSON.stringify(review));
  assert.equal(review.revision, 0);
  assert.equal(review.binding.outgoing.observedText, "looks.");
  assert.equal(review.binding.incoming.effectiveText, "Schrödinger");
  const previews = [];
  for (const pair of review.previews) {
    for (const descriptor of [pair.original, pair.proposed]) {
      const audio = await runtime.timeline.readBoundaryAudio({
        ...target, expectedBindingHash: review.binding.bindingHash, previewId: descriptor.previewId
      });
      assert.equal(audio.status, "preview", JSON.stringify(audio));
      assert.deepEqual(audio.preview, descriptor);
      const path = join(root, `${descriptor.kind}.wav`);
      await writeFile(path, audio.bytes, { flag: "wx" });
      previews.push({ path, hash: digest(audio.bytes), descriptor });
    }
  }

  const pair = review.previews[0];
  if (pair) {
    const source = await readWave(join(projectPath, record.source.audioArtifactRef));
    assert.equal(pair.original.ranges.length, 1);
    const [range] = pair.original.ranges;
    assert.equal(range.segmentId, pair.proposed.insertion.segmentId);
    const stride = source.channels * 2;
    const original = await readWave(join(root, "original.wav"));
    const proposed = await readWave(join(root, "proposed-pause.wav"));
    assert.deepEqual(original.pcm, source.pcm.subarray(range.startFrame * stride, range.endFrame * stride));
    const cut = (pair.proposed.insertion.frame - range.startFrame) * stride;
    assert.deepEqual(proposed.pcm, Buffer.concat([
      original.pcm.subarray(0, cut), Buffer.alloc(pair.proposed.insertedFrames * stride), original.pcm.subarray(cut)
    ]));
  }
  console.log(JSON.stringify({ candidates: review.candidates, diagnostics: review.diagnostics, previews }));

  const generated = await runtime.timeline.generate({ ...request, nonSpeech: [] });
  assert.equal(generated.status, "generated", JSON.stringify(generated));
  const { timeline } = generated;
  const plan = timeline.pacing;
  assert.equal(plan?.schemaVersion, 5);
  const primary = plan.boundaries.find(row => row.outgoingSceneId === boundary.outgoingSceneId &&
    row.incomingSceneId === boundary.incomingSceneId);
  assert.equal(primary?.recovery.outcome, "pause-omitted", JSON.stringify(primary));
  assert.equal(primary.recovery.insertedFrames, 0);
  assert.equal(primary.insertedSilenceId, undefined);
  assert.equal(plan.reviewAuthority, undefined);
  assert.equal((await runtime.timeline.readiness(request)).status, "ready");

  const ranges = plan.sourceRanges;
  const sourceProof = [];
  for (const ref of new Set(ranges.map(row => row.sourceAudioArtifactRef))) {
    const source = await readWave(join(projectPath, ref));
    const pieces = await Promise.all(ranges.filter(row => row.sourceAudioArtifactRef === ref).map(async row => {
      assert.ok(row.derivedMedia);
      const piece = await readWave(join(projectPath, row.derivedMedia.artifactRef));
      assert.equal(piece.channels, source.channels);
      assert.equal(piece.sampleRate, source.sampleRate);
      return piece.pcm;
    }));
    assert.deepEqual(Buffer.concat(pieces), source.pcm);
    sourceProof.push({ ref, frames: source.frames, pcmHash: digest(source.pcm) });
    if (ref === record.source.audioArtifactRef) {
      const { sourceStartFrame, sourceEndFrame } = record.excerpt;
      const excerpt = Buffer.concat(pieces).subarray(sourceStartFrame * source.channels * 2, sourceEndFrame * source.channels * 2);
      assert.equal(digest(excerpt), record.excerpt.pcmHash);
      await writeFile(join(root, "produced-omission.wav"),
        Buffer.concat([pcmWaveHeader(excerpt.length, source.sampleRate, source.channels), excerpt]));
    }
  }
  assert.equal(sourceProof.length, 6);
  await assert.rejects(readFile(join(projectPath, boundaryReviewDocumentPath)), { code: "ENOENT" });
  for (const file of files) assert.equal(digest(await readFile(join(sourceRoot, file.path))), file.sha256, file.path);
  const counts = Object.fromEntries(["automatic", "operator-reviewed", "pause-omitted"].map(outcome =>
    [outcome, plan.boundaries.filter(row => row.recovery.outcome === outcome).length]));
  const report = { root, target, review, previews, primary, sourceProof, outcomes: counts, originalFilesUnchanged: files.length };
  await writeFile(join(root, "report.json"), JSON.stringify(report, null, 2) + "\n");
  console.log(JSON.stringify({ primary, sourceProof, counts, originalFilesUnchanged: files.length }));
} finally {
  await runtime.shutdown?.();
}
