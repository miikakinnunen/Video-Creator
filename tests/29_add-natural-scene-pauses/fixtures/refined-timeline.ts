/** Current refined plan fixture; raw alignment stays distinct from caption timing. */
import { planScenePacing, formatPacedCaptions, pacingCaptionIdentity, type ProductionTimelineSpan } from "../../../src/index.js";
import { createAcousticPacingFixture } from "./acoustic-pacing-fixture.js";
import { createPacedTimelineFixture } from "./paced-timeline.js";

export async function createRefinedTimelineFixture() {
  const f = createAcousticPacingFixture(true);
  const planned = await planScenePacing(f);
  if (planned.status !== "planned") throw new Error(JSON.stringify(planned));
  const formatted = formatPacedCaptions({ inputs: f.inputs, plan: planned.plan });
  if (formatted.status !== "formatted") throw new Error(JSON.stringify(formatted));
  const captions = pacingCaptionIdentity(formatted.exports);
  const plan = { ...formatted.plan, productionCaptions: captions };
  const base = createPacedTimelineFixture().timeline;
  const spans: ProductionTimelineSpan[] = plan.sourceRanges.map((r, i) => ({ kind: "spoken", spanId: r.rangeId,
    sceneId: plan.sceneVisibility[i].sceneId, scriptSectionId: "context", segmentId: r.segmentId,
    audioArtifactRef: r.sourceAudioArtifactRef, inputAudioHash: r.sourceAudioHash,
    startSeconds: r.productionStartSeconds, endSeconds: r.productionEndSeconds,
    cueIds: plan.captionMappings.filter(c => c.sceneId === plan.sceneVisibility[i].sceneId).map(c => c.cueId) }));
  spans.push(...plan.insertedSilences.map(s => ({ kind: "pause" as const, spanId: s.silenceId, reason: "scene pacing",
    afterSceneId: "scene-3", beforeSceneId: "scene-4", startSeconds: s.startSeconds, endSeconds: s.endSeconds })));
  spans.sort((a, b) => a.startSeconds - b.startSeconds);
  return { ...f, timeline: { ...base, inputs: { ...plan.sourceInputs, captions }, pacing: plan, spans,
    coverage: { ...base.coverage, spokenDurationSeconds: f.frameCount / f.sampleRate,
      nonSpeechDurationSeconds: planned.totalDurationSeconds - f.frameCount / f.sampleRate,
      totalDurationSeconds: planned.totalDurationSeconds } } };
}
