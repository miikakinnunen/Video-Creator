import { afterEach, describe, expect, it, vi } from "vitest";
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { createHash, randomUUID } from "node:crypto";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createNarrationSubtitleService, type NarrationSubtitleServiceDependencies } from "../../src/narration/narration-subtitle-service.js";
import { createFfprobeMediaInspector } from "../../src/narration/media-inspector.js";
import { createScriptArtifactFixture } from "../06_research-script-storyboard-artifacts/fixtures/artifact-fixtures.js";
import { createActiveApprovalFixture } from "../07_approval-workflow/fixtures/approval-fixtures.js";
import { narrationFixtureNow } from "../09_narration-subtitle-pipeline/fixtures/narration-fixtures.js";
import { NUMERIC_SPEECH_POLICY, parseNumericSpeech } from "../../src/shared/numeric-speech.js";
import type { NumericSpeechCurrentSnapshot } from "../../src/narration/numeric-speech-current.js";
import { validateNarrationState } from "../../src/narration/narration-state.js";
import { createProductionTimelineRuntimeInputReader } from "../../src/timeline/production-timeline-runtime.js";

const roots: string[] = [];
afterEach(async () => { await Promise.all(roots.splice(0).map(root => rm(root, { recursive: true, force: true }))); });
const hash = (bytes: Buffer) => `sha256:${createHash("sha256").update(bytes).digest("hex")}`;
function wav(value = 0) {
  const bytes = Buffer.alloc(4844); bytes.write("RIFF"); bytes.writeUInt32LE(4836, 4); bytes.write("WAVEfmt ", 8);
  bytes.writeUInt32LE(16, 16); bytes.writeUInt16LE(1, 20); bytes.writeUInt16LE(1, 22); bytes.writeUInt32LE(24000, 24);
  bytes.writeUInt32LE(48000, 28); bytes.writeUInt16LE(2, 32); bytes.writeUInt16LE(16, 34); bytes.write("data", 36); bytes.writeUInt32LE(4800, 40);
  for (let i = 44; i < bytes.length; i += 2) bytes.writeInt16LE(value, i);
  return bytes;
}

async function fixture() {
  const root = await mkdtemp(join(tmpdir(), "numeric-activation-")); roots.push(root);
  const workspace = createWorkspaceService({ workspaceRoot: root, idGenerator: randomUUID, now: () => narrationFixtureNow });
  const project = await workspace.createProject({ source: { kind: "topic", value: "Atomic numeric audio" } });
  let text = "Value 1989.", sample = 0;
  let snapshot: NumericSpeechCurrentSnapshot = { policy: NUMERIC_SPEECH_POLICY, documentRevision: 0 };
  let afterProvider: () => Promise<void> = async () => {};
  let providerOverride: Record<string, unknown> = {};
  const generate = vi.fn(async (input: { projectPath: string; segmentId: string; text: string }) => {
    const path = `artifacts/narration/audio/${input.segmentId}.wav`;
    await mkdir(dirname(join(input.projectPath, path)), { recursive: true });
    const bytes = wav(sample++); await writeFile(join(input.projectPath, path), bytes);
    await afterProvider();
    return { status: "generated" as const, providerId: "kokoro-local", providerMetadata: { schemaVersion: 1 as const, id: "kokoro-local", model: "test", voice: "test" },
      audioArtifactRef: path, durationSeconds: .1, timingQuality: "exact" as const, warnings: [],
      media: { kind: "verified-audio" as const, artifactRef: path, container: "wav", codec: "pcm_s16le", sampleRate: 24000,
        channels: 1, byteSize: bytes.length, durationSeconds: .1 }, ...providerOverride };
  });
  const inspector = createFfprobeMediaInspector({ probe: async path => ({ status: "probed", container: "wav", codec: "pcm_s16le",
    sampleRate: 24000, channels: 1, durationSeconds: .1, byteSize: (await readFile(path)).length }) });
  const base: NarrationSubtitleServiceDependencies = { workspace, createId: randomUUID, now: () => narrationFixtureNow,
    scriptReader: { readApprovedScript: async () => ({ status: "read", script: { ...createScriptArtifactFixture(), sections:
      createScriptArtifactFixture().sections.map(s => ({ ...s, text })) }, metadata: { stage: "script", artifactId: "script", artifactVersion: 1, artifactHash: "sha256:script-v1" } }) },
    approvalReader: { readScriptApproval: async () => ({ status: "current", approval: createActiveApprovalFixture("script") }) },
    providerSelection: { loadTtsProviderId: async () => "kokoro-local" },
    providerFactory: { create: async () => ({ providerId: "kokoro-local", generateSegment: generate }) },
    numericSpeechReader: { readCurrent: async () => ({ status: "ready", snapshot: structuredClone(snapshot) }) },
    // Independent tool boundary inspects actual staged bytes, not provider claims.
    mediaInspector: inspector,
  };
  const service = (overrides: Partial<NarrationSubtitleServiceDependencies> = {}) => createNarrationSubtitleService({ ...base, ...overrides });
  const read = async () => JSON.parse(await readFile(join(project.projectPath, "artifacts/narration/active.json"), "utf8"));
  const selectYear = () => {
    const e = parseNumericSpeech(text, { policy: NUMERIC_SPEECH_POLICY, sourceId: "script-hook" }).expressions[0];
    if (e.status !== "parsed") throw new Error("Expected alternatives");
    const r = e.readings.find(r => r.interpretation?.numberMode === "year")!;
    snapshot = { policy: NUMERIC_SPEECH_POLICY, documentRevision: 1, newSynthesisChoices: { "script-hook": [{
      choiceId: "year", revision: 1, expressionId: e.expressionId, readingId: r.readingId, interpretation: r.interpretation }] } };
  };
  return { project, workspace, generate, service, read, selectYear,
    changeText() { text = "Value 12."; },
    afterProvider(fn: typeof afterProvider) { afterProvider = fn; },
    providerOverride(value: typeof providerOverride) { providerOverride = value; } };
}

describe("atomic numeric narration activation", () => {
  it("persists exact request, plan, verified audio and provider provenance across restart", async () => {
    const f = await fixture();
    const result = await f.service().generateSegment({ ...f.project, segmentId: "script-hook" });
    expect(result.status).toBe("generated");
    const state = await f.read(), segment = state.segments[0];
    expect(state.schemaVersion).toBe(3);
    expect(segment.text).toBe("Value 1989.");
    expect(segment.speechPlan).toMatchObject({ schemaVersion: 1, providerRequestText: "Value one thousand nine hundred eighty nine.",
      providerMetadata: segment.providerMetadata, plan: { segmentId: "script-hook", displayText: segment.text,
        scriptApproval: state.scriptApproval, spokenText: "Value one thousand nine hundred eighty nine." } });
    expect(segment.speechPlan.inputAudioHash).toBe(hash(await readFile(join(f.project.projectPath, segment.audioArtifactRef))));
    expect(validateNarrationState(state).valid).toBe(true);
    expect((await f.service().readPreview(f.project)).status).toBe("ready");
    expect(f.generate).toHaveBeenCalledTimes(1);
  });

  it.each(["script", "choice"])("rejects a concurrent %s change without replacing active audio or registrations", async changed => {
    const f = await fixture();
    expect((await f.service().generateSegment({ ...f.project, segmentId: "script-hook" })).status).toBe("generated");
    const state = await f.read(), before = await readFile(join(f.project.projectPath, "artifacts/narration/active.json"));
    const manifest = await readFile(join(f.project.projectPath, "project.json"));
    const bytes = await readFile(join(f.project.projectPath, state.segments[0].audioArtifactRef));
    f.afterProvider(async () => { if (changed === "script") f.changeText(); else f.selectYear(); });
    expect(await f.service().generateSegment({ ...f.project, segmentId: "script-hook" })).toMatchObject({ status: "blocked" });
    expect(await readFile(join(f.project.projectPath, "artifacts/narration/active.json"))).toEqual(before);
    expect(await readFile(join(f.project.projectPath, "project.json"))).toEqual(manifest);
    expect(await readFile(join(f.project.projectPath, state.segments[0].audioArtifactRef))).toEqual(bytes);
  });

  it.each(["provider", "metadata", "duration", "path", "bytes", "missing-media"])("rejects inconsistent %s claims without activating a plan", async invalid => {
    const f = await fixture();
    f.providerOverride(invalid === "provider" ? { providerId: "other" } : invalid === "metadata" ? { providerMetadata: { schemaVersion: 1, id: "other" } }
      : invalid === "duration" ? { durationSeconds: 99 } : invalid === "path" ? { audioArtifactRef: "../escape.wav" }
      : invalid === "missing-media" ? { media: undefined }
      : { media: { kind: "verified-audio", artifactRef: "artifacts/narration/audio/script-hook.wav", byteSize: 9 } });
    expect(await f.service().generateSegment({ ...f.project, segmentId: "script-hook" })).toMatchObject({ status: "blocked" });
    await expect(f.read()).rejects.toMatchObject({ code: "ENOENT" });
    if (invalid === "path") {
      const directory = join(f.project.projectPath, "artifacts/narration/transactions");
      for (const id of await readdir(directory)) await expect(readFile(join(directory, id, "escape.wav"))).rejects.toMatchObject({ code: "ENOENT" });
    }
  });

  it("preserves divergent bytes at an existing content-addressed audio path", async () => {
    const f = await fixture();
    const path = join(f.project.projectPath, `artifacts/narration/audio/script-hook.${hash(wav()).slice(7)}.wav`);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, "Preserve independent bytes");
    expect(await f.service().generateSegment({ ...f.project, segmentId: "script-hook" })).toMatchObject({ status: "blocked" });
    expect(await readFile(path, "utf8")).toBe("Preserve independent bytes");
    await expect(f.read()).rejects.toMatchObject({ code: "ENOENT" });
  });

  it("rechecks pronunciation after registration and rolls back a late choice race", async () => {
    const f = await fixture();
    await f.service().generateSegment({ ...f.project, segmentId: "script-hook" });
    const before = await readFile(join(f.project.projectPath, "artifacts/narration/active.json"));
    const manifest = await readFile(join(f.project.projectPath, "project.json"));
    const register = f.workspace.registerArtifact.bind(f.workspace);
    const service = f.service({ workspace: { ...f.workspace, registerArtifact: async input => {
      const result = await register(input);
      if (input.artifactId.startsWith("narration-audio")) f.selectYear();
      return result;
    } } });
    expect(await service.generateSegment({ ...f.project, segmentId: "script-hook" })).toMatchObject({ status: "blocked" });
    expect(await readFile(join(f.project.projectPath, "artifacts/narration/active.json"))).toEqual(before);
    expect(await readFile(join(f.project.projectPath, "project.json"))).toEqual(manifest);
  });

  it("rolls back state and workspace registrations when registration fails after audio promotion", async () => {
    const f = await fixture();
    const initial = await f.service().generateSegment({ ...f.project, segmentId: "script-hook" });
    expect(initial.status).toBe("generated");
    const before = await readFile(join(f.project.projectPath, "artifacts/narration/active.json"));
    const manifest = await readFile(join(f.project.projectPath, "project.json"));
    const register = f.workspace.registerArtifact.bind(f.workspace);
    const service = f.service({ workspace: { ...f.workspace, registerArtifact: async input => {
      const result = await register(input);
      if (input.artifactId.startsWith("narration-audio")) throw new Error("Interrupted registration");
      return result;
    } } });
    expect(await service.generateSegment({ ...f.project, segmentId: "script-hook" })).toMatchObject({ status: "blocked" });
    expect(await readFile(join(f.project.projectPath, "artifacts/narration/active.json"))).toEqual(before);
    expect(await readFile(join(f.project.projectPath, "project.json"))).toEqual(manifest);
    expect((await f.service().readPreview(f.project)).status).toBe("ready");
  });

  it("requires explicit regeneration for changed intent and preserves historical plan/audio", async () => {
    const f = await fixture();
    await f.service().generateSegment({ ...f.project, segmentId: "script-hook" });
    const original = await f.read(), segment = original.segments[0];
    const bytes = await readFile(join(f.project.projectPath, segment.audioArtifactRef));
    f.selectYear();
    expect(await f.service().readReadiness(f.project)).toMatchObject({ status: "stale", issues: [expect.objectContaining({ code: "numeric-choice-stale" })] });
    expect(f.generate).toHaveBeenCalledTimes(1);
    expect(await f.service().generateSegment({ ...f.project, segmentId: "script-hook" })).toMatchObject({ status: "generated" });
    const current = await f.read();
    expect(current.segments[0].speechPlan.providerRequestText).toBe("Value nineteen eighty nine.");
    expect(current.segments[0].audioArtifactRef).not.toBe(segment.audioArtifactRef);
    expect(await readFile(join(f.project.projectPath, segment.audioArtifactRef))).toEqual(bytes);
    const historical = JSON.parse(await readFile(join(f.project.projectPath, `artifacts/narration/versions/v${original.version.version}/active.json`), "utf8"));
    expect(historical.segments[0].speechPlan).toEqual(segment.speechPlan);
  });

  it("excludes concurrent generation and prevents readiness during unfinished activation", async () => {
    const f = await fixture(); let release!: () => void; let entered!: () => void;
    const started = new Promise<void>(resolve => { entered = resolve; });
    const waiting = new Promise<void>(resolve => { release = resolve; });
    f.afterProvider(async () => { if (f.generate.mock.calls.length === 1) { entered(); await waiting; } });
    const first = f.service().generateSegment({ ...f.project, segmentId: "script-hook" });
    await started;
    try {
      expect(await f.service().generateSegment({ ...f.project, segmentId: "script-hook" })).toMatchObject({ status: "blocked" });
      expect(await f.service().readReadiness(f.project)).toMatchObject({ status: "blocked" });
      expect(f.generate).toHaveBeenCalledTimes(1);
    } finally { release(); }
    expect((await first).status).toBe("generated");
  });

  it("prevents direct production consumers from reading an in-flight narration", async () => {
    const f = await fixture(); let release!: () => void; let entered!: () => void;
    const started = new Promise<void>(resolve => { entered = resolve; });
    const waiting = new Promise<void>(resolve => { release = resolve; });
    f.afterProvider(async () => { entered(); await waiting; });
    const generation = f.service().generateSegment({ ...f.project, segmentId: "script-hook" });
    await started;
    const reader = createProductionTimelineRuntimeInputReader({ workspace: f.workspace,
      artifacts: { loadActiveArtifactSet: async () => { throw new Error("Must block before consuming source state"); } },
      approvals: {}, productionTiming: {}, now: () => narrationFixtureNow, createId: randomUUID } as any);
    try {
      expect(await reader.read(f.project)).toMatchObject({ status: "blocked", issues: expect.arrayContaining([
        expect.objectContaining({ message: expect.stringMatching(/narration.*(lock|activation)|mutation lock/i) })]) });
    } finally { release(); await generation; }
  });

  it.each(["recover", "divergent", "unknown-version", "unsafe-path"])("handles interrupted publication on restart: %s", async mode => {
    const f = await fixture();
    await f.service().generateSegment({ ...f.project, segmentId: "script-hook" });
    const original = await readFile(join(f.project.projectPath, "artifacts/narration/active.json"));
    const manifest = await readFile(join(f.project.projectPath, "project.json"));
    await f.service().generateSegment({ ...f.project, segmentId: "script-hook" });
    const directory = join(f.project.projectPath, "artifacts/narration/transactions");
    const journals = await Promise.all((await readdir(directory)).map(async id => ({
      path: join(directory, id, "journal.json"), value: JSON.parse(await readFile(join(directory, id, "journal.json"), "utf8")) })));
    const pending = journals.find(j => j.value.documents.some((d: { path: string; original: string | null }) => d.path === "artifacts/narration/active.json" && d.original !== null))!;
    pending.value.status = "pending"; // Durable bytes at a crash before the commit marker.
    if (mode === "unknown-version") pending.value.schemaVersion = 99;
    if (mode === "unsafe-path") pending.value.documents[0].path = "../escape.json";
    await writeFile(pending.path, JSON.stringify(pending.value));
    const active = join(f.project.projectPath, "artifacts/narration/active.json");
    if (mode === "divergent") await writeFile(active, "Newer independent document must survive");
    const before = await readFile(active);
    const result = await f.service().readPreview(f.project);
    if (mode === "recover") {
      expect(result.status).toBe("ready");
      expect(await readFile(active)).toEqual(original);
      expect(await readFile(join(f.project.projectPath, "project.json"))).toEqual(manifest);
      expect(JSON.parse(await readFile(pending.path, "utf8")).status).toBe("rolled-back");
    } else {
      expect(result).toMatchObject({ status: "blocked", issues: [expect.objectContaining({ code: "numeric-storage-failed" })] });
      expect(await readFile(active)).toEqual(before);
    }
    expect(f.generate).toHaveBeenCalledTimes(2);
  });

  it("rejects a production snapshot spanning a complete narration transaction", async () => {
    const f = await fixture();
    const reader = createProductionTimelineRuntimeInputReader({ workspace: f.workspace,
      artifacts: { loadActiveArtifactSet: async () => {
        await f.service().generateSegment({ ...f.project, segmentId: "script-hook" });
        return { status: "missing" };
      } },
      approvals: { readApproval: async () => ({ status: "missing" }) },
      productionTiming: { readiness: async () => ({ status: "blocked", issues: [] }) },
      now: () => narrationFixtureNow, createId: randomUUID } as any);
    expect(await reader.read(f.project)).toMatchObject({ status: "blocked", issues: [expect.objectContaining({
      message: expect.stringMatching(/narration.*changed.*read|narration.*changed.*snapshot/i) })] });
  });

  it("reports unavailable independent media verification without activating claimed audio", async () => {
    const f = await fixture();
    const service = f.service({ mediaInspector: { inspect: async () => ({ status: "rejected", issue: {
      code: "media-probe-failed", message: "FFprobe could not inspect provider output." } }) } });
    expect(await service.generateSegment({ ...f.project, segmentId: "script-hook" })).toMatchObject({ status: "blocked", issues: [
      expect.objectContaining({ code: "numeric-runtime-unavailable", setupDocument: "docs/narration-runtime.md", message: expect.stringContaining("FFprobe") })] });
    await expect(f.read()).rejects.toMatchObject({ code: "ENOENT" });
  });

  it("blocks unusable transaction storage before synthesis", async () => {
    const f = await fixture();
    const path = join(f.project.projectPath, "artifacts/narration/transactions");
    await mkdir(dirname(path), { recursive: true }); await writeFile(path, "Not a writable transaction directory");
    expect(await f.service().generateSegment({ ...f.project, segmentId: "script-hook" })).toMatchObject({ status: "blocked", issues: [
      expect.objectContaining({ code: "numeric-storage-failed", remediation: expect.stringMatching(/storage|journal/i) })] });
    expect(f.generate).not.toHaveBeenCalled();
  });

  it("accepts probe decimal rounding only when exact source sample ownership agrees", async () => {
    const f = await fixture();
    const durationSeconds = .100000333333;
    f.providerOverride({ durationSeconds, media: { kind: "verified-audio", artifactRef: "artifacts/narration/audio/script-hook.wav",
      container: "wav", codec: "pcm_s16le", sampleRate: 24000, channels: 1, byteSize: wav().length, durationSeconds } });
    expect(await f.service().generateSegment({ ...f.project, segmentId: "script-hook" })).toMatchObject({ status: "generated" });
  });
});
