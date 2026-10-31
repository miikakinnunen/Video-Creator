import { afterEach, describe, expect, it } from "vitest";
import { mkdtemp, mkdir, readFile, rename, rm, symlink, truncate, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { createHash, randomUUID } from "node:crypto";
const hashBytes = (bytes: Buffer) => `sha256:${createHash("sha256").update(bytes).digest("hex")}`;
import { createNumericSpeechService, type NumericSpeechSource } from "../../src/narration/numeric-speech-service.js";
import { createNumericPronunciationPreviewAdapter } from "../../src/narration/numeric-pronunciation-preview.js";
import { createNarrationStateFixture } from "../09_narration-subtitle-pipeline/fixtures/narration-fixtures.js";
import { createFfprobeMediaProbe } from "../../src/narration/media-inspector.js";

const roots: string[] = [];
afterEach(async () => { await Promise.all(roots.splice(0).map(root => rm(root, { recursive: true, force: true }))); });
function wav(seconds = 3, rate = 24000, channels = 1) {
  const bytes = Buffer.alloc(44 + seconds * rate * channels * 2);
  bytes.write("RIFF"); bytes.writeUInt32LE(bytes.length - 8, 4); bytes.write("WAVEfmt ", 8);
  bytes.writeUInt32LE(16, 16); bytes.writeUInt16LE(1, 20); bytes.writeUInt16LE(channels, 22);
  bytes.writeUInt32LE(rate, 24); bytes.writeUInt32LE(rate * channels * 2, 28);
  bytes.writeUInt16LE(channels * 2, 32); bytes.writeUInt16LE(16, 34); bytes.write("data", 36);
  bytes.writeUInt32LE(bytes.length - 44, 40);
  for (let offset = 44; offset < bytes.length; offset += 2) bytes.writeInt16LE((offset / 2) % 30000, offset);
  return bytes;
}
async function fixture() {
  const root = await mkdtemp(join(tmpdir(), "numeric-preview-")); roots.push(root);
  await writeFile(join(root, "project.json"), JSON.stringify({ projectId: "p" }));
  const audioArtifactRef = "artifacts/narration/audio/source.wav", path = join(root, audioArtifactRef), bytes = wav();
  await mkdir(join(root, "artifacts/narration/audio"), { recursive: true }); await writeFile(path, bytes);
  let source: NumericSpeechSource = { projectId: "p", projectPath: root, scriptApproval: createNarrationStateFixture().scriptApproval,
    segments: [{ segmentId: "s", text: "1989 then 1989", audio: { segmentId: "s", approvedText: "1989 then 1989",
      inputAudioHash: hashBytes(bytes), rawTimingHash: "sha256:" + "b".repeat(64), durationSeconds: 3,
      sourceWords: [
        { wordId: "w1", phraseId: "phrase", text: "1989", startSeconds: .25, endSeconds: 1 },
        { wordId: "w2", phraseId: "phrase", text: "then", startSeconds: 1.1, endSeconds: 1.4 },
        { wordId: "w3", phraseId: "phrase", text: "1989", startSeconds: 1.5, endSeconds: 2.5 }],
      groups: [
        { groupId: "g1", displayText: "1989", approvedRange: { start: 0, end: 4 }, sourceWordIds: ["w1"], sourcePhraseIds: ["phrase"], startSeconds: .25, endSeconds: 1 },
        { groupId: "g2", displayText: "then", approvedRange: { start: 5, end: 9 }, sourceWordIds: ["w2"], sourcePhraseIds: ["phrase"], startSeconds: 1.1, endSeconds: 1.4 },
        { groupId: "g3", displayText: "1989", approvedRange: { start: 10, end: 14 }, sourceWordIds: ["w3"], sourcePhraseIds: ["phrase"], startSeconds: 1.5, endSeconds: 2.5 }] } }] };
  let registered: { audioArtifactRef: string; inputAudioHash: string } | undefined = { audioArtifactRef, inputAudioHash: hashBytes(bytes) };
  let hook = async () => {};
  const sourceReader = { async readCurrent() { return structuredClone(source); } };
  const preview = createNumericPronunciationPreviewAdapter({ sourceReader,
    registeredAudioReader: { async readCurrent() { await hook(); return registered && { ...registered }; } } });
  const service = () => createNumericSpeechService({ sourceReader, previewAvailability: preview, now: () => "2026-10-29T10:00:00Z", createId: randomUUID });
  const request = async (index = 0) => {
    const state = await service().readNumericSpeech({ projectId: "p" }); if (state.status !== "ready") throw new Error(JSON.stringify(state));
    const e = state.expressions[index]; return { projectId: "p", expressionId: e.expression.expressionId, binding: e.bindings["existing-audio"]! };
  };
  return { root, bytes, path, preview, service, request, sourceReader,
    get source() { return source; }, setSource(next: NumericSpeechSource) { source = next; },
    setRegistered(next: typeof registered) { registered = next; }, setHook(next: typeof hook) { hook = next; } };
}

describe("registered original-source pronunciation previews", () => {
  it("independently probes the emitted browser PCM WAV without conversion", async () => {
    const f = await fixture(), result = await f.preview.readNumericPronunciationPreview(await f.request());
    if (result.status !== "ready") throw new Error(JSON.stringify(result));
    const proofPath = join(f.root, "preview-validation.wav"); await writeFile(proofPath, result.bytes);
    expect(await createFfprobeMediaProbe()(proofPath)).toMatchObject({ status: "probed", container: "wav", codec: "pcm_s16le",
      sampleRate: 24000, channels: 1, durationSeconds: 2, byteSize: 96044 });
  });
  it("adds one second of native context around the exact occurrence, bounded by the recording edges", async () => {
    const f = await fixture(), request = await f.request(1), before = structuredClone(f.source);
    const result = await f.service().readNumericPronunciationPreview(request);
    expect(result.status, JSON.stringify(result)).toBe("ready"); if (result.status !== "ready") return;
    expect(result).toMatchObject({ contentType: "audio/wav", expressionId: request.expressionId, binding: request.binding,
      segmentId: "s", groupId: "g3", startSeconds: 1.5, endSeconds: 2.5,
      startFrame: 12000, endFrame: 72000, sampleRate: 24000, channels: 1 });
    const output = Buffer.from(result.bytes);
    expect(output.toString("ascii", 0, 4)).toBe("RIFF"); expect(output.toString("ascii", 8, 12)).toBe("WAVE");
    expect(output.readUInt32LE(4)).toBe(output.length - 8); expect(output.readUInt32LE(40)).toBe(120000);
    expect(output.subarray(44)).toEqual(f.bytes.subarray(44 + 12000 * 2, 44 + 72000 * 2));
    expect(await readFile(f.path)).toEqual(f.bytes); expect(f.source).toEqual(before);
    await expect(readFile(join(f.root, "artifacts/narration/numeric-speech.json"))).rejects.toMatchObject({ code: "ENOENT" });
  });

  it("uses complete bundled measured support and outward native-frame rounding", async () => {
    const f = await fixture(), original = f.source.segments[0].audio!;
    const start = .25001, end = 1.40001;
    const audio = { ...original, sourceWords: [{ ...original.sourceWords[0], startSeconds: start },
      { ...original.sourceWords[1], endSeconds: end }, original.sourceWords[2]],
      groups: [{ ...original.groups[0], approvedRange: { start: 0, end: 9 }, displayText: "1989 then",
        sourceWordIds: ["w1", "w2"], startSeconds: start, endSeconds: end }, original.groups[2]] };
    f.setSource({ ...f.source, segments: [{ ...f.source.segments[0], audio }] });
    expect(await f.preview.readNumericPronunciationPreview(await f.request())).toMatchObject({ status: "ready",
      startSeconds: start, endSeconds: end, startFrame: 0, endFrame: 57601 });
  });

  it.each(["duration", "bytes"])("reduces context at the %s limit while retaining the complete target", async limit => {
    const f = await fixture(), rate = limit === "bytes" ? 96000 : 24000, channels = limit === "bytes" ? 2 : 1;
    const seconds = limit === "bytes" ? 15 : 32, start = 1, end = limit === "bytes" ? 11 : 30.5;
    const bytes = wav(seconds, rate, channels); await writeFile(f.path, bytes);
    const original = f.source.segments[0].audio!;
    const sourceWords = original.sourceWords.map((w, i) => ({ ...w,
      startSeconds: start + i * (end - start) / 3, endSeconds: i === 2 ? end : start + (i + 1) * (end - start) / 3 }));
    const audio = { ...original, durationSeconds: seconds, inputAudioHash: hashBytes(bytes), sourceWords,
      groups: [{ ...original.groups[0], displayText: original.approvedText, approvedRange: { start: 0, end: 14 },
        sourceWordIds: sourceWords.map(w => w.wordId), startSeconds: start, endSeconds: end }] };
    f.setSource({ ...f.source, segments: [{ ...f.source.segments[0], audio }] });
    f.setRegistered({ audioArtifactRef: "artifacts/narration/audio/source.wav", inputAudioHash: audio.inputAudioHash });
    const result = await f.preview.readNumericPronunciationPreview(await f.request());
    expect(result.status, JSON.stringify(result.status === "blocked" ? result : {})).toBe("ready");
    if (result.status !== "ready") throw new Error("Expected complete target with bounded context");
    expect(result.startSeconds).toBe(start); expect(result.endSeconds).toBe(end);
    expect(result.startFrame).toBeLessThan(start * rate); expect(result.endFrame).toBeGreaterThan(end * rate);
    expect(result.endFrame - result.startFrame).toBeLessThanOrEqual(30 * rate);
    expect(result.bytes.length).toBeLessThanOrEqual(4 * 1024 * 1024);
    expect(Buffer.from(result.bytes).subarray(44).equals(bytes.subarray(44 + result.startFrame * channels * 2, 44 + result.endFrame * channels * 2))).toBe(true);
    expect((await readFile(f.path)).equals(bytes)).toBe(true);
  });

  it.each(["no-registration", "missing-file", "hash", "registry-hash", "escape", "symlink", "parent-symlink", "truncated", "codec", "duration", "no-groups", "partial-group", "empty-support", "range", "nan", "raw-identity"])("rejects unavailable or invalid %s and blocks listening-confirmed save", async kind => {
    const f = await fixture();
    const audio: any = structuredClone(f.source.segments[0].audio!);
    if (kind === "no-registration") f.setRegistered(undefined);
    if (kind === "missing-file") await rm(f.path);
    if (kind === "hash") await writeFile(f.path, wav(2));
    if (kind === "registry-hash") f.setRegistered({ audioArtifactRef: "artifacts/narration/audio/source.wav", inputAudioHash: "sha256:" + "c".repeat(64) });
    if (["escape", "symlink", "parent-symlink"].includes(kind)) {
      const outside = join(f.root, "outside.wav"); await writeFile(outside, f.bytes);
      if (kind === "escape") f.setRegistered({ audioArtifactRef: "../outside.wav", inputAudioHash: audio.inputAudioHash });
      if (kind === "symlink") { await rm(f.path); await symlink(outside, f.path); }
      if (kind === "parent-symlink") { await rename(join(f.root, "artifacts/narration/audio"), join(f.root, "moved")); await symlink(join(f.root, "moved"), join(f.root, "artifacts/narration/audio")); }
    }
    if (["truncated", "codec"].includes(kind)) {
      const bad = Buffer.from(f.bytes); if (kind === "codec") bad.writeUInt16LE(3, 20);
      const bytes = kind === "truncated" ? bad.subarray(0, 50) : bad;
      await writeFile(f.path, bytes); audio.inputAudioHash = hashBytes(bytes);
      f.setRegistered({ audioArtifactRef: "artifacts/narration/audio/source.wav", inputAudioHash: audio.inputAudioHash });
    }
    if (kind === "duration") audio.durationSeconds = 4;
    if (kind === "no-groups") audio.groups = [];
    if (kind === "partial-group") audio.groups[0].approvedRange.end = 2;
    if (kind === "empty-support") { audio.groups[0].sourceWordIds = []; audio.groups[0].supportKind = "approved-gap"; }
    if (kind === "range") audio.groups[0].endSeconds = 10;
    if (kind === "nan") audio.groups[0].startSeconds = NaN;
    if (kind === "raw-identity") audio.rawTimingHash = "";
    f.setSource({ ...f.source, segments: [{ ...f.source.segments[0], audio }] });
    const request = await f.request();
    expect(await f.service().readNumericPronunciationPreview(request)).toMatchObject({ status: "blocked", issues: [expect.objectContaining({ code: "numeric-preview-unavailable" })] });
    expect(await f.service().setNumericPronunciation({ ...request, expectedRevision: 0, mode: "existing-audio", customText: "nineteen eighty nine",
      interpretation: { numberMode: "year" }, listeningConfirmed: true, actor: "operator" })).toMatchObject({ status: "blocked" });
    await expect(readFile(join(f.root, "artifacts/narration/numeric-speech.json"))).rejects.toMatchObject({ code: "ENOENT" });
  });

  it("rejects stale occurrence bindings and untrusted path/time request fields", async () => {
    const f = await fixture(), request = await f.request();
    for (const invalid of [{ ...request, binding: "sha256:" + "f".repeat(64) }, { ...request, ...(await f.request(1)), binding: request.binding },
      { ...request, audioArtifactRef: "secret.wav" }, { ...request, startSeconds: 0 }, { ...request, expressionId: "1989" }]) {
      expect(await f.service().readNumericPronunciationPreview(invalid)).toMatchObject({ status: "blocked" });
    }
    f.setSource({ ...f.source, scriptApproval: { ...f.source.scriptApproval, approvalId: "replaced" } });
    expect(await f.preview.readNumericPronunciationPreview(request)).toMatchObject({ status: "blocked", reason: "conflict" });
  });

  it("requires explicit confirmation even when the real preview is available and saves without changing WAV/raw inputs", async () => {
    const f = await fixture(), request = await f.request(), original = structuredClone(f.source);
    const input = { ...request, expectedRevision: 0, mode: "existing-audio" as const, customText: "nineteen eighty nine", interpretation: { numberMode: "year" as const }, actor: "operator" };
    expect(await f.service().setNumericPronunciation(input)).toMatchObject({ status: "blocked" });
    expect(await f.service().readNumericPronunciationPreview(request)).toMatchObject({ status: "ready" });
    expect(await f.service().setNumericPronunciation({ ...input, listeningConfirmed: true })).toMatchObject({ status: "saved", nextAction: "refresh-cached-captions" });
    expect(await f.service().readNumericPronunciationPreview(request)).toMatchObject({ status: "ready" });
    expect(await readFile(f.path)).toEqual(f.bytes); expect(f.source).toEqual(original);
  });

  it.each(["source", "registration", "replacement", "cancel"])("rejects %s changing during preview and exposes no audio", async kind => {
    const f = await fixture(), request = await f.request(), controller = new AbortController(); let calls = 0;
    f.setHook(async () => { if (++calls === 2) {
      if (kind === "source") f.setSource({ ...f.source, scriptApproval: { ...f.source.scriptApproval, approvalId: "raced" } });
      if (kind === "registration") f.setRegistered(undefined);
      if (kind === "replacement") { const replacement = join(f.root, "replaced.wav"); await writeFile(replacement, wav(2)); await rename(replacement, f.path); }
      if (kind === "cancel") controller.abort();
    } });
    const result = await f.service().readNumericPronunciationPreview({ ...request, signal: controller.signal });
    expect(result).toMatchObject({ status: "blocked" }); expect(result).not.toHaveProperty("bytes");
  });

  it("cancels before looking up a source and reports a missing preview adapter", async () => {
    const f = await fixture(), request = await f.request(), controller = new AbortController(); controller.abort();
    f.setHook(async () => { throw new Error("Cancelled request must not reach audio lookup"); });
    expect(await f.preview.readNumericPronunciationPreview({ ...request, signal: controller.signal })).toMatchObject({ status: "blocked" });
    const service = createNumericSpeechService({ sourceReader: f.sourceReader, now: () => "2026-10-29T10:00:00Z", createId: randomUUID });
    expect(await service.readNumericPronunciationPreview(request)).toMatchObject({ status: "blocked", reason: "unavailable" });
  });

  it("cancels promptly while an injected registered-source read is pending", async () => {
    const f = await fixture(), request = await f.request(), controller = new AbortController();
    let started!: () => void;
    const waiting = new Promise<void>(resolve => { started = resolve; });
    f.setHook(async () => { started(); await new Promise(() => {}); });
    const pending = f.preview.readNumericPronunciationPreview({ ...request, signal: controller.signal });
    await waiting; controller.abort();
    expect(await pending).toMatchObject({ status: "blocked", issues: [{ message: expect.stringMatching(/cancelled/) }] });
  });

  it("does not expose private source-reader errors in preview recovery", async () => {
    const f = await fixture(), request = await f.request();
    f.setHook(async () => { throw new Error("/private/source.wav secret-token"); });
    const result = await f.preview.readNumericPronunciationPreview(request);
    expect(result).toMatchObject({ status: "blocked", reason: "unavailable" });
    expect(JSON.stringify(result)).not.toMatch(/private|secret-token/);
  });

  it("rechecks real media before save publication and keeps prior decisions if WAV bytes change", async () => {
    const f = await fixture(), request = await f.request(); let calls = 0;
    f.setHook(async () => { if (++calls === 4) await writeFile(f.path, wav(2)); });
    expect(await f.service().setNumericPronunciation({ ...request, expectedRevision: 0, mode: "existing-audio", customText: "nineteen eighty nine",
      interpretation: { numberMode: "year" }, listeningConfirmed: true, actor: "operator" })).toMatchObject({ status: "blocked" });
    await expect(readFile(join(f.root, "artifacts/narration/numeric-speech.json"))).rejects.toMatchObject({ code: "ENOENT" });
    expect(await f.service().readNumericSpeech({ projectId: "p" })).toMatchObject({ status: "ready", revision: 0 });
  });

  it.each(["duration-limit", "response-limit", "source-limit"])("rejects %s rather than truncating or allocating an unbounded response", async kind => {
    const f = await fixture(), audio: any = structuredClone(f.source.segments[0].audio!);
    if (kind === "source-limit") await truncate(f.path, 256 * 1024 * 1024 + 1);
    else {
      const bytes = wav(31, kind === "response-limit" ? 96000 : 24000, kind === "response-limit" ? 2 : 1);
      await writeFile(f.path, bytes); audio.inputAudioHash = hashBytes(bytes); audio.durationSeconds = 31;
      audio.sourceWords[0].endSeconds = kind === "response-limit" ? 29 : 31;
      audio.groups[0].endSeconds = audio.sourceWords[0].endSeconds;
      // One complete indivisible source group; no invented inner timestamps.
      audio.groups = [{ ...audio.groups[0], displayText: audio.approvedText, approvedRange: { start: 0, end: 14 },
        sourceWordIds: ["w1", "w2", "w3"], endSeconds: audio.sourceWords[0].endSeconds }];
      f.setRegistered({ audioArtifactRef: "artifacts/narration/audio/source.wav", inputAudioHash: audio.inputAudioHash });
      f.setSource({ ...f.source, segments: [{ ...f.source.segments[0], audio }] });
    }
    expect(await f.preview.readNumericPronunciationPreview(await f.request())).toMatchObject({ status: "blocked", issues: [expect.objectContaining({ code: "numeric-preview-unavailable" })] });
  });
});
