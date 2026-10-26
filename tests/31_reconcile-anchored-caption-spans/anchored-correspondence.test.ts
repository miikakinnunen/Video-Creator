import { describe, expect, it } from "vitest";
import { matchAnchoredCaptionCorrespondence } from "../../src/narration/anchored-caption-correspondence.js";
import { pacingLexicalTokens } from "../../src/shared/speech-lexical-equivalence.js";
import { capturedStoryOfJesus, measuredTiming, spanAcceptanceCases } from "./fixtures.js";

describe("complete original anchored correspondence", () => {
  it.each(spanAcceptanceCases)("$name: $reason", c => {
    const segment = measuredTiming(c.observed, c.wordDuration, c.step).segments[0];
    const before = structuredClone(segment);
    const result = matchAnchoredCaptionCorrespondence({ approvedText: c.approved, segment });
    expect(result.status).toBe(c.expected === "blocked" ? "blocked" : "matched");
    if (result.status === "matched") {
      expect(result.groups.some(g => g.kind === "replacement")).toBe(true);
      let a = 0, b = 0;
      for (const g of result.groups) {
        expect([g.approvedStart, g.observedStart]).toEqual([a, b]);
        a = g.approvedEnd; b = g.observedEnd;
        if (g.kind === "replacement") expect(g.beforeAnchors.length + g.afterAnchors.length).toBeGreaterThanOrEqual(4);
      }
    }
    expect(segment).toEqual(before);
  });

  it("repairs the original real-case region without drifting to cannot/who", () => {
    const { approved, timing } = capturedStoryOfJesus();
    const result = matchAnchoredCaptionCorrespondence({ approvedText: approved, segment: timing.segments[0] });
    expect(result.status).toBe("matched");
    if (result.status !== "matched") return;
    const words = timing.segments[0].phrases.flatMap(p => p.words!.flatMap(w => pacingLexicalTokens(w.text).map(() => w)));
    const replacement = result.groups.find(g => g.kind === "replacement" && words[g.observedStart]?.startSeconds === 78.58);
    expect(replacement).toMatchObject({ kind: "replacement" });
    expect(replacement!.approvedEnd - replacement!.approvedStart).toBe(2);
    expect(replacement!.observedEnd - replacement!.observedStart).toBe(1);
  });

  it("reports the original oversized region before a later unchanged negation", () => {
    const segment = measuredTiming("Two people pass him by to Samaritan stops. We remember someone who cannot repay it in that moment.").segments[0];
    const result = matchAnchoredCaptionCorrespondence({ segment,
      approvedText: "Two people pass him by, with a very kind and thoughtful Samaritan stops. We remember someone who cannot repay it in that moment." });
    expect(result).toMatchObject({ status: "blocked", approvedIndex: 5, observedIndex: 5 });
  });

  it("rejects corrected-anchor chaining", () => {
    const segment = measuredTiming("We see dim stars odd forms today.").segments[0];
    const result = matchAnchoredCaptionCorrespondence({ segment, approvedText: "We see bright stars clear forms today." });
    expect(result.status).toBe("blocked");
  });

  it("rejects competing monotonic placements at their original region", () => {
    const segment = measuredTiming("We carefully watch stars stars through these precise instruments today.").segments[0];
    expect(matchAnchoredCaptionCorrespondence({ segment,
      approvedText: "We carefully watch stars through these precise instruments today." }))
      .toMatchObject({ status: "blocked", approvedIndex: 3, observedIndex: 3, reason: expect.stringContaining("Ambiguous") });
  });

  it("does not treat a section edge as measured sentence evidence", () => {
    const segment = measuredTiming("Luminous guide these careful observers home tonight").segments[0];
    expect(matchAnchoredCaptionCorrespondence({ segment, approvedText: "Bright stars guide these careful observers home tonight." }))
      .toMatchObject({ status: "blocked", reason: expect.stringContaining("sentence envelope") });
  });

  it("bounds whole-section work before allocating a correspondence grid", () => {
    const segment = measuredTiming(Array(1500).fill("word").join(" ")).segments[0];
    expect(matchAnchoredCaptionCorrespondence({ segment, approvedText: Array(1500).fill("word").join(" ") }))
      .toMatchObject({ status: "blocked", approvedIndex: 0, observedIndex: 0, reason: expect.stringContaining("work budget") });
  });

  it.each([
    ["We saw twelve stars.", "We saw 12 stars."],
    ["We saw a photoelectric effect.", "We saw a photo electric effect."],
  ])("preserves reviewed equivalence %s", (approvedText, observed) => {
    const result = matchAnchoredCaptionCorrespondence({ approvedText, segment: measuredTiming(observed).segments[0] });
    expect(result.status).toBe("matched");
    if (result.status === "matched") expect(result.groups.some(g => g.kind === "reviewed-equivalence")).toBe(true);
  });

  it("retains numeric-expression protections around reviewed words", () => {
    expect(matchAnchoredCaptionCorrespondence({ approvedText: "We saw $12 stars.", segment: measuredTiming("We saw twelve stars.").segments[0] }))
      .toMatchObject({ status: "blocked" });
  });

  it("reports an earlier protected conflict before a later ambiguous placement", () => {
    expect(matchAnchoredCaptionCorrespondence({
      approvedText: "We carefully did not watch these distant stars. Later we saw stars through instruments.",
      segment: measuredTiming("We carefully did watch these distant stars. Later we saw stars stars through instruments.").segments[0],
    })).toMatchObject({ status: "blocked", approvedIndex: 3, observedIndex: 3, reason: expect.stringContaining("protected") });
  });
});
