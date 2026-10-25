// Uses a second disposable copy of the generated schema-2 project.
import assert from 'node:assert/strict';
import { randomUUID, createHash } from 'node:crypto';
import { cp, mkdir, mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { createLocalShellServerDependencies } from '../../../../src/backend/start.ts';
import { createLocalShellServer } from '../../../../src/backend/server.ts';
import { createShellApiClient } from '../../../../src/frontend/api-client.ts';
import { defaultScenePacingPolicy } from '../../../../src/timeline/scene-pacing-policy.ts';
import { prepareRequest, recordAllGraphics, structuralPackage, seal } from '../../../../tests/23_repair-render-package-input-preparation/helpers/persisted-package.ts';
const previous = JSON.parse(await readFile('openspec/changes/add-natural-scene-pauses/evidence/double-slit/acoustic-runtime-resume/report.json', 'utf8'));
const root = await mkdtemp('/tmp/refined-package-');
const projectPath = join(root, 'double-slit-experiment-explained');
const output = resolve('openspec/changes/add-natural-scene-pauses/evidence/double-slit/refined-package');
await mkdir(output, { recursive: true });
let server: any;
const report: any = {};
try {
  await cp(previous.projectPath, projectPath, { recursive: true });
  const projectId = previous.projectId;
  const runtime = createLocalShellServerDependencies({ workspaceRoot: root, createId: randomUUID,
    pacingPolicy: defaultScenePacingPolicy,
    narrationProviderFactory: { async create() { throw new Error('No source generation'); } },
    speechTimingAdapter: { async align() { throw new Error('No alignment'); } },
    speechEdgeOptions: { executor: { async execute() { throw new Error('No acoustic inference during package consumption'); } } },
  });
  server = createLocalShellServer(runtime);
  const client = createShellApiClient({ fetch: async (url, init) => {
    const r = await server.inject({ method: init?.method ?? 'GET', url,
      ...(init?.body === undefined ? {} : { payload: String(init.body), headers: { 'content-type': 'application/json' } }) });
    return new Response(r.body, { status: r.statusCode, headers: { 'content-type': 'application/json' } });
  } });
  const p: any = { projectId, projectPath, runtime: () => runtime, client };
  // Standalone producer intentionally selects the shared production default.
  // The retained generation copy ended at a 1.2s override; return it to 1.0s.
  assert.equal((await runtime.timeline.generate({ projectId, nonSpeech: [] })).status, 'generated');
  const before = await runtime.renderPackages!.readState({ projectId });
  assert.equal(before.status, 'active');
  if (before.status !== 'active') throw new Error(JSON.stringify(before));
  const frozen = await Promise.all(before.manifest.members.map(async m => [m.path, await readFile(join(projectPath, m.path))] as const));
  const task = await prepareRequest(p);
  const { current } = await recordAllGraphics(projectPath, task.requestPath);
  assert.equal(current.pacing?.schemaVersion, 2);
  assert.ok(current.pacing?.boundaries.some(b => b.acousticDecision?.method === 'ctc-refined'));
  const built = await structuralPackage(p, current, { prefix: 'render-package/refined-successor', retainedMembers: before.manifest.members });
  const draftPath = join(projectPath, 'producer-work/draft.json');
  const draft = JSON.parse(await readFile(draftPath, 'utf8'));
  draft.packageId = before.manifest.packageId;
  await writeFile(draftPath, JSON.stringify(draft));
  const sealed = await seal(projectPath);
  assert.equal(built.draft.schemaId, 'video-render-package.v1');
  const imported = await client.importProductionPackage(projectId, { taskId: task.request.taskId,
    outputRefs: ['render-package/manifest.json', 'render-package/report.md'] });
  assert.equal((imported as any).status, 'imported', JSON.stringify(imported));
  const approved = await client.approveStage(projectId, { stage: 'render_package', artifactVersion: sealed.packageVersion,
    artifactHash: sealed.packageHash, approver: 'acceptance-fixture' });
  assert.equal((approved as any).status, 'approved', JSON.stringify(approved));
  assert.equal((await runtime.renderPackages!.resolveExecutionInput({ projectId })).status, 'ready');
  for (const [path, bytes] of frozen) assert.deepEqual(await readFile(join(projectPath, path)), bytes);
  report.schemaVersion = current.pacing!.schemaVersion;
  report.refinedBoundaries = current.pacing!.boundaries.filter(b => b.acousticDecision?.method === 'ctc-refined').length;
  report.chunks = built.draft.audioTracks.length;
  report.imported = true; report.approved = true; report.executionReady = true; report.historicalMembersUnchanged = frozen.length;
  report.packageHash = sealed.packageHash;
  const bytes = await readFile(join(projectPath, 'render-package/manifest.json'));
  report.manifestByteHash = createHash('sha256').update(bytes).digest('hex');
  await writeFile(join(output, 'manifest.json'), bytes);
} finally {
  if (server) await server.close();
  await rm(root, { recursive: true, force: true });
  await writeFile(join(output, 'report.json'), JSON.stringify(report, null, 2));
}
console.log(JSON.stringify(report));
