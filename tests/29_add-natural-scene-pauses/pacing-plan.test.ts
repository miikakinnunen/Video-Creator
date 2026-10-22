import { describe, expect, it } from "vitest";
import { planScenePacing, mapPacingSourceTime, type PacingPcmReader } from "../../src/index.js";
import { createPacingFixture } from "./fixtures/pacing-fixtures.js";

function fixture(gapSeconds = 0.62) {
  const f = createPacingFixture({ gapSeconds, sampleRate: 48000, channels: 2 });
  const inputs = { ...f.inputs,
    narration: { ...f.inputs.narration, segments: [{ ...f.inputs.narration.segments[0], sampleRate: f.sampleRate, channels: f.channels }] },
    speechTiming: { ...f.inputs.speechTiming, segments: [{ ...f.inputs.speechTiming.segments[0], phrases: f.phrases }] }
  };
  const pcmReader: PacingPcmReader = { async readFrames(r) {
    const samples = new Float32Array((r.endFrame - r.startFrame) * r.channels);
    for (let i = 0; i < samples.length; i++) samples[i] = f.pcm.readInt16LE((r.startFrame * r.channels + i) * 2) / 32768;
    return { status: "read", samples };
  } };
  return { ...f, inputs, pcmReader };
}
async function planned(f = fixture(), pause = 1) {
  const result = await planScenePacing({ inputs: f.inputs, pcmReader: f.pcmReader, policy: { scenePauseSeconds: pause } });
  expect(result.status).toBe("planned");
  if (result.status !== "planned") throw new Error(JSON.stringify(result));
  return result;
}

describe("one source/production map and independent scene visibility", () => {
  it("owns the default silent second 0.6 outgoing / 0.4 incoming", async () => {
    const { plan, totalDurationSeconds } = await planned();
    expect(plan.boundaries[0].productionSpeechEndSeconds).toBeCloseTo(2, 10);
    expect(plan.boundaries[0].productionNextSpeechSeconds).toBeCloseTo(3, 10);
    expect(plan.boundaries[0].visualSwitchSeconds).toBeCloseTo(2.6, 10);
    expect(plan.sceneVisibility.map(s => s.sceneId)).toEqual(["scene-3", "scene-4"]);
    expect(plan.sceneVisibility[0].startSeconds).toBe(0);
    expect(plan.sceneVisibility[0].endSeconds).toBeCloseTo(2.6, 10);
    expect(plan.sceneVisibility[1].startSeconds).toBe(plan.sceneVisibility[0].endSeconds);
    expect(plan.sceneVisibility[1].endSeconds).toBeCloseTo(5, 10);
    expect(totalDurationSeconds).toBe(5);
    expect(plan.insertedSilences).toHaveLength(1);
    expect(plan.insertedSilences[0].frameCount).toBe(18240);
    expect(plan.sourceRanges[0].productionEndSeconds).not.toBe(plan.sceneVisibility[0].endSeconds);
    expect(plan.productionCaptions).toBeUndefined();
    expect(plan.captionMappings).toEqual([]);
    expect(plan.sourceRanges.every(r => r.derivedMedia === undefined)).toBe(true);
  });
  it("preserves every original stereo sample once and partitions playback with new silence only", async () => {
    const f = fixture();
    const { plan, totalDurationSeconds } = await planned(f);
    const restored = Buffer.concat(plan.sourceRanges.map(r => f.pcm.subarray(r.sourceStartFrame * f.channels * 2, r.sourceEndFrame * f.channels * 2)));
    expect(restored.equals(f.pcm)).toBe(true);
    expect(plan.sourceRanges[0].sourceStartFrame).toBe(0);
    expect(plan.sourceRanges.at(-1)!.sourceEndFrame).toBe(f.frameCount);
    expect(plan.sourceRanges[0].sourceEndFrame).toBe(plan.sourceRanges[1].sourceStartFrame);
    const intervals = [...plan.sourceRanges.map(r => ({ start: r.productionStartSeconds, end: r.productionEndSeconds })), ...plan.insertedSilences.map(s => ({ start: s.startSeconds, end: s.endSeconds }))].sort((a,b) => a.start - b.start);
    let cursor = 0;
    for (const interval of intervals) { expect(interval.start).toBeCloseTo(cursor, 10); cursor = interval.end; }
    expect(cursor).toBeCloseTo(totalDurationSeconds, 10);
    expect(totalDurationSeconds).toBeCloseTo(f.inputs.narration.segments[0].durationSeconds + 0.38, 10);
    expect(plan.sourceInputs).toEqual({ scriptApproval: f.inputs.editorial.scriptApproval, storyboardApproval: f.inputs.editorial.storyboardApproval, narration: f.inputs.narration.identity, speechTiming: f.inputs.speechTiming.identity, captions: f.inputs.captions.identity });
  });
  it("distinguishes both sides of an inserted split and maps subsequent word endpoints", async () => {
    const { plan } = await planned();
    const frame = plan.boundaries[0].quietEvidence.insertionFrame;
    const sourceSeconds = frame / 48000;
    const before = mapPacingSourceTime(plan, { segmentId: "script-context", sourceSeconds, edge: "end" });
    const after = mapPacingSourceTime(plan, { segmentId: "script-context", sourceSeconds, edge: "start" });
    expect(after! - before!).toBeCloseTo(0.38, 10);
    expect(mapPacingSourceTime(plan, { segmentId: "script-context", sourceSeconds: 2.62, edge: "start" })).toBeCloseTo(3, 10);
    expect(mapPacingSourceTime(plan, { segmentId: "missing", sourceSeconds: 0, edge: "start" })).toBeUndefined();
    expect(mapPacingSourceTime(plan, { segmentId: "script-context", sourceSeconds: NaN, edge: "start" })).toBeUndefined();
    expect(mapPacingSourceTime(plan, { segmentId: "script-context", sourceSeconds: 5, edge: "end" })).toBeUndefined();
  });
  it("caps lead-in at half a short actual gap", async () => {
    const { plan } = await planned(fixture(0.1), 0.3);
    expect(plan.boundaries[0].productionNextSpeechSeconds).toBeCloseTo(2.3);
    expect(plan.boundaries[0].visualSwitchSeconds).toBeCloseTo(2.15);
  });
  it("preserves longer natural silence without counting it twice", async () => {
    const f = fixture(1.2);
    const { plan, totalDurationSeconds } = await planned(f);
    expect(plan.insertedSilences).toEqual([]);
    expect(totalDurationSeconds).toBe(f.inputs.narration.segments[0].durationSeconds);
    expect(plan.boundaries[0].visualSwitchSeconds).toBeCloseTo(2.8);
  });
  it("regenerates equivalent plans from immutable inputs without accumulating silence", async () => {
    const f = fixture();
    const snapshot = structuredClone(f.inputs);
    expect(await planned(f)).toEqual(await planned(f));
    const tuned = await planned(f, 1.2);
    expect(tuned.totalDurationSeconds).toBeCloseTo(5.2);
    expect(f.inputs).toEqual(snapshot);
  });
  it("preserves intra-scene delivery without introducing a boundary for internal graphics", async () => {
    const f = fixture();
    const narration = f.inputs.narration.segments[0].text;
    f.inputs = { ...f.inputs, editorial: { ...f.inputs.editorial, storyboardScenes: [{ ...f.inputs.editorial.storyboardScenes[0], narration }] } };
    const { plan, totalDurationSeconds } = await planned(f);
    expect(plan.boundaries).toEqual([]);
    expect(plan.insertedSilences).toEqual([]);
    expect(plan.sourceRanges).toHaveLength(1);
    expect(plan.sceneVisibility).toEqual([{ sceneId: "scene-3", startSeconds: 0, endSeconds: totalDurationSeconds }]);
    expect(totalDurationSeconds).toBe(4.62);
  });
  it.each([false, true])("maps cross-file coverage; multi-section single scene=%s", async singleScene => {
    const f = fixture();
    const sections = ["context", "why_it_matters"] as const;
    const segments = sections.map((kind, i) => ({ ...f.inputs.narration.segments[0], segmentId: `script-${kind}`, scriptSectionId: kind, text: f.phrases[i].text, durationSeconds: 2.31, sampleRate: i === 0 ? 48000 : 44100 }));
    const scenes = f.inputs.editorial.storyboardScenes.map((s, i) => ({ ...s, scriptSectionIds: [sections[i]] }));
    const inputs = { ...f.inputs,
      editorial: { ...f.inputs.editorial, scriptSections: sections.map((kind, i) => ({ kind, text: f.phrases[i].text, claimIds: [] })),
        storyboardScenes: singleScene ? [{ ...scenes[0], narration: segments.map(s => s.text).join(" "), scriptSectionIds: [...sections] }] : scenes },
      narration: { ...f.inputs.narration, segments },
      speechTiming: { ...f.inputs.speechTiming, segments: segments.map((s, i) => ({ segmentId: s.segmentId, durationSeconds: s.durationSeconds, inputAudioHash: s.inputAudioHash, phrases: [{ ...f.phrases[i], startSeconds: i === 0 ? 0 : 0.31, endSeconds: i === 0 ? 2 : 2.31, words: undefined }] })) }
    };
    const result = await planScenePacing({ inputs, pcmReader: { async readFrames(r) { return { status: "read", samples: new Float32Array((r.endFrame-r.startFrame)*r.channels) }; } } });
    expect(result.status).toBe("planned");
    if (result.status !== "planned") throw new Error(JSON.stringify(result));
    expect(result.plan.sourceRanges.map(r => [r.segmentId, r.sourceStartFrame, r.sourceEndFrame])).toEqual(segments.map(s => [s.segmentId, 0, Math.round(s.durationSeconds * s.sampleRate)]));
    expect(result.plan.boundaries).toHaveLength(singleScene ? 0 : 1);
    expect(result.plan.insertedSilences).toHaveLength(singleScene ? 0 : 1);
    expect(result.totalDurationSeconds).toBeCloseTo(singleScene ? 4.62 : 5, 10);
    expect(mapPacingSourceTime(result.plan, { segmentId: segments[1].segmentId, sourceSeconds: 0.31, edge: "start" })).toBeCloseTo(singleScene ? 2.62 : 3, 10);
  });
  it("carries unsafe PCM recovery instead of producing a partial plan", async () => {
    const f = fixture();
    f.pcmReader.readFrames = async () => ({ status: "unavailable", message: "Install FFmpeg." });
    const result = await planScenePacing({ inputs: f.inputs, pcmReader: f.pcmReader });
    expect(result.status).toBe("blocked");
    expect(result).not.toHaveProperty("plan");
  });
});
