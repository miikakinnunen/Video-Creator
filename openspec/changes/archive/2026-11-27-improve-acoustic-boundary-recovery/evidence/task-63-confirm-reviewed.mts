/** Confirm the recorded preview pair only after the listener authorizes the write. */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { open, readFile, realpath } from "node:fs/promises";
import { join, resolve } from "node:path";
import { createLocalShellServerDependencies } from "../../../../src/backend/start.js";
import { inspectPcmWave, readPcmBytes } from "../../../../src/filesystem/pcm-wave.js";
import { boundaryReviewDocumentPath } from "../../../../src/shared/boundary-review-contracts.js";
import { productionTimelineActivePath } from "../../../../src/timeline/index.js";

const root = resolve(process.argv[2]);
const note = process.argv[3];
assert.match(root, /^\/tmp\/acoustic-task63-[a-zA-Z0-9]{6}$/);
assert.equal(await realpath(root), root);
assert.ok(note?.trim(), "Supply the operator's authorized listening note.");
const workspaceRoot = join(root, "workspace");
const projectPath = join(workspaceRoot, "schr-dinger-s-cat-explained");
assert.equal(await realpath(projectPath), projectPath);
const report = JSON.parse(await readFile(join(root, "report.json"), "utf8"));
assert.equal(report.root, root);
assert.equal(report.review.revision, 0);
assert.equal(report.review.candidates.length, 1);
assert.equal(report.review.previews.length, 1);
const [candidate] = report.review.candidates;
const [pair] = report.review.previews;
const digest = (bytes: Uint8Array) => `sha256:${createHash("sha256").update(bytes).digest("hex")}`;
const listenedHashes = [
  "sha256:e07ab715a2487c978d578aa2267d866891f19621ad12289b87d0c2173917fee8",
  "sha256:3940cd369408d0e2ac6328464c89e88d356a64bb3d62e5626a40e5bcbabfe614"
];
for (const [index, name] of ["original.wav", "proposed-pause.wav"].entries()) {
  assert.equal(digest(await readFile(join(root, name))), listenedHashes[index]);
  assert.equal(report.previews[index].hash, listenedHashes[index]);
}
const activePath = join(projectPath, productionTimelineActivePath);
const reviewPath = join(projectPath, boundaryReviewDocumentPath);
const before = await readFile(activePath);
const { projectId, boundaryId } = report.target;
const request = { projectId };
const initial = createLocalShellServerDependencies({ workspaceRoot, speechEdgeOptions: { temporaryRoot: join(root, "workers") } });
let decisionId: string;
try {
  const stored = await initial.timeline.confirmBoundaryReview({
    projectId, boundaryId,
    expectedBindingHash: report.review.binding.bindingHash,
    expectedRevision: 0,
    candidateId: candidate.candidateId,
    previewPairId: pair.previewPairId,
    listeningConfirmed: true,
    actor: "local-operator",
    note
  });
  assert.equal(stored.status, "saved", JSON.stringify(stored));
  assert.equal(stored.revision, 1);
  assert.equal(stored.decision.action, "confirm");
  assert.equal(stored.decision.provenance, "operator-listening");
  assert.equal(stored.decision.previews.previewPairId, pair.previewPairId);
  assert.deepEqual([...stored.decision.judgment.modelUncertainty].sort(), ["lexical-confidence", "model-anchors", "model-endpoints"]);
  assert.deepEqual(await readFile(activePath), before);
  decisionId = stored.decision.decisionId;
  console.log(JSON.stringify({ saved: true, revision: stored.revision, decisionId,
    judgment: stored.decision.judgment, activeUnchanged: true }));
} finally { await initial.shutdown?.(); }

async function readWave(artifactRef: string) {
  const handle = await open(join(projectPath, artifactRef), "r");
  try {
    const wave = await inspectPcmWave(handle);
    return { ...wave, pcm: await readPcmBytes(handle, wave.dataBytes, wave.dataOffset) };
  } finally { await handle.close(); }
}

const restarted = createLocalShellServerDependencies({ workspaceRoot, speechEdgeOptions: { temporaryRoot: join(root, "workers") } });
try {
  const generated = await restarted.timeline.generate({ ...request, nonSpeech: [] });
  assert.equal(generated.status, "generated", JSON.stringify(generated));
  const plan = generated.timeline.pacing;
  assert.equal(plan?.schemaVersion, 5);
  const primary = plan.boundaries.find(row => row.recovery.boundaryId === boundaryId);
  assert.equal(primary?.recovery.outcome, "operator-reviewed", JSON.stringify(primary));
  const { recovery } = primary;
  const decision = recovery.evidence.decision;
  assert.equal(decision.method, "operator-reviewed");
  assert.equal(decision.decisionId, decisionId);
  assert.equal(decision.reviewRevision, 1);
  assert.equal(decision.previewPairId, pair.previewPairId);
  assert.equal(recovery.insertedFrames, pair.proposed.insertedFrames);
  assert.equal(recovery.evidence.crops.length, 2);
  for (const crop of recovery.evidence.crops) {
    assert.equal(crop.outgoing.endpointSupport, undefined);
    assert.equal(crop.incoming.endpointSupport, undefined);
    assert.deepEqual(crop.anchors, []);
  }
  const silence = plan.insertedSilences.find(row => row.silenceId === primary.insertedSilenceId);
  assert.equal(silence?.frameCount, pair.proposed.insertedFrames);
  const beforeSilence = plan.sourceRanges.find(range => range.rangeId === silence?.afterRangeId);
  assert.equal(beforeSilence?.segmentId, pair.proposed.insertion.segmentId);
  assert.equal(beforeSilence.sourceEndFrame, pair.proposed.insertion.frame);
  const reportSources = new Map(report.sourceProof.map(row => [row.ref, row.pcmHash]));
  for (const ref of new Set(plan.sourceRanges.map(range => range.sourceAudioArtifactRef))) {
    const source = await readWave(ref);
    assert.equal(digest(source.pcm), reportSources.get(ref));
    const pieces = await Promise.all(plan.sourceRanges.filter(range => range.sourceAudioArtifactRef === ref)
      .map(async range => {
        assert.ok(range.derivedMedia);
        const piece = await readWave(range.derivedMedia.artifactRef);
        assert.equal(piece.channels, source.channels);
        assert.equal(piece.sampleRate, source.sampleRate);
        return piece.pcm;
      }));
    assert.deepEqual(Buffer.concat(pieces), source.pcm);
    reportSources.delete(ref);
  }
  assert.equal(reportSources.size, 0);
  assert.equal(plan.reviewAuthority?.documentBytesHash, digest(await readFile(reviewPath)));
  const readiness = await restarted.timeline.readiness(request);
  assert.equal(readiness.status, "ready", JSON.stringify(readiness));
  const outcomes = Object.fromEntries(["automatic", "operator-reviewed", "pause-omitted"].map(outcome =>
    [outcome, plan.boundaries.filter(row => row.recovery.outcome === outcome).length]));
  console.log(JSON.stringify({ decisionId, outcomes, insertedFrames: recovery.insertedFrames,
    durationSeconds: generated.timeline.coverage.totalDurationSeconds, sampleRetention: true,
    readiness: readiness.status }));
} finally { await restarted.shutdown?.(); }
