/** Disposable default-startup/loopback/model reachability probe. Synthetic PCM
 * is a transport/native guard fixture, never a listening or phoneme label. */
import assert from "node:assert/strict";
import { pacingShellFixture } from "../../../../tests/29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.js";
import { createLocalShellServer } from "../../../../src/backend/server.js";
import { boundaryReviewId } from "../../../../src/timeline/boundary-preview-reader.js";
import { createShellApiClient } from "../../../../src/frontend/api-client.js";

const f = await pacingShellFixture();
const server = createLocalShellServer(f.dependencies);
try {
  await f.client.generateNarration(f.projectId);
  await f.client.generateSubtitleTiming(f.projectId);
  await f.client.exportSubtitles(f.projectId);
  const calls = [f.audioCalls, f.alignmentCalls];
  const url = await server.listen({ host: "127.0.0.1", port: 0 });
  const boundaryId = boundaryReviewId({ outgoingSceneId: "scene-1", incomingSceneId: "scene-2" });
  const response = await fetch(`${url}/api/projects/${encodeURIComponent(f.projectId)}/narration/boundaries/${encodeURIComponent(boundaryId)}/review`);
  const state = await response.json();
  assert.equal(response.status, 200, JSON.stringify(state));
  assert.equal(state.status, "ready", JSON.stringify(state));
  const client = createShellApiClient({ baseUrl: url });
  const loaded = await client.readBoundaryReview(f.projectId, boundaryId);
  assert.equal(loaded.status, "ready");
  assert.deepEqual([f.audioCalls, f.alignmentCalls], calls);
  console.log(JSON.stringify({ routeStatus: response.status, status: state.status,
    revision: state.revision, candidates: state.candidates.length,
    diagnostics: state.diagnostics.map((issue: { code: string }) => issue.code),
    model: state.binding.model, runtime: state.binding.runtime,
    speechCallsUnchanged: true, clientStatus: loaded.status,
    limitation: "Synthetic PCM; no human listening, accepted cut or produced successor." }));
} finally {
  await server.close();
  await f.cleanup();
}
