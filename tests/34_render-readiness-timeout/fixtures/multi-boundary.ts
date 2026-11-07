import { createAcousticPacingFixture } from "../../29_add-natural-scene-pauses/fixtures/acoustic-pacing-fixture.js";
import { createPacedTimelineFixture } from "../../29_add-natural-scene-pauses/fixtures/paced-timeline.js";
import { createSpeechEdgeContexts } from "../../../src/timeline/speech-edge-contexts.js";
import { hashSceneSpeechEdgeEvidence, sceneSpeechEdgeModel, sceneSpeechEdgeRuntime } from "../../../src/timeline/scene-acoustic-boundaries.js";
import { planScenePacing, formatPacedCaptions, pacingCaptionIdentity } from "../../../src/index.js";
import type { ProductionTimelineSpan } from "../../../src/timeline/index.js";

/** Three source words with two touching boundaries, independently corroborated
 * against synthetic native quiet ranges. No model/acoustic quality is claimed. */
export async function multiBoundaryFixture() {
  const base = createAcousticPacingFixture(true), inputs: any = structuredClone(base.inputs);
  const texts = ["Alpha.", "Beta.", "Gamma."];
  inputs.editorial.scriptSections[0].text = texts.join(" ");
  inputs.editorial.storyboardScenes = texts.map((narration, i) => ({ ...inputs.editorial.storyboardScenes[0], sceneId: `scene-${i + 3}`, order: i + 3,
    narration, startSeconds: i, endSeconds: i + 1 }));
  const source = inputs.narration.segments[0]; source.text = texts.join(" "); source.durationSeconds = 3;
  const phrases = texts.map((text, i) => ({ ...base.phrases[0], phraseId: `p${i}`, text, startSeconds: i, endSeconds: i + 1,
    words: [{ ...base.phrases[0].words![0], wordId: `w${i}`, text, startSeconds: i, endSeconds: i + 1 }] }));
  inputs.speechTiming.segments[0].phrases = phrases; inputs.speechTiming.segments[0].durationSeconds = 3;
  inputs.captions.cues = phrases.map((p, i) => ({ cueId: `c${i}`, segmentId: source.segmentId, startSeconds: p.startSeconds, endSeconds: p.endSeconds }));
  const samples = new Float32Array(3000).fill(.2);
  samples.fill(0, 1100, 1400); samples.fill(0, 2100, 2400);
  const planned = await planScenePacing({ inputs,
    pcmReader: { readFrames: async r => ({ status: "read", samples: samples.slice(r.startFrame, r.endFrame) }) },
    speechEdgeProvider: { verify: async request => {
      const contexts = createSpeechEdgeContexts(request.inputs, request.boundaries);
      const evidence = { schemaVersion: 2 as const, algorithmVersion: 3 as const, referenceAuthority: contexts[0].referenceAuthority,
        bindingHash: request.bindingHash, model: sceneSpeechEdgeModel, runtime: sceneSpeechEdgeRuntime,
        boundaries: request.boundaries.map((b, i) => ({ outgoingSceneId: b.outgoingSceneId, incomingSceneId: b.incomingSceneId,
          crops: contexts[i].crops.map(c => ({ paddingSeconds: c.paddingSeconds, contextHash: c.contextHash,
            outgoing: { wordId: b.outgoingWordId!, referenceText: texts[i].slice(0, -1).toUpperCase(), startSeconds: i, endSeconds: i + 1.05,
              characterProbabilities: Array(texts[i].length - 1).fill(.99) },
            incoming: { wordId: b.incomingWordId!, referenceText: texts[i + 1].slice(0, -1).toUpperCase(), startSeconds: i + 1.45, endSeconds: i + 1.9,
              characterProbabilities: Array(texts[i + 1].length - 1).fill(.99) } })) })) };
      return { status: "verified", evidence: { ...evidence, evidenceHash: hashSceneSpeechEdgeEvidence(evidence) } };
    } } });
  if (planned.status !== "planned") throw new Error(JSON.stringify(planned));
  const formatted = formatPacedCaptions({ inputs, plan: planned.plan });
  if (formatted.status !== "formatted") throw new Error(JSON.stringify(formatted));
  const captions = pacingCaptionIdentity(formatted.exports), plan = { ...formatted.plan, productionCaptions: captions };
  const spans: ProductionTimelineSpan[] = plan.sourceRanges.map((r, i) => ({ kind: "spoken", spanId: r.rangeId,
    sceneId: plan.sceneVisibility[i].sceneId, scriptSectionId: "context", segmentId: r.segmentId,
    audioArtifactRef: r.sourceAudioArtifactRef, inputAudioHash: r.sourceAudioHash,
    startSeconds: r.productionStartSeconds, endSeconds: r.productionEndSeconds,
    cueIds: plan.captionMappings.filter(c => c.sceneId === plan.sceneVisibility[i].sceneId).map(c => c.cueId) }));
  for (const s of plan.insertedSilences) {
    const b = plan.boundaries.find(b => b.insertedSilenceId === s.silenceId)!;
    spans.push({ kind: "pause", spanId: s.silenceId, reason: "scene pacing", afterSceneId: b.outgoingSceneId,
      beforeSceneId: b.incomingSceneId, startSeconds: s.startSeconds, endSeconds: s.endSeconds });
  }
  spans.sort((a, b) => a.startSeconds - b.startSeconds);
  const timeline = { ...createPacedTimelineFixture().timeline, inputs: { ...plan.sourceInputs, captions }, pacing: plan,
    spans,
    coverage: { sceneCount: 3, scriptSectionCount: 1, narrationSegmentCount: 1, audioArtifactCount: 1, captionCueCount: formatted.cues.length,
      spokenDurationSeconds: 3, nonSpeechDurationSeconds: planned.totalDurationSeconds - 3, totalDurationSeconds: planned.totalDurationSeconds, toleranceSeconds: .001 } };
  return { inputs, timeline };
}
