import { resolveScenePacingPolicy, type ProductionTimelineFile } from "../../../src/index.js";
import type { LegacyScenePacingPlan as ScenePacingPlan } from "../../../src/timeline/scene-pacing-plan.js";
import { createProductionTimelineFixture } from "../../13_production-narration-timeline/fixtures/timeline-fixtures.js";
import { createPacingFixture } from "./pacing-fixtures.js";

export function createPacedTimelineFixture() {
  const fixture = createPacingFixture();
  const inputs = { ...fixture.inputs,
    narration: { ...fixture.inputs.narration, segments: fixture.inputs.narration.segments.map((segment) => ({ ...segment, sampleRate: fixture.sampleRate, channels: fixture.channels })) },
    speechTiming: { ...fixture.inputs.speechTiming, segments: fixture.inputs.speechTiming.segments.map((segment) => ({ ...segment, phrases: fixture.phrases })) }
  };
  // Intentionally retained schema-1 history, independent of the current default.
  const policy = resolveScenePacingPolicy({}, 1);
  if (policy.status !== "resolved") throw new Error("Invalid fixture policy");
  const productionCaptions = { ...inputs.captions.identity, cueSetHash: "sha256:production-captions" };
  const source = inputs.narration.segments[0];
  const base = createProductionTimelineFixture();
  const sourceInputs = { ...base.inputs, scriptApproval: inputs.editorial.scriptApproval, storyboardApproval: inputs.editorial.storyboardApproval,
    narration: inputs.narration.identity, speechTiming: inputs.speechTiming.identity, captions: inputs.captions.identity };
  const range = { segmentId: source.segmentId, sourceAudioArtifactRef: source.audioArtifactRef, sourceAudioHash: source.inputAudioHash,
    sampleRate: fixture.sampleRate, channels: fixture.channels };
  const pacing: ScenePacingPlan = {
    schemaVersion: 1, policy: policy.policy, policyHash: policy.hash, sourceInputs,
    sourceRanges: [
      { ...range, rangeId: "range-1", sourceStartFrame: 0, sourceEndFrame: 2310, productionStartSeconds: 0, productionEndSeconds: 2.31 },
      { ...range, rangeId: "range-2", sourceStartFrame: 2310, sourceEndFrame: 4620, productionStartSeconds: 2.69, productionEndSeconds: 5 }
    ],
    insertedSilences: [{ silenceId: "silence-1", afterRangeId: "range-1", sampleRate: 1000, channels: 1, frameCount: 380, startSeconds: 2.31, endSeconds: 2.69 }],
    sceneVisibility: [{ sceneId: "scene-3", startSeconds: 0, endSeconds: 2.6 }, { sceneId: "scene-4", startSeconds: 2.6, endSeconds: 5 }],
    boundaries: [{ outgoingSceneId: "scene-3", incomingSceneId: "scene-4", outgoingSegmentId: source.segmentId, incomingSegmentId: source.segmentId,
      outgoingPhraseId: "phrase-1", incomingPhraseId: "phrase-2", outgoingWordId: "word-1-7", incomingWordId: "word-2-1",
      sourceSpeechEndSeconds: 2, sourceNextSpeechSeconds: 2.62, existingSilenceSeconds: 0.62, insertedSilenceId: "silence-1",
      productionSpeechEndSeconds: 2, productionNextSpeechSeconds: 3, visualSwitchSeconds: 2.6,
      quietEvidence: { maximumAbsoluteAmplitude: 0, minimumQuietFrames: 20, wordGuardFrames: 0, segmentId: source.segmentId, insertionFrame: 2310 }
    }],
    productionCaptions,
    captionMappings: fixture.phrases.map((phrase, index) => ({ cueId: `paced-cue-${index + 1}`, segmentId: source.segmentId,
      sourceWordIds: phrase.words!.map((word) => word.wordId), sourcePhraseIds: [phrase.phraseId], sceneId: `scene-${index + 3}`,
      startSeconds: index === 0 ? 0 : 3, endSeconds: index === 0 ? 2 : 5 }))
  };
  const spokenBase = { kind: "spoken" as const, scriptSectionId: "context" as const, segmentId: source.segmentId,
    audioArtifactRef: source.audioArtifactRef, inputAudioHash: source.inputAudioHash };
  const timeline: ProductionTimelineFile & { pacing: ScenePacingPlan } = { ...base, inputs: { ...sourceInputs, captions: productionCaptions }, pacing,
    spans: [
      { ...spokenBase, spanId: "spoken-1", sceneId: "scene-3", startSeconds: 0, endSeconds: 2.31, cueIds: ["paced-cue-1"] },
      { kind: "pause", spanId: "silence-1", reason: "scene pacing", startSeconds: 2.31, endSeconds: 2.69, afterSceneId: "scene-3", beforeSceneId: "scene-4" },
      { ...spokenBase, spanId: "spoken-2", sceneId: "scene-4", startSeconds: 2.69, endSeconds: 5, cueIds: ["paced-cue-2"] }
    ], coverage: { sceneCount: 2, scriptSectionCount: 1, narrationSegmentCount: 1, audioArtifactCount: 1, captionCueCount: 2,
      spokenDurationSeconds: 4.62, nonSpeechDurationSeconds: 0.38, totalDurationSeconds: 5, toleranceSeconds: 0.001 }
  };
  return { ...fixture, inputs, timeline, policy: policy.policy };
}
