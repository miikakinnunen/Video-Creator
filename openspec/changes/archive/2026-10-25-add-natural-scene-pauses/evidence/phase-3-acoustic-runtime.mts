// Real startup/route/command proof on an owned copy; never writes the original.
import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import { cp, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { createLocalShellServerDependencies } from '../../../../src/backend/start.ts';
import { createLocalShellServer } from '../../../../src/backend/index.ts';
import { createNodeNarrationProcessExecutor } from '../../../../src/narration/narration-process.ts';
import { defaultScenePacingPolicy } from '../../../../src/timeline/scene-pacing-policy.ts';

const original = '/mnt/e/Video_Projects/double-slit-experiment-explained';
const outputIndex = process.argv.indexOf('--output');
const output = resolve(outputIndex < 0 ? 'openspec/changes/add-natural-scene-pauses/evidence/double-slit/acoustic-runtime' : process.argv[outputIndex + 1]);
const keepCopy = process.argv.includes('--keep-copy');
const modelDirectory = '/tmp/video-creator-acoustic-eval/large-model';
const hash = (b: Buffer) => 'sha256:' + createHash('sha256').update(b).digest('hex');
async function inventory(root: string, prefix = ''): Promise<Record<string, string>> {
  const files: Record<string, string> = {};
  for (const entry of await readdir(join(root, prefix), { withFileTypes: true })) {
    const path = join(prefix, entry.name);
    if (entry.isDirectory()) Object.assign(files, await inventory(root, path));
    else { assert.ok(entry.isFile()); files[path] = hash(await readFile(join(root, path))); }
  }
  return files;
}
await mkdir(output, { recursive: true });
const before = await inventory(original);
const root = await mkdtemp('/tmp/acoustic-runtime-double-slit-');
const projectPath = join(root, 'double-slit-experiment-explained');
const report: any = { original, originalFiles: before, workspaceRoot: root, projectPath, attempts: [], workerCalls: 0 };
let server: ReturnType<typeof createLocalShellServer> | undefined;
let succeeded = false;
try {
  await cp(original, projectPath, { recursive: true, force: false, errorOnExist: true });
  const projectId = JSON.parse(await readFile(join(projectPath, 'project.json'), 'utf8')).projectId;
  report.projectId = projectId;
  const initialRaw = JSON.parse(await readFile(join(projectPath, 'artifacts/narration/speech-timing.json'), 'utf8')).segments;
  const executor = createNodeNarrationProcessExecutor();
  const makeRuntime = (seconds: number) => createLocalShellServerDependencies({ workspaceRoot: root, createId: randomUUID,
    pacingPolicy: { ...defaultScenePacingPolicy, scenePauseSeconds: seconds },
    narrationProviderFactory: { async create() { throw new Error('No TTS during pacing proof'); } },
    speechTimingAdapter: { async align() { throw new Error('No Whisper during pacing proof'); } },
    speechEdgeOptions: { modelDirectory, executable: resolve('runtime/narration/.venv/bin/python'),
      executor: { async execute(input) {
        report.workerCalls++;
        assert.equal(report.workerCalls, 1, 'Pause-only restart must reuse published evidence without model inference');
        return executor.execute(input);
      } },
    },
  });
  let runtime = makeRuntime(1);
  const refreshed = await runtime.narration!.generateSubtitleTiming({ projectId, alignmentMode: 'reuse-current' });
  report.cachedCaptionRefresh = refreshed.status;
  assert.equal(refreshed.status, 'generated', JSON.stringify(refreshed));
  const exported = await runtime.narration!.exportSubtitles({ projectId });
  report.sourceExports = exported.status;
  assert.equal(exported.status, 'exported', JSON.stringify(exported));
  const sourceProof = JSON.parse(await readFile(join(projectPath, 'artifacts/narration/speech-timing.json'), 'utf8'));
  assert.deepEqual(sourceProof.segments, initialRaw);
  await writeFile(join(output, 'speech-timing.json'), JSON.stringify(sourceProof, null, 2));
  for (const seconds of [1, 1.2]) {
    if (server) await server.close();
    runtime = makeRuntime(seconds);
    server = createLocalShellServer(runtime);
    const response = await server.inject({ method: 'POST', url: `/api/projects/${projectId}/narration/timeline`, payload: {} });
    const body = response.json();
    report.attempts.push({ seconds, httpStatus: response.statusCode, status: body.status, issues: body.issues, workerCalls: report.workerCalls });
    console.log(JSON.stringify(report.attempts.at(-1)));
    assert.equal(response.statusCode, 200, JSON.stringify(body.issues));
    const read = await runtime.timeline!.read({ projectId });
    assert.equal(read.status, 'current', JSON.stringify(read));
    if (read.status !== 'current') throw new Error('Missing timeline');
    assert.equal(read.timeline.pacing!.schemaVersion, 2);
    assert.equal(read.timeline.pacing!.boundaries.length, 14);
    assert.equal(read.timeline.pacing!.acousticEvidence!.boundaries.length, 14);
    assert.equal((await runtime.timeline!.readiness({ projectId })).status, 'ready');
    await writeFile(join(output, `timeline-${seconds}.json`), JSON.stringify(read.timeline, null, 2));
  }
  const after = await inventory(projectPath);
  const audio = Object.keys(before).filter(p => /^artifacts\/narration\/audio\/.*\.wav$/.test(p));
  assert.equal(audio.length, 6);
  assert.ok(audio.every(p => after[p] === before[p]));
  const frozen = Object.keys(before).filter(p => /render-package|approval/.test(p) && !/request|stale|active\.json/.test(p));
  assert.ok(frozen.every(p => after[p] === before[p]), 'Approved/history bytes changed');
  report.sourceAudioUnchanged = true; report.rawAlignmentUnchanged = true;
  report.frozenHistoryFilesUnchanged = frozen.length;
  succeeded = true;
} catch (error) {
  report.error = error instanceof Error ? error.message : String(error);
  throw error;
} finally {
  if (server) await server.close();
  assert.deepEqual(await inventory(original), before, 'Original external project changed');
  report.originalUnchanged = true;
  report.keptForAcceptance = succeeded && keepCopy;
  if (!report.keptForAcceptance) await rm(root, { recursive: true, force: true });
  await writeFile(join(output, 'report.json'), JSON.stringify(report, null, 2));
}
