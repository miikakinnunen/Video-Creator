import { describe, expect, it } from "vitest";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { pacingShellFixture } from "../29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.js";
import { createLocalShellServer } from "../../src/backend/server.js";
import { createShellApiClient } from "../../src/frontend/api-client.js";
import * as publicApi from "../../src/index.js";
import type { NumericPronunciationMode, NumericSpeechReadState } from "../../src/narration/numeric-speech-service.js";

async function fixture() {
  const f = await pacingShellFixture({ numeric: true });
  let server = createLocalShellServer(f.dependencies);
  const responses: { status: number; type: string }[] = [];
  const client = createShellApiClient({ fetch: async (url, init) => {
    init?.signal?.throwIfAborted();
    const r = await server.inject({ method: (init?.method ?? "GET") as any, url,
      ...(init?.body ? { payload: String(init.body), headers: { "content-type": "application/json" } } : {}) });
    responses.push({ status: r.statusCode, type: String(r.headers["content-type"]) });
    return new Response(new Uint8Array(r.rawPayload), { status: r.statusCode, headers: r.headers as HeadersInit });
  } });
  const loaded = await f.dependencies.workspace.loadProject({ projectId: f.projectId });
  if (loaded.status !== "loaded") throw new Error("fixture project missing");
  return { ...f, client, responses, projectPath: loaded.snapshot.projectPath,
    get audioCalls() { return f.audioCalls; }, get alignmentCalls() { return f.alignmentCalls; },
    get dependencies() { return f.dependencies; }, get server() { return server; },
    async restart() { await server.close(); await f.restart(); server = createLocalShellServer(f.dependencies); },
    async cleanup() { await server.close(); await f.cleanup(); } };
}
function state(value: publicApi.ReadNumericSpeechResult): NumericSpeechReadState {
  expect(value.status, JSON.stringify(value)).toBe("ready");
  if (value.status !== "ready") throw new Error(JSON.stringify(value));
  return value;
}
function setInput(s: NumericSpeechReadState, mode: NumericPronunciationMode = "new-synthesis") {
  const e = s.expressions[0];
  return { expectedRevision: s.revision, expressionId: e.expression.expressionId, binding: e.bindings[mode]!, mode,
    customText: "twelve", actor: "operator", ...(mode === "existing-audio" ? { listeningConfirmed: true } : {}) };
}

describe("normal numeric speech operations", () => {
  it("keeps pronunciation decision identities unique when default startup saves again after restart", async () => {
    const f = await fixture();
    try {
      const { createLocalShellServerDependencies } = await import("../../src/backend/start.js");
      let runtime = createLocalShellServerDependencies({ workspaceRoot: f.root });
      const first = state(await runtime.numericSpeech.readNumericSpeech({ projectId: f.projectId }));
      const saved = await runtime.numericSpeech.setNumericPronunciation({ projectId: f.projectId, ...setInput(first) });
      expect(saved).toMatchObject({ status: "saved", revision: 1 });
      runtime = createLocalShellServerDependencies({ workspaceRoot: f.root });
      const restarted = state(await runtime.numericSpeech.readNumericSpeech({ projectId: f.projectId }));
      expect(restarted.history).toEqual(saved.status === "saved" ? saved.state.history : []);
      const secondEntry = restarted.expressions[1];
      const second = await runtime.numericSpeech.setNumericPronunciation({ projectId: f.projectId, ...setInput(restarted),
        expressionId: secondEntry.expression.expressionId, binding: secondEntry.bindings["new-synthesis"] });
      expect(second).toMatchObject({ status: "saved", revision: 2 });
      const final = state(await runtime.numericSpeech.readNumericSpeech({ projectId: f.projectId }));
      expect(final.history[0]).toEqual(restarted.history[0]);
      expect(new Set(final.history.map(d => d.decisionId)).size).toBe(2);
      expect(f.audioCalls).toBe(0); expect(f.alignmentCalls).toBe(0);
    } finally { await f.cleanup(); }
  });

  it("reports missing command adapters and unknown operations without apparent success", async () => {
    expect(await publicApi.runNumericSpeechCommand({ command: "read", projectId: "missing", service: undefined } as any)).toMatchObject({ ok: false, data: { status: "blocked", reason: "unavailable" } });
    expect(await publicApi.runNumericSpeechCommand({ command: "other", projectId: "missing" } as any)).toMatchObject({ ok: false, data: { status: "blocked", reason: "invalid-request" } });
  });
  it("reads before synthesis, persists/revokes through typed client and public commands across restart", async () => {
    const f = await fixture();
    try {
      const s = state(await f.client.readNumericSpeech(f.projectId));
      expect(s.expressions.length).toBeGreaterThan(0);
      expect(s.expressions[0].bindings["existing-audio"]).toBeUndefined();
      const request = setInput(s);
      expect(await f.client.setNumericPronunciation(f.projectId, request)).toMatchObject({ status: "saved", revision: 1, nextAction: "regenerate-audio" });
      await f.restart();
      const read = state(await f.client.readNumericSpeech(f.projectId));
      expect(read.history).toHaveLength(1);
      const command = publicApi.runNumericSpeechCommand;
      expect(await command({ command: "read", service: f.dependencies.numericSpeech, projectId: f.projectId })).toMatchObject({ ok: true, data: { revision: 1 } });
      expect(await f.client.revokeNumericPronunciation(f.projectId, { expectedRevision: 1,
        expressionId: request.expressionId, binding: read.decisions[0].revokeBinding!, actor: "operator", reason: "Use default" })).toMatchObject({ status: "revoked", revision: 2 });
      expect(await command({ command: "set", service: f.dependencies.numericSpeech, projectId: f.projectId,
        ...request, expectedRevision: 2 })).toMatchObject({ ok: true, data: { status: "saved", revision: 3 } });
      const latest = state(await f.client.readNumericSpeech(f.projectId));
      expect(await command({ command: "revoke", service: f.dependencies.numericSpeech, projectId: f.projectId,
        expectedRevision: 3, expressionId: request.expressionId, binding: latest.decisions[0].revokeBinding!, actor: "operator", reason: "Reset" })).toMatchObject({ ok: true, data: { status: "revoked", revision: 4 } });
      expect(f.audioCalls).toBe(0); expect(f.alignmentCalls).toBe(0);
    } finally { await f.cleanup(); }
  }, 30000);

  it("recovers legacy digit-only audio with real preview and cached refresh, then blocks revoked authority", async () => {
    const f = await fixture();
    try {
      await f.client.generateNarration(f.projectId); await f.client.generateSubtitleTiming(f.projectId); await f.client.exportSubtitles(f.projectId);
      const folder = join(f.projectPath, "artifacts/narration"), activePath = join(folder, "active.json"), rawPath = join(folder, "speech-alignment-raw.json");
      const active = JSON.parse(await readFile(activePath, "utf8")), raw = JSON.parse(await readFile(rawPath, "utf8"));
      active.schemaVersion = 2; active.segments.forEach((s: any) => { delete s.speechPlan; });
      for (const s of raw.segments) for (const p of s.phrases) {
        p.text = p.text.replace("twelve", "12"); for (const w of p.words) w.text = w.text.replace("twelve", "12");
      }
      await writeFile(activePath, JSON.stringify(active)); await writeFile(rawPath, JSON.stringify(raw));
      const modelCalls = [f.audioCalls, f.alignmentCalls];
      const beforeRaw = await readFile(rawPath), audio = await Promise.all(raw.segments.map((s: any) => readFile(join(f.projectPath, s.audioArtifactRef))));
      const s = state(await f.client.readNumericSpeech(f.projectId));
      const request = setInput(s, "existing-audio");
      const preview = await f.client.readNumericPronunciationPreview(f.projectId, { expressionId: request.expressionId, binding: request.binding });
      expect(preview).toMatchObject({ status: "ready", contentType: "audio/wav", expressionId: request.expressionId, binding: request.binding });
      if (preview.status !== "ready") throw new Error(JSON.stringify(preview));
      expect(Buffer.from(preview.bytes).toString("ascii", 0, 4)).toBe("RIFF");
      expect(f.responses.at(-1)).toMatchObject({ status: 200, type: "audio/wav" });
      expect(await publicApi.runNumericSpeechCommand({ command: "preview", service: f.dependencies.numericSpeech,
        projectId: f.projectId, expressionId: request.expressionId, binding: request.binding })).toMatchObject({ ok: true, data: { status: "ready" } });
      for (const e of s.expressions) {
        const current = state(await f.client.readNumericSpeech(f.projectId));
        expect(await f.client.setNumericPronunciation(f.projectId, { ...request, expectedRevision: current.revision,
          expressionId: e.expression.expressionId, binding: e.bindings["existing-audio"]! })).toMatchObject({ status: "saved", nextAction: "refresh-cached-captions" });
      }
      await f.restart();
      expect(await f.client.generateSubtitleTiming(f.projectId, { alignmentMode: "reuse-current" })).toMatchObject({ status: "succeeded" });
      expect(JSON.parse(await readFile(activePath, "utf8")).captionFormattingIssues).toEqual([]);
      expect(await readFile(rawPath)).toEqual(beforeRaw);
      expect(await Promise.all(raw.segments.map((s: any) => readFile(join(f.projectPath, s.audioArtifactRef))))).toEqual(audio);
      const current = state(await f.client.readNumericSpeech(f.projectId));
      await f.client.revokeNumericPronunciation(f.projectId, { expectedRevision: current.revision, expressionId: request.expressionId,
        binding: current.decisions[0].revokeBinding!, actor: "operator", reason: "Review again" });
      expect(await f.dependencies.narration.readRenderPreflight({ projectId: f.projectId })).toMatchObject({ status: "blocked" });
      expect(await f.dependencies.timeline.readiness({ projectId: f.projectId })).toMatchObject({ status: "blocked" });
      expect([f.audioCalls, f.alignmentCalls]).toEqual(modelCalls);
      const latest = state(await f.client.readNumericSpeech(f.projectId));
      const expression = latest.expressions[0];
      const manifestPath = join(f.projectPath, "project.json"), manifest = JSON.parse(await readFile(manifestPath, "utf8"));
      manifest.artifacts[`narration-audio-${expression.segmentId}`].hash = "sha256:" + "f".repeat(64);
      await writeFile(manifestPath, JSON.stringify(manifest));
      await expect(f.client.readNumericPronunciationPreview(f.projectId, { expressionId: expression.expression.expressionId,
        binding: expression.bindings["existing-audio"]! })).rejects.toMatchObject({ statusCode: 409, payload: { status: "blocked", reason: "conflict" } });
    } finally { await f.cleanup(); }
  }, 60000);


  it("stales ready narration when a new-synthesis choice changes and requires explicit generation", async () => {
    const f = await fixture();
    try {
      await f.client.generateNarration(f.projectId); await f.client.generateSubtitleTiming(f.projectId); await f.client.exportSubtitles(f.projectId);
      const before = await readFile(join(f.projectPath, "artifacts/narration/active.json"));
      const calls = [f.audioCalls, f.alignmentCalls];
      const s = state(await f.client.readNumericSpeech(f.projectId));
      const request = setInput(s);
      expect(await f.client.setNumericPronunciation(f.projectId, request)).toMatchObject({ status: "saved", nextAction: "regenerate-audio" });
      expect(await readFile(join(f.projectPath, "artifacts/narration/active.json"))).toEqual(before);
      expect(await f.dependencies.narration.readReadiness({ projectId: f.projectId })).toMatchObject({ status: "stale", issues: expect.arrayContaining([expect.objectContaining({ code: "numeric-choice-stale" })]) });
      expect(await f.dependencies.timeline.readiness({ projectId: f.projectId })).toMatchObject({ status: "blocked" });
      expect([f.audioCalls, f.alignmentCalls]).toEqual(calls);
      await f.restart();
      expect(await f.dependencies.narration.readReadiness({ projectId: f.projectId })).toMatchObject({ status: "stale" });
      expect(await f.client.regenerateNarrationSegment(f.projectId, s.expressions[0].segmentId)).toMatchObject({ status: "succeeded" });
    } finally { await f.cleanup(); }
  }, 60000);

  it("serves typed operations over a real loopback socket and exposes preview metadata to browser origins", async () => {
    const f = await fixture();
    try {
      const address = await f.server.listen({ host: "127.0.0.1", port: 0 });
      const client = createShellApiClient({ baseUrl: address });
      const s = state(await client.readNumericSpeech(f.projectId));
      expect(await client.setNumericPronunciation(f.projectId, setInput(s))).toMatchObject({ status: "saved" });
      const response = await fetch(`${address}/api/projects/${f.projectId}/narration/numeric-speech`, { headers: { origin: "http://localhost:5173" } });
      expect(response.status).toBe(200);
      expect(response.headers.get("access-control-expose-headers")).toContain("x-numeric-preview");
      expect(await response.json()).toMatchObject({ status: "ready", revision: 1 });
      const controller = new AbortController(); controller.abort();
      await expect(client.readNumericSpeech(f.projectId, { signal: controller.signal })).rejects.toMatchObject({ name: "AbortError" });
      expect(f.audioCalls).toBe(0); expect(f.alignmentCalls).toBe(0);
      await client.generateNarration(f.projectId); await client.generateSubtitleTiming(f.projectId);
      const current = state(await client.readNumericSpeech(f.projectId));
      const expression = current.expressions[0];
      const preview = await client.readNumericPronunciationPreview(f.projectId, { expressionId: expression.expression.expressionId, binding: expression.bindings["existing-audio"]! });
      expect(preview.status).toBe("ready");
      if (preview.status === "ready") expect(Buffer.from(preview.bytes).toString("ascii", 0, 4)).toBe("RIFF");
    } finally { await f.cleanup(); }
  }, 60000);

  it("returns typed malformed, missing, conflict, domain and unavailable responses without apparent saves", async () => {
    const f = await fixture();
    try {
      const base = `/api/projects/${f.projectId}/narration/numeric-speech`;
      const s = state(await f.client.readNumericSpeech(f.projectId)), request = setInput(s);
      for (const [body, status, reason] of [[{}, 400, "invalid-request"], [{ ...request, expectedRevision: 99 }, 409, "conflict"],
        [{ ...request, expressionId: "numeric-expression-v1:" + "f".repeat(64) }, 404, "not-found"],
        [{ ...request, customText: "thirteen" }, 200, "domain"], [{ ...request, projectId: "other" }, 400, "invalid-request"]] as const) {
        const r = await f.server.inject({ method: "POST", url: base, payload: body });
        expect(r.statusCode, r.body).toBe(status); expect(r.json()).toMatchObject({ status: "blocked", reason });
      }
      for (const method of ["POST", "DELETE"] as const) {
        const r = await f.server.inject({ method, url: base, headers: { "content-type": "application/json" }, payload: "{" });
        expect(r.statusCode).toBe(400); expect(r.json()).toMatchObject({ status: "blocked", reason: "invalid-request" });
      }
      const invalidRevoke = await f.server.inject({ method: "DELETE", url: base, payload: { ...request, reason: "stale" } });
      expect(invalidRevoke.statusCode).toBe(400);
      const staleRevoke = await f.server.inject({ method: "DELETE", url: base, payload: { expectedRevision: 0, expressionId: request.expressionId, binding: request.binding, actor: "operator", reason: "No active choice" } });
      expect(staleRevoke.statusCode).toBe(409);
      for (const [query, status] of [[{ expressionId: "numeric-expression-v1:" + "f".repeat(64), binding: request.binding }, 404],
        [{ expressionId: request.expressionId, binding: request.binding }, 409]] as const) {
        const response = await f.server.inject({ method: "GET", url: `${base}/preview?${new URLSearchParams(query)}` });
        expect(response.statusCode, response.body).toBe(status); expect(response.json()).toMatchObject({ status: "blocked" });
      }
      const missing = await f.server.inject({ method: "GET", url: `/api/projects/absent/narration/numeric-speech` });
      expect(missing.statusCode).toBe(404);
      const escaped = await f.server.inject({ method: "GET", url: `${base}/preview?expressionId=${request.expressionId}&binding=${request.binding}&path=secret` });
      expect(escaped.statusCode).toBe(400);
      const noAdapter = createLocalShellServer({ ...f.dependencies, numericSpeech: undefined });
      try {
        const r = await noAdapter.inject({ method: "GET", url: base }); expect(r.statusCode).toBe(503);
        expect(r.json()).toMatchObject({ status: "blocked", reason: "unavailable" });
      } finally { await noAdapter.close(); }
      expect(state(await f.client.readNumericSpeech(f.projectId)).revision).toBe(0);
      await writeFile(join(f.projectPath, "artifacts/narration/numeric-speech.json"), "{");
      await expect(f.client.readNumericSpeech(f.projectId)).rejects.toMatchObject({ statusCode: 503, payload: { status: "blocked", reason: "unavailable" } });
    } finally { await f.cleanup(); }
  }, 30000);
});
