import { describe, expect, it } from "vitest";
import { planScenePacing, formatPacedCaptions } from "../../src/index.js";
import { spanTimelineFixture } from "./span-timeline-fixtures.js";
import { validatePacingShape } from "../../src/timeline/pacing-validation.js";

describe("whole effective units on the production caption clock", () => {
  it.each([
    [undefined, undefined],
    ["We carefully watched the sunlight through these precise instruments today.", "We carefully watched the sun light through these precise instruments today."],
    ["We carefully watched the bright stars through these instruments today.", "We carefully watched the stars through these instruments today."],
    ["We carefully watched the stars through these instruments today.", "We carefully watched the extra stars through these instruments today."],
  ])("exports %s with whole support, pause constraints and deterministic reload", async (approved, observed) => {
    const f = spanTimelineFixture(approved, observed);
    const original = structuredClone(f.inputs);
    const planned = await planScenePacing({ inputs: f.inputs, pcmReader: { async readFrames(r) {
      return { status: "read", samples: new Float32Array((r.endFrame - r.startFrame) * r.channels) };
    } } });
    if (planned.status !== "planned") throw new Error(JSON.stringify(planned));
    const result = formatPacedCaptions({ inputs: f.inputs, plan: planned.plan });
    expect(result.status).toBe("formatted");
    if (result.status !== "formatted") throw new Error(JSON.stringify(result));
    expect(result.cues.map(c => c.text).join(" ")).toBe(`${f.approved} ${f.second}`);
    const effective = f.resolved.effectiveSegments![0].units;
    expect(result.plan.captionMappings.flatMap(c => c.unitIds ?? [])).toEqual(effective.map(u => u.unitId));
    const rich = JSON.parse(result.exports.richJson);
    expect(rich.reconciliation).toEqual(f.resolved.timing.reconciliation);
    expect(rich.cues).toEqual(result.cues);
    const spans = effective.filter(u => u.kind === "replacement-span");
    for (const span of spans) {
      const mapped = result.plan.captionMappings.flatMap(c => c.unitTiming ?? []).filter(u => u.unitId === span.unitId);
      expect(mapped).toHaveLength(1);
      expect(mapped[0]).toMatchObject({ kind: "replacement-span", originalStartSeconds: span.startSeconds, originalEndSeconds: span.endSeconds, sourceWordIds: span.sourceWordIds });
      expect(result.cues.flatMap(c => c.wordTiming ?? []).some(w => span.sourceWordIds.includes(w.wordId))).toBe(false);
    }
    const timestamps = (value: string) => [...value.matchAll(/(\d\d:\d\d:\d\d[.,]\d{3}) --> (\d\d:\d\d:\d\d[.,]\d{3})/g)].map(m => m.slice(1).map(s => s.replace(",", ".")));
    expect(timestamps(result.exports.srt)).toEqual(timestamps(result.exports.vtt));
    for (const cue of result.cues) {
      const scene = result.plan.sceneVisibility.find(s => s.sceneId === cue.sceneId)!;
      expect(cue.startSeconds).toBeGreaterThanOrEqual(scene.startSeconds - .001);
      expect(cue.endSeconds).toBeLessThanOrEqual(scene.endSeconds + .001);
      expect(cue.text.length / (cue.endSeconds - cue.startSeconds)).toBeLessThanOrEqual(20);
      for (const gap of result.plan.insertedSilences) expect(cue.endSeconds <= gap.startSeconds || cue.startSeconds >= gap.endSeconds).toBe(true);
    }
    expect(validatePacingShape(JSON.parse(JSON.stringify(result.plan)))).toEqual([]);
    const tampered = JSON.parse(JSON.stringify(result.plan));
    tampered.captionMappings[0].unitTiming[0].productionEndSeconds = -1;
    expect(validatePacingShape(tampered).length).toBeGreaterThan(0);
    expect(formatPacedCaptions({ inputs: JSON.parse(JSON.stringify(f.inputs)), plan: JSON.parse(JSON.stringify(result.plan)) })).toEqual(result);
    const ranges = result.plan.sourceRanges;
    expect(ranges[0].sourceStartFrame).toBe(0);
    expect(ranges.at(-1)!.sourceEndFrame).toBe(Math.round(f.inputs.narration.segments[0].durationSeconds * 1000));
    expect(ranges[0].sourceEndFrame).toBe(ranges[1].sourceStartFrame);
    expect(f.inputs).toEqual(original);
  });
});
