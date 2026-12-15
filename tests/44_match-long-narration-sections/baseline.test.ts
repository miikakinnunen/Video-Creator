import { describe, expect, it } from "vitest";
import { matchAnchoredCaptionCorrespondence } from "../../src/narration/anchored-caption-correspondence.js";
import { pacingLexicalTokens } from "../../src/shared/speech-lexical-equivalence.js";
import { measuredTiming } from "../31_reconcile-anchored-caption-spans/fixtures.js";
import { longSection } from "./fixtures.js";

describe("whole-section caption correspondence baseline", () => {
  it.each([false, true])("hits the legacy grid guard with repeated context set to %s", repeated => {
    const { approvedText, segment } = longSection(repeated);
    const approvedCount = pacingLexicalTokens(approvedText).length;
    const measuredCount = segment.phrases.flatMap(phrase => phrase.words!).flatMap(word => pacingLexicalTokens(word.text)).length;
    expect([approvedCount, measuredCount, (approvedCount + 1) * (measuredCount + 1)]).toEqual([1500, 1500, 2253001]);
    expect(matchAnchoredCaptionCorrespondence({ approvedText, segment })).toMatchObject({
      status: "blocked", approvedIndex: 0, observedIndex: 0, approvedEnd: 1500, observedEnd: 1500,
      reason: expect.stringContaining("bounded correspondence work budget"),
    });
  });

  it("retains short-section corrections and their original anchors", () => {
    const segment = measuredTiming("Two people pass him by to Samaritan stops.").segments[0];
    const result = matchAnchoredCaptionCorrespondence({ approvedText: "Two people pass him by, but a Samaritan stops.", segment });
    expect(result).toMatchObject({ status: "matched", groups: expect.arrayContaining([expect.objectContaining({
      kind: "replacement", approvedStart: 5, approvedEnd: 7, observedStart: 5, observedEnd: 6,
      afterAnchors: expect.arrayContaining([{ wordId: "w6", phraseId: "p", approvedTokenIndex: 7, observedTokenIndex: 6 }]),
    })]) });
  });

  it("reports a short protected wording conflict at its original offsets", () => {
    const segment = measuredTiming("We carefully did watch these distant stars.").segments[0];
    expect(matchAnchoredCaptionCorrespondence({ approvedText: "We carefully did not watch these distant stars.", segment }))
      .toMatchObject({ status: "blocked", approvedIndex: 3, approvedEnd: 4, observedIndex: 3, observedEnd: 3,
        reason: expect.stringContaining("protected") });
  });
});
