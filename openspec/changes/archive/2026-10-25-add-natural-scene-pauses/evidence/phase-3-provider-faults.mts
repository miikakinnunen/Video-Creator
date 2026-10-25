// Executable public-adapter fault proof using pinned local model bytes and owned storage.
// Injected transport isolates failures; actual model inference is the runtime recipe.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, mkdir, writeFile, readFile, readdir, rm, symlink } from 'node:fs/promises';
import { join, dirname, resolve } from 'node:path';
import { createPacingFixture } from '../../../../tests/29_add-natural-scene-pauses/fixtures/pacing-fixtures.ts';
import { createSceneSpeechEdgeProvider } from '../../../../src/timeline/scene-speech-edge-provider.ts';
import { matchSceneSpeechBoundaries } from '../../../../src/timeline/scene-speech-boundaries.ts';
import { sceneSpeechEdgeBindingHash, sceneSpeechEdgeRuntime } from '../../../../src/timeline/scene-acoustic-boundaries.ts';
import type { NarrationProcessExecutionInput, NarrationProcessExecutionResult } from '../../../../src/narration/narration-process.ts';
import { createNodeNarrationProcessExecutor } from '../../../../src/narration/narration-process.ts';

const root = await mkdtemp('/tmp/acoustic-provider-faults-');
const report: any = { cases: [], modelDirectory: '/tmp/video-creator-acoustic-eval/large-model' };
const destination = resolve('openspec/changes/add-natural-scene-pauses/evidence/double-slit/provider-faults.json');
try {
  const f = createPacingFixture();
  const inputs: any = structuredClone(f.inputs);
  const source = inputs.narration.segments[0];
  Object.assign(source, { sampleRate: f.sampleRate, channels: f.channels });
  inputs.speechTiming.segments[0].phrases = f.phrases;
  const sourcePath = join(root, source.audioArtifactRef);
  const h = Buffer.alloc(44); h.write('RIFF'); h.writeUInt32LE(f.pcm.length+36, 4); h.write('WAVEfmt ', 8);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(f.channels, 22); h.writeUInt32LE(f.sampleRate, 24);
  h.writeUInt32LE(f.sampleRate*f.channels*2, 28); h.writeUInt16LE(f.channels*2, 32); h.writeUInt16LE(16, 34);
  h.write('data', 36); h.writeUInt32LE(f.pcm.length, 40);
  const wav = Buffer.concat([h, f.pcm]);
  await mkdir(dirname(sourcePath), { recursive: true }); await writeFile(sourcePath, wav);
  source.inputAudioHash = 'sha256:' + createHash('sha256').update(wav).digest('hex');
  inputs.speechTiming.segments[0].inputAudioHash = source.inputAudioHash;
  const matched = matchSceneSpeechBoundaries(inputs);
  assert.equal(matched.status, 'matched');
  if (matched.status !== 'matched') throw new Error('Fixture');
  const request = { inputs, boundaries: matched.boundaries, bindingHash: sceneSpeechEdgeBindingHash(inputs, matched.boundaries) };
  const temporaryRoot = join(root, 'temporary'); await mkdir(temporaryRoot);
  const cases = ['storage', 'malformed', 'escaped', 'symlink', 'oversized', 'timeout', 'cancelled', 'source-race', 'runtime', 'missing-python', 'invalid-python', 'missing-worker', 'missing-onnx', 'missing-ffmpeg', 'cancel-signal'];
  for (const kind of cases) {
    const controller = new AbortController();
    const executor = { async execute(input: NarrationProcessExecutionInput): Promise<NarrationProcessExecutionResult> {
      if (kind === 'missing-onnx' || kind === 'missing-ffmpeg') return createNodeNarrationProcessExecutor().execute({ ...input,
        executable: kind === 'missing-onnx' ? '/usr/bin/python3' : '/usr/bin/env',
        args: kind === 'missing-onnx' ? input.args : ['PATH=/deliberately/missing', resolve('runtime/narration/.venv/bin/python'), ...input.args] });
      if (kind === 'cancel-signal') {
        assert.equal(input.signal, controller.signal); controller.abort();
        return { status: 'cancelled' };
      }
      if (kind === 'timeout') return { status: 'timed-out' };
      if (kind === 'cancelled') return { status: 'cancelled' };
      const message = JSON.parse(input.stdin);
      if (kind === 'malformed') return { status: 'exited', exitCode: 0, stdout: '{invalid', stderr: 'private' };
      const data = kind === 'source-race' ? { status: 'failed', issueCode: 'source-media-invalid' }
        : { status: 'verified', boundaries: message.payload.contexts.map((c: any) => ({ outgoingSceneId: c.outgoingSceneId,
          incomingSceneId: c.incomingSceneId, crops: [] })), runtime: { ...sceneSpeechEdgeRuntime, python: 'invalid' } };
      let name = 'evidence.json';
      if (kind === 'escaped') name = '../escape.json';
      else if (kind === 'symlink') { await symlink(sourcePath, join(message.outputDirectory, name)); }
      else await writeFile(join(message.outputDirectory, name), kind === 'oversized' ? 'x'.repeat(4 * 1024 * 1024 + 1) : JSON.stringify(data));
      return { status: 'exited', exitCode: 0, stderr: 'private', stdout: JSON.stringify({
        schemaVersion: 1, requestId: message.requestId, status: 'completed', outputFile: name, data,
      }) };
    } };
    const result = await createSceneSpeechEdgeProvider({ projectPath: root, modelDirectory: report.modelDirectory,
      temporaryRoot: kind === 'storage' ? sourcePath : temporaryRoot,
      ...(kind === 'missing-python' ? { executable: '/missing/acoustic/python' } : kind === 'invalid-python'
        ? { executable: '/usr/bin/false' } : kind === 'missing-worker'
        ? { executable: resolve('runtime/narration/.venv/bin/python'), workerPath: '/missing/worker.py' } : { executor }),
    }).verify({ ...request, signal: controller.signal });
    assert.equal(result.status, 'blocked', kind);
    if (result.status !== 'blocked') throw new Error(kind);
    const expected = kind === 'storage' ? 'pacing-storage-failed' : kind === 'source-race' ? 'pacing-media-invalid' : 'pacing-tool-unavailable';
    assert.equal(result.issues[0].code, expected, kind);
    assert.ok(!JSON.stringify(result).includes('private'));
    assert.deepEqual(await readdir(temporaryRoot), [], kind + ' cleanup');
    report.cases.push({ kind, issue: result.issues[0].code, cleanup: true });
  }
  assert.deepEqual(await readFile(sourcePath), wav);
  report.sourceUnchanged = true;
} finally {
  await rm(root, { recursive: true, force: true });
  await mkdir(dirname(destination), { recursive: true });
  await writeFile(destination, JSON.stringify(report, null, 2));
}
console.log(JSON.stringify(report));
