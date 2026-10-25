import { describe, expect, it } from "vitest";
import { formatPacedCaptions, planScenePacing, validateProductionTimeline } from "../../src/index.js";
import { createAcousticPacingFixture } from "./fixtures/acoustic-pacing-fixture.js";
import { createPacedTimelineFixture } from "./fixtures/paced-timeline.js";

async function planned(touching = true) {
  const f = createAcousticPacingFixture(touching);
  const result = await planScenePacing(f);
  if (result.status !== "planned") throw new Error(JSON.stringify(result));
  return { ...f, plan: result.plan };
}
function intervals(text: string) {
  const seconds = (text: string) => { const [h, m, s] = text.replace(",", ".").split(":").map(Number); return h * 3600 + m * 60 + s; };
  return [...text.matchAll(/(\d\d:\d\d:\d\d[.,]\d{3}) --> (\d\d:\d\d:\d\d[.,]\d{3})/g)].map(m => [seconds(m[1]), seconds(m[2])]);
}

describe("production captions from independently derived edge timing", () => {
  it.each([false, true])("preserves raw timing while allocating the derived clock; touching=%s", async touching => {
    const f = await planned(touching);
    const raw = structuredClone(f.inputs);
    const originalPlan = structuredClone(f.plan);
    const result = formatPacedCaptions(f);
    expect(result.status).toBe("formatted");
    if (result.status !== "formatted") throw new Error(JSON.stringify(result));
    const rich = JSON.parse(result.exports.richJson);
    expect(rich.acousticEvidence).toMatchObject({ evidenceHash: f.plan.acousticEvidence!.evidenceHash,
      bindingHash: f.plan.acousticEvidence!.bindingHash });
    const provenance = rich.cues.flatMap((c: any) => c.wordTiming);
    expect(provenance.map((w: any) => w.wordId)).toEqual(f.phrases.flatMap(p => p.words!.map(w => w.wordId)));
    expect(provenance.find((w: any) => w.wordId === "word-1-7")).toMatchObject({
      originalStartSeconds: 12/7, originalEndSeconds: 2, derivedEndSeconds: 2.12,
      productionEndSeconds: 2.12, evidenceHash: f.plan.acousticEvidence!.evidenceHash,
    });
    const incoming = provenance.find((w: any) => w.wordId === "word-2-1");
    expect(incoming).toMatchObject({ originalStartSeconds: touching ? 2 : 2.62,
      derivedStartSeconds: 2.52, evidenceHash: f.plan.acousticEvidence!.evidenceHash });
    expect(incoming.productionStartSeconds).toBeCloseTo(3.12, 10);
    const cue = result.cues.find(c => c.sourceWordIds.includes("word-2-1"))!;
    expect(Math.abs(cue.startSeconds - incoming.productionStartSeconds)).toBeLessThanOrEqual(.301);
    const expected = result.cues.map(c => [c.startSeconds, c.endSeconds]);
    expect(rich.cues.map((c: any) => [c.startSeconds, c.endSeconds])).toEqual(expected);
    expect(intervals(result.exports.srt)).toEqual(expected);
    expect(intervals(result.exports.vtt)).toEqual(expected);
    expect(result.cues.map(c => c.text).join(" ")).toBe(f.inputs.narration.segments[0].text);
    for (const cue of result.cues) {
      expect(cue.text.length / (cue.endSeconds - cue.startSeconds)).toBeLessThanOrEqual(20);
      const visible = result.plan.sceneVisibility.find(s => s.sceneId === cue.sceneId)!;
      expect(cue.startSeconds).toBeGreaterThanOrEqual(visible.startSeconds - 1e-7);
      expect(cue.endSeconds).toBeLessThanOrEqual(visible.endSeconds + 1e-7);
      for (const gap of result.plan.insertedSilences) expect(cue.endSeconds <= gap.startSeconds || cue.startSeconds >= gap.endSeconds).toBe(true);
    }
    expect(result.plan.captionMappings.flatMap(c => (c as any).wordTiming)).toEqual(provenance);
    expect(f.inputs).toEqual(raw);
    expect(f.plan).toEqual(originalPlan);
  });

  it("rejects malformed persisted per-word clock provenance", async () => {
    const f = await planned();
    const result = formatPacedCaptions(f);
    if (result.status !== "formatted") throw new Error(JSON.stringify(result));
    const timeline = { ...createPacedTimelineFixture().timeline, pacing: result.plan };
    expect(validateProductionTimeline(timeline).valid).toBe(true);
    const malformed: any = structuredClone(timeline);
    malformed.pacing.captionMappings[0].wordTiming[0].originalStartSeconds = NaN;
    expect(validateProductionTimeline(malformed).valid).toBe(false);
  });

  it("blocks impossible readability after refinement without increasing publication limits", async () => {
    const f = createAcousticPacingFixture(true);
    const phrases = f.inputs.speechTiming.segments[0].phrases!;
    (phrases[0].words![0] as any).text = "a".repeat(120);
    (phrases[0] as any).text = phrases[0].words!.map(w => w.text).join(" ");
    const text = phrases.map(p => p.text).join(" ");
    (f.inputs.narration.segments[0] as any).text = text;
    (f.inputs.editorial.scriptSections[0] as any).text = text;
    (f.inputs.editorial.storyboardScenes[0] as any).narration = phrases[0].text;
    const p = await planScenePacing(f);
    if (p.status !== "planned") throw new Error(JSON.stringify(p));
    expect(formatPacedCaptions({ ...f, plan: p.plan })).toMatchObject({ status: "blocked",
      issues: [expect.objectContaining({ code: "pacing-caption-formatting-failed", sceneId: "scene-3" })] });
  });

  it.each(["endpoint", "stale-source", "native-evidence", "missing-evidence"])("blocks %s without producing exports", async kind => {
    const f = await planned();
    if (kind === "endpoint") (f.plan.boundaries[0] as any).derivedSourceNextSpeechSeconds = 1;
    if (kind === "stale-source") (f.inputs.speechTiming.segments[0].phrases![0].words![0] as any).confidence = .8;
    if (kind === "native-evidence") (f.plan.boundaries[0].acousticDecision as any).quietStart.frame++;
    if (kind === "missing-evidence") delete (f.plan as any).acousticEvidence;
    const result = formatPacedCaptions(f);
    expect(result).toMatchObject({ status: "blocked", issues: [expect.objectContaining({ code: "pacing-caption-formatting-failed" })] });
    expect(result).not.toHaveProperty("exports");
  });
});
