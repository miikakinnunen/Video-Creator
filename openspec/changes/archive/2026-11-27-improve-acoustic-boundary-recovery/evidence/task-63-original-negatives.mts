/** Verify an actual rejected cut and a changed-audio blocker on the probe's copy. */
import assert from "node:assert/strict";
import { readFile, realpath, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { createLocalShellServerDependencies } from "../../../../src/backend/start.js";
import { boundaryReviewId } from "../../../../src/timeline/boundary-preview-reader.js";
import { productionTimelineActivePath } from "../../../../src/timeline/index.js";

const root = resolve(process.argv[2]);
assert.match(root, /^\/tmp\/acoustic-task63-[a-zA-Z0-9]{6}$/);
assert.equal(await realpath(root), root);
const report = JSON.parse(await readFile(join(root, "report.json"), "utf8"));
assert.equal(report.root, root);
const workspaceRoot = join(root, "workspace");
const projectPath = join(workspaceRoot, "schr-dinger-s-cat-explained");
assert.equal(await realpath(projectPath), projectPath);
const activePath = join(projectPath, productionTimelineActivePath);
const before = await readFile(activePath);
const timeline = JSON.parse(before.toString("utf8"));
const unresolved = timeline.pacing.boundaries.find(row => row.recovery.reason === "detected-speech");
assert.ok(unresolved);
const { projectId } = report.target;
const runtime = createLocalShellServerDependencies({
  workspaceRoot,
  speechEdgeOptions: { temporaryRoot: join(root, "workers") }
});
try {
  const state = await runtime.timeline.readBoundaryReview({ projectId, boundaryId: boundaryReviewId(unresolved) });
  assert.equal(state.status, "ready", JSON.stringify(state));
  assert.equal(state.candidates.length, 0);
  assert.equal(state.previews.length, 0);
  assert.equal(unresolved.recovery.insertedFrames, 0);
  const sourcePath = join(projectPath, report.sourceProof[0].ref);
  assert.ok(sourcePath.startsWith(join(projectPath, "artifacts", "narration", "audio") + "/"));
  assert.equal(await realpath(sourcePath), sourcePath);
  const original = await readFile(sourcePath);
  const altered = Buffer.from(original);
  altered[altered.length - 1] ^= 1;
  try {
    await writeFile(sourcePath, altered);
    const blocked = await runtime.timeline.generate({ projectId, nonSpeech: [] });
    assert.equal(blocked.status, "blocked", JSON.stringify(blocked));
    assert.ok(blocked.issues.some(issue => issue.code === "numeric-choice-stale"), JSON.stringify(blocked.issues));
    assert.deepEqual(await readFile(activePath), before);
    console.log(JSON.stringify({ noCandidate: [unresolved.outgoingSceneId, unresolved.incomingSceneId],
      diagnostics: state.diagnostics.map(issue => issue.code), omitted: unresolved.recovery.reason,
      changedSource: blocked.issues.map(issue => issue.code), activeUnchanged: true }));
  } finally {
    await writeFile(sourcePath, original);
  }
  const readiness = await runtime.timeline.readiness({ projectId });
  assert.equal(readiness.status, "ready", JSON.stringify(readiness));
} finally {
  await runtime.shutdown?.();
}
