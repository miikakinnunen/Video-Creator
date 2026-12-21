import { describe, expect, it } from "vitest";
import {
  NUMERIC_SPEECH_POLICY,
  parseNumericSpeech,
  reviewRejectedNumericPhrase,
} from "../../src/shared/numeric-speech.js";

const options = { policy: NUMERIC_SPEECH_POLICY, sourceId: "script-hook" } as const;

function occurrence(text: string, rejectedText: string) {
  const expression = parseNumericSpeech(text, options).expressions.find(row => row.text === rejectedText);
  if (!expression) throw new Error(`Missing baseline occurrence: ${rejectedText}`);
  return { text, options, expressionId: expression.expressionId };
}

function rangeOf(text: string, phrase: string) {
  const start = text.indexOf(phrase);
  return { start, end: start + phrase.length };
}

describe("review a complete rejected numeric phrase", () => {
  it.each([
    {
      text: "Earlier events were quiet. They counted Fifty-two seven-day weeks. More followed.",
      source: "Fifty-two seven-day weeks",
      rejected: "Fifty-two seven",
      context: "They counted Fifty-two seven-day weeks.",
      grouping: { kind: "count-with-modifier", count: "52", modifier: { count: "7", unit: "day" }, countedUnit: "weeks" },
    },
    {
      text: "The first seven weeks were quiet.",
      source: "first seven weeks",
      rejected: "first seven",
      context: "The first seven weeks were quiet.",
      grouping: { kind: "ordinal-with-count", ordinal: "1", count: "7", countedUnit: "weeks" },
    },
    {
      text: "They read a hundred and eight chapters.",
      source: "a hundred and eight chapters",
      rejected: "hundred and eight",
      context: "They read a hundred and eight chapters.",
      grouping: { kind: "cardinal-with-article", article: "a", count: "108", countedUnit: "chapters" },
    },
    {
      text: "We scheduled Thirty-four\tfive-hour sessions.",
      source: "Thirty-four\tfive-hour sessions",
      rejected: "Thirty-four\tfive",
      context: "We scheduled Thirty-four\tfive-hour sessions.",
      grouping: { kind: "count-with-modifier", count: "34", modifier: { count: "5", unit: "hour" }, countedUnit: "sessions" },
    },
    {
      text: "The twenty-first twelve chapters are new.",
      source: "twenty-first twelve chapters",
      rejected: "twenty-first twelve",
      context: "The twenty-first twelve chapters are new.",
      grouping: { kind: "ordinal-with-count", ordinal: "21", count: "12", countedUnit: "chapters" },
    },
    {
      text: "There were A thousand and forty-two pages.",
      source: "A thousand and forty-two pages",
      rejected: "thousand and forty-two",
      context: "There were A thousand and forty-two pages.",
      grouping: { kind: "cardinal-with-article", article: "a", count: "1042", countedUnit: "pages" },
    },
    {
      text: "The total was a hundred and six.",
      source: "a hundred and six",
      rejected: "hundred and six",
      context: "The total was a hundred and six.",
      grouping: { kind: "cardinal-with-article", article: "a", count: "106" },
    },
  ] as const)("validates $source and previews the original wording verbatim", ({ text, source, rejected, context, grouping }) => {
    const input = occurrence(text, rejected);
    const range = rangeOf(text, source);
    const suggestion = { range, spokenText: source, grouping };
    expect(reviewRejectedNumericPhrase(input)).toMatchObject({
      status: "ready", context: { text: context, range: rangeOf(text, context) }, suggestion,
    });
    expect(reviewRejectedNumericPhrase({ ...input, selection: { range } })).toMatchObject({
      status: "valid", phrase: suggestion,
    });
    expect(reviewRejectedNumericPhrase({ ...input, selection: { range, grouping } })).toMatchObject({
      status: "valid", phrase: suggestion,
    });
  });

  it.each([
    "fifty-two seven",
    "fifty-two seven-day",
    "two seven-day weeks",
    "fifty-two seven-day weeks and 12 chapters",
  ])("rejects the incomplete or unrelated span %s", span => {
    const text = "They counted fifty-two seven-day weeks and 12 chapters.";
    const input = occurrence(text, "fifty-two seven");
    const start = text.indexOf(span);
    const range = { start, end: start + span.length };
    expect(reviewRejectedNumericPhrase({ ...input, selection: { range } })).toMatchObject({
      status: "blocked", expressionId: input.expressionId, code: "numeric-semantic-conflict",
    });
  });

  it("rejects a range that crosses into a second sentence", () => {
    const text = "They counted fifty-two seven-day weeks. Another sentence follows.";
    expect(reviewRejectedNumericPhrase({ ...occurrence(text, "fifty-two seven"),
      selection: { range: rangeOf(text, "fifty-two seven-day weeks. Another") },
    })).toMatchObject({ status: "blocked", code: "numeric-semantic-conflict" });
  });

  it("rejects changes to the projected value, unit, or relationship", () => {
    const text = "We counted fifty-two seven-day weeks.";
    const input = occurrence(text, "fifty-two seven");
    const range = rangeOf(text, "fifty-two seven-day weeks");
    const alterations = [
      { kind: "count-with-modifier", count: "53", modifier: { count: "7", unit: "day" }, countedUnit: "weeks" },
      { kind: "count-with-modifier", count: "52", modifier: { count: "7", unit: "year" }, countedUnit: "weeks" },
      { kind: "ordinal-with-count", ordinal: "52", count: "7", countedUnit: "weeks" },
    ] as const;
    for (const grouping of alterations) {
      expect(reviewRejectedNumericPhrase({ ...input, selection: { range, grouping } })).toMatchObject({
        status: "blocked", code: "numeric-semantic-conflict",
      });
    }
  });

  it("rejects a missing article or noun and an absorbed unrelated parsed expression", () => {
    const article = "They read a hundred and eight chapters.";
    const input = occurrence(article, "hundred and eight");
    for (const span of ["hundred and eight chapters", "a hundred and eight", "a hundred and eight chapter"]) {
      expect(reviewRejectedNumericPhrase({ ...input, selection: { range: rangeOf(article, span) } }))
        .toMatchObject({ status: "blocked", code: "numeric-semantic-conflict" });
    }
    const text = "The first seven weeks began in 1989.";
    expect(reviewRejectedNumericPhrase({ ...occurrence(text, "first seven"),
      selection: { range: rangeOf(text, "first seven weeks began in 1989") },
    })).toMatchObject({ status: "blocked", code: "numeric-semantic-conflict" });
  });

  it("withholds a suggestion for an occupied range and rejects confirming it", () => {
    const text = "The first seven weeks were quiet.";
    const input = { ...occurrence(text, "first seven"), occupiedRanges: [rangeOf(text, "weeks")] };
    const result = reviewRejectedNumericPhrase(input);
    expect(result.status).toBe("ready");
    expect(result).not.toHaveProperty("suggestion");
    expect(reviewRejectedNumericPhrase({ ...input, selection: { range: rangeOf(text, "first seven weeks") } }))
      .toMatchObject({ status: "blocked", code: "numeric-semantic-conflict" });
  });

  it.each([
    ["The team met in 1989.", "1989"],
    ["The room held twelve people.", "twelve"],
    ["There were one two results.", "one two"],
  ])("preserves already supported readings in %s", (text, parsed) => {
    const input = occurrence(text, parsed);
    expect(reviewRejectedNumericPhrase(input)).toMatchObject({
      status: "blocked", expressionId: input.expressionId, code: "numeric-expression-unsupported",
    });
    expect(parseNumericSpeech(text, options).expressions.find(row => row.expressionId === input.expressionId)?.status).toBe("parsed");
  });

  it("keeps an ambiguous date in the interpretation workflow", () => {
    const text = "On 02/03/2024 they left.";
    const input = occurrence(text, "02/03/2024");
    expect(reviewRejectedNumericPhrase(input)).toMatchObject({
      status: "blocked", expressionId: input.expressionId, code: "numeric-pronunciation-required",
    });
  });

  it("rejects an occurrence ID from a different source snapshot", () => {
    const input = occurrence("They read a hundred and eight chapters.", "hundred and eight");
    expect(reviewRejectedNumericPhrase({ ...input, text: "Now they read a hundred and eight chapters." }))
      .toMatchObject({ status: "blocked", expressionId: input.expressionId });
  });

  it.each([
    ["At that point someone spoke.", "point"],
    ["They heard the first seven.", "first seven"],
    ["The first seven was enough.", "first seven"],
    ["They read a hundred and eight overseas.", "hundred and eight"],
    ["They heard the first seven-and-a-half weeks.", "first seven"],
    ["They counted fifty-two minus seven-day weeks.", "fifty-two minus seven"],
    ["They counted fifty-two seven-unrecognized weeks.", "fifty-two seven"],
  ])("supplies no unproved grouping for %s", (text, rejected) => {
    expect(reviewRejectedNumericPhrase(occurrence(text, rejected))).not.toHaveProperty("suggestion");
  });
});
