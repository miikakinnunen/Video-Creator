import { describe, expect, it } from "vitest";
import { reconcileScriptSpeechTiming } from "../../src/narration/script-word-reconciliation.js";
import { script, timingFixture } from "./fixtures.js";

describe("approved spelling and immutable measurements", () => {
  it.each([
    ["case-only correspondence", "Meitner explained these particles.", "MEITNER, explained these particles.", "Meitner,"],
    ["reviewed accent spelling", "Schrödinger explained these particles.", "Schrodinger, explained these particles.", "Schrödinger,"],
    ["unlisted contextual spelling", "Meitner explained how these particles move.", "Mightner, explained how these particles move.", "Meitner,"],
  ])("selects approved spelling for %s while retaining measured punctuation", (_, approved, observed, effective) => {
    const timing = timingFixture(observed), before = structuredClone(timing);
    const result = reconcileScriptSpeechTiming({ timing, approvedSegments: script(approved) });
    expect(result.status).toBe("resolved");
    if (result.status !== "resolved") return;
    expect(result.segments[0].phrases[0].words![0]).toEqual({ ...before.segments[0].phrases[0].words![0], text: effective });
    expect(result.timing.reconciliation!.corrections).toMatchObject([{ observedText: observed.split(" ")[0], approvedText: effective }]);
    expect(result.timing.segments).toEqual(before.segments);
    expect(timing).toEqual(before);
  });

  it.each([
    ["In nineteen twenty seven the photoelectric effect was studied carefully.", "In 1927 the photo electric effect was studied carefully."],
    ["We observed 1927 and the photo electric effect.", "We observed nineteen twenty seven and the photoelectric effect."],
  ])("preserves indivisible numeric/compound representations for %s", (approved, observed) => {
    const timing = timingFixture(observed);
    const result = reconcileScriptSpeechTiming({ timing, approvedSegments: script(approved) });
    expect(result.status).toBe("resolved");
    if (result.status !== "resolved") return;
    expect(result.segments).toEqual(timing.segments);
    expect(result.timing.reconciliation?.corrections ?? []).toEqual([]);
  });
});
