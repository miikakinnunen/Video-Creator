import { expect, it, vi } from "vitest";
import { resolveTimelineAcousticReferenceGroups } from "../../src/timeline/timeline-acoustic-reference-groups.js";
import { evidenceRuntimeFixture } from "./evidence-runtime-fixture.js";

it("resolves an unchanged confirmed choice after caption correction and sample-clock normalization", async () => {
  const f = await evidenceRuntimeFixture();
  try {
    const before = await f.sourceBytes(), calls = f.calls();
    const readiness = vi.spyOn(f.productionTiming, "readiness");
    const numeric = await f.numeric.readCurrent(f.input);
    expect(numeric.status).toBe("ready");
    expect(readiness).not.toHaveBeenCalled();
    const timing = await f.productionTiming.readiness(f.input);
    expect(timing.status, JSON.stringify(timing)).toBe("ready");
    if (timing.status !== "ready") throw new Error("Expected valid timing");
    expect(timing.timing.segments[0].phrases[0].words![2].text).toBe("a");
    expect(timing.effectiveSegments![0].phrases[0].words![2].text).toBe("the");
    const inputs = await f.reader.read(f.input);
    expect(readiness).toHaveBeenCalledTimes(3); // Explicit read plus timing/caption adapters.
    expect(inputs.status, JSON.stringify(inputs)).toBe("ready");
    if (inputs.status !== "ready") throw new Error("Expected timeline inputs");
    const rawDuration = timing.timing.segments[0].durationSeconds;
    const playbackDuration = inputs.value.narration.segments[0].durationSeconds;
    expect(Math.abs(rawDuration - playbackDuration)).toBeGreaterThan(1e-7);
    expect(inputs.value.speechTiming.segments[0].durationSeconds).toBe(playbackDuration);
    const result = resolveTimelineAcousticReferenceGroups(inputs.value);
    expect(result.status, JSON.stringify(result)).toBe("resolved");
    expect(inputs.value.speechTiming.originalEvidence?.segments[0]).toMatchObject({
      bindingDurationSeconds: rawDuration, phrases: timing.timing.segments[0].phrases,
    });
    expect(await f.sourceBytes()).toEqual(before);
    expect(f.calls()).toEqual(calls);
  } finally { await f.cleanup(); }
}, 60_000);
