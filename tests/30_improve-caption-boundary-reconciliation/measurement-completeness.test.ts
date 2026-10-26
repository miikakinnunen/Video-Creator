import { describe, expect, it } from "vitest";
import { reconcileScriptSpeechTiming } from "../../src/narration/script-word-reconciliation.js";
import { script, timingFixture } from "./fixtures.js";

describe("correction proof requires complete finite measured evidence", () => {
  it.each([NaN, Infinity])("rejects corrected segments with duration %s", durationSeconds => {
    const text = "Meitner explained how these particles move.";
    const timing = timingFixture(text.replace("Meitner", "Mightner"));
    const result = reconcileScriptSpeechTiming({ timing: { ...timing, segments: [{ ...timing.segments[0], durationSeconds }] }, approvedSegments: script(text) });
    expect(result.status).toBe("blocked");
  });

  it.each(["phrase-only", "bundled", "numeric plus bundled spelling"])("blocks %s reviewed spelling instead of leaving unapproved captions", kind => {
    const text = kind === "numeric plus bundled spelling" ? "In nineteen twenty seven Schrödinger explained these particles." : "Schrödinger explained these particles.";
    const timing = timingFixture(text.replace("Schrödinger", "Schrodinger").replace("nineteen twenty seven", "1927"));
    const phrase = timing.segments[0].phrases[0];
    const altered = kind === "phrase-only" ? { ...phrase, words: undefined }
      : { ...phrase, words: [{ ...phrase.words![0], text: phrase.text, endSeconds: phrase.endSeconds }] };
    const result = reconcileScriptSpeechTiming({ timing: { ...timing, segments: [{ ...timing.segments[0], phrases: [altered] }] }, approvedSegments: script(text) });
    expect(result.status).toBe("blocked");
    if (result.status === "blocked") expect(result.issues[0].message).toMatch(/observed.*approved.*refresh/);
  });

  it("retains supported numeric and compound bundles without fabricating word timing", () => {
    const text = "In nineteen twenty seven the photoelectric effect was studied.";
    const timing = timingFixture("In 1927 the photo electric effect was studied.");
    const phrase = timing.segments[0].phrases[0];
    const bundled = { ...timing, segments: [{ ...timing.segments[0], phrases: [{ ...phrase,
      words: [{ ...phrase.words![0], text: phrase.text, endSeconds: phrase.endSeconds }] }] }] };
    expect(reconcileScriptSpeechTiming({ timing: bundled, approvedSegments: script(text) })).toMatchObject({ status: "resolved", segments: bundled.segments });
  });
});
