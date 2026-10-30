/** Fixture acceptance across the real default graph and loopback HTTP.
 * Synthetic PCM/alignment are external boundaries, not real speech proof. */
import assert from 'node:assert/strict';
import { readFile, writeFile, access } from 'node:fs/promises';
import { join } from 'node:path';
import { pacingShellFixture } from '../../../../tests/29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.ts';
import { prepareRequest, recordAllGraphics, structuralPackage, seal } from '../../../../tests/23_repair-render-package-input-preparation/helpers/persisted-package.ts';
import { createLocalShellServer } from '../../../../src/backend/server.ts';
import { createShellApiClient } from '../../../../src/frontend/api-client.ts';
import { runNumericSpeechCommand } from '../../../../src/entrypoint/numeric-speech-command.ts';

if (process.env.NODE_ENV !== 'test') throw new Error('NODE_ENV=test required: imported startup must not auto-listen.');
const f = await pacingShellFixture({ numeric: true });
const result: any = { status: 'RUNNING', root: f.root, checks: [], requests: [] };
let server: ReturnType<typeof createLocalShellServer> | undefined;
let client: ReturnType<typeof createShellApiClient>;
async function serve() {
  server = createLocalShellServer(f.dependencies);
  const address = await server.listen({ host: '127.0.0.1', port: 0 });
  client = createShellApiClient({ baseUrl: address, fetch: async (url, init) => {
    const response = await fetch(url, init);
    result.requests.push({ method: init?.method ?? 'GET', path: new URL(url).pathname, status: response.status });
    return response;
  } });
}
async function restart() { await server?.close(); await f.restart(); await serve(); }
const ready = (s: any) => { assert.equal(s.status, 'ready', JSON.stringify(s)); return s; };
const succeeded = (s: any) => { assert.equal(s.status, 'succeeded', JSON.stringify(s)); return s; };
let projectPath: string;
async function snapshot(paths: string[]) { return Promise.all(paths.map(async path => [path, await readFile(join(projectPath, path))] as const)); }
async function unchanged(files: Awaited<ReturnType<typeof snapshot>>) { for (const [path, bytes] of files) assert.deepEqual(await readFile(join(projectPath, path)), bytes, path); }
async function blockedProduction(request: any, label: string) {
  const workflow = await client.readProductionWorkflow(f.projectId);
  assert.equal(workflow.packageRequest.state, 'blocked', JSON.stringify(workflow.packageRequest));
  assert.equal(workflow.packageReadiness.state, 'blocked', JSON.stringify(workflow.packageReadiness));
  assert.notEqual((await f.dependencies.renderPackages!.resolveExecutionInput({ projectId: f.projectId })).status, 'ready');
  assert.equal((await client.readNarrationRenderPreflight(f.projectId)).status, 'blocked');
  assert.equal((await client.readRenderPreflight(f.projectId)).status, 'blocked');
  const created = await client.createProductionPackageRequest(f.projectId, { request });
  assert.notEqual(created.status, 'created', JSON.stringify(created));
  result.checks.push({ label, packageRequest: workflow.packageRequest.state, packageReadiness: workflow.packageReadiness.state,
    createRequest: created.status, renderer: 'blocked', narration: 'blocked', frozenExecution: 'blocked' });
}
try {
  await serve();
  const loaded = await f.dependencies.workspace.loadProject({ projectId: f.projectId });
  assert.equal(loaded.status, 'loaded');
  projectPath = loaded.snapshot.projectPath;
  // The pacing fixture defaults to source captures. This probe supplies original
  // graphics through the normal approval flow so visual intake is not a blocker.
  const initialEditorial = await f.dependencies.artifacts.loadActiveArtifactSet({ projectId: f.projectId });
  assert.equal(initialEditorial.status, 'loaded');
  const artifactSet = structuredClone(initialEditorial.artifactSet);
  artifactSet.storyboard.scenes = artifactSet.storyboard.scenes.map((scene: any) => ({ ...scene,
    visualRequirement: { requirementId: scene.visualRequirement.requirementId, kind: 'generated-graphic', brief: 'Synthetic numeric acceptance graphic' } }));
  assert.equal((await client.importArtifacts(f.projectId, { source: 'manual-json', artifactSet })).status, 'imported');
  for (const stage of ['research_brief', 'script', 'storyboard'] as const) {
    const active: any = await client.readActiveArtifacts(f.projectId);
    const metadata = active.artifacts.find((a: any) => a.stageId === stage);
    assert.equal((await client.approveStage(f.projectId, { stage, artifactVersion: metadata.artifactVersion,
      artifactHash: metadata.artifactHash, approver: 'task-51-probe' })).status, 'approved');
  }
  let state = ready(await client.readNumericSpeech(f.projectId));
  let e = state.expressions[0];
  const initialChoice = { projectId: f.projectId, expectedRevision: state.revision, expressionId: e.expression.expressionId,
    binding: e.bindings['new-synthesis'], mode: 'new-synthesis' as const, customText: 'twelve', actor: 'task-51-probe' };
  assert.equal((await runNumericSpeechCommand({ command: 'set', service: f.dependencies.numericSpeech!, ...initialChoice })).data.status, 'saved');
  succeeded(await client.generateNarration(f.projectId));
  succeeded(await client.generateSubtitleTiming(f.projectId));
  succeeded(await client.exportSubtitles(f.projectId));
  succeeded(await client.generateProductionTimeline(f.projectId));
  const calls = [f.audioCalls, f.alignmentCalls];
  const raw = JSON.parse(await readFile(join(projectPath, 'artifacts/narration/speech-alignment-raw.json'), 'utf8'));
  const protectedInputs = await snapshot(['artifacts/narration/speech-alignment-raw.json',
    ...raw.segments.map((s: any) => s.audioArtifactRef)]);
  const editorial = await f.dependencies.artifacts.loadActiveArtifactSet({ projectId: f.projectId });
  assert.equal(editorial.status, 'loaded');
  const displayBefore = JSON.stringify(editorial.artifactSet);
  const p: any = { projectId: f.projectId, projectPath, get client() { return client; }, runtime: () => f.dependencies };
  const task = await prepareRequest(p);
  const graphics = await recordAllGraphics(projectPath, task.requestPath);
  const built = await structuralPackage(p, graphics.current);
  const sealed = await seal(projectPath);
  assert.equal((await client.importProductionPackage(f.projectId, { taskId: task.request.taskId,
    outputRefs: ['render-package/manifest.json', 'render-package/report.md'] })).status, 'imported');
  assert.equal((await client.approveStage(f.projectId, { stage: 'render_package', artifactVersion: sealed.packageVersion,
    artifactHash: sealed.packageHash, approver: 'task-51-probe' })).status, 'approved');
  ready(await f.dependencies.renderPackages!.resolveExecutionInput({ projectId: f.projectId }));
  const activePackage = await f.dependencies.renderPackages!.readState({ projectId: f.projectId });
  assert.equal(activePackage.status, 'active');
  const frozen = await snapshot(['render-package/manifest.json', task.requestPath, ...activePackage.manifest.members.map((m: any) => m.path)]);
  const workflow = await client.readProductionWorkflow(f.projectId);
  assert.equal(workflow.packageRequest.state, 'available');
  const oldRequest = workflow.packageRequest.value;
  const rich = JSON.parse(await readFile(join(projectPath, built.timeline.inputs.captions.richJsonArtifactRef), 'utf8'));
  // The document also records spoken reference provenance. Only cue text is
  // caption presentation; its authority correctly retains the spoken wording.
  const displayedCaptions = rich.cues.map((cue: any) => cue.text).join(' ');
  assert.ok(displayedCaptions.includes('12')); assert.ok(!displayedCaptions.includes('twelve'));
  result.checks.push({ label: 'numeric display → source exports → paced outputs → prepared/imported/approved frozen package',
    package: 'ready', policy: built.timeline.pacing?.policy, numericAuthorityHash: built.timeline.pacing?.numericAuthorityHash, modelCalls: calls });
  await restart();
  ready(await f.dependencies.renderPackages!.resolveExecutionInput({ projectId: f.projectId }));
  assert.equal((await client.readProductionWorkflow(f.projectId)).packageReadiness.state, 'available');
  assert.equal((await runNumericSpeechCommand({ command: 'read', service: f.dependencies.numericSpeech!, projectId: f.projectId })).ok, true);
  await unchanged(frozen);
  result.checks.push({ label: 'restart retains source-bound numeric package authority', status: 'PASS' });

  state = ready(await client.readNumericSpeech(f.projectId)); e = state.expressions[0];
  assert.equal((await client.readNumericPronunciationPreview(f.projectId, { expressionId: e.expression.expressionId,
    binding: e.bindings['existing-audio'] })).status, 'ready');
  const saved = await client.setNumericPronunciation(f.projectId, { expectedRevision: state.revision, expressionId: e.expression.expressionId,
    binding: e.bindings['existing-audio'], mode: 'existing-audio', customText: 'twelve', listeningConfirmed: true, actor: 'task-51-probe' });
  assert.equal(saved.status, 'saved');
  assert.equal(saved.nextAction, 'refresh-cached-captions');
  await blockedProduction(oldRequest, 'changed retrospective authority blocks old ready outputs before refresh');
  await unchanged(frozen); await unchanged(protectedInputs);
  succeeded(await client.generateSubtitleTiming(f.projectId, { alignmentMode: 'reuse-current' }));
  succeeded(await client.exportSubtitles(f.projectId));
  succeeded(await client.generateProductionTimeline(f.projectId));
  await restart();
  assert.equal((await client.readProductionWorkflow(f.projectId)).packageRequest.state, 'available');
  assert.notEqual((await f.dependencies.renderPackages!.resolveExecutionInput({ projectId: f.projectId })).status, 'ready');
  const successor = await prepareRequest(p);
  assert.notEqual(successor.request.taskId, task.request.taskId);
  await unchanged(frozen); await unchanged(protectedInputs);
  assert.deepEqual([f.audioCalls, f.alignmentCalls], calls);
  result.checks.push({ label: 'cached refresh/export/pacing/restart permits successor preparation without reviving old package or models', status: 'PASS' });

  const docPath = join(projectPath, 'artifacts/narration/numeric-speech.json');
  const goodDoc = await readFile(docPath);
  const { projectId: commandProjectId, ...httpChoice } = initialChoice;
  assert.equal(commandProjectId, f.projectId);
  await assert.rejects(client.setNumericPronunciation(f.projectId, { ...httpChoice, expectedRevision: 0 }),
    (error: any) => error.statusCode === 409 && error.payload.status === 'blocked');
  result.checks.push({ label: 'obsolete mutation revision rejected over HTTP', status: 409 });
  for (const kind of ['unknown-schema', 'tampered-history'] as const) {
    const doc = JSON.parse(goodDoc.toString());
    if (kind === 'unknown-schema') doc.schemaVersion = 999;
    else doc.history[doc.history.length - 1].binding = 'sha256:' + 'f'.repeat(64);
    await writeFile(docPath, JSON.stringify(doc));
    await restart();
    await blockedProduction(oldRequest, kind);
    await unchanged(frozen); await unchanged(protectedInputs);
    await writeFile(docPath, goodDoc);
  }
  await restart();
  assert.equal((await client.readProductionWorkflow(f.projectId)).packageRequest.state, 'available');
  assert.deepEqual([f.audioCalls, f.alignmentCalls], calls);
  assert.equal(JSON.stringify((await f.dependencies.artifacts.loadActiveArtifactSet({ projectId: f.projectId })).artifactSet), displayBefore);
  result.status = 'PASS';
} catch (error) {
  result.status = 'FAIL'; result.error = String(error); throw error;
} finally {
  await server?.close(); await f.cleanup();
  result.cleaned = await access(f.root).then(() => false, () => true);
  await writeFile('/tmp/numeric-51-runtime-result.json', JSON.stringify(result, null, 2));
  console.log(JSON.stringify({ status: result.status, checks: result.checks, error: result.error, cleaned: result.cleaned }));
}
