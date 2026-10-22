/** Synthetic speech markers provide exact PCM ground truth, not acoustic speech proof. */
import { createHash } from "node:crypto";
import type { SpeechTimingPhrase } from "../../../src/narration/index.js";
import type { ProductionTimelineCurrentInputs } from "../../../src/timeline/timeline-input-reader.js";
import { createArtifactSetFixture } from "../../06_research-script-storyboard-artifacts/fixtures/artifact-fixtures.js";
import { createProductionTimelineFixture } from "../../13_production-narration-timeline/fixtures/timeline-fixtures.js";

export const pacingAcceptanceCases = {
  completeThought: { owner: "2.1", proportionalCutSeconds: 1, speechEndSeconds: 2 },
  topUp: { owner: "2.2", existingSeconds: 0.62, targetSeconds: 1, addedSeconds: 0.38 },
  longerSilence: { owner: "2.2", existingSeconds: 1.2, targetSeconds: 1, addedSeconds: 0 },
  visualSwitch: { owner: "2.3", speechEndSeconds: 2, nextSpeechSeconds: 3, switchSeconds: 2.6 },
  pauseRetuning: { owner: "3.4/4.3", targets: [0.9, 1, 1.2], ttsCalls: 0, alignmentCalls: 0 }
} as const;

export function createPacingFixture(options: { gapSeconds?: number; sampleRate?: number; channels?: number } = {}) {
  const gapSeconds = options.gapSeconds ?? 0.62;
  const sampleRate = options.sampleRate ?? 1000;
  const channels = options.channels ?? 1;
  const nextSpeechSeconds = 2 + gapSeconds;
  const durationSeconds = nextSpeechSeconds + 2;
  const frameCount = Math.round(durationSeconds * sampleRate);
  const pcm = Buffer.alloc(frameCount * channels * 2);
  for (let frame = 0; frame < frameCount; frame++) {
    if (frame >= 2 * sampleRate && frame < Math.round(nextSpeechSeconds * sampleRate)) continue;
    for (let channel = 0; channel < channels; channel++) {
      pcm.writeInt16LE((frame % 2 === 0 ? 8000 : -8000) + channel, (frame * channels + channel) * 2);
    }
  }
  const text = "Light creates the bright and dark fringes. Particles reveal the pattern.";
  const sentences = ["Light creates the bright and dark fringes.", "Particles reveal the pattern."];
  const phrases: SpeechTimingPhrase[] = sentences.map((sentence, index) => {
    const start = index === 0 ? 0 : nextSpeechSeconds;
    const words = sentence.split(" ");
    return {
      phraseId: `phrase-${index + 1}`, text: sentence,
      startSeconds: start, endSeconds: start + 2,
      confidence: 1, provenance: "forced-aligned",
      words: words.map((word, wordIndex) => ({
        wordId: `word-${index + 1}-${wordIndex + 1}`, text: word,
        startSeconds: start + wordIndex * 2 / words.length,
        endSeconds: start + (wordIndex + 1) * 2 / words.length,
        confidence: 1, provenance: "forced-aligned"
      }))
    };
  });
  const identities = createProductionTimelineFixture().inputs;
  const scene = createArtifactSetFixture().storyboard.scenes[0];
  const audioHash = `sha256:${createHash("sha256").update(pcm).digest("hex")}`;
  const inputs: ProductionTimelineCurrentInputs = {
    editorial: {
      scriptApproval: identities.scriptApproval, storyboardApproval: identities.storyboardApproval,
      scriptSections: [{ kind: "context", text, claimIds: [] }],
      storyboardScenes: sentences.map((narration, index) => ({
        ...scene, sceneId: `scene-${index + 3}`, order: index + 3,
        startSeconds: index === 0 ? 0 : 1, endSeconds: index === 0 ? 1 : 4,
        scriptSectionIds: ["context"], narration
      }))
    },
    narration: { identity: identities.narration, segments: [{
      segmentId: "script-context", scriptSectionId: "context", text,
      audioArtifactRef: "artifacts/narration/audio/script-context.wav",
      inputAudioHash: audioHash, durationSeconds
    }] },
    speechTiming: { identity: identities.speechTiming, segments: [{
      segmentId: "script-context", durationSeconds, inputAudioHash: audioHash
    }] },
    captions: { identity: identities.captions, cues: phrases.map((phrase, index) => ({
      cueId: `cue-${index + 1}`, segmentId: "script-context",
      startSeconds: phrase.startSeconds, endSeconds: phrase.endSeconds
    })) }
  };
  return { inputs, phrases, pcm, sampleRate, channels, frameCount, nextSpeechSeconds, audioHash };
}
