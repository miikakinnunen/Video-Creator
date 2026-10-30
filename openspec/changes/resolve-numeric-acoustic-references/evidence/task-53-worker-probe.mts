/** Real pinned-provider/planner calibration over disposable complete utterances.
 * Records rejected positives honestly; never calibrates production thresholds.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile, open } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { createPacingFixture } from '../../../../tests/29_add-natural-scene-pauses/fixtures/pacing-fixtures.ts';
import { createSceneSpeechEdgeProvider } from '../../../../src/timeline/scene-speech-edge-provider.ts';
import { createNodeNarrationProcessExecutor } from '../../../../src/narration/narration-process.ts';
import { matchSceneSpeechBoundaries } from '../../../../src/timeline/scene-speech-boundaries.ts';
import { sceneSpeechEdgeBindingHash, sceneAcousticLimits, sceneSpeechEdgeModel, validateSceneSpeechEdgeEvidence } from '../../../../src/timeline/scene-acoustic-boundaries.ts';
import { createSpeechEdgeContexts } from '../../../../src/timeline/speech-edge-contexts.ts';
import { resolveTimelineAcousticReferenceGroups } from '../../../../src/timeline/timeline-acoustic-reference-groups.ts';
import { planScenePacing } from '../../../../src/timeline/scene-pacing-planner.ts';
import { createPacingMediaAdapter } from '../../../../src/timeline/pacing-media-adapter.ts';
import { inspectPcmWave, readPcmBytes } from '../../../../src/filesystem/pcm-wave.ts';
import { reconcileScriptSpeechTiming } from '../../../../src/narration/script-word-reconciliation.ts';

const root = resolve(process.argv[2] ?? '/tmp/numeric-53-recordings');
const output = resolve(process.argv[3] ?? '/tmp/numeric-53-worker-result.json');
const recordings = JSON.parse(await readFile(join(root, 'recordings.json'), 'utf8'));
const sha = (bytes: Buffer) => 'sha256:' + createHash('sha256').update(bytes).digest('hex');
const report: any = { schemaVersion: 1, status: 'RUNNING', root, fixtureProvenance: recordings,
  model: sceneSpeechEdgeModel, cutLimits: sceneAcousticLimits, workerCalls: 0, recognitionCalls: 0,
  automaticHistoricalFamilies: [], listeningStatus: 'pending-human-review', cases: [] };
const executor = createNodeNarrationProcessExecutor();
const media = createPacingMediaAdapter({ projectPath: root });
async function pcm(ref: string) {
  const file = await open(join(root, ref), 'r');
  try { const w = await inspectPcmWave(file); return await readPcmBytes(file, w.frames * w.channels * 2, w.dataOffset); }
  finally { await file.close(); }
}
try {
  for (const row of recordings.cases.filter((r: any) => !process.argv[4] || process.argv[4].split(',').includes(r.family))) {
    const original = await readFile(join(root, row.file));
    assert.equal(sha(original), row.audioHash);
    const negative = ['no-quiet', 'silent-number'].includes(row.family);
    const rate = row.sampleRate, duration = row.frames / rate;
    const inputs: any = structuredClone(createPacingFixture().inputs);
    const display = `${row.display}. Continue.`;
    inputs.editorial.scriptSections = [{ kind: 'context', text: display, claimIds: [] }];
    inputs.editorial.storyboardScenes = [row.display + '.', 'Continue.'].map((narration, i) => ({
      ...inputs.editorial.storyboardScenes[0], sceneId: 'scene-' + i, order: i + 1, narration,
      startSeconds: i, endSeconds: i + 1, scriptSectionIds: ['context'] }));
    inputs.narration.segments = [{ ...inputs.narration.segments[0], text: display, audioArtifactRef: row.file,
      inputAudioHash: row.audioHash, durationSeconds: duration, sampleRate: rate, channels: row.channels }];
    const segmentId = inputs.narration.segments[0].segmentId;
    // Touching fixture annotations force independent refinement. Complete group
    // support deliberately includes half the known inserted inter-utterance gap.
    const midpoint = (row.outgoingEndFrame + row.incomingStartFrame) / (2 * rate);
    const phrases = [
      { phraseId: 'numeric', text: row.spoken + '.', startSeconds: row.outgoingStartFrame / rate, endSeconds: midpoint },
      { phraseId: 'next', text: 'Continue.', startSeconds: midpoint, endSeconds: row.incomingEndFrame / rate },
    ].map(p => ({ ...p, confidence: 1, provenance: 'forced-aligned', words: [{ ...p, wordId: p.phraseId + '-whole', confidence: 1, provenance: 'forced-aligned' }] }));
    inputs.speechTiming.segments = [{ segmentId, audioArtifactRef: row.file, durationSeconds: duration, inputAudioHash: row.audioHash, phrases }];
    inputs.captions.cues = phrases.map(p => ({ cueId: p.phraseId, segmentId, startSeconds: p.startSeconds, endSeconds: p.endSeconds }));
    const outcome: any = { family: row.family, display, spoken: row.spoken, expected: negative ? 'blocked' : 'calibration-positive',
      audioHash: row.audioHash, fixtureInputs: inputs };
    report.cases.push(outcome);
    const raw = { schemaVersion: 1, projectId: 'calibration', createdAt: '2026-10-30T00:00:00Z', updatedAt: '2026-10-30T00:00:00Z',
      provenance: { engine: 'controlled-whole-utterance-fixture', model: 'kokoro', modelRevision: 'v1', language: 'en' },
      segments: inputs.speechTiming.segments };
    const correction = reconcileScriptSpeechTiming({ timing: raw as any, approvedSegments: [{ segmentId, text: display }], numericSpeech: {} });
    outcome.reconciliation = correction;
    if (correction.status !== 'resolved') { outcome.status = 'reconciliation-blocked'; continue; }
    inputs.speechTiming.reconciliation = correction.timing.reconciliation;
    inputs.speechTiming.effectiveCaptionSegments = correction.effectiveSegments;
    const snapshot = JSON.stringify(inputs);
    const references = resolveTimelineAcousticReferenceGroups(inputs);
    outcome.references = references;
    if (references.status !== 'resolved') { outcome.status = 'reference-blocked'; continue; }
    const matched = matchSceneSpeechBoundaries(inputs);
    outcome.boundaryMatch = matched;
    if (matched.status !== 'matched') { outcome.status = 'boundary-blocked'; continue; }
    outcome.contexts = createSpeechEdgeContexts(inputs, matched.boundaries);
    const provider = createSceneSpeechEdgeProvider({ projectPath: root, temporaryRoot: root,
      executor: { async execute(request) {
        report.workerCalls++;
        const wire = JSON.parse(request.stdin);
        outcome.requestBytes = Buffer.byteLength(request.stdin);
        outcome.wireReferences = wire.payload.contexts.map((c: any) => c.crops.map((crop: any) => crop.groups));
        const result = await executor.execute(request);
        outcome.workerProcess = { status: result.status, ...('exitCode' in result ? { exitCode: result.exitCode } : {}) };
        if (result.status === 'exited') {
          try { outcome.workerResponse = JSON.parse(result.stdout); } catch { outcome.workerStderr = result.stderr; }
        }
        return result;
      } } });
    const request = { inputs, boundaries: matched.boundaries, bindingHash: sceneSpeechEdgeBindingHash(inputs, matched.boundaries) };
    const verified = await provider.verify(request);
    outcome.provider = verified;
    outcome.planner = await planScenePacing({ inputs, pcmReader: media, speechEdgeProvider: {
      async verify() { return verified; }
    } });
    outcome.status = outcome.planner.status;
    if (verified.status === 'verified') {
      outcome.currentEvidenceValid = validateSceneSpeechEdgeEvidence(verified.evidence, inputs, matched.boundaries);
      const changed = structuredClone(inputs);
      changed.speechTiming.segments[0].phrases[0].words[0].confidence = .5;
      outcome.sourceDriftRejected = !validateSceneSpeechEdgeEvidence(verified.evidence, changed, matched.boundaries);
      assert.ok(outcome.currentEvidenceValid && outcome.sourceDriftRejected);
    }
    if (negative) assert.equal(outcome.planner.status, 'blocked', 'Acoustic negative must not authorize a cut');
    if (outcome.planner.status === 'planned') {
      const plan = outcome.planner.plan;
      assert.equal(plan.boundaries[0].acousticDecision.method, 'ctc-refined');
      const materialized = await media.materialize({ plan });
      outcome.materialized = materialized;
      assert.equal(materialized.status, 'materialized');
      if (materialized.status !== 'materialized') throw new Error('No verified PCM successor');
      const sourcePcm = await pcm(row.file);
      const ranges = materialized.plan.sourceRanges;
      assert.equal(ranges[0].sourceStartFrame, 0);
      assert.equal(ranges.at(-1)!.sourceEndFrame, row.frames);
      for (let i = 1; i < ranges.length; i++) assert.equal(ranges[i].sourceStartFrame, ranges[i - 1].sourceEndFrame);
      const restored = Buffer.concat(await Promise.all(ranges.map((r: any) => pcm(r.derivedMedia.artifactRef))));
      assert.deepEqual(restored, sourcePcm);
      outcome.sourceSamplesPreserved = { frames: row.frames, sourcePcmHash: sha(sourcePcm), restoredPcmHash: sha(restored), byteEqual: true };
      // Emit one browser/player-ready WAV for listening, including verified silence.
      const pieces: Buffer[] = [];
      for (const r of ranges) {
        pieces.push(await pcm(r.derivedMedia.artifactRef));
        for (const s of materialized.plan.insertedSilences.filter((s: any) => s.afterRangeId === r.rangeId)) pieces.push(Buffer.alloc(s.frameCount * s.channels * 2));
      }
      const data = Buffer.concat(pieces), header = Buffer.from(original.subarray(0, 44));
      assert.equal(header.toString('ascii', 36, 40), 'data');
      header.writeUInt32LE(data.length + 36, 4); header.writeUInt32LE(data.length, 40);
      const listeningFile = row.family + '-paced.wav';
      await writeFile(join(root, listeningFile), Buffer.concat([header, data]));
      outcome.listeningFile = listeningFile;
    }
    assert.equal(JSON.stringify(inputs), snapshot, 'Original fixture support/display must stay immutable');
    assert.deepEqual(await readFile(join(root, row.file)), original, 'Source WAV must stay immutable');
    outcome.inputsAndWavUnchanged = true;
    console.log(`${row.family}: ${outcome.status}${outcome.planner.status === 'blocked' ? ' / ' + outcome.planner.issues[0].message : ''}`);
  }
  report.status = 'PROBE_COMPLETE';
} catch (error) { report.status = 'FAIL'; report.error = String(error); throw error; }
finally {
  await writeFile(output, JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify({ status: report.status, output, workerCalls: report.workerCalls,
    planned: report.cases.filter((c: any) => c.status === 'planned').length,
    blocked: report.cases.filter((c: any) => c.status === 'blocked').length }));
}
