import { afterEach, describe, expect, it } from "vitest";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import * as api from "../../src/index.js";
import { createLocalShellServer } from "../../src/backend/server.js";
import { createLocalShellServerDependencies } from "../../src/backend/start.js";
import { createShellApiClient } from "../../src/frontend/api-client.js";
import { createNativeReviewFixture } from "./fixtures/native-review-fixture.js";
import { createBoundaryReviewService } from "../../src/timeline/boundary-review-service.js";
import { createBoundaryReviewStorage } from "../../src/timeline/boundary-review-storage.js";
import { pacingShellFixture } from "../29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.js";
import { boundaryReviewId } from "../../src/timeline/boundary-preview-reader.js";
import { createProductionInspectionReaders } from "../../src/render/production-inspection-readers.js";
import { createProductionRenderToolAdapters } from "../../src/render/production-render-tool-adapters.js";
import { boundaryReviewDocumentPath } from "../../src/shared/boundary-review-contracts.js";
import { hashText } from "../../src/schemas/manifest-serialization.js";
import { canonicalIdentity } from "../../src/visual-materialization/scene-image-authority.js";
import { narrationSpeechTimingPath } from "../../src/narration/narration-subtitle-service.js";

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
  it("routes persisted old numeric timing through cache-safe subtitle generation after restart", async () => {
    const f = await pacingShellFixture({ numeric: true });
    cleanups.push(f.cleanup);
    await f.client.generateNarration(f.projectId);
    await f.client.generateSubtitleTiming(f.projectId);
    await f.client.exportSubtitles(f.projectId);
    const loaded = await f.dependencies.workspace.loadProject({ projectId: f.projectId });
    if (loaded.status !== "loaded") throw new Error("Expected the disposable project");
    const { projectPath } = loaded.snapshot;
    const path = join(projectPath, narrationSpeechTimingPath);
    const rawPath = join(projectPath, "artifacts/narration/speech-alignment-raw.json");
    expect(JSON.parse(await readFile(path, "utf8")).reconciliation).toMatchObject({ schemaVersion: 3 });
    const raw = await readFile(rawPath);
    await writeFile(path, raw);
    await f.restart();
    const before = [f.audioCalls, f.alignmentCalls];
    const preview = await f.client.readNarrationPreview(f.projectId);
    expect(preview.stage).toMatchObject({ recommendedNextAction: "generate-timing", timing: { status: "stale" },
      issues: expect.arrayContaining([expect.objectContaining({ code: "missing-timing", alignmentRecovery: "reuse-current" })]),
      readiness: { status: "stale", subtitleExportRefs: [] } });
    expect(preview.stage?.artifacts.find(artifact => artifact.kind === "subtitle-srt")?.current).toBe(false);
    const obsolete = JSON.parse(raw.toString("utf8"));
    obsolete.segments[0].inputAudioHash = `sha256:${"0".repeat(64)}`;
    await writeFile(rawPath, JSON.stringify(obsolete));
    const blocked = await f.client.readNarrationPreview(f.projectId);
    expect(blocked.stage?.issues.some(issue => issue.alignmentRecovery === "reuse-current")).toBe(false);
    await expect(f.client.generateSubtitleTiming(f.projectId, { alignmentMode: "reuse-current" })).rejects.toMatchObject({ statusCode: 409 });
    expect(await readFile(path)).toEqual(raw);
    await writeFile(rawPath, raw);
    expect(await f.client.generateSubtitleTiming(f.projectId, { alignmentMode: "reuse-current" })).toMatchObject({
      status: "succeeded", stage: { recommendedNextAction: "export-subtitles", timing: { status: "current" } } });
    expect(JSON.parse(await readFile(path, "utf8")).reconciliation).toMatchObject({ schemaVersion: 3 });
    expect(await readFile(rawPath)).toEqual(raw);
    expect([f.audioCalls, f.alignmentCalls]).toEqual(before);
  }, 30_000);

  it("rejects malformed or caller-owned coordinates through the registered route family", async () => {
    const f = await fixture();
    for (const request of [
      { method: "GET" as const, url: `${f.route}/review?path=secret.wav` },
      { method: "GET" as const, url: `${f.route}/audio?previewId=unknown&expectedBindingHash=unknown&start=0` },
      { method: "POST" as const, url: `${f.route}/review`, payload: { force: true } },
      { method: "DELETE" as const, url: `${f.route}/review`, payload: { path: "secret.wav" } },
      { method: "POST" as const, url: `${f.route}/review`, payload: "{", headers: { "content-type": "application/json" } },
    ]) {
      const response = await f.server.inject(request);
      expect(response.statusCode).toBe(400);
      expect(response.json()).toMatchObject({ status: "blocked", reason: "invalid-request" });
    }
    expect((await f.server.inject("/api/projects/unknown/narration/boundaries/unknown/review")).statusCode).toBe(404);
    const state = await f.service.readBoundaryReview({ projectId: "p", boundaryId: f.boundaryId });
    if (state.status !== "ready") throw new Error("Expected current native review");
    const response = await f.server.inject({ method: "POST", url: `${f.route}/review`, payload: {
      expectedBindingHash: `sha256:${"0".repeat(64)}`, expectedRevision: 0, candidateId: state.candidates[0].candidateId,
      previewPairId: state.previews[0].previewPairId, listeningConfirmed: true, actor: "operator", note: "Stale-source request." } });
    expect(response.statusCode).toBe(409);
    expect(response.json()).toMatchObject({ status: "blocked", reason: "conflict" });
    expect(await f.service.readBoundaryReview({ projectId: "p", boundaryId: f.boundaryId })).toMatchObject({ revision: 0, history: [] });
  });
  it("constructs independent saved-review inspection readers without calling tools or speech providers", async () => {
    const f = await pacingShellFixture(); cleanups.push(f.cleanup);
    const unexpected = async (): Promise<never> => { throw new Error("Saved-review reads must not invoke tools"); };
    const readers = createProductionInspectionReaders({ workspaceRoot: f.root, speechEdgeOptions: { executable: "/missing/python", modelDirectory: "/missing/model" } },
      createProductionRenderToolAdapters({ repositoryRoot: process.cwd(), resolveProjectPath: unexpected, browserCandidates: () => [],
        pathExists: unexpected, run: unexpected, availableDiskBytes: unexpected, minimumDiskBytes: 0 }));
    expect(readers).toHaveProperty("boundaryReviewDocuments");
    const reader = readers.boundaryReviewDocuments;
    expect(Object.keys(reader)).toEqual(["read"]);
    expect(await reader.read(f.projectId)).toEqual({ status: "read", document: undefined, documentBytesHash: undefined });
    const project = await f.dependencies.workspace.loadProject({ projectId: f.projectId });
    if (project.status !== "loaded") throw new Error("Expected disposable project");
    const path = join(project.snapshot.projectPath, boundaryReviewDocumentPath);
    const base = { schemaVersion: 2, projectId: f.projectId, revision: 0, history: [] };
    const document = { ...base, hash: hashText(canonicalIdentity(base)) };
    await mkdir(dirname(path), { recursive: true }); await writeFile(path, JSON.stringify(document));
    const first = await reader.read(f.projectId);
    await writeFile(path, JSON.stringify(document) + "\n");
    const last = await reader.read(f.projectId);
    expect(last).toMatchObject({ status: "read", document });
    if (first.status !== "read" || last.status !== "read") throw new Error("Expected current saved authority");
    expect(first.documentBytesHash).not.toBe(last.documentBytesHash);
    expect([f.audioCalls, f.alignmentCalls]).toEqual([0, 0]);
  });
  it("reaches default source and pinned-provider setup checks across restart without generating speech", async () => {
    const f = await pacingShellFixture({ speechEdgeModelDirectory: "/nonexistent/acoustic-review-model" });
    cleanups.push(f.cleanup);
    const boundaryId = boundaryReviewId({ outgoingSceneId: "scene-1", incomingSceneId: "scene-2" });
    // No injected review service: the production startup owns every review seam.
    const server = createLocalShellServer(f.dependencies);
    cleanups.push(() => server.close());
    expect((await server.inject("/api/projects/unknown/narration/boundaries/unknown/review")).statusCode).toBe(404);
    await f.client.generateNarration(f.projectId);
    await f.client.generateSubtitleTiming(f.projectId);
    await f.client.exportSubtitles(f.projectId);
    const before = [f.audioCalls, f.alignmentCalls];
    for (let pass = 0; pass < 2; pass++) {
      if (pass) await f.restart();
      await expect(f.client.readBoundaryReview(f.projectId, boundaryId)).rejects.toMatchObject({ statusCode: 503,
        payload: { status: "blocked", reason: "unavailable", issues: [expect.objectContaining({ code: "runtime-unavailable", message: expect.stringContaining("Pinned acoustic model is unavailable") })] } });
      await expect(f.client.readBoundaryReview(f.projectId, "unknown")).rejects.toMatchObject({ statusCode: 404, payload: { status: "blocked", reason: "not-found" } });
    }
    expect([f.audioCalls, f.alignmentCalls]).toEqual(before);
    expect(await api.runBoundaryReviewCommand({ command: "read", service: f.dependencies.timeline,
      projectId: f.projectId, boundaryId })).toMatchObject({ ok: false, data: { status: "blocked", reason: "unavailable" } });
  }, 30_000);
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
