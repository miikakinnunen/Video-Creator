import assert from 'node:assert/strict';
import { open, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { inspectPcmWave, readPcmBytes } from '../../../../src/filesystem/pcm-wave.ts';
const out = resolve('openspec/changes/resolve-numeric-acoustic-references/evidence');
const frozen = JSON.parse(await readFile(join(out, 'task-56-legacy-result.json'), 'utf8'));
const produced = JSON.parse(await readFile(join(out, 'task-56-package-result.json'), 'utf8'));
assert.ok(produced.package, 'Use the actual real-package proof, not an intended plan.');
const ranges = produced.package.pacing.sourceRanges;
async function pcm(path: string) {
  const file = await open(path);
  try { const wave = await inspectPcmWave(file); return { wave, bytes: await readPcmBytes(file, wave.frames * wave.channels * 2, wave.dataOffset) }; }
  finally { await file.close(); }
}
const proof: any = { status: 'RUNNING', segments: [], frames: 0, ranges: ranges.length };
for (const segmentId of [...new Set(ranges.map((r: any) => r.segmentId))]) {
  const parts = ranges.filter((r: any) => r.segmentId === segmentId);
  const original = await pcm(join(frozen.projectPath, parts[0].sourceAudioArtifactRef));
  let cursor = 0; const reconstructed: Buffer[] = [];
  for (const range of parts) {
    assert.equal(range.sourceStartFrame, cursor); cursor = range.sourceEndFrame;
    const actual = await pcm(join(frozen.projectPath, range.derivedMedia.artifactRef));
    assert.equal(actual.wave.sampleRate, original.wave.sampleRate); assert.equal(actual.wave.channels, original.wave.channels);
    assert.deepEqual(actual.bytes, original.bytes.subarray(range.sourceStartFrame * original.wave.channels * 2, range.sourceEndFrame * original.wave.channels * 2));
    reconstructed.push(actual.bytes);
  }
  assert.equal(cursor, original.wave.frames); assert.deepEqual(Buffer.concat(reconstructed), original.bytes);
  proof.frames += cursor; proof.segments.push({ segmentId, ranges: parts.length, frames: cursor, exactNativeReconstruction: true });
}
proof.status = 'PASS';
await writeFile(join(out, 'task-56-native-proof.json'), JSON.stringify(proof, null, 2));
console.log(JSON.stringify(proof));
