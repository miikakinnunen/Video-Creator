/** Copy-only real-project inventory. Explicitly acquires missing raw recognition,
 * then forbids recognition/TTS while exercising cache refresh and production. */
import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import { cp, mkdtemp, readFile, readdir, writeFile } from 'node:fs/promises';
import { basename, join, resolve } from 'node:path';
import { homedir, tmpdir } from 'node:os';
import { createLocalShellServer } from '../../../../src/backend/server.ts';
import { createShellApiClient } from '../../../../src/frontend/api-client.ts';
import { createNodeNarrationProcessExecutor } from '../../../../src/narration/narration-process.ts';
import { createSpeechAlignmentProcessAdapter } from '../../../../src/narration/speech-alignment-adapter.ts';
import { reconcileScriptSpeechTiming } from '../../../../src/narration/script-word-reconciliation.ts';
import { resolveTimelineAcousticReferenceGroups } from '../../../../src/timeline/timeline-acoustic-reference-groups.ts';
import { numericCandidatePolicy } from '../../../../src/timeline/numeric-candidate-policy.ts';

if (process.env.NODE_ENV !== 'test') throw new Error('NODE_ENV=test is required before importing default startup.');
const { createLocalShellServerDependencies } = await import('../../../../src/backend/start.ts');
const source = resolve(process.argv[2] ?? '/mnt/e/Video_Projects/story-of-jesus');
const reportPath = resolve(process.argv[3] ?? '/tmp/numeric-52-project-result.json');
const sha = (b: Buffer | string) => createHash('sha256').update(b).digest('hex');
async function hashes(root: string, prefix = ''): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  for (const e of await readdir(join(root, prefix), { withFileTypes: true })) {
    const path = join(prefix, e.name);
    assert.ok(!e.isSymbolicLink(), `No source symlinks: ${path}`);
    if (e.isDirectory()) Object.assign(out, await hashes(root, path));
    else out[path] = sha(await readFile(join(root, path)));
  }
  return Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)));
}
const before = await hashes(source);
const root = await mkdtemp(join(tmpdir(), 'numeric-52-project-'));
const projectPath = join(root, basename(source));
await cp(source, projectPath, { recursive: true, errorOnExist: true });
assert.deepEqual(await hashes(projectPath), before);
const projectId = JSON.parse(await readFile(join(projectPath, 'project.json'), 'utf8')).projectId;
const activeBefore = JSON.parse(await readFile(join(projectPath, 'artifacts/narration/active.json'), 'utf8'));
const report: any = { schemaVersion: 1, status: 'RUNNING', source, root, projectPath, projectId,
  originalHashes: before, counters: { tts: 0, acquisitionRecognition: 0, forbiddenCachedRecognition: 0, acousticWorker: 0 },
  candidatePolicy: numericCandidatePolicy, results: {}, acousticRequests: [], requests: [] };
const archived = JSON.parse(await readFile('openspec/changes/archive/2026-10-27-reconcile-anchored-caption-spans/evidence/phase-2-article-six-wav.json', 'utf8'));
report.sourceWavs = archived.sourceWavs.map((w: any) => ({ ...w, matchesCapture: before[w.path] === w.sha256 }));
assert.equal(activeBefore.segments.length, 6);
assert.ok(report.sourceWavs.length === 6 && report.sourceWavs.every((w: any) => w.matchesCapture));
const executor = createNodeNarrationProcessExecutor();
const realAlignment = createSpeechAlignmentProcessAdapter({ executable: resolve('runtime/narration/.venv/bin/python'),
  workerPath: resolve('scripts/alignment_worker.py'), temporaryRoot: tmpdir(), timeoutMs: 180000,
  modelPath: join(process.env.XDG_CACHE_HOME ?? join(homedir(), '.cache'), 'video-creator/narration/alignment/faster-whisper-tiny.en-0d3d19a'),
  modelIdentity: 'Systran/faster-whisper-tiny.en', language: 'en', minimumConfidence: .5, createRequestId: randomUUID, executor });
let cached = false;
const options = { workspaceRoot: root, createId: randomUUID,
  narrationProviderFactory: { async create() { report.counters.tts++; throw new Error('Task 5.2 prohibits TTS'); } },
  speechTimingAdapter: { async align(input: any) {
    if (cached) { report.counters.forbiddenCachedRecognition++; throw new Error('Cached acceptance prohibits recognition'); }
    report.counters.acquisitionRecognition++;
    console.log(`Explicit recognition acquisition: ${input.segmentId}`);
    return realAlignment.align(input);
  } },
  speechEdgeOptions: { executor: { async execute(input: any) {
    report.counters.acousticWorker++;
    const request = JSON.parse(input.stdin);
    report.acousticRequests.push({ operation: request.operation, contextCount: request.payload.contexts.length,
      requestBytes: Buffer.byteLength(input.stdin), payloadBytes: Buffer.byteLength(JSON.stringify(request.payload)),
      hasRepeatedAuthority: request.payload.contexts.some((c: any) => Object.hasOwn(c, 'referenceAuthority')),
      contextsHash: sha(JSON.stringify(request.payload.contexts)),
      numericReferences: request.payload.contexts.flatMap((c: any) => c.crops.flatMap((crop: any) =>
        crop.groups.filter((g: any) => g.referenceText === 'TWELVE'))),
      sourceCount: request.payload.sources.length });
    console.log(`Pinned independent acoustic worker invoked: ${Buffer.byteLength(input.stdin)} request bytes`);
    const result = await executor.execute(input);
    report.acousticRequests.at(-1).outcome = { status: result.status, ...('exitCode' in result ? { exitCode: result.exitCode } : {}) };
    if (result.status === 'exited') {
      try {
        const response = JSON.parse(result.stdout);
        Object.assign(report.acousticRequests.at(-1).outcome, { responseStatus: response.status,
          dataStatus: response.data?.status, boundaryCount: response.data?.boundaries?.length, issueCode: response.data?.issueCode });
      } catch { /* The real provider owns invalid-response handling. */ }
    }
    console.log(`Pinned independent acoustic worker completed: ${JSON.stringify(report.acousticRequests.at(-1).outcome)}`);
    return result;
  } } } };
let dependencies = createLocalShellServerDependencies(options);
let server = createLocalShellServer(dependencies);
const client = createShellApiClient({ fetch: async (url, init) => {
  const r = await server.inject({ method: (init?.method ?? 'GET') as any, url,
    ...(init?.body ? { payload: String(init.body), headers: { 'content-type': 'application/json' } } : {}) });
  report.requests.push({ method: init?.method ?? 'GET', url, status: r.statusCode });
  return new Response(new Uint8Array(r.rawPayload), { status: r.statusCode, headers: r.headers as HeadersInit });
} });
async function attempt(name: string, operation: () => Promise<any>) {
  try { report.results[name] = await operation(); }
  catch (error: any) { report.results[name] = error.payload ?? { error: String(error) }; }
  console.log(`Completed ${name}: ${report.results[name]?.status ?? report.results[name]?.state ?? 'recorded'}`);
}
try {
  const rawPath = join(projectPath, 'artifacts/narration/speech-alignment-raw.json');
  report.initialRawPresent = Boolean(before['artifacts/narration/speech-alignment-raw.json']);
  if (!report.initialRawPresent) await attempt('explicitRawAcquisition', () => client.generateSubtitleTiming(projectId, { alignmentMode: 'generate' }));
  const rawBytes = await readFile(rawPath), raw = JSON.parse(rawBytes.toString());
  assert.equal(raw.segments.length, 6, 'All six original WAVs need reusable raw timing');
  report.raw = { sha256: sha(rawBytes), segments: raw.segments.map((s: any) => ({ segmentId: s.segmentId,
    inputAudioHash: s.inputAudioHash, phraseCount: s.phrases.length, wordCount: s.phrases.flatMap((p: any) => p.words ?? []).length })) };
  cached = true;
  await server.close(); dependencies = createLocalShellServerDependencies(options); server = createLocalShellServer(dependencies);
  await attempt('cachedSourceTiming', () => client.generateSubtitleTiming(projectId, { alignmentMode: 'reuse-current' }));
  assert.equal(report.results.cachedSourceTiming.status, 'succeeded', JSON.stringify(report.results.cachedSourceTiming));
  await attempt('sourceExports', () => client.exportSubtitles(projectId));
  const timing = JSON.parse(await readFile(join(projectPath, 'artifacts/narration/speech-timing.json'), 'utf8'));
  const references = resolveTimelineAcousticReferenceGroups({ narration: { segments: activeBefore.segments.map((s: any) => ({
    segmentId: s.segmentId, text: s.text, inputAudioHash: raw.segments.find((r: any) => r.segmentId === s.segmentId).inputAudioHash,
    durationSeconds: s.durationSeconds })) }, speechTiming: { ...timing,
      effectiveCaptionSegments: reconcileScriptSpeechTiming({ timing: raw, approvedSegments: activeBefore.segments, numericSpeech: {} }).effectiveSegments } });
  report.references = references.status === 'resolved' ? { status: 'resolved', groupCount: references.groups.length,
    numericGroups: references.groups.filter(g => g.selections.length), authorityHash: references.authorityHash } : references;
  const rich = JSON.parse(await readFile(join(projectPath, 'artifacts/narration/subtitles.json'), 'utf8'));
  report.captions = { cueCount: rich.cues.length, reconciliationSchema: rich.reconciliation?.schemaVersion,
    reconciliationAlgorithm: rich.reconciliation?.algorithmVersion, numericDisplayCues: rich.cues.filter((c: any) => /twelve|12/.test(c.text)).map((c: any) => ({ text: c.text, segmentId: c.segmentId })) };
  await attempt('numericSpeech', () => client.readNumericSpeech(projectId));
  await attempt('pacing', () => client.generateProductionTimeline(projectId));
  await attempt('packagePreparation', async () => { const w = await client.readProductionWorkflow(projectId);
    return w.packageRequest.state === 'available' ? client.createProductionPackageRequest(projectId, { request: w.packageRequest.value }) : w.packageRequest; });
  await attempt('renderPreflight', () => client.readRenderPreflight(projectId));
  await server.close(); dependencies = createLocalShellServerDependencies(options); server = createLocalShellServer(dependencies);
  await attempt('restartedStage', () => dependencies.narration.readStage({ projectId }));
  await attempt('restartedPackage', () => client.readProductionWorkflow(projectId));
  assert.deepEqual(await readFile(rawPath), rawBytes, 'Cached operations cannot rewrite raw recognition');
  report.rawUnchanged = true;
  assert.equal(report.counters.tts, 0); assert.equal(report.counters.forbiddenCachedRecognition, 0);
  report.status = 'PROBE_COMPLETE';
} catch (error) { report.status = 'FAIL'; report.error = String(error); throw error; }
finally {
  await server.close();
  report.originalUnchanged = JSON.stringify(await hashes(source)) === JSON.stringify(before);
  const copyAfter = await hashes(projectPath);
  report.protectedCopyInputsUnchanged = Object.entries(before).filter(([p]) => p.endsWith('.wav') || p.startsWith('sources/')
    || p.startsWith('approvals/') || p.startsWith('artifacts/research-script-storyboard/') || p.startsWith('render-package/')
    || p.startsWith('artifacts/narration/versions/'))
    .every(([p,h]) => copyAfter[p] === h);
  report.changedCopyFiles = Object.keys(copyAfter).filter(p => copyAfter[p] !== before[p]);
  report.retainedForInspection = true;
  await writeFile(reportPath, JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ status: report.status, reportPath, projectPath, counters: report.counters,
    originalUnchanged: report.originalUnchanged, protectedCopyInputsUnchanged: report.protectedCopyInputsUnchanged }));
  assert.ok(report.originalUnchanged && report.protectedCopyInputsUnchanged);
}
