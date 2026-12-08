import { describe, expect, it } from "vitest";
import { reconcileScriptSpeechTiming, serializeSpeechTiming } from "../../src/index.js";
import { matchAnchoredCaptionCorrespondence } from "../../src/narration/anchored-caption-correspondence.js";
import { NUMERIC_SPEECH_POLICY } from "../../src/shared/numeric-speech.js";
import { approvedSegments, measuredTiming } from "../31_reconcile-anchored-caption-spans/fixtures.js";

const approved = "Kaysing pointed to the empty sky. One theory says otherwise.";
const observed = "Cacing pointed to the empty sky, one theory says otherwise.";

function moonLandingTiming() {
  const timing = measuredTiming(observed);
  const [segment] = timing.segments;
  const [phrase] = segment.phrases;
  const words = phrase.words!;
  const phrases = [words.slice(0, 6), words.slice(6)].map((part, index) => ({
    ...phrase,
    phraseId: `phrase-${index + 1}`,
    text: part.map(word => word.text).join(" "),
    startSeconds: part[0].startSeconds,
    endSeconds: part.at(-1)!.endSeconds,
    words: part
  }));
  return { ...timing, segments: [{ ...segment, phrases }] };
}

describe("sentence-edge caption recovery", () => {
  it("uses the approved period and wording for a bounded replacement at the sentence start", () => {
    const text = approved.replace("Kaysing", "Charles Kaysing");
    const timing = moonLandingTiming();
    const raw = serializeSpeechTiming(timing);
    const result = matchAnchoredCaptionCorrespondence({
      approvedText: text, segment: timing.segments[0], numericPolicy: NUMERIC_SPEECH_POLICY, inferSentenceBreaks: true
    });

    expect(result.status).toBe("matched");
    if (result.status !== "matched") return;
    expect(result.groups[0]).toMatchObject({
      kind: "replacement", approvedStart: 0, approvedEnd: 2, observedStart: 0, observedEnd: 1,
      inferredSentenceBreaks: [expect.objectContaining({
        approvedTokenIndex: 7, approvedCharacterIndex: text.indexOf("."),
        before: { wordId: "w5", phraseId: "phrase-1", endSeconds: 2.8 },
        after: { wordId: "w6", phraseId: "phrase-2", startSeconds: 3 }
      })]
    });
    expect(serializeSpeechTiming(timing)).toBe(raw);
  });

  it.each([
    ["touching measurements", observed, true],
    ["a period already supported by recognition", observed.replace("sky, one", "sky. One"), false]
  ])("matches with %s", (_name, text, inferred) => {
    const result = matchAnchoredCaptionCorrespondence({
      approvedText: approved, segment: measuredTiming(text, 0.5).segments[0],
      numericPolicy: NUMERIC_SPEECH_POLICY, inferSentenceBreaks: true
    });
    expect(result.status).toBe("matched");
    if (result.status === "matched") expect(Boolean(result.groups[0].inferredSentenceBreaks)).toBe(inferred);
  });

  it("rejects a conflicting observed break in the lexical context", () => {
    const timing = measuredTiming(observed.replace("empty sky,", "empty. sky,"));
    const result = matchAnchoredCaptionCorrespondence({
      approvedText: approved, segment: timing.segments[0], numericPolicy: NUMERIC_SPEECH_POLICY, inferSentenceBreaks: true
    });
    expect(result.status).toBe("blocked");
    if (result.status === "blocked") expect(result.sentenceBreakCandidate).toBeUndefined();
  });

  it("proposes the measured break for review when the word at the sentence end differs", () => {
    const script = "Careful observers studied that bright object. One theory says otherwise.";
    const timing = measuredTiming("Careful observers studied that bright comet, one theory says otherwise.");
    const result = matchAnchoredCaptionCorrespondence({
      approvedText: script, segment: timing.segments[0], numericPolicy: NUMERIC_SPEECH_POLICY, inferSentenceBreaks: true
    });

    expect(result).toMatchObject({ status: "blocked", approvedIndex: 5, observedIndex: 5,
      sentenceBreakCandidate: {
        approvedTokenIndex: 6, approvedCharacterIndex: script.indexOf("."),
        before: { wordId: "w5", endSeconds: 2.8 },
        after: { wordId: "w6", startSeconds: 3 }
      } });
  });

  it("leaves a repeated break phrase blocked even when the wording anchors identify the conflict", () => {
    const repeatedBreak = "We looked at the empty sky. One theory seemed plausible.";
    const timing = measuredTiming(`${observed} ${repeatedBreak}`);
    const result = matchAnchoredCaptionCorrespondence({
      approvedText: `${approved} ${repeatedBreak}`, segment: timing.segments[0],
      numericPolicy: NUMERIC_SPEECH_POLICY, inferSentenceBreaks: true
    });

    expect(result).toMatchObject({ status: "blocked", approvedIndex: 0, observedIndex: 0 });
    if (result.status === "blocked") expect(result.sentenceBreakCandidate).toBeUndefined();
  });

  it("reports the observed name when the recognizer uses a comma at the approved period", () => {
    const timing = moonLandingTiming();
    const raw = serializeSpeechTiming(timing);
    const result = matchAnchoredCaptionCorrespondence({
      approvedText: approved, segment: timing.segments[0], numericPolicy: NUMERIC_SPEECH_POLICY
    });

    expect(result).toMatchObject({ status: "blocked", approvedIndex: 0, observedIndex: 0,
      reason: expect.stringContaining("measured sentence envelope") });
    expect(serializeSpeechTiming(timing)).toBe(raw);
  });

  it.each([
    ["repeated context", `${approved} ${approved}`, `${observed} ${approved}`],
    ["a measurement shared across the break", approved, observed],
    ["overlapping word measurements", approved, observed],
    ["a changed number", approved.replace("Kaysing", "Twelve"), observed.replace("Cacing", "Thirteen")],
    ["a changed negation", approved.replace("Kaysing", "Never"), observed.replace("Cacing", "Always")],
    ["a mismatch at the unverified sentence end",
      "Careful observers studied that bright object clearly. One theory says otherwise.",
      "Careful observers studied that bright comet, one theory says otherwise."]
  ])("leaves %s blocked", (name, script, recognition) => {
    const timing = measuredTiming(recognition, name === "overlapping word measurements" ? 0.6 : 0.3);
    const [segment] = timing.segments;
    const [phrase] = segment.phrases;
    const words = phrase.words!;
    const inputTiming = name === "a measurement shared across the break" ? {
      ...timing,
      segments: [{ ...segment, phrases: [{
        ...phrase,
        words: [...words.slice(0, 5), { ...words[5], text: "sky, one", endSeconds: words[6].endSeconds }, ...words.slice(7)]
      }] }]
    } : timing;
    const raw = serializeSpeechTiming(inputTiming);
    if (name === "overlapping word measurements") {
      expect(reconcileScriptSpeechTiming({ timing: inputTiming, approvedSegments: approvedSegments(script), numericSpeech: {} }).status).toBe("blocked");
    } else {
      const result = matchAnchoredCaptionCorrespondence({
        approvedText: script, segment: inputTiming.segments[0], numericPolicy: NUMERIC_SPEECH_POLICY, inferSentenceBreaks: true
      });
      expect(result.status).toBe("blocked");
      if (result.status === "blocked" && name !== "a mismatch at the unverified sentence end")
        expect(result.sentenceBreakCandidate).toBeUndefined();
    }
    expect(serializeSpeechTiming(inputTiming)).toBe(raw);
  });
});
