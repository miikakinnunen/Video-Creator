/** Disposable service smoke: node --import tsx tests/26_align-caption-quality-contracts/verify-caption-service-chain.ts */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { createLocalShellServer } from "../../src/backend/index.js";
import type { LocalShellServerDependencyOptions } from "../../src/backend/start.js";
import { createShellApiClient, ShellApiError } from "../../src/frontend/api-client.js";
import { createProductionCaptionQualityInputReader } from "../../src/quality/production-quality-runtime.js";
import { createStructuredCaptionQualityAnalyzer } from "../../src/quality/structured-caption-quality-analyzer.js";
import { defaultPublishCandidateQualityPolicy } from "../../src/quality/policy.js";
import type { QualityAssessment, QualityPackageEvidence } from "../../src/quality/index.js";
import type { NarrationStateFile, FormattedCaptionCue } from "../../src/narration/index.js";
import { createArtifactSetFixture } from "../06_research-script-storyboard-artifacts/fixtures/artifact-fixtures.js";
import { createCurrentQualityPackageEvidenceFixture } from "../18_surface-production-workflow-and-quality/fixtures/quality-fixtures.js";
import { registeredCaptionRuntimeFixture } from "./fixtures/caption-runtime-fixture.js";
import { assertCaptionSuccessor } from "../28_improve-caption-phrase-grouping/assert-caption-successor.js";

// Import the default graph without starting the entry point listener.
process.env.NODE_ENV = "test";
const { createLocalShellServerDependencies } = await import("../../src/backend/start.js");
const root = await mkdtemp(join(tmpdir(), "caption-service-chain-"));
let sequence = 0;
let dense = false;
let audioCalls = 0;
let alignmentShift = 0;
const grouping = process.argv.includes("--grouping");
const apparatus = "Keep three parts of the apparatus in view,";
const scriptText = grouping ? `${apparatus} then watch the screen. ${apparatus} One. Two.`
  : "Electroencephalography. Counterrevolutionaries. Incomprehensibilities.";
const duration = grouping ? 8.0006 : 4.0006;
const options: LocalShellServerDependencyOptions = {
  workspaceRoot: root, environment: { BRAVE_SEARCH_API_KEY: "fixture-key" }, createId: () => `source-${++sequence}`,
  fetch: async () => Response.json({ web: { results: [1, 2, 3].map(index => ({ url: `https://example.com/${index}`, title: `Evidence ${index}` })) } }),
  narrationProviderFactory: { async create(providerId) { return { providerId, async generateSegment(input) {
    audioCalls++;
    const samples = Math.round(duration * 24000);
    const audio = Buffer.alloc(44 + samples * 2);
    audio.write("RIFF", 0); audio.writeUInt32LE(audio.length - 8, 4); audio.write("WAVEfmt ", 8);
    audio.writeUInt32LE(16, 16); audio.writeUInt16LE(1, 20); audio.writeUInt16LE(1, 22);
    audio.writeUInt32LE(24000, 24); audio.writeUInt32LE(48000, 28); audio.writeUInt16LE(2, 32); audio.writeUInt16LE(16, 34);
    audio.write("data", 36); audio.writeUInt32LE(audio.length - 44, 40);
    const audioArtifactRef = `artifacts/narration/audio/${input.segmentId}.wav`;
    await mkdir(dirname(join(input.projectPath, audioArtifactRef)), { recursive: true });
    await writeFile(join(input.projectPath, audioArtifactRef), audio);
    return { status: "generated", providerId, audioArtifactRef, durationSeconds: duration, timingQuality: "exact", warnings: [],
      providerMetadata: { schemaVersion: 1, id: providerId, version: "pcm-smoke" },
      media: { kind: "verified-audio", artifactRef: audioArtifactRef, durationSeconds: duration, container: "wav", codec: "pcm_s16le", sampleRate: 24000, channels: 1, byteSize: audio.length } };
  } }; } },
  speechTimingAdapter: { async align(input) {
    const words = input.approvedText.split(" ");
    return { status: "aligned", segment: { segmentId: input.segmentId, audioArtifactRef: input.audioArtifactRef,
      inputAudioHash: input.inputAudioHash, durationSeconds: input.durationSeconds,
      phrases: words.map((text, index) => {
        const startSeconds = dense ? duration - .02 : index * duration / words.length + alignmentShift;
        const endSeconds = dense ? duration : Math.min(duration, (index + 1) * duration / words.length + alignmentShift);
        return { phraseId: `${input.segmentId}-${index}`, text, startSeconds, endSeconds, confidence: 1, provenance: "forced-aligned",
          words: [{ wordId: `${input.segmentId}-word-${index}`, text, startSeconds, endSeconds, confidence: 1, provenance: "forced-aligned" }] };
      }) } };
  } }
};
let dependencies = createLocalShellServerDependencies(options);
let server = createLocalShellServer(dependencies);
const statuses: number[] = [];
const client = createShellApiClient({ fetch: async (url, init) => {
  const response = await server.inject({ method: (init?.method ?? "GET") as "GET" | "POST", url,
    ...(init?.body === undefined ? {} : { payload: String(init.body), headers: { "content-type": "application/json" } }) });
  statuses.push(response.statusCode);
  return new Response(response.body, { status: response.statusCode, headers: { "content-type": "application/json" } });
} });
async function restart() {
  await server.close();
  dependencies = createLocalShellServerDependencies(options);
  server = createLocalShellServer(dependencies);
}
const hash = (bytes: Uint8Array) => createHash("sha256").update(bytes).digest("hex");
function intervals(text: string) {
  return [...text.matchAll(/(\d\d):(\d\d):(\d\d)[,.](\d{3}) --> (\d\d):(\d\d):(\d\d)[,.](\d{3})/g)]
    .map(match => [1, 5].map(i => (+match[i] * 3600000 + +match[i + 1] * 60000 + +match[i + 2] * 1000 + +match[i + 3]) / 1000));
}
try {
  const { project } = await client.createProject({ source: { kind: "topic", value: "Caption service verification" } });
  const projectId = project.projectId;
  const input = { projectId };
  await client.discoverSources(projectId, {});
  for (const id of [1, 2, 3]) await client.pasteSourceText(projectId, `source-${id}`, "Council members approved funding for more frequent buses and maintenance in the next fiscal year.");
  const approval = await client.approveSourceReadiness(projectId, { approver: "smoke-operator" });
  const sourceCollectionHash = (approval.result as { approval: { collectionHash: string } }).approval.collectionHash;
  const base = createArtifactSetFixture({ projectId, sourceCollectionHash, reviewFlags: [] });
  // Intentional synthetic editorial input, imported and approved through normal operations.
  const script = { ...base.script, sections: base.script.sections.map(section => ({ ...section, text: scriptText, claimIds: ["claim-1"], absenceReason: undefined })) };
  const artifactSet = { ...base, script, storyboard: { ...base.storyboard, scenes: base.storyboard.scenes.map(scene => ({ ...scene,
    scriptSectionIds: script.sections.map(section => section.kind), narration: script.sections.map(section => section.text).join(" ") })) } };
  assert.equal((await client.importArtifacts(projectId, { source: "manual-json", artifactSet }) as { status: string }).status, "imported");
  for (const stage of ["research_brief", "script", "storyboard"] as const) {
    const active = await client.readActiveArtifacts(projectId) as { artifacts: { stageId: string; artifactVersion: number; artifactHash: string }[] };
    const artifact = active.artifacts.find(artifact => artifact.stageId === stage)!;
    assert.equal((await client.approveStage(projectId, { stage, artifactVersion: artifact.artifactVersion, artifactHash: artifact.artifactHash, approver: "smoke-operator" }) as { status: string }).status, "approved");
  }
  assert.equal((await client.generateNarration(projectId)).status, "succeeded");
  const loaded = await dependencies.workspace.loadProject(input);
  assert.equal(loaded.status, "loaded");
  if (loaded.status !== "loaded") throw new Error("Project missing");
  const projectPath = loaded.snapshot.projectPath;
  const activePath = join(projectPath, "artifacts/narration/active.json");
  const state = async (): Promise<NarrationStateFile> => JSON.parse(await readFile(activePath, "utf8"));
  const audioBefore = await state();
  const audioHashes = await Promise.all(audioBefore.segments.map(async s => hash(await readFile(join(projectPath, s.audioArtifactRef!)))));
  const ttsCalls = audioCalls;
  const captionPaths = ["subtitles.json", "subtitles.srt", "subtitles.vtt"];
  const captionBytes = () => Promise.all(captionPaths.map(name => readFile(join(projectPath, "artifacts/narration", name))));
  const assertRegistered = async (present: boolean) => {
    const loaded = await dependencies.workspace.loadProject(input);
    assert.equal(loaded.status, "loaded");
    if (loaded.status !== "loaded") throw new Error("Project missing");
    const serialized = JSON.stringify(loaded.snapshot.manifest);
    for (const id of ["narration-subtitles-rich", "narration-subtitles-srt", "narration-subtitles-vtt"]) assert.equal(serialized.includes(`"${id}"`), present, id);
    if (present) for (const id of ["narration-speech-timing", "production-timeline"]) assert.ok(serialized.includes(`"${id}"`), id);
  };
  const missingAlignment = await dependencies.timeline.readiness(input);
  assert.notEqual(missingAlignment.status, "ready");
  assert.ok(missingAlignment.issues.some(issue => issue.code === "missing-timeline"));
  await assert.rejects(readFile(join(projectPath, "artifacts/narration/speech-timing.json")), { code: "ENOENT" });
  const beforeTiming = await dependencies.narration.readStage(input);
  assert.equal(beforeTiming.timing.status, "missing");
  assert.equal(beforeTiming.recommendedNextAction, "generate-timing");
  assert.equal((await state()).captionFormattingIssues?.length ?? 0, 0);
  assert.equal((await client.generateSubtitleTiming(projectId)).status, "succeeded");
  assert.equal((await client.exportSubtitles(projectId)).status, "succeeded");
  assert.equal((await client.generateProductionTimeline(projectId)).status, "succeeded");
  assert.equal((await dependencies.timeline.readiness(input)).status, "ready");
  const initialState = await state();
  const initialBytes = await captionBytes();
  const rich: { cues: FormattedCaptionCue[] } = JSON.parse(initialBytes[0].toString());
  if (grouping) {
    for (const segment of initialState.segments) {
      const cues = rich.cues.filter(cue => cue.segmentId === segment.segmentId);
      assert.equal(cues.map(cue => cue.text).join(" "), scriptText);
      assert.ok(cues.some(cue => cue.text.includes(apparatus)), "The apparatus phrase stays coherent");
      let wordIndex = 0;
      for (const cue of cues) {
        const count = cue.text.split(/\s+/u).length;
        assert.deepEqual(cue.phraseIds, Array.from({ length: count }, (_, i) => `${segment.segmentId}-${wordIndex + i}`));
        wordIndex += count;
      }
    }
  }
  for (const [index, cue] of rich.cues.entries()) {
    assert.ok(cue.text.length / (cue.endSeconds - cue.startSeconds) <= 20);
    const dwell = Math.round(cue.endSeconds * 1000) - Math.round(cue.startSeconds * 1000);
    assert.ok(dwell >= 400 && dwell <= 7000);
    assert.ok(cue.lines.length <= 2 && cue.lines.every(line => line.length <= 42));
    if (index) assert.ok(Math.round(cue.startSeconds * 1000) - Math.round(rich.cues[index - 1].endSeconds * 1000) >= 40);
  }
  const expected = rich.cues.map(cue => [cue.startSeconds, cue.endSeconds]);
  assert.deepEqual(intervals(initialBytes[1].toString()), expected);
  assert.deepEqual(intervals(initialBytes[2].toString()), expected);
  await assertRegistered(true);
  const timeline = await dependencies.timeline.read(input);
  assert.equal(timeline.status, "current");
  if (timeline.status !== "current") throw new Error("Timeline missing");
  assert.equal(timeline.timeline.coverage.captionCueCount, rich.cues.length);
  for (const cue of rich.cues) assert.equal(timeline.timeline.spans.filter(s => s.kind === "spoken" && s.segmentId === cue.segmentId && s.cueIds.includes(cue.cueId)).length, 1);
  // Use only package/output context fixtures; read the newly generated rich file and real canonical timeline.
  const context = await registeredCaptionRuntimeFixture(join(root, "quality-context"));
  const reader = createProductionCaptionQualityInputReader({ ...context.dependencies,
    workspace: dependencies.workspace, timeline: dependencies.timeline, assets: dependencies.assets });
  const qualityEvidence = createCurrentQualityPackageEvidenceFixture() as unknown as QualityPackageEvidence;
  const assessment: QualityAssessment = { schemaVersion: 1, projectId, assessmentId: "service-smoke", status: "running",
    input: { ...qualityEvidence, output: { ...qualityEvidence.output, outputHash: context.outputHash } },
    policyId: defaultPublishCandidateQualityPolicy.policyId, queuedAt: dependencies.now(), issues: [] };
  const qualityInput = await reader.read({ assessment });
  assert.equal(qualityInput.status, "available");
  if (qualityInput.status !== "available") throw new Error(JSON.stringify(qualityInput));
  assert.deepEqual(qualityInput.value.cues.map(c => [c.startSeconds, c.endSeconds]), expected);
  const analyzed = await createStructuredCaptionQualityAnalyzer({ inputReader: reader }).analyze({ assessment, policy: defaultPublishCandidateQualityPolicy });
  assert.equal(analyzed.status, "completed");
  if (analyzed.status !== "completed") throw new Error(JSON.stringify(analyzed));
  assert.deepEqual(analyzed.findings, []);
  await restart();
  assert.equal((await dependencies.timeline.readiness(input)).status, "ready");
  dense = true;
  await assert.rejects(client.generateSubtitleTiming(projectId), error => {
    assert.ok(error instanceof ShellApiError);
    assert.equal(error.statusCode, 409);
    const payload = error.payload as { issues: { message: string; measuredDurationSeconds?: number; requiredDurationSeconds?: number; remediation: string }[] };
    assert.match(payload.issues[0].message, /synchronization window/);
    if (!grouping) assert.ok(scriptText.split(" ").some(word => payload.issues[0].message.includes(JSON.stringify(word))));
    assert.equal(payload.issues[0].measuredDurationSeconds, undefined);
    assert.equal(payload.issues[0].requiredDurationSeconds, undefined);
    assert.match(payload.issues[0].remediation, /unchanged.*retry/i);
    return true;
  });
  assert.ok((await state()).captionFormattingIssues?.length);
  await assertRegistered(false);
  await restart();
  assert.equal((await client.readNarrationReadiness(projectId)).status, "blocked");
  assert.notEqual((await dependencies.timeline.readiness(input)).status, "ready");
  await assert.rejects(client.exportSubtitles(projectId), error => error instanceof ShellApiError && error.statusCode === 409);
  await assert.rejects(client.generateProductionTimeline(projectId), error => error instanceof ShellApiError && error.statusCode === 409);
  assert.equal((await client.readNarrationRenderPreflight(projectId)).status, "blocked");
  assert.deepEqual((await state()).segments, audioBefore.segments);
  const history = join(projectPath, `artifacts/narration/versions/v${initialState.version!.version}`);
  assert.deepEqual(JSON.parse(await readFile(join(history, "active.json"), "utf8")), initialState);
  for (const [i, name] of captionPaths.entries()) assert.deepEqual(await readFile(join(history, name)), initialBytes[i]);
  assert.deepEqual(await captionBytes(), initialBytes);
  dense = false;
  await restart();
  assert.equal((await client.readNarrationReadiness(projectId)).status, "blocked");
  assert.equal((await client.generateSubtitleTiming(projectId)).status, "succeeded");
  assert.deepEqual((await state()).captionFormattingIssues, []);
  assert.notEqual((await dependencies.timeline.readiness(input)).status, "ready");
  assert.equal((await client.exportSubtitles(projectId)).status, "succeeded");
  assert.equal((await client.generateProductionTimeline(projectId)).status, "succeeded");
  await assertRegistered(true);
  await restart();
  assert.equal((await dependencies.timeline.readiness(input)).status, "ready");
  assert.equal((await client.readNarrationReadiness(projectId)).status, "ready");
  assert.deepEqual(await captionBytes(), initialBytes);
  assert.equal(audioCalls, ttsCalls);
  assert.deepEqual(await Promise.all((await state()).segments.map(async s => hash(await readFile(join(projectPath, s.audioArtifactRef!))))), audioHashes);
  for (const [i, name] of captionPaths.entries()) assert.deepEqual(await readFile(join(history, name)), initialBytes[i]);
  const successor = grouping ? await assertCaptionSuccessor({ projectId, projectPath, timeline: dependencies.timeline,
    regenerate: async () => {
      alignmentShift = .04;
      assert.equal((await client.generateSubtitleTiming(projectId)).status, "succeeded");
      assert.notEqual((await dependencies.timeline.readiness(input)).status, "ready");
      assert.equal((await client.exportSubtitles(projectId)).status, "succeeded");
      assert.equal((await client.generateProductionTimeline(projectId)).status, "succeeded");
      await restart();
      assert.equal((await dependencies.timeline.readiness(input)).status, "ready");
      assert.equal((await client.readNarrationReadiness(projectId)).status, "ready");
    } }) : undefined;
  assert.equal(audioCalls, ttsCalls);
  assert.deepEqual(await Promise.all((await state()).segments.map(async s => hash(await readFile(join(projectPath, s.audioArtifactRef!))))), audioHashes);
  assert.ok(statuses.every(code => code === 200 || code === 201 || code === 409));
  console.log(JSON.stringify({ status: "verified", profile: grouping ? "phrase-grouping" : "allocation", routes: statuses.length, cues: rich.cues.length,
    analyzer: analyzed.status, findings: analyzed.findings.length, timeline: "ready after restart and recovery", successor,
    history: "byte-identical", audio: "sha256 unchanged; no additional TTS", root, cleanup: "removed in finally",
    limitation: "synthetic PCM/alignment and package/output context; no real model or render run" }, null, 2));
} finally {
  await server.close();
  await rm(root, { recursive: true, force: true });
}
