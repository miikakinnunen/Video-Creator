// Read-only original; all application operations run against a disposable full copy.
import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import { cp, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { createLocalShellServerDependencies } from '../../../../src/backend/start.ts';
import { defaultScenePacingPolicy } from '../../../../src/timeline/scene-pacing-policy.ts';

const original = '/mnt/e/Video_Projects/double-slit-experiment-explained';
const sampleClock = process.argv.includes('--reconciled-sample-clock');
const reconcile = sampleClock || process.argv.includes('--reconcile-script-words');
const regenerate = process.argv.includes('--regenerate-alignment');
const regenerateSource = process.argv.includes('--regenerate-source-segment');
const evidence = resolve('openspec/changes/add-natural-scene-pauses/evidence/double-slit' + (sampleClock ? '/reconciled-sample-clock' : reconcile ? '/reconciled-script-words' : regenerateSource ? '/regenerated-source-segment' : regenerate ? '/regenerated-alignment' : process.argv.includes('--compatible-equivalence') ? '/compatible-equivalence' : process.argv.includes('--bundled-equivalence') ? '/bundled-equivalence' : process.argv.includes('--lexical-equivalence') ? '/lexical-equivalence' : process.argv.includes('--word-timing') ? '/word-timing' : ''));
await mkdir(evidence, { recursive: true });
const hash = (b: Buffer) => 'sha256:' + createHash('sha256').update(b).digest('hex');
async function inventory(root: string, prefix = ''): Promise<Record<string, string>> {
  const files: Record<string, string> = {};
  for (const entry of await readdir(join(root, prefix), { withFileTypes: true })) {
    const path = join(prefix, entry.name);
    if (entry.isDirectory()) Object.assign(files, await inventory(root, path));
    else { assert.ok(entry.isFile(), `Unsupported source entry ${path}`); files[path] = hash(await readFile(join(root, path))); }
  }
  return files;
}
const before = await inventory(original);
const workspaceRoot = await mkdtemp('/tmp/natural-pauses-double-slit-');
const projectPath = join(workspaceRoot, 'double-slit-experiment-explained');
const report: any = { original, originalFiles: before, attempts: [] };
try {
  await cp(original, projectPath, { recursive: true, errorOnExist: true, force: false });
  assert.deepEqual(await inventory(projectPath), before);
  const projectId = JSON.parse(await readFile(join(projectPath, 'project.json'), 'utf8')).projectId;
  report.projectId = projectId;
  if (regenerateSource) {
    const runtime = createLocalShellServerDependencies({ workspaceRoot, createId: randomUUID });
    console.log('Regenerating only script-competing-interpretations on the disposable copy');
    const result = await runtime.narration!.generateSegment({ projectId, segmentId: 'script-competing-interpretations' });
    report.sourceRegeneration = result;
    await writeFile(join(evidence, 'acceptance-report.json'), JSON.stringify(report, null, 2));
    console.log('Source regeneration result:', JSON.stringify(result));
    assert.equal(result.status, 'generated', 'Source regeneration recovery blocked');
    const audioRef = 'artifacts/narration/audio/script-competing-interpretations.wav';
    report.regeneratedSourceHash = hash(await readFile(join(projectPath, audioRef)));
    await cp(join(projectPath, audioRef), join(evidence, 'script-competing-interpretations.wav'));
    const changedAudio = [];
    for (const ref of Object.keys(before).filter(ref => /^artifacts\/narration\/audio\/.*\.wav$/.test(ref))) {
      if (hash(await readFile(join(projectPath, ref))) !== before[ref]) changedAudio.push(ref);
    }
    report.changedSourceAudio = changedAudio;
    assert.ok(changedAudio.every(ref => ref === audioRef), 'Unrelated source audio changed');
  }
  if (reconcile) {
    const runtime = createLocalShellServerDependencies({ workspaceRoot, createId: randomUUID,
      narrationProviderFactory: { async create() { throw new Error('Cached refresh must not initialize TTS'); } },
      speechTimingAdapter: { async align() { throw new Error('Cached refresh must not align'); } }
    });
    const result = await runtime.narration!.generateSubtitleTiming({ projectId, alignmentMode: 'reuse-current' });
    report.cachedCaptionRefresh = result;
    await writeFile(join(evidence, 'acceptance-report.json'), JSON.stringify(report, null, 2));
    console.log('Cached refresh result:', JSON.stringify(result));
    assert.equal(result.status, 'generated', 'Cached caption refresh blocked');
    await cp(join(projectPath, 'artifacts/narration/speech-timing.json'), join(evidence, 'speech-timing.json'));
    const exports = await runtime.narration!.exportSubtitles({ projectId });
    report.sourceExports = exports;
    assert.equal(exports.status, 'exported', 'Source export refresh blocked');
  }
  if (regenerate || regenerateSource) {
    const runtime = createLocalShellServerDependencies({ workspaceRoot, createId: randomUUID,
      narrationProviderFactory: { async create() { throw new Error('Alignment recovery must not initialize TTS'); } }
    });
    console.log('Regenerating alignment through normal production narration service');
    const result = await runtime.narration!.generateSubtitleTiming({ projectId });
    report.alignmentRegeneration = result;
    await writeFile(join(evidence, 'acceptance-report.json'), JSON.stringify(report, null, 2));
    await cp(join(projectPath, 'artifacts/narration/speech-timing.json'), join(evidence, 'speech-timing.json'));
    console.log('Alignment result:', JSON.stringify(result));
    assert.equal(result.status, 'generated', 'Alignment/formatting recovery blocked');
    const exports = await runtime.narration!.exportSubtitles({ projectId });
    report.sourceExports = exports;
    console.log('Export result:', JSON.stringify(exports));
    assert.equal(exports.status, 'exported', 'Source export recovery blocked');
  }
  for (const seconds of [1, 0.9, 1.2]) {
    const runtime = createLocalShellServerDependencies({ workspaceRoot, createId: randomUUID,
      pacingPolicy: { ...defaultScenePacingPolicy, scenePauseSeconds: seconds },
      narrationProviderFactory: { async create() { throw new Error('Pause-only acceptance must not initialize TTS'); } },
      speechTimingAdapter: { async align() { throw new Error('Pause-only acceptance must not align'); } }
    });
    const generated = await runtime.timeline!.generate({ projectId, nonSpeech: [] });
    report.attempts.push({ seconds, generated });
    await writeFile(join(evidence, 'acceptance-report.json'), JSON.stringify(report, null, 2));
    console.log(JSON.stringify({ seconds, generated }));
    if (generated.status !== 'generated') break;
    const ready = await runtime.timeline!.readiness({ projectId });
    assert.equal(ready.status, 'ready', JSON.stringify(ready));
  }
} finally {
  assert.deepEqual(await inventory(original), before, 'Original external project changed');
  report.originalUnchanged = true;
  await writeFile(join(evidence, 'acceptance-report.json'), JSON.stringify(report, null, 2));
  await rm(workspaceRoot, { recursive: true, force: true });
}
