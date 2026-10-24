// Read-only diagnosis: semantic boundaries only; no acceptance rules are changed.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import assert from 'node:assert/strict';
import { matchSceneSpeechBoundaries } from '../../../../src/timeline/scene-speech-boundaries.ts';
import { resolveReconciledSpeechTiming } from '../../../../src/narration/script-word-reconciliation.ts';
const original = '/mnt/e/Video_Projects/double-slit-experiment-explained';
const out = resolve('openspec/changes/add-natural-scene-pauses/evidence/double-slit/acoustic-investigation');
await mkdir(out, { recursive: true });
const narration = JSON.parse(await readFile(join(original, 'artifacts/narration/active.json'), 'utf8'));
const editorial = JSON.parse(await readFile(join(original, 'artifacts/research-script-storyboard/active.json'), 'utf8'));
const timing = JSON.parse(await readFile(resolve('openspec/changes/add-natural-scene-pauses/evidence/double-slit/reconciled-sample-clock/speech-timing.json'), 'utf8'));
const effective = resolveReconciledSpeechTiming({ timing, approvedSegments: narration.segments });
assert.equal(effective.status, 'resolved'); if (effective.status !== 'resolved') throw new Error(JSON.stringify(effective));
const inputs: any = { editorial: { scriptSections: editorial.script.sections, storyboardScenes: editorial.storyboard.scenes },
  narration: { segments: narration.segments.map((s: any) => ({ ...s, scriptSectionId: s.sourceKind, inputAudioHash: timing.segments.find((t: any) => t.segmentId === s.segmentId).inputAudioHash,
    durationSeconds: Math.round(s.durationSeconds * s.media.sampleRate) / s.media.sampleRate })) },
  speechTiming: { segments: effective.segments.map(s => { const n = narration.segments.find((n: any) => n.segmentId === s.segmentId); return { ...s, durationSeconds: Math.round(s.durationSeconds * n.media.sampleRate) / n.media.sampleRate }; }) }
};
const matched = matchSceneSpeechBoundaries(inputs);
assert.equal(matched.status, 'matched', JSON.stringify(matched));
await writeFile(join(out, 'semantic-boundaries.json'), JSON.stringify(matched, null, 2));
console.log(matched.status === 'matched' ? `${matched.boundaries.length} semantic boundaries; all source reads only.` : matched);
