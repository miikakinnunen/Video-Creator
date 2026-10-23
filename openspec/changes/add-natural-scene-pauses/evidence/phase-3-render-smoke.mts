// Disposable real-speech/render operation recipe. Run with NODE_ENV=test.
// Cached speech excerpts are fixture inputs, never a claim of a new TTS/model run.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { copyFile, mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import sharp from "sharp";
import { defaultProject } from "../../../../tests/23_repair-render-package-input-preparation/helpers/default-project.ts";
import { prepareRequest, recordAllGraphics, runFile, seal, structuralPackage } from "../../../../tests/23_repair-render-package-input-preparation/helpers/persisted-package.ts";

const destination = resolve("openspec/changes/add-natural-scene-pauses/evidence/render-fixture");
await mkdir(destination, { recursive: true });
const sourceRoot = resolve("Projects/path-of-exile-2-return-of-the-ancients-content");
const timing = JSON.parse(await readFile(join(sourceRoot, "artifacts/narration/speech-timing.json"), "utf8"));
const hash = (bytes: Buffer) => `sha256:${createHash("sha256").update(bytes).digest("hex")}`;
const sourceFiles = ["script-hook", "script-context"];
const sourceBytes = new Map(await Promise.all(sourceFiles.map(async id => [id, await readFile(join(sourceRoot, `artifacts/narration/audio/${id}.wav`))] as const)));
// Canonical source WAVs are native 24kHz mono PCM. Locate data rather than
// assuming that real recorder headers are always 44 bytes long.
function pcm(bytes: Buffer) {
  assert.equal(bytes.toString("ascii", 0, 4), "RIFF");
  for (let at = 12; at + 8 <= bytes.length;) {
    const size = bytes.readUInt32LE(at + 4);
    if (bytes.toString("ascii", at, at + 4) === "data") return bytes.subarray(at + 8, at + 8 + size);
    at += 8 + size + size % 2;
  }
  throw new Error("Missing native PCM");
}
function wav(data: Buffer) {
  const header = Buffer.alloc(44); header.write("RIFF"); header.writeUInt32LE(data.length + 36, 4); header.write("WAVEfmt ", 8);
  header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20); header.writeUInt16LE(1, 22); header.writeUInt32LE(24000, 24);
  header.writeUInt32LE(48000, 28); header.writeUInt16LE(2, 32); header.writeUInt16LE(16, 34); header.write("data", 36); header.writeUInt32LE(data.length, 40);
  return Buffer.concat([header, data]);
}
const hook = timing.segments.find((s: any) => s.segmentId === "script-hook");
const context = timing.segments.find((s: any) => s.segmentId === "script-context");
function phrase(original: any, start: number, end: number, shift = 0) {
  const words = original.words.map((w: any) => ({ ...w, startSeconds: w.startSeconds - shift, endSeconds: w.endSeconds - shift }));
  words[0].startSeconds = start; words.at(-1).endSeconds = end;
  return { ...original, startSeconds: start, endSeconds: end, words };
}
// Conservative fixture alignment includes acoustic tails/onsets. These are
// initial, manually checked fixture bounds, not changes to original alignment.
// Full claimed gaps are independently checked below against PCM <=0.001.
const fixtures = [
  { source: "script-hook", sourceStart: 0, sourceEnd: 10.3, phrases: [phrase(hook.phrases[0], 0, 5.53), phrase(hook.phrases[1], 5.73, 9.99)] },
  { source: "script-context", sourceStart: 0, sourceEnd: 4.7, phrases: [phrase(context.phrases[0], 0, 4.43)] },
  { source: "script-hook", sourceStart: 18.6, sourceEnd: 20.45, phrases: [phrase(hook.phrases[4], 0, 1.65, 18.6)] }
].map((f, i) => {
  const samples = pcm(sourceBytes.get(f.source)!);
  const data = samples.subarray(Math.round(f.sourceStart * 24000) * 2, Math.round(f.sourceEnd * 24000) * 2);
  return { ...f, index: i, bytes: wav(data), duration: data.length / 48000, text: f.phrases.map(p => p.text).join(" ") };
});
for (const f of fixtures) await writeFile(join(destination, `source-${f.index}.wav`), f.bytes);
const p = await defaultProject();
let sourceCalls = 0, alignmentCalls = 0;
try {
  const prior = await p.runtime().artifacts.loadActiveArtifactSet({ projectId: p.projectId });
  assert.equal(prior.status, "loaded"); if (prior.status !== "loaded") throw new Error("Missing editorial fixture");
  const sections = prior.artifactSet.script.sections.map((s, i) => ({ ...s, text: fixtures[Math.min(i, 2)].text, claimIds: ["claim-1"], absenceReason: undefined }));
  const bySegment = new Map(sections.map((s, i) => [`script-${s.kind.replaceAll("_", "-")}`, fixtures[Math.min(i, 2)]]));
  const scenes = sections.flatMap((s, i) => (i === 0 ? fixtures[0].phrases.map(p => p.text) : [s.text]).map(narration => ({
    ...prior.artifactSet.storyboard.scenes[0], narration, scriptSectionIds: [s.kind],
    visualDescription: "Fixture color field and exact speech text"
  }))).map((s, i) => ({ ...s, sceneId: `scene-${i + 1}`, order: i + 1, startSeconds: i * 3, endSeconds: (i + 1) * 3,
    visualRequirement: { requirementId: `graphic-${i + 1}`, kind: "generated-graphic" as const, brief: "Fixture color field" } }));
  const imported = await p.client.importArtifacts(p.projectId, { source: "manual-json", artifactSet: { ...prior.artifactSet,
    script: { ...prior.artifactSet.script, sections }, storyboard: { ...prior.artifactSet.storyboard, scenes } } });
  assert.equal((imported as any).status, "imported", JSON.stringify(imported));
  for (const stage of ["research_brief", "script", "storyboard"] as const) {
    const active = await p.client.readActiveArtifacts(p.projectId) as any;
    const artifact = active.artifacts.find((a: any) => a.stageId === stage);
    assert.equal((await p.client.approveStage(p.projectId, { stage, artifactVersion: artifact.artifactVersion, artifactHash: artifact.artifactHash, approver: "fixture-operator" }) as any).status, "approved");
  }
  Object.assign(p.options, {
    narrationProviderFactory: { async create(providerId: string) { return { providerId, async generateSegment(input: any) {
      sourceCalls++; const f = bySegment.get(input.segmentId)!; assert.ok(f); assert.equal(input.text, f.text);
      const audioArtifactRef = `artifacts/narration/audio/${input.segmentId}.wav`;
      await mkdir(dirname(join(p.projectPath, audioArtifactRef)), { recursive: true }); await writeFile(join(p.projectPath, audioArtifactRef), f.bytes);
      return { status: "generated", providerId, audioArtifactRef, durationSeconds: f.duration, timingQuality: "exact", warnings: [],
        providerMetadata: { schemaVersion: 1, id: providerId, version: "cached-real-speech-fixture" }, media: { kind: "verified-audio", artifactRef: audioArtifactRef,
          durationSeconds: f.duration, container: "wav", codec: "pcm_s16le", sampleRate: 24000, channels: 1, byteSize: f.bytes.length } };
    } }; } },
    speechTimingAdapter: { async align(input: any) {
      alignmentCalls++; const f = bySegment.get(input.segmentId)!;
      return { status: "aligned", segment: { segmentId: input.segmentId, audioArtifactRef: input.audioArtifactRef, inputAudioHash: input.inputAudioHash, durationSeconds: f.duration,
        phrases: f.phrases.map((p, i) => ({ ...p, phraseId: `${input.segmentId}-phrase-${i}`, words: p.words.map((w: any, j: number) => ({ ...w, wordId: `${input.segmentId}-word-${i}-${j}` })) })) } };
    } }
  });
  await p.restart();
  for (const action of [p.client.generateNarration, p.client.generateSubtitleTiming, p.client.exportSubtitles, p.client.generateProductionTimeline]) {
    const result = await action(p.projectId); assert.equal(result.status, "succeeded", JSON.stringify(result));
  }
  const calls = { sourceCalls, alignmentCalls };
  const ready = await p.runtime().timeline.readiness({ projectId: p.projectId }); assert.equal(ready.status, "ready"); if (ready.status !== "ready") throw new Error(JSON.stringify(ready));
  const plan = ready.timeline.pacing!;
  const captionRefs = ready.timeline.inputs.captions;
  const captionFiles = await Promise.all([captionRefs.richJsonArtifactRef, captionRefs.srtArtifactRef, captionRefs.vttArtifactRef].map(path => readFile(join(p.projectPath, path), "utf8")));
  const richCues = JSON.parse(captionFiles[0]).cues;
  const stamp = (value: string) => value.replace(",", ".").split(":").reduce((total, part) => total * 60 + Number(part), 0);
  const intervals = (value: string) => value.split(/\r?\n/).filter(line => line.includes("-->")).map(line => line.split("-->").map(part => Math.round(stamp(part.trim().split(/\s/)[0]) * 1000)));
  const richIntervals = richCues.map((c: any) => [Math.round(c.startSeconds * 1000), Math.round(c.endSeconds * 1000)]);
  assert.deepEqual(intervals(captionFiles[1]), richIntervals); assert.deepEqual(intervals(captionFiles[2]), richIntervals);
  for (const [i, extension] of ["json", "srt", "vtt"].entries()) await writeFile(join(destination, `captions.${extension}`), captionFiles[i]);
  assert.equal(plan.policy.scenePauseSeconds, 1);
  assert.ok(plan.boundaries.some(b => b.outgoingSegmentId === b.incomingSegmentId));
  assert.ok(plan.boundaries.some(b => b.outgoingSegmentId !== b.incomingSegmentId));
  const sourceProof = [];
  for (const [segmentId, f] of bySegment) {
    const ranges = plan.sourceRanges.filter(r => r.segmentId === segmentId);
    const actual = Buffer.concat(await Promise.all(ranges.map(async r => pcm(await readFile(join(p.projectPath, r.derivedMedia!.artifactRef))))));
    assert.deepEqual(actual, pcm(f.bytes));
    assert.deepEqual(await readFile(join(p.projectPath, `artifacts/narration/audio/${segmentId}.wav`)), f.bytes);
    sourceProof.push({ segmentId, fixture: f.index, hash: hash(f.bytes), frameCount: actual.length / 2, ranges: ranges.length });
  }
  const task = await prepareRequest(p);
  const { current } = await recordAllGraphics(p.projectPath, task.requestPath);
  const built = await structuralPackage(p, current);
  const root = join(p.projectPath, "render-package"), entry = join(root, "index.html");
  const colors = ["#172a36", "#355070", "#16697a", "#624264", "#4b5320", "#744210", "#183e4b"];
  let html = await readFile(entry, "utf8");
  for (const [i, s] of plan.sceneVisibility.entries()) html = html.replace(`data-scene-id="${s.sceneId}"`, `data-scene-id="${s.sceneId}" style="background:${colors[i]}"`);
  await writeFile(entry, html);
  const cli = resolve("node_modules/hyperframes/dist/cli.js");
  for (const operation of ["lint", "validate", "inspect"]) {
    console.log(`HyperFrames ${operation}`);
    const r = await runFile(process.execPath, [cli, operation, root, "--json"], { timeout: 120_000 }); await writeFile(join(destination, `${operation}.json`), r.stdout);
  }
  const sealed = await seal(p.projectPath);
  await copyFile(entry, join(destination, "approved-index.html"));
  await copyFile(join(root, "manifest.json"), join(destination, "approved-manifest.json"));
  assert.equal((await p.client.importProductionPackage(p.projectId, { taskId: task.request.taskId, outputRefs: ["render-package/manifest.json", "render-package/report.md"] }) as any).status, "imported");
  assert.equal((await p.client.approveStage(p.projectId, { stage: "render_package", artifactVersion: sealed.packageVersion, artifactHash: sealed.packageHash, approver: "fixture-operator" }) as any).status, "approved");
  const approved = await p.runtime().renderPackages!.resolveExecutionInput({ projectId: p.projectId }); assert.equal(approved.status, "ready");
  const frozenBefore = await Promise.all((approved as any).input.members.map(async (m: any) => [m.resolvedProjectPath, hash(await readFile(m.resolvedProjectPath))]));
  const renderer = p.runtime().renderer!;
  const started = await renderer.startRender({ projectId: p.projectId }); assert.equal(started.status, "started", JSON.stringify(started));
  let status: any;
  for (let i = 0; i < 360; i++) {
    status = await renderer.readStatus({ projectId: p.projectId });
    if (["succeeded", "failed", "blocked"].includes(status.status)) break;
    if (i % 10 === 0) console.log(`Render ${status.status}`);
    await new Promise(r => setTimeout(r, 1000));
  }
  await writeFile(join(destination, "render-status.json"), JSON.stringify(status, null, 2));
  await writeFile(join(destination, "render-logs.json"), JSON.stringify(await renderer.readLogs({ projectId: p.projectId }), null, 2));
  assert.equal(status.status, "succeeded", JSON.stringify(status));
  const video = join(destination, "preview.mp4"); await copyFile(join(p.projectPath, status.outputs[0].artifactRef), video);
  const probe = JSON.parse((await runFile("ffprobe", ["-v", "error", "-show_format", "-show_streams", "-of", "json", video])).stdout);
  assert.ok(Math.abs(Number(probe.format.duration) - ready.summary.totalDurationSeconds) <= 1 / 30 + 0.01);
  const decoded = await runFile("ffmpeg", ["-v", "error", "-i", video, "-vn", "-ac", "1", "-ar", "24000", "-f", "f32le", "pipe:1"], { encoding: "buffer", maxBuffer: 10_000_000 });
  const outputPcm = decoded.stdout as unknown as Buffer;
  const boundaryProof = [];
  for (const [i, b] of plan.boundaries.entries()) {
    const left = Math.round((b.productionSpeechEndSeconds + .03) * 24000), right = Math.round((b.productionNextSpeechSeconds - .03) * 24000);
    let peak = 0;
    for (let s = left; s < right; s++) peak = Math.max(peak, Math.abs(outputPcm.readFloatLE(s * 4)));
    assert.ok(peak < .005, `Decoded boundary ${i}: ${peak}`);
    assert.ok(b.productionNextSpeechSeconds - b.productionSpeechEndSeconds >= 1 - 1 / 24000);
    boundaryProof.push({ ...b, decodedQuietPeak: peak, sampledQuietSeconds: (right-left)/24000 });
  }
  await mkdir(join(destination, "frames"), { recursive: true });
  for (const [i, b] of plan.boundaries.slice(0, 2).entries()) {
    for (const [label, time, sceneIndex] of [
      ["before", b.productionSpeechEndSeconds - .05, i],
      ["outgoing-silence", b.visualSwitchSeconds - .1, i],
      ["incoming-silence", b.visualSwitchSeconds + .1, i+1],
      ["after", b.productionNextSpeechSeconds + .1, i+1]
    ] as const) {
      const path = join(destination, "frames", `boundary-${i+1}-${label}.png`);
      await runFile("ffmpeg", ["-v", "error", "-ss", String(time), "-i", video, "-frames:v", "1", "-y", path]);
      const pixel = await sharp(path).extract({ left: 10, top: 10, width: 1, height: 1 }).removeAlpha().raw().toBuffer();
      const expected = colors[sceneIndex].slice(1).match(/../g)!.map(x => parseInt(x, 16));
      expected.forEach((v, c) => assert.ok(Math.abs(pixel[c]-v)<20, `${label} scene ${sceneIndex}: ${pixel}`));
      if (label.includes("silence")) {
        const captionPixel = await sharp(path).extract({ left: 130, top: 550, width: 1, height: 1 }).removeAlpha().raw().toBuffer();
        expected.forEach((v, c) => assert.ok(Math.abs(captionPixel[c]-v)<20, `${label}: captions must clear the gap`));
      }
    }
  }
  for (const [path, before] of frozenBefore) assert.equal(hash(await readFile(path)), before);
  assert.deepEqual({ sourceCalls, alignmentCalls }, calls);
  for (const id of sourceFiles) assert.deepEqual(await readFile(join(sourceRoot, `artifacts/narration/audio/${id}.wav`)), sourceBytes.get(id));
  await writeFile(join(destination, "proof.json"), JSON.stringify({ sourceRoot, originalHashes: Object.fromEntries([...sourceBytes].map(([id,b]) => [id, hash(b)])), fixtureProvenance: fixtures.map(({ bytes, ...f }) => ({ ...f, hash: hash(bytes) })), calls, sourceProof, boundaryProof, captionIntervalsMs: richIntervals, frozenMemberHashes: frozenBefore, timeline: built.timeline, probe, package: sealed }, null, 2));
  console.log(`PASS real speech, exact source samples, ${plan.boundaries.length} decoded silent boundaries, eight scene frames, immutable execution: ${video}`);
} finally { await p.cleanup(); }
