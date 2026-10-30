import { describe, expect, it } from 'vitest';
import { createPacingFixture } from '../29_add-natural-scene-pauses/fixtures/pacing-fixtures.js';
import { measuredTiming } from '../31_reconcile-anchored-caption-spans/fixtures.js';
import { reconcileScriptSpeechTiming } from '../../src/narration/script-word-reconciliation.js';
import { matchSceneSpeechBoundaries } from '../../src/timeline/scene-speech-boundaries.js';

function input(ending: string) {
  const base = createPacingFixture().inputs;
  const first = `It reached 12.5%${ending}`, second = 'Continue now.';
  const display = `${first} ${second}`;
  const raw = measuredTiming(`It reached twelve point five percent${ending} ${second}`);
  const corrected = reconcileScriptSpeechTiming({ timing: raw, approvedSegments: [{ segmentId: 's', text: display }], numericSpeech: {} });
  if (corrected.status !== 'resolved') throw new Error(JSON.stringify(corrected));
  const inputs: typeof base = { ...base,
    editorial: { ...base.editorial, scriptSections: [{ kind: 'context', text: display, claimIds: [] }],
      storyboardScenes: [first, second].map((narration, i) => ({
        ...base.editorial.storyboardScenes[0], sceneId: `scene-${i}`, order: i + 1,
        narration, startSeconds: i, endSeconds: i + 1, scriptSectionIds: ['context'] })) },
    narration: { ...base.narration, segments: [{ ...base.narration.segments[0], segmentId: 's', text: display,
      inputAudioHash: raw.segments[0].inputAudioHash!, durationSeconds: raw.segments[0].durationSeconds }] },
    speechTiming: { ...base.speechTiming, segments: raw.segments,
      reconciliation: corrected.timing.reconciliation, effectiveCaptionSegments: corrected.effectiveSegments } };
  return { inputs, raw };
}

describe('complete percentage expressions at scene sentence boundaries', () => {
  it.each(['.', '!', '?', '."'])('matches a terminal percentage with %s without splitting its original group', ending => {
    const { inputs, raw } = input(ending), before = structuredClone(inputs);
    const result = matchSceneSpeechBoundaries(inputs);
    expect(result.status, JSON.stringify(result)).toBe('matched');
    if (result.status !== 'matched') throw new Error('Expected complete percentage boundary');
    expect(result.boundaries).toHaveLength(1);
    expect(result.boundaries[0]).toMatchObject({ outgoingWordId: 'w5', incomingWordId: 'w6',
      sourceSpeechEndSeconds: raw.segments[0].phrases![0].words![5].endSeconds,
      sourceNextSpeechSeconds: raw.segments[0].phrases![0].words![6].startSeconds });
    expect(inputs).toEqual(before);
  });

  it.each(['', ','])('does not turn a percentage or its decimal point into sentence completion: %s', ending => {
    expect(matchSceneSpeechBoundaries(input(ending).inputs)).toMatchObject({ status: 'blocked' });
  });
});
