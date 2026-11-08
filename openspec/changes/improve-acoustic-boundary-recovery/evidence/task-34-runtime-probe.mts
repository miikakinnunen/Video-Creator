/** Task 3.4 manual verification driver. Uses copied archive audio and real
 * executors; never generates speech, downloads assets or publishes a timeline.
 * Run cold and restart as separate processes against one disposable directory. */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { copyFile, mkdir, open, readFile, readdir, realpath, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { createPacingFixture } from "../../../../tests/29_add-natural-scene-pauses/fixtures/pacing-fixtures.ts";
import { inspectPcmWave } from "../../../../src/filesystem/pcm-wave.ts";
import { createSceneSpeechEdgeProvider, defaultSceneSpeechEdgeModelDirectory, acousticModelFiles } from "../../../../src/timeline/scene-speech-edge-provider.ts";
import { createNodeNarrationProcessExecutor } from "../../../../src/narration/narration-process.ts";
import { matchSceneSpeechBoundaries } from "../../../../src/timeline/scene-speech-boundaries.ts";
import { sceneSpeechEdgeBindingHash, hashSceneSpeechEdgeEvidence, isSceneSpeechEdgeEvidence, validateSceneSpeechEdgeEvidence, sceneSpeechEdgeRuntime } from "../../../../src/timeline/scene-acoustic-boundaries.ts";
import { validateProductionTimeline } from "../../../../src/timeline/timeline-state.ts";

const mode = process.argv[2], root = resolve(process.argv[3] ?? "");
assert.ok(["cold", "restart", "failures", "legacy-save", "legacy-read"].includes(mode));
assert.ok(root.startsWith("/tmp/acoustic-task34-"), "Only a disposable task-34 root is supported");
const output = resolve(process.argv[4]);
const sha = (bytes: Uint8Array | string) => `sha256:${createHash("sha256").update(bytes).digest("hex")}`;
const archive = resolve("openspec/changes/archive/2026-10-25-add-natural-scene-pauses/evidence/double-slit");
const modelDirectory = defaultSceneSpeechEdgeModelDirectory();
const temporaryRoot = join(root, "temporary");
await mkdir(temporaryRoot, { recursive: true });
let workerCalls = 0;
const operations: string[] = [], processOutcomes: unknown[] = [];
const realExecutor = createNodeNarrationProcessExecutor();
const executor = { async execute(request: Parameters<typeof realExecutor.execute>[0]) {
  const wire = JSON.parse(request.stdin);
  assert.equal(wire.operation, "verify-scene-edges");
  operations.push(wire.operation); workerCalls++;
  const outcome = await realExecutor.execute(request);
  processOutcomes.push(outcome.status === "exited" ? { status: outcome.status, exitCode: outcome.exitCode,
    data: JSON.parse(outcome.stdout).data } : outcome);
  return outcome;
} };
const cachePath = join(root, "evidence.json");
const requestPath = join(root, "request.json");
const readCache = async () => JSON.parse(await readFile(cachePath, "utf8"));
let request: any;
const report: any = { mode, workerCalls: 0, operations, processOutcomes, status: "RUNNING" };
try {
  if (mode === "cold") {
    const timing = JSON.parse(await readFile(join(archive, "regenerated-alignment/speech-timing.json"), "utf8"));
    const measured = timing.segments.find((s: any) => s.segmentId === "script-competing-interpretations");
    const original = join(archive, "regenerated-source-segment/script-competing-interpretations.wav");
    const bytes = await readFile(original);
    assert.equal(sha(bytes), "sha256:eadabd83ce214eabe741587c1d510de2207b38b983a1c0634eb4b70bb6d5b059");
    await copyFile(original, join(root, "source.wav"));
    const file = await open(join(root, "source.wav"));
    let wave;
    try { wave = await inspectPcmWave(file); } finally { await file.close(); }
    const inputs: any = structuredClone(createPacingFixture().inputs);
    const parts = measured.phrases.map((p: any) => p.words.map((w: any) => w.text).join(" "));
    const passages = [parts.slice(0, 2).join(" "), parts.slice(2).join(" ")];
    const text = passages.join(" ");
    inputs.editorial.scriptSections = [{ kind: "context", text, claimIds: [] }];
    inputs.editorial.storyboardScenes = passages.map((narration, i) => ({ ...inputs.editorial.storyboardScenes[0],
      sceneId: `scene-${i + 1}`, order: i + 1, narration, startSeconds: i, endSeconds: i + 1, scriptSectionIds: ["context"] }));
    const source = { ...inputs.narration.segments[0], text, audioArtifactRef: "source.wav", inputAudioHash: sha(bytes),
      durationSeconds: wave.frames / wave.sampleRate, sampleRate: wave.sampleRate, channels: wave.channels };
    inputs.narration.segments = [source];
    inputs.speechTiming.segments = [{ ...measured, segmentId: source.segmentId, durationSeconds: source.durationSeconds }];
    const matched = matchSceneSpeechBoundaries(inputs);
    assert.equal(matched.status, "matched", JSON.stringify(matched));
    if (matched.status !== "matched") throw new Error("No semantic boundary");
    request = { inputs, boundaries: matched.boundaries, bindingHash: sceneSpeechEdgeBindingHash(inputs, matched.boundaries) };
    const result = await createSceneSpeechEdgeProvider({ projectPath: root, temporaryRoot, executor }).verify(request);
    assert.equal(result.status, "verified", JSON.stringify(result));
    if (result.status !== "verified") throw new Error("No measured envelope");
    assert.ok(validateSceneSpeechEdgeEvidence(result.evidence, inputs, matched.boundaries));
    assert.deepEqual(result.evidence.runtime, sceneSpeechEdgeRuntime);
    for (const crop of result.evidence.boundaries[0].crops) for (const side of ["outgoing", "incoming"] as const) {
      assert.ok(crop[side].originalSupport && crop[side].intersectedSupport);
    }
    assert.equal(workerCalls, 1);
    await writeFile(cachePath, JSON.stringify(result.evidence));
    await writeFile(requestPath, JSON.stringify(request));
    report.evidenceHash = result.evidence.evidenceHash;
    report.runtime = result.evidence.runtime;
    report.modelHashes = {};
    for (const [name, expected] of Object.entries(acousticModelFiles)) {
      const actual = sha(await readFile(join(modelDirectory, name)));
      assert.equal(actual, `sha256:${expected}`); report.modelHashes[name] = actual;
    }
    report.ffmpeg = {};
    for (const binary of ["ffmpeg", "ffprobe"]) {
      const path = execFileSync("which", [binary], { encoding: "utf8" }).trim();
      report.ffmpeg[binary] = { path: await realpath(path), hash: sha(await readFile(path)),
        version: execFileSync(binary, ["-version"], { encoding: "utf8" }).split("\n")[0] };
    }
  } else {
    request = JSON.parse(await readFile(requestPath, "utf8"));
    const frozen = await readFile(cachePath, "utf8"), evidence = JSON.parse(frozen);
    const warm = () => createSceneSpeechEdgeProvider({ projectPath: root, temporaryRoot,
      modelDirectory: join(root, "absent-model"), executor, readCachedEvidence: readCache });
    assert.deepEqual(await warm().verify(request), { status: "verified", evidence });
    report.reusedHash = evidence.evidenceHash;
    if (mode.startsWith("legacy-")) {
      const historicPath = join(archive, "acoustic-runtime-current/timeline-1.json");
      const historicBytes = await readFile(historicPath);
      const saved = join(root, "legacy-timeline.json");
      if (mode === "legacy-save") await writeFile(saved, historicBytes, { flag: "wx" });
      const savedBytes = await readFile(saved), historic = JSON.parse(savedBytes.toString());
      assert.deepEqual(savedBytes, historicBytes);
      assert.ok(validateProductionTimeline(historic).valid);
      assert.ok(isSceneSpeechEdgeEvidence(historic.pacing.acousticEvidence));
      const obsolete = await createSceneSpeechEdgeProvider({ projectPath: root, temporaryRoot,
        modelDirectory: join(root, "absent-model"), executor,
        readCachedEvidence: async () => historic.pacing.acousticEvidence }).verify(request);
      assert.equal(obsolete.status, "blocked");
      assert.equal(workerCalls, 0);
      assert.deepEqual(await readFile(saved), historicBytes);
      report.legacy = { path: historicPath, hash: sha(historicBytes), timelineSchema: historic.schemaVersion,
        pacingSchema: historic.pacing.schemaVersion, evidenceSchema: historic.pacing.acousticEvidence.schemaVersion,
        evidenceAlgorithm: historic.pacing.acousticEvidence.algorithmVersion, readable: true, unchanged: true,
        obsoleteCurrentAuthority: obsolete };
    } else if (mode === "restart") {
      report.invalidations = [];
      for (const kind of ["source", "reference", "runtime", "model", "context"]) {
        const changedRequest = structuredClone(request), changed = structuredClone(evidence);
        if (kind === "source") {
          changedRequest.inputs.speechTiming.segments[0].phrases[0].words[0].confidence = .1;
          changedRequest.bindingHash = sceneSpeechEdgeBindingHash(changedRequest.inputs, changedRequest.boundaries);
        }
        if (kind === "reference") changed.referenceAuthority.encoderPolicy = "unreviewed";
        if (kind === "runtime") changed.runtime.python = "0.0.0";
        if (kind === "model") changed.model.revision = "unreviewed";
        if (kind === "context") changed.boundaries[0].crops[0].contextHash = sha("changed");
        const { evidenceHash: _, ...base } = changed;
        changed.evidenceHash = hashSceneSpeechEdgeEvidence(base);
        const result = await createSceneSpeechEdgeProvider({ projectPath: root, temporaryRoot,
          modelDirectory: join(root, "absent-model"), executor, readCachedEvidence: async () => changed }).verify(changedRequest);
        assert.equal(result.status, "blocked"); report.invalidations.push({ kind, result });
      }
      assert.equal(workerCalls, 0);
    } else {
      report.failures = [];
      const blocked = async (label: string, options = {}) => {
        const result = await createSceneSpeechEdgeProvider({ projectPath: root, temporaryRoot, modelDirectory, executor, ...options }).verify(request);
        assert.equal(result.status, "blocked", label);
        report.failures.push({ label, result });
      };
      await blocked("missing-model", { modelDirectory: join(root, "absent-model") });
      const badModel = join(root, "invalid-model"); await mkdir(badModel);
      await writeFile(join(badModel, "model_quantized.onnx"), "invalid");
      await blocked("invalid-model", { modelDirectory: badModel });
      const deployed = join(root, "runtime-drift");
      await mkdir(join(deployed, "scripts"), { recursive: true });
      await mkdir(join(deployed, "runtime/narration"), { recursive: true });
      const worker = resolve("scripts/acoustic_boundary_worker.py");
      const copy = join(deployed, "scripts/acoustic_boundary_worker.py"); await copyFile(worker, copy);
      assert.equal(sha(await readFile(copy)), sha(await readFile(worker)));
      const manifest = JSON.parse(await readFile("runtime/narration/runtime-manifest.json", "utf8"));
      manifest.packages.numpy = "0.0.0";
      await writeFile(join(deployed, "runtime/narration/runtime-manifest.json"), JSON.stringify(manifest));
      await blocked("runtime-manifest-drift", { workerPath: copy });
      const pathBefore = process.env.PATH;
      try { process.env.PATH = join(root, "no-tools"); await blocked("missing-ffmpeg"); }
      finally { process.env.PATH = pathBefore; }
      assert.equal(workerCalls, 2, "Only runtime-drift and missing-FFmpeg start the real worker");
    }
    assert.equal(await readFile(cachePath, "utf8"), frozen);
  }
  assert.equal(sha(await readFile(join(root, "source.wav"))), "sha256:eadabd83ce214eabe741587c1d510de2207b38b983a1c0634eb4b70bb6d5b059");
  assert.deepEqual(await readdir(temporaryRoot), [], "Every invocation directory is cleaned");
  report.sourceUnchanged = true; report.temporaryStorageClean = true; report.status = "PASS";
} finally {
  report.workerCalls = workerCalls;
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, JSON.stringify(report, null, 2) + "\n");
  console.log(JSON.stringify({ mode, status: report.status, workerCalls, output }));
}
