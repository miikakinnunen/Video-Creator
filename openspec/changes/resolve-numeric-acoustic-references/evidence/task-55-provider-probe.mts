/** Real offline provider/application acceptance. No fake speech, recognition,
 * media inspection or numeric service; only source discovery is a fixture.
 * Run from the repository root with NODE_ENV=test. */
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile, copyFile, rm, readdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { homedir } from 'node:os';
import { randomUUID, createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { createLocalShellServerDependencies } from '../../../../src/backend/start.ts';
import { createLocalShellServer } from '../../../../src/backend/server.ts';
import { createShellApiClient } from '../../../../src/frontend/api-client.ts';
import { createArtifactSetFixture } from '../../../../tests/06_research-script-storyboard-artifacts/fixtures/artifact-fixtures.ts';
import { createProductionNarrationProviderFactory, createOfflineNarrationRuntimeVerifier } from '../../../../src/narration/production-provider-factory.ts';
import { createKokoroTtsProviderAdapter, createKokoroMediaPromotionBoundary,
  createFfprobeMediaInspector, createFfprobeMediaProbe, createSpeechAlignmentProcessAdapter,
  createNodeNarrationProcessExecutor } from '../../../../src/index.ts';
import { validateNumericAudioSpeechPlan } from '../../../../src/narration/numeric-speech-current.ts';

assert.equal(process.env.NODE_ENV, 'test', 'Prevent automatic development server startup.');
const reportPath = resolve(process.argv[2] ?? '/tmp/numeric-55-result.json');
const outputAudio = resolve(process.argv[3] ?? '/tmp/numeric-55');
const prior = process.argv[4] ? JSON.parse(await readFile(resolve(process.argv[4]), 'utf8')) : undefined;
const root = prior?.root ?? await mkdtemp('/tmp/numeric-55-project-');
assert.ok(/^\/tmp\/numeric-55-project-[A-Za-z0-9]+$/.test(root));
const evidence: any = { ...(prior ?? {}), status: 'RUNNING', error: undefined, stack: undefined, root,
  requests: [...prior?.requests ?? []], processes: [...prior?.processes ?? []], checks: [...prior?.checks ?? []],
  ...(prior ? { resumedFromReport: resolve(process.argv[4]), retainedFailureRoot: undefined } : {}) };
const counts = () => ({ synthesis: evidence.processes.filter((r: any) => r.operation === 'synthesize').length,
  recognition: evidence.processes.filter((r: any) => r.operation === 'align').length });
const hash = (bytes: Uint8Array) => 'sha256:' + createHash('sha256').update(bytes).digest('hex');
const json = async (path: string) => JSON.parse(await readFile(path, 'utf8'));
const python = resolve('runtime/narration/.venv/bin/python');
const cacheRoot = join(process.env.XDG_CACHE_HOME ?? join(homedir(), '.cache'), 'video-creator/narration');
const realExecutor = createNodeNarrationProcessExecutor();
const executor = { async execute(input: any) {
  const request = input.stdin ? JSON.parse(input.stdin) : undefined;
  const record: any = { worker: input.args[0].split('/').at(-1), operation: request?.operation ?? 'verify-runtime',
    ...(request ? { requestId: request.requestId, schemaVersion: request.schemaVersion,
      stdinHash: hash(Buffer.from(input.stdin)), text: request.payload.text,
      language: request.payload.language, voice: request.payload.voice, speed: request.payload.speed,
      modelIdentity: request.payload.modelIdentity } : {}) };
  evidence.processes.push(record);
  console.log(JSON.stringify({ event: 'process-start', ...record }));
  const result = await realExecutor.execute(input);
  record.status = result.status;
  if (result.status === 'exited') {
    record.exitCode = result.exitCode;
    try { const response = JSON.parse(result.stdout); record.responseStatus = response.status;
      record.provider = response.provider; record.data = response.data; }
    catch { record.stderr = result.stderr.slice(-3000); }
  }
  console.log(JSON.stringify({ event: 'process-end', worker: record.worker, status: record.status, exitCode: record.exitCode }));
  return result;
} };
// Same official factory/adapter/options as backend/start.ts; observation wraps
// only the real process executor. Model/voice/language/speed/limits are unchanged.
const provider = createProductionNarrationProviderFactory({
  runtimeVerifier: createOfflineNarrationRuntimeVerifier({ executable: python,
    verifierPath: resolve('scripts/verify_narration_runtime.py'), cacheRoot, executor }),
  createKokoroAdapter: () => createKokoroTtsProviderAdapter({ executable: python,
    workerPath: resolve('scripts/kokoro_worker.py'),
    modelPath: join(cacheRoot, 'kokoro-v1.0/kokoro-v1.0.int8.onnx'),
    voicesPath: join(cacheRoot, 'kokoro-v1.0/voices-v1.0.bin'), modelIdentity: 'kokoro-v1.0.int8',
    voice: 'af_heart', speed: 1, language: 'en-us', temporaryRoot: root,
    timeoutMs: 600_000, createRequestId: randomUUID, executor,
    mediaPromotion: createKokoroMediaPromotionBoundary({ inspector: createFfprobeMediaInspector({ probe: createFfprobeMediaProbe() }), createId: randomUUID }) })
});
const alignment = createSpeechAlignmentProcessAdapter({ executable: python,
  workerPath: resolve('scripts/alignment_worker.py'), temporaryRoot: root, timeoutMs: 180_000,
  modelPath: join(cacheRoot, 'alignment/faster-whisper-tiny.en-0d3d19a'),
  modelIdentity: 'Systran/faster-whisper-tiny.en', language: 'en', minimumConfidence: .5,
  createRequestId: randomUUID, executor });
const options = { workspaceRoot: root, createId: randomUUID,
  environment: { ...process.env, BRAVE_SEARCH_API_KEY: 'fixture-key' },
  narrationProviderFactory: provider, speechTimingAdapter: alignment,
  fetch: async () => Response.json({ web: { results: [1, 2, 3].map(i => ({ url: `https://example.com/numeric55/${i}`, title: `Fixture ${i}` })) } }) };
let dependencies: any, server: any, client: any;
async function start() {
  dependencies = createLocalShellServerDependencies(options);
  server = createLocalShellServer(dependencies);
  const address = await server.listen({ host: '127.0.0.1', port: 0 });
  client = createShellApiClient({ baseUrl: address, fetch: async (url, init) => {
    const response = await fetch(url, init);
    evidence.requests.push({ method: init?.method ?? 'GET', path: new URL(url).pathname, status: response.status });
    return response;
  } });
}
async function restart() { await server.close(); await start(); }
const ready = (value: any) => { assert.equal(value.status, 'ready', JSON.stringify(value)); return value; };
const succeeded = (value: any) => { assert.equal(value.status, 'succeeded', JSON.stringify(value)); return value; };
async function approvedProject(title: string, texts: string[]) {
  const { project } = await client.createProject({ source: { kind: 'topic', value: title } });
  const projectId = project.projectId;
  await client.discoverSources(projectId, {});
  const collection = await dependencies.sources.ensureSourceCollection({ projectId });
  assert.equal(collection.status, 'ready', JSON.stringify(collection));
  for (const sourceId of Object.keys(collection.collection.sources))
    await client.pasteSourceText(projectId, sourceId, 'Synthetic editorial acceptance fixture for numeric narration; no factual claims about a real study.');
  const approval = await client.approveSourceReadiness(projectId, { approver: 'numeric55' });
  const sourceCollectionHash = approval.result.approval.collectionHash;
  const sourceIds = Object.keys(collection.collection.sources);
  assert.equal(sourceIds.length, 3);
  const sourceMapping = new Map(sourceIds.map((id, i) => [`source-${i + 1}`, id]));
  const base = JSON.parse(JSON.stringify(createArtifactSetFixture({ projectId, sourceCollectionHash, reviewFlags: [] })),
    (key, value) => key === 'sourceId' ? sourceMapping.get(value) ?? value : value);
  const script = { ...base.script, sections: base.script.sections.map((s: any, i: number) => ({ ...s, text: texts[i], claimIds: ['claim-1'], absenceReason: undefined })) };
  const artifactSet = { ...base, script, storyboard: { ...base.storyboard,
    scenes: script.sections.map((s: any, i: number) => ({ ...base.storyboard.scenes[0], sceneId: `scene-${i + 1}`,
      order: i + 1, startSeconds: i * 10, endSeconds: (i + 1) * 10, scriptSectionIds: [s.kind], narration: s.text,
      visualRequirement: { requirementId: `graphic-${i + 1}`, kind: 'generated-graphic', brief: 'Synthetic numeric fixture graphic' } })) } };
  const imported = await client.importArtifacts(projectId, { source: 'manual-json', artifactSet });
  assert.equal(imported.status, 'imported', JSON.stringify(imported));
  for (const stage of ['research_brief', 'script', 'storyboard']) {
    const active = await client.readActiveArtifacts(projectId);
    const metadata = active.artifacts.find((a: any) => a.stageId === stage);
    assert.equal((await client.approveStage(projectId, { stage, artifactVersion: metadata.artifactVersion,
      artifactHash: metadata.artifactHash, approver: 'numeric55' })).status, 'approved');
  }
  const loaded = await dependencies.workspace.loadProject({ projectId }); assert.equal(loaded.status, 'loaded');
  return { projectId, projectPath: loaded.snapshot.projectPath, artifactSet };
}
async function inspectAudio(projectPath: string, state: any) {
  const inspected = [];
  for (const segment of state.segments) {
    assert.equal(segment.providerId, 'kokoro-local'); assert.equal(segment.media.kind, 'verified-audio');
    const file = join(projectPath, segment.media.artifactRef), bytes = await readFile(file);
    assert.ok(validateNumericAudioSpeechPlan(segment.speechPlan, state, segment, hash(bytes)));
    assert.equal(segment.speechPlan.providerRequestText, segment.speechPlan.plan.spokenText);
    assert.equal(segment.speechPlan.providerMetadata.id, 'kokoro-local');
    const { stdout } = await promisify(execFile)('ffprobe', ['-v', 'error', '-show_format', '-show_streams', '-of', 'json', file]);
    const probe = JSON.parse(stdout); assert.ok(Number(probe.format.duration) > 0);
    assert.equal(probe.streams[0].codec_name, 'pcm_s16le');
    inspected.push({ segmentId: segment.segmentId, audioArtifactRef: segment.media.artifactRef,
      sha256: hash(bytes), media: segment.media, speechPlan: segment.speechPlan, ffprobe: probe });
  }
  return inspected;
}
try {
  await start();
  const display = 'In 1989, the rate was 12.5% for 12 people.';
  const ordinary = ['These are the results.', 'The study continued.', 'Details are provided.', 'Other views differ.', 'The review is complete.'];
  let main: any, reviewed: any, numeric: any;
  if (!prior) {
  const ambiguity = await approvedProject('Numeric ambiguous preflight', ['A valid 12 comes first.', 'The amount was $12.50.', 'The date was 03/04/1989.', ...ordinary.slice(2)]);
  const beforeAmbiguity = counts();
  const blocked = await client.generateNarration(ambiguity.projectId).then(
    () => { throw new Error('Ambiguous generation unexpectedly succeeded.'); },
    (error: any) => { assert.equal(error.statusCode, 409); return error.payload; });
  assert.equal(blocked.status, 'blocked', JSON.stringify(blocked));
  const issues = blocked.issues ?? blocked.result?.issues;
  assert.ok(issues.some((i: any) => i.code === 'numeric-pronunciation-required' && i.expression === '$12.50'));
  assert.ok(issues.some((i: any) => i.code === 'numeric-pronunciation-required' && i.expression === '03/04/1989'));
  assert.deepEqual(counts(), beforeAmbiguity);
  assert.equal(evidence.processes.length, 0, 'Preflight must precede even provider construction/verifier.');
  evidence.checks.push({ scenario: 'ambiguous currency/date stop entire requested batch before provider/verifier', result: blocked, calls: counts() });

  main = await approvedProject('Fresh numeric real narration', [display, ...ordinary]);
  evidence.projectId = main.projectId;
  numeric = ready(await client.readNumericSpeech(main.projectId));
  assert.equal(numeric.expressions.length, 3);
  // Explicitly review/save all three source-bound defaults before generating.
  for (const initial of numeric.expressions) {
    numeric = ready(await client.readNumericSpeech(main.projectId));
    const entry = numeric.expressions.find((e: any) => e.expression.expressionId === initial.expression.expressionId);
    assert.equal(entry.expression.status, 'parsed');
    const reading = entry.expression.readings.find((r: any) => r.readingId === entry.expression.defaultReadingId);
    assert.equal((await client.setNumericPronunciation(main.projectId, { expectedRevision: numeric.revision,
      expressionId: entry.expression.expressionId, binding: entry.bindings['new-synthesis'], mode: 'new-synthesis',
      readingId: reading.readingId, ...(reading.interpretation ? { interpretation: reading.interpretation } : {}), actor: 'numeric55-reviewed-intent' })).status, 'saved');
  }
  assert.deepEqual(counts(), { synthesis: 0, recognition: 0 });
  numeric = ready(await client.readNumericSpeech(main.projectId));
  reviewed = numeric.plans['script-hook']; assert.equal(reviewed.status, 'resolved');
  assert.equal(reviewed.plan.spokenText, 'In nineteen eighty nine, the rate was twelve point five percent for twelve people.');
  assert.equal(reviewed.plan.sourceMap.length, 3);
  evidence.reviewedPlan = reviewed.plan;
  succeeded(await client.generateNarration(main.projectId));
  assert.deepEqual(counts(), { synthesis: 6, recognition: 0 });
  } else {
    assert.deepEqual(counts(), { synthesis: 6, recognition: 6 });
    const loaded = await dependencies.workspace.loadProject({ projectId: prior.projectId });
    assert.equal(loaded.status, 'loaded');
    const editorial = await dependencies.artifacts.loadActiveArtifactSet({ projectId: prior.projectId });
    assert.equal(editorial.status, 'loaded');
    main = { projectId: prior.projectId, projectPath: loaded.snapshot.projectPath, artifactSet: editorial.artifactSet };
    reviewed = { status: 'resolved', plan: prior.reviewedPlan };
    assert.deepEqual(await readFile(join(main.projectPath, 'artifacts/narration/speech-alignment-raw.json')),
      await readFile(resolve('openspec/changes/resolve-numeric-acoustic-references/evidence/task-55-raw.json')));
    for (const audio of prior.initialAudio) assert.equal(hash(await readFile(join(main.projectPath, audio.audioArtifactRef))), audio.sha256);
    evidence.checks.push({ scenario: 'resume uses exact retained six-WAV/raw cache without reacquisition', status: 'PASS', calls: counts() });
  }
  const activePath = join(main.projectPath, 'artifacts/narration/active.json');
  const activeBytes = await readFile(activePath), active = JSON.parse(activeBytes.toString());
  assert.equal(active.schemaVersion, 3); assert.equal(active.segments[0].text, display);
  assert.deepEqual(active.segments[0].speechPlan.plan, reviewed.plan);
  const sent = evidence.processes.filter((r: any) => r.operation === 'synthesize');
  assert.deepEqual(sent.map((r: any) => r.text), [reviewed.plan.spokenText, ...ordinary]);
  assert.ok(sent.every((r: any) => r.exitCode === 0 && r.responseStatus === 'completed' && r.provider?.id === 'kokoro-local'));
  evidence.initialAudio = await inspectAudio(main.projectPath, active);
  const oldAudioPath = join(main.projectPath, active.segments[0].media.artifactRef);
  const oldAudioBytes = await readFile(oldAudioPath);
  await copyFile(oldAudioPath, outputAudio + '-initial.wav');
  succeeded(await client.generateSubtitleTiming(main.projectId, prior ? { alignmentMode: 'reuse-current' } : undefined));
  assert.deepEqual(counts(), { synthesis: 6, recognition: 6 });
  succeeded(await client.exportSubtitles(main.projectId));
  const rawPath = join(main.projectPath, 'artifacts/narration/speech-alignment-raw.json');
  const rawBytes = await readFile(rawPath), raw = JSON.parse(rawBytes.toString());
  const rich = await json(join(main.projectPath, 'artifacts/narration/subtitles.json'));
  const captions = rich.cues.filter((c: any) => c.segmentId === 'script-hook').map((c: any) => c.text).join(' ');
  assert.ok(captions.includes('1989') && captions.includes('12.5%') && /\b12\b/.test(captions), captions);
  assert.ok(!/nineteen|twelve|percent/i.test(captions), captions);
  evidence.captions = { hookText: captions, cues: rich.cues, rawHash: hash(rawBytes), hookRecognition: raw.segments.find((s: any) => s.segmentId === 'script-hook') };
  evidence.checks.push({ scenario: 'real provider exact request and independently verified durable audio/plan with numeric caption display', status: 'PASS', calls: counts() });
  const beforeRestartBytes = await readFile(activePath);
  await restart();
  assert.deepEqual(await readFile(activePath), beforeRestartBytes);
  const restarted = await json(activePath);
  assert.deepEqual(restarted.segments.map((s: any) => s.speechPlan), active.segments.map((s: any) => s.speechPlan));
  const currentReadiness = await client.readNarrationReadiness(main.projectId);
  assert.ok(['ready', 'warning'].includes(currentReadiness.status), JSON.stringify(currentReadiness));
  assert.deepEqual(currentReadiness.issues, []);
  evidence.currentCaptionReadiness = currentReadiness;
  const beforeChangeBytes = await readFile(activePath), beforeChange = JSON.parse(beforeChangeBytes.toString());
  const beforeChangeCalls = counts();
  numeric = ready(await client.readNumericSpeech(main.projectId));
  const year = numeric.expressions.find((e: any) => e.expression.text === '1989');
  const alternative = year.expression.readings.find((r: any) => r.spokenText !== 'nineteen eighty nine');
  assert.ok(alternative, 'Year has a selectable alternative.');
  const saved = await client.setNumericPronunciation(main.projectId, { expectedRevision: numeric.revision,
    expressionId: year.expression.expressionId, binding: year.bindings['new-synthesis'], mode: 'new-synthesis',
    readingId: alternative.readingId, ...(alternative.interpretation ? { interpretation: alternative.interpretation } : {}), actor: 'numeric55-change-intent' });
  assert.equal(saved.status, 'saved'); assert.equal(saved.nextAction, 'regenerate-audio');
  assert.deepEqual(counts(), beforeChangeCalls);
  assert.deepEqual(await readFile(activePath), beforeChangeBytes);
  assert.deepEqual(await readFile(oldAudioPath), oldAudioBytes);
  assert.deepEqual(await readFile(rawPath), rawBytes);
  const stale = await client.readNarrationReadiness(main.projectId);
  assert.equal(stale.status, 'stale', JSON.stringify(stale));
  assert.ok(stale.issues.some((i: any) => i.code === 'numeric-choice-stale' && i.segmentId === 'script-hook'));
  await restart();
  assert.equal((await client.readNarrationReadiness(main.projectId)).status, 'stale');
  assert.deepEqual(counts(), beforeChangeCalls);
  succeeded(await client.regenerateNarrationSegment(main.projectId, 'script-hook'));
  assert.deepEqual(counts(), { synthesis: 7, recognition: 6 });
  const regenerated = await json(activePath);
  assert.deepEqual(regenerated.segments.slice(1), beforeChange.segments.slice(1));
  assert.ok(regenerated.segments[0].speechPlan.providerRequestText.includes(alternative.spokenText));
  assert.notEqual(regenerated.segments[0].speechPlan.plan.planHash, active.segments[0].speechPlan.plan.planHash);
  assert.equal(regenerated.segments[0].text, display);
  assert.deepEqual(await readFile(oldAudioPath), oldAudioBytes);
  const history = await readdir(join(main.projectPath, 'artifacts/narration/versions'));
  const retained = await Promise.all(history.map(v => json(join(main.projectPath, 'artifacts/narration/versions', v, 'active.json'))));
  assert.ok(retained.some(s => s.segments[0].speechPlan?.plan.planHash === active.segments[0].speechPlan.plan.planHash));
  evidence.regeneratedAudio = await inspectAudio(main.projectPath, regenerated);
  await copyFile(join(main.projectPath, regenerated.segments[0].media.artifactRef), outputAudio + '-regenerated.wav');
  const currentEditorial = await dependencies.artifacts.loadActiveArtifactSet({ projectId: main.projectId });
  assert.equal(currentEditorial.status, 'loaded');
  assert.deepEqual(currentEditorial.artifactSet, main.artifactSet);
  evidence.checks.push({ scenario: 'saved plan change survives restart, preserves old audio/plan/raw and requires explicit affected-segment regeneration', status: 'PASS', stale, alternative, history, calls: counts() });
  evidence.counts = counts();
  evidence.status = 'PASS';
} catch (error) {
  evidence.status = 'FAIL'; evidence.error = String(error); evidence.stack = error instanceof Error ? error.stack : undefined;
  process.exitCode = 1;
} finally {
  await server?.close();
  if (evidence.status === 'PASS') { await rm(root, { recursive: true, force: true }); evidence.cleaned = true; }
  else evidence.retainedFailureRoot = root;
  await writeFile(reportPath, JSON.stringify(evidence, null, 2));
  console.log(JSON.stringify({ status: evidence.status, error: evidence.error, counts: counts(), reportPath, cleaned: evidence.cleaned }));
}
