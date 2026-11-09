import { afterEach, describe, expect, it } from "vitest";
import { rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import * as api from "../../src/index.js";
import { createLocalShellServer } from "../../src/backend/server.js";
import { createLocalShellServerDependencies } from "../../src/backend/start.js";
import { createShellApiClient } from "../../src/frontend/api-client.js";
import { createNativeReviewFixture } from "./fixtures/native-review-fixture.js";
import { createBoundaryReviewService } from "../../src/timeline/boundary-review-service.js";
import { createBoundaryReviewStorage } from "../../src/timeline/boundary-review-storage.js";

const cleanups: (() => Promise<void>)[] = [];
afterEach(async () => { for (const cleanup of cleanups.splice(0).reverse()) await cleanup(); });
async function fixture(configured = true) {
  const f = await createNativeReviewFixture(true);
  cleanups.push(() => rm(f.root, { recursive: true, force: true }));
  await writeFile(join(f.root, "project.json"), JSON.stringify({ projectId: "p" }));
  let id = 0;
  const service = createBoundaryReviewService({ previewReader: f.reader,
    storage: createBoundaryReviewStorage({ resolveProject: async projectId => projectId === "p" ? f.root : undefined }),
    now: () => "2026-11-09T14:00:00.000Z", createId: () => `decision-${++id}` });
  const dependencies = createLocalShellServerDependencies({ workspaceRoot: f.root });
  const server = createLocalShellServer({ ...dependencies, boundaryReviews: configured ? service : undefined } as any);
  cleanups.push(() => server.close());
  const statuses: number[] = [];
  const client = createShellApiClient({ fetch: async (url, init) => {
    init?.signal?.throwIfAborted();
    const response = await server.inject({ method: (init?.method ?? "GET") as any, url,
      ...(init?.body ? { payload: String(init.body), headers: { "content-type": "application/json" } } : {}) });
    statuses.push(response.statusCode);
    return new Response(new Uint8Array(response.rawPayload), { status: response.statusCode, headers: response.headers as HeadersInit });
  } });
  return { ...f, service, server, client, statuses, route: `/api/projects/p/narration/boundaries/${encodeURIComponent(f.boundaryId)}` };
}

describe("public boundary review operations", () => {
  it("registers the typed route family with actionable unavailable recovery", async () => {
    const f = await fixture(false);
    const response = await f.server.inject(`${f.route}/review`);
    expect(response.statusCode).toBe(503);
    expect(response.json()).toMatchObject({ status: "blocked", reason: "unavailable" });
  });
  it("exports and dispatches typed commands without accepting unsupported operations", async () => {
    expect(api).toHaveProperty("runBoundaryReviewCommand");
    const command = (api as any).runBoundaryReviewCommand;
    expect(await command({ command: "unknown" })).toMatchObject({ ok: false, code: "boundary-review-invalid-command" });
    expect(await command({ command: "read", projectId: "p", boundaryId: "b" })).toMatchObject({ ok: false, code: "boundary-review-unavailable" });
    const f = await fixture();
    expect(await command({ command: "read", service: f.service, projectId: "p", boundaryId: f.boundaryId })).toMatchObject({ ok: true, code: "boundary-review-read", data: { status: "ready", revision: 0 } });
  });
  it("reads, plays both native previews, confirms, reloads and revokes through the real HTTP/client boundary", async () => {
    const f = await fixture(), client = f.client as any;
    expect(client).toHaveProperty("readBoundaryReview");
    const state = await client.readBoundaryReview("p", f.boundaryId);
    expect(state).toMatchObject({ status: "ready", revision: 0 });
    const pair = state.previews[0];
    for (const previewId of [pair.original.previewId, pair.proposed.previewId]) {
      const audio = await client.readBoundaryAudio("p", f.boundaryId, { expectedBindingHash: state.binding.bindingHash, previewId });
      expect(audio).toMatchObject({ status: "preview", projectId: "p", boundaryId: f.boundaryId, mimeType: "audio/wav", preview: { previewId } });
      expect(Buffer.from(audio.bytes).toString("ascii", 0, 4)).toBe("RIFF");
    }
    const saved = await client.confirmBoundaryReview("p", f.boundaryId, { expectedBindingHash: state.binding.bindingHash, expectedRevision: 0,
      candidateId: state.candidates[0].candidateId, previewPairId: pair.previewPairId, listeningConfirmed: true,
      actor: "operator", note: "Listened to both passages and the marked point." });
    expect(saved).toMatchObject({ status: "saved", revision: 1, nextAction: "generate-timeline" });
    expect(await client.readBoundaryReview("p", f.boundaryId)).toMatchObject({ status: "ready", revision: 1, decisions: [{ state: "saved" }] });
    expect(await client.revokeBoundaryReview("p", f.boundaryId, { expectedBindingHash: state.binding.bindingHash, expectedRevision: 1,
      decisionId: saved.decision.decisionId, actor: "operator", reason: "Withdraw review." })).toMatchObject({ status: "revoked", revision: 2 });
    expect(f.statuses.every(code => code === 200)).toBe(true);
  });
});
