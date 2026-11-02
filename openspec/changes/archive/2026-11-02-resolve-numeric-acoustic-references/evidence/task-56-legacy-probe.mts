/** Controlled legacy-format acceptance fixture. Reuses captured real speech/raw
 * from 5.5; does NOT claim unknown historical TTS provenance. All fixture
 * rebinding happens before the freeze. Recovery must preserve frozen inputs.
 * Prepare previews first; never automate a human listening confirmation. */
import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { pacingShellFixture } from '../../../../tests/29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.ts';
import { createLocalShellServer } from '../../../../src/backend/server.ts';
import { createShellApiClient } from '../../../../src/frontend/api-client.ts';
import { validateNarrationState } from '../../../../src/narration/narration-state.ts';
import { validateReusableRawSpeechTiming } from '../../../../src/narration/speech-timing.ts';

assert.equal(process.env.NODE_ENV, 'test');
const out = resolve('openspec/changes/resolve-numeric-acoustic-references/evidence');
const hash = (b: Uint8Array) => 'sha256:' + createHash('sha256').update(b).digest('hex');
const json = async (p: string) => JSON.parse(await readFile(p, 'utf8'));
const f = await pacingShellFixture({ numeric: true });
let server: any;
const report: any = { status: 'PREPARING', fixtureKind: 'controlled legacy-format real-speech replay', root: f.root,
  checks: [], requests: [], limitation: 'Captured 5.5 speech replayed in six fixture sections, not an unknown historical recording or six independently recorded passages.' };
try {
  server = createLocalShellServer(f.dependencies);
  const address = await server.listen({ host: '127.0.0.1', port: 0 });
  const client = createShellApiClient({ baseUrl: address, fetch: async (url, init) => {
    const r = await fetch(url, init); report.requests.push({ method: init?.method ?? 'GET', path: new URL(url).pathname, status: r.status }); return r;
  } });
  const loaded = await f.dependencies.workspace.loadProject({ projectId: f.projectId }); assert.equal(loaded.status, 'loaded');
  const projectPath = loaded.snapshot.projectPath;
  Object.assign(report, { projectId: f.projectId, projectPath });
  const capture = await json(join(out, 'task-55-state.json'));
  const originalRaw = await json(join(out, 'task-55-raw.json'));
  const speech = capture.segments[0], measured = originalRaw.segments[0];
  const audio = await readFile(join(out, 'task-55-initial.wav'));
  assert.equal(hash(audio), measured.inputAudioHash);
  const editorial = await f.dependencies.artifacts.loadActiveArtifactSet({ projectId: f.projectId }); assert.equal(editorial.status, 'loaded');
  const artifactSet = structuredClone(editorial.artifactSet);
  artifactSet.script.sections = artifactSet.script.sections.map((s: any) => ({ ...s, text: speech.text }));
  artifactSet.storyboard.scenes = artifactSet.script.sections.map((s: any, i: number) => ({
    ...artifactSet.storyboard.scenes[0], sceneId: `scene-${i + 1}`, order: i + 1,
    startSeconds: i * speech.durationSeconds, endSeconds: (i + 1) * speech.durationSeconds,
    scriptSectionIds: [s.kind], narration: speech.text,
    visualRequirement: { requirementId: `graphic-${i + 1}`, kind: 'generated-graphic', brief: 'Controlled legacy numeric acceptance graphic' }
  }));
  assert.equal((await client.importArtifacts(f.projectId, { source: 'manual-json', artifactSet })).status, 'imported');
  for (const stage of ['research_brief', 'script', 'storyboard'] as const) {
    const active: any = await client.readActiveArtifacts(f.projectId);
    const meta = active.artifacts.find((a: any) => a.stageId === stage);
    assert.equal((await client.approveStage(f.projectId, { stage, artifactVersion: meta.artifactVersion, artifactHash: meta.artifactHash, approver: 'task56-fixture' })).status, 'approved');
  }
  const meta: any = await f.dependencies.artifacts.readApprovalMetadata({ projectId: f.projectId, stage: 'script' });
  const approval: any = await f.dependencies.approvals.readApproval({ projectId: f.projectId, stage: 'script' });
  assert.equal(approval.status, 'current');
  const metadata = meta.metadata;
  const scriptApproval = { stage: 'script', artifactId: metadata.artifactId, artifactVersion: metadata.artifactVersion,
    artifactHash: metadata.artifactHash, approvalId: approval.approval.approvalId, approvedAt: approval.approval.approvedAt };
  await mkdir(join(projectPath, 'artifacts/narration/audio'), { recursive: true });
  const segments: any[] = [], timings: any[] = [];
  for (const [i, section] of artifactSet.script.sections.entries()) {
    const segmentId = `script-${section.kind.replaceAll('_', '-')}`;
    const ref = `artifacts/narration/audio/${segmentId}.wav`;
    await writeFile(join(projectPath, ref), audio);
    const s = structuredClone(speech); delete s.speechPlan;
    Object.assign(s, { segmentId, sourceKind: section.kind, order: i + 1, audioArtifactRef: ref, media: { ...s.media, artifactRef: ref } });
    segments.push(s);
    const t = structuredClone(measured);
    Object.assign(t, { segmentId, audioArtifactRef: ref });
    for (const p of t.phrases) { p.phraseId = p.phraseId.replace('script-hook', segmentId); for (const w of p.words) w.wordId = w.wordId.replace('script-hook', segmentId); }
    timings.push(t);
    assert.equal((await f.dependencies.workspace.registerArtifact({ projectId: f.projectId, stageId: 'narration_subtitles',
      artifactId: `narration-audio-${segmentId}`, path: ref, type: 'narration-audio' })).status, 'registered');
  }
  const now = new Date().toISOString();
  const state = { schemaVersion: 2, projectId: f.projectId, scriptApproval, segments, cues: [], exports: [], warnings: [], versionHistory: [], createdAt: now, updatedAt: now };
  const raw = { ...originalRaw, projectId: f.projectId, segments: timings };
  assert.ok(validateNarrationState(state).valid, JSON.stringify(validateNarrationState(state)));
  assert.ok(validateReusableRawSpeechTiming(raw).valid);
  await writeFile(join(projectPath, 'artifacts/narration/active.json'), JSON.stringify(state, null, 2));
  await writeFile(join(projectPath, 'artifacts/narration/speech-alignment-raw.json'), JSON.stringify(raw, null, 2));
  // Freeze: from here onward no script, original state identity, WAV or raw
  // construction is allowed. Only ordinary diagnostic successors/choices.
  report.freeze = { at: now, audioHash: hash(audio), files: [] };
  for (const ref of ['artifacts/narration/active.json', 'artifacts/narration/speech-alignment-raw.json', ...segments.map(s => s.audioArtifactRef)])
    report.freeze.files.push({ path: ref, hash: hash(await readFile(join(projectPath, ref))) });
  report.artifactSet = artifactSet;
  const numeric: any = await client.readNumericSpeech(f.projectId); assert.equal(numeric.status, 'ready');
  assert.equal(numeric.revision, 0); assert.equal(numeric.history.length, 0); assert.equal(numeric.expressions.length, 18);
  report.initialNumeric = numeric;
  report.previews = [];
  for (const e of numeric.expressions.filter((e: any) => e.segmentId === 'script-hook')) {
    const preview: any = await client.readNumericPronunciationPreview(f.projectId, { expressionId: e.expression.expressionId, binding: e.bindings['existing-audio'] });
    assert.equal(preview.status, 'ready', JSON.stringify(preview));
    const name = e.expression.text === '1989' ? 'year' : e.expression.text === '12' ? 'twelve' : 'percent';
    await writeFile(join(out, `task-56-preview-${name}.wav`), preview.bytes);
    const { bytes, ...metadata } = preview;
    // WAV capture uses canonical 44-byte PCM header. Preview payload must be
    // exact native source samples, even if original support proves too short.
    assert.deepEqual(Buffer.from(bytes).subarray(44), audio.subarray(44 + metadata.startFrame * 2, 44 + metadata.endFrame * 2));
    report.previews.push({ name, ...metadata, hash: hash(bytes), artifact: `task-56-preview-${name}.wav` });
  }
  await copyFile(join(out, 'task-55-initial.wav'), join(out, 'task-56-source.wav'));
  assert.equal(f.audioCalls, 0); assert.equal(f.alignmentCalls, 0);
  report.calls = { synthesis: f.audioCalls, recognition: f.alignmentCalls };
  report.status = 'PREPARED_AWAITING_LISTENING';
} catch (e) { report.status = 'FAIL'; report.error = String(e); report.stack = e instanceof Error ? e.stack : undefined; process.exitCode = 1; }
finally {
  await server?.close();
  // Keep only the owned disposable fixture for the explicitly separate human
  // listening step; no server/worker is retained.
  report.retainedRoot = f.root;
  await writeFile(join(out, 'task-56-legacy-result.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ status: report.status, error: report.error, root: f.root, calls: report.calls }));
}
