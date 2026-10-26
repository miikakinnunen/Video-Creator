import { describe, expect, it } from "vitest";
import { reconcileScriptSpeechTimingV2 as reconcileScriptSpeechTiming } from "../../src/narration/script-word-reconciliation-v2.js";
import { script, timingFixture } from "./fixtures.js";

describe("frozen algorithm-2 unsafe correspondence remains reviewable", () => {
  it.each([
    ["insufficient context", "Meitner explained these particles.", "Mightner explained these particles."],
    ["cross-sentence anchors", "Meitner explained these. Other particles move very quickly.", "Mightner explained these. Other particles move very quickly."],
    ["repeated placement", "Meitner explained how these particles move. Rutherford explained how these particles move.", "Mightner explained how these particles move. Rutherford explained how these particles move."],
    ["adjacent substitutions", "We carefully measured these particles using precise instruments today.", "We carefully measured these particles with accurate instruments today."],
    ["adjacent substitutions with sufficient outer anchors", "We carefully measured these particles using precise instruments today with confidence.", "We carefully measured these particles with accurate instruments today with confidence."],
    ["corrected-anchor chaining", "We saw what the counter measured.", "We saw with the countner measured."],
    ["insertion", "Meitner explained how these particles move.", "Mightner also explained how these particles move."],
    ["deletion", "Meitner explained how these particles move.", "Mightner explained these particles move."],
    ["numeric difference", "We carefully measured twelve particles using precise instruments.", "We carefully measured thirteen particles using precise instruments."],
    ["negation", "We carefully did not measure these particles today.", "We carefully did now measure these particles today."],
    ["contracted negation", "We carefully didn't measure these particles today.", "We carefully did measure these particles today."],
  ])("blocks %s without mutating recognition", (_, approved, observed) => {
    const timing = timingFixture(observed), before = structuredClone(timing);
    const result = reconcileScriptSpeechTiming({ timing, approvedSegments: script(approved) });
    expect(result.status).toBe("blocked");
    if (result.status !== "blocked") return;
    expect(result.issues[0]).toMatchObject({ segmentId: "s" });
    expect(result.issues[0].message).toMatch(/observed.*approved/);
    expect(result.issues[0].message).toMatch(/w\d/);
    expect(result.issues[0].message).toMatch(/refresh|regenerate/);
    expect(timing).toEqual(before);
  });

  it.each(["overlap", "out of bounds", "duplicate", "bundled", "phrase bounds"])("rejects %s with measured and approved recovery", kind => {
    const approved = "Meitner explained how these particles move.";
    const timing = timingFixture(approved.replace("Meitner", "Mightner"));
    const phrase = timing.segments[0].phrases[0];
    const words = phrase.words! as any[];
    if (kind === "overlap") words[1].startSeconds = .1;
    if (kind === "out of bounds") words[5].endSeconds = 99;
    if (kind === "duplicate") words[1].wordId = words[0].wordId;
    if (kind === "bundled") { words[0].text += " explained"; words.splice(1, 1); }
    if (kind === "phrase bounds") (phrase as any).endSeconds = .2;
    const before = structuredClone(timing);
    const result = reconcileScriptSpeechTiming({ timing, approvedSegments: script(approved) });
    expect(result.status).toBe("blocked");
    if (result.status !== "blocked") return;
    expect(result.issues[0]).toMatchObject({ segmentId: "s" });
    expect(result.issues[0].message).toMatch(/observed.*approved/);
    expect(result.issues[0].message).toMatch(/w\d/);
    expect(result.issues[0].message).toMatch(/\d+(?:\.\d+)?[–-]\d+(?:\.\d+)?s/);
    expect(timing).toEqual(before);
  });
});
