import { describe, expect, it } from "vitest";
import { reconcileScriptSpeechTiming } from "../../src/narration/script-word-reconciliation.js";
import { script, timingFixture } from "./fixtures.js";

describe("bounded original-anchor correspondence", () => {
  it.each([
    ["sentence start", "Meitner explained how these particles move.", "Mightner explained how these particles move.", 0],
    ["sentence end", "These particles were carefully studied by Meitner.", "These particles were carefully studied by Mightner.", 6],
    ["near sentence end", "We measured particles using the Rutherford detector.", "We measured particles using the Rufferford detector.", 5],
    ["interior two plus two", "These distinctions separate what the experiment actually measures.", "These distinctions separate with the experiment actually measures.", 3],
    ["interior one plus three", "The Meitner experiment measured these particles.", "The Mightner experiment measured these particles.", 1],
    ["later sentence start", "Particles move. Meitner explained how these particles move.", "Particles move. Mightner explained how these particles move.", 2],
    ["numeric correspondence before substitution", "In nineteen twenty seven Meitner explained how these particles move.", "In 1927 Mightner explained how these particles move.", 2],
  ])("resolves %s through a complete monotonic correspondence", (_, approved, observed, index) => {
    const timing = timingFixture(observed), before = structuredClone(timing);
    const result = reconcileScriptSpeechTiming({ timing, approvedSegments: script(approved) });
    expect(result.status).toBe("resolved");
    if (result.status !== "resolved") return;
    expect(timing).toEqual(before);
    expect(result.timing.segments).toEqual(before.segments);
    const corrections = result.timing.reconciliation!.corrections;
    expect(corrections).toHaveLength(1);
    expect(corrections[0]).toMatchObject({ wordId: `w${index}`, observedText: observed.split(" ")[index],
      startSeconds: index * .5, endSeconds: index * .5 + .3 });
    expect(corrections[0].contextWordIds).toHaveLength(4);
    expect(result.segments[0].phrases[0].words![index].text).toMatch(/Meitner|Rutherford|what/);
  });
});
