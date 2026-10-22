import { describe, expect, it } from "vitest";
import { planSceneSilence, resolveScenePacingPolicy, type PacingPcmReader } from "../../src/index.js";
import { createPacingFixture } from "./fixtures/pacing-fixtures.js";

function fixture(options: Parameters<typeof createPacingFixture>[0] = {}) {
  const f = createPacingFixture(options);
  const inputs = { ...f.inputs,
    narration: { ...f.inputs.narration, segments: [{ ...f.inputs.narration.segments[0], sampleRate: f.sampleRate, channels: f.channels }] },
    speechTiming: { ...f.inputs.speechTiming, segments: [{ ...f.inputs.speechTiming.segments[0], phrases: f.phrases }] }
  };
  const requests: { segmentId: string; startFrame: number; endFrame: number }[] = [];
  const pcmReader: PacingPcmReader = { async readFrames(request) {
    requests.push(request);
    const samples = new Float32Array((request.endFrame - request.startFrame) * f.channels);
    for (let i = 0; i < samples.length; i++) samples[i] = f.pcm.readInt16LE((request.startFrame * f.channels + i) * 2) / 32768;
    return { status: "read", samples };
  } };
  return { ...f, inputs, pcmReader, requests };
}
async function planned(f = fixture(), pause = 1) {
  const result = await planSceneSilence({ inputs: f.inputs, pcmReader: f.pcmReader, policy: { scenePauseSeconds: pause } });
  expect(result.status).toBe("planned");
  if (result.status !== "planned") throw new Error(JSON.stringify(result));
  return result;
}

describe("sample-frame silence verification", () => {
  it.each([1000, 44100, 48000])("tops up 0.62 to 1.0 seconds at %i Hz with bounded stereo reads", async sampleRate => {
    const f = fixture({ sampleRate, channels: 2 });
    const b = (await planned(f)).boundaries[0];
    expect(b.existingSilenceSeconds).toBeCloseTo(0.62, 10);
    expect(b.insertedFrameCount).toBe(Math.ceil(0.38 * sampleRate - 1e-7));
    expect(b.existingSilenceSeconds + b.insertedFrameCount / b.sampleRate).toBeGreaterThanOrEqual(1 - 1e-10);
    expect(b.quietEvidence.insertionFrame).toBeGreaterThan(2 * sampleRate);
    expect(b.quietEvidence.insertionFrame).toBeLessThan(f.nextSpeechSeconds * sampleRate);
    expect(b.quietEvidence.maximumAbsoluteAmplitude).toBe(0.001);
    expect(f.requests.length).toBeGreaterThan(0);
    expect(f.requests.every(r => r.endFrame - r.startFrame <= 4096)).toBe(true);
    expect(f.requests.every(r => r.startFrame >= 2 * sampleRate && r.endFrame <= Math.round(f.nextSpeechSeconds * sampleRate))).toBe(true);
  });
  it("preserves longer existing silence and inserts nothing before/after the scenes", async () => {
    const result = await planned(fixture({ gapSeconds: 1.2 }));
    expect(result.boundaries).toHaveLength(1);
    expect(result.boundaries[0].existingSilenceSeconds).toBeCloseTo(1.2, 10);
    expect(result.boundaries[0].insertedFrameCount).toBe(0);
  });
  it("rounds up only new frames for a non-integral target", async () => {
    const b = (await planned(fixture({ sampleRate: 44100 }), 1.00001)).boundaries[0];
    expect(b.insertedFrameCount).toBe(Math.ceil((1.00001 - 0.62) * 44100 - 1e-7));
  });
  it.each(["right-channel", "quiet-phoneme", "nonfinite", "short-gap", "read-failure", "short-read", "missing-format", "thrown-read", "invalid-channels"])("blocks %s rather than trusting alignment alone", async kind => {
    const f = fixture({ channels: 2, ...(kind === "short-gap" ? { gapSeconds: 0.01 } : {}) });
    if (kind === "right-channel" || kind === "quiet-phoneme") f.pcm.writeInt16LE(kind === "quiet-phoneme" ? 40 : 8000, (2310 * 2 + 1) * 2);
    if (kind === "nonfinite") f.pcmReader.readFrames = async request => ({ status: "read", samples: new Float32Array((request.endFrame - request.startFrame) * 2).fill(NaN) });
    if (kind === "read-failure") f.pcmReader.readFrames = async () => ({ status: "unavailable", message: "FFmpeg missing: install FFmpeg and retry." });
    if (kind === "short-read") f.pcmReader.readFrames = async () => ({ status: "read", samples: new Float32Array(1) });
    if (kind === "missing-format") (f.inputs.narration.segments[0] as any).sampleRate = undefined;
    if (kind === "thrown-read") f.pcmReader.readFrames = async () => { throw new Error("storage unavailable"); };
    if (kind === "invalid-channels") (f.inputs.narration.segments[0] as any).channels = -1;
    const result = await planSceneSilence({ inputs: f.inputs, pcmReader: f.pcmReader });
    expect(result.status).toBe("blocked");
    if (result.status !== "blocked") throw new Error("unsafe success");
    expect(result.issues[0]).toMatchObject({ sceneId: "scene-3", segmentId: "script-context" });
    expect(result.issues[0].message).toMatch(/review|regenerate|install|verified/i);
  });
  it("counts trailing and leading quiet from different files as one existing gap", async () => {
    const f = fixture();
    const phrases = f.phrases;
    const sections = ["context", "why_it_matters"] as const;
    const segments = sections.map((scriptSectionId, i) => ({ ...f.inputs.narration.segments[0], segmentId: `script-${scriptSectionId}`, scriptSectionId, text: phrases[i].text, durationSeconds: 2.31 }));
    const inputs = { ...f.inputs, editorial: { ...f.inputs.editorial,
      scriptSections: sections.map((kind, i) => ({ kind, text: phrases[i].text, claimIds: [] })),
      storyboardScenes: f.inputs.editorial.storyboardScenes.map((s, i) => ({ ...s, scriptSectionIds: [sections[i]] })) },
      narration: { ...f.inputs.narration, segments }, speechTiming: { ...f.inputs.speechTiming, segments: segments.map((s, i) => ({ segmentId: s.segmentId, durationSeconds: 2.31, inputAudioHash: s.inputAudioHash, phrases: [{ ...phrases[i], startSeconds: i === 0 ? 0 : 0.31, endSeconds: i === 0 ? 2 : 2.31, words: undefined }] })) }
    };
    const reads: string[] = [];
    const pcmReader: PacingPcmReader = { async readFrames(r) { reads.push(r.segmentId); return { status: "read", samples: new Float32Array(r.endFrame - r.startFrame) }; } };
    const result = await planSceneSilence({ inputs, pcmReader });
    expect(result.status).toBe("planned");
    if (result.status !== "planned") throw new Error(JSON.stringify(result));
    expect(result.boundaries[0].existingSilenceSeconds).toBeCloseTo(0.62);
    expect(result.boundaries[0].insertedFrameCount).toBe(380);
    expect(new Set(reads)).toEqual(new Set(segments.map(s => s.segmentId)));
  });
  it("rejects policy errors before inspecting media", async () => {
    const f = fixture();
    expect((await planSceneSilence({ inputs: f.inputs, pcmReader: f.pcmReader, policy: { scenePauseSeconds: 0 } })).status).toBe("blocked");
    expect(f.requests).toEqual([]);
    expect(resolveScenePacingPolicy().status).toBe("resolved");
  });
});
