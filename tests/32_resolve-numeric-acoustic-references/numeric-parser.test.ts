import { describe, expect, it } from "vitest";
import { parseNumericSpeech, NUMERIC_SPEECH_POLICY } from "../../src/shared/numeric-speech.js";
import { matchPacingLexicalUnits, pacingLexicalTokens } from "../../src/shared/speech-lexical-equivalence.js";
import { numericCorrespondenceMatrix, numericOwnershipMatrix, numericRejectionMatrix } from "./numeric-acceptance-matrix.js";

const options = { policy: "english-numeric-speech-v1" as const, sourceId: "script-section" };

describe("complete numeric expression semantics", () => {
  it.each(["In twelve days", "Since one person", "During five minutes"])("does not turn ordinary quantity wording into an unsupported year: %s", text => {
    const result = parseNumericSpeech(text, options);
    expect(result.expressions).toHaveLength(1);
    expect(result.expressions[0]).toMatchObject({ status: "parsed", meaning: { kind: "cardinal" } });
  });
  it.each(numericCorrespondenceMatrix)("parses exact original meaning/range: $id", row => {
    const result = parseNumericSpeech(row.approved.text, options);
    expect(result.policy).toBe(NUMERIC_SPEECH_POLICY);
    expect(result.expressions).toHaveLength(1);
    expect(result.expressions[0]).toMatchObject({ status: "parsed", text: row.approved.expression,
      range: row.approved.range, meaning: row.meaning });
    const expression = result.expressions[0];
    expect(row.approved.text.slice(expression.range.start, expression.range.end)).toBe(expression.text);
    expect(expression.tokenRange).toEqual({ start: pacingLexicalTokens(row.approved.text.slice(0, expression.range.start)).length,
      end: pacingLexicalTokens(row.approved.text.slice(0, expression.range.end)).length });
  });

  it.each(numericRejectionMatrix.filter(row => row.expected === "unsupported"))("rejects whole unsupported expression: $id", row => {
    expect(parseNumericSpeech(row.approved.text, options).expressions).toEqual([
      expect.objectContaining({ status: "unsupported", code: "numeric-expression-unsupported", range: row.approved.range,
        text: row.approved.expression, reason: expect.any(String) }),
    ]);
  });

  it.each(numericOwnershipMatrix)("binds repeated occurrences to original source: $id", row => {
    const parsed = parseNumericSpeech(row.text, options);
    expect(parsed.expressions.map(e => e.range)).toEqual(row.expressions);
    expect(new Set(parsed.expressions.map(e => e.expressionId)).size).toBe(2);
    expect(parseNumericSpeech(row.text, options)).toEqual(parsed);
    expect(parseNumericSpeech(row.text, { ...options, sourceId: "other-section" }).expressions.map(e => e.expressionId))
      .not.toEqual(parsed.expressions.map(e => e.expressionId));
  });

  it.each(["$12.50", "¥12", "03/04/1989"])("requires explicit semantic interpretation for %s", text => {
    expect(parseNumericSpeech(text, options).expressions).toEqual([expect.objectContaining({
      status: "choice-required", code: "numeric-pronunciation-required", text, range: { start: 0, end: text.length },
    })]);
  });

  it("uses range-bound interpretation and rejects invalid dates after interpretation", () => {
    const text = "$12.50 then 03/04/1989 then 1989";
    const result = parseNumericSpeech(text, { ...options, interpretations: [
      { range: { start: 0, end: 6 }, currency: "USD" },
      { range: { start: 12, end: 22 }, dateOrder: "day-month" },
      { range: { start: 28, end: 32 }, numberMode: "digits" },
    ] });
    expect(result.expressions.map(e => e.status === "parsed" && e.meaning)).toEqual([
      { kind: "money", integer: "12", fraction: "50", sign: "none", currency: "USD" },
      { kind: "date", year: "1989", month: "04", day: "03" },
      { kind: "digits", digits: "1989" },
    ]);
    expect(parseNumericSpeech("02/30/1989", { ...options, interpretations: [
      { range: { start: 0, end: 10 }, dateOrder: "month-day" },
    ] }).expressions[0].status).toBe("unsupported");
  });

  it("keeps notation and spoken-expression limits separate without accepting fragments", () => {
    expect(parseNumericSpeech("0".repeat(64), options).expressions[0]).toMatchObject({ status: "parsed", meaning: { kind: "digits", digits: "0".repeat(64) } });
    const tooLong = "seven ".repeat(85) + "seven";
    expect(tooLong.length).toBeGreaterThan(512);
    expect(parseNumericSpeech(tooLong, options).expressions).toEqual([expect.objectContaining({ status: "unsupported", text: tooLong })]);
    expect(parseNumericSpeech("seven ".repeat(63) + "seven", options).expressions[0].status).toBe("parsed");
    expect(parseNumericSpeech("0" + "7".repeat(63), options).expressions[0]).toMatchObject({ status: "parsed", meaning: { kind: "digits", digits: "0" + "7".repeat(63) } });
    expect(parseNumericSpeech("7".repeat(64), { ...options, interpretations: [
      { range: { start: 0, end: 64 }, numberMode: "digits" },
    ] }).expressions[0].status).toBe("parsed");
  });

  it.each(["one hundred hundred", "one million thousand", "one point twelve", "minus plus twelve", "twenty five hundred", "12.5%%", "1e-3", "A-12", "1.2.3", "12..5", "2020-01-01st"])("does not salvage a prefix of %s", text => {
    const expressions = parseNumericSpeech(text, options).expressions;
    expect(expressions).toEqual([expect.objectContaining({ status: "unsupported", text })]);
  });

  it.each(["$ 12", "€ 12", "+ 12", "- 12", "USD twelve", "12‰"])("preserves unsupported symbol context in %s", text => {
    expect(parseNumericSpeech(text, options).expressions).toEqual([expect.objectContaining({ status: "unsupported", text })]);
  });

  it("accepts valid calendar years outside the special year-reading range", () => {
    expect(parseNumericSpeech("December thirty first nine thousand nine hundred ninety nine", options).expressions[0])
      .toMatchObject({ status: "parsed", meaning: { kind: "date", year: "9999", month: "12", day: "31" } });
  });
});

describe("explicit current lexical policy delegates complete numeric semantics", () => {
  const match = (approvedText: string, measuredTexts: readonly string[], protectedEdges = new Set<number>()) =>
    matchPacingLexicalUnits({ approvedText, measuredTexts, protectedEdges, numericPolicy: NUMERIC_SPEECH_POLICY });

  it.each(numericCorrespondenceMatrix)("maps complete expression without internal measured boundaries: $id", row => {
    const result = match(row.approved.text, [row.observed.text]);
    expect(result).toEqual({ status: "matched", units: [{ from: 0, to: pacingLexicalTokens(row.approved.text).length, endsGroup: true }] });
  });

  it.each(numericRejectionMatrix)("blocks unsupported or semantically different mapping: $id", row => {
    expect(match(row.approved.text, [row.observed?.text ?? row.approved.text]).status).toBe("blocked");
  });

  it("preserves complete source groups and protected sentence/scene edges", () => {
    const result = match("We saw 12.5% today", ["We", "saw", "twelve", "point", "five", "percent", "today"]);
    expect(result).toEqual({ status: "matched", units: [
      { from: 0, to: 1, endsGroup: true }, { from: 1, to: 2, endsGroup: true },
      ...[false, false, false, true].map(endsGroup => ({ from: 2, to: 4, endsGroup })),
      { from: 4, to: 5, endsGroup: true },
    ] });
    expect(match("twelve point five percent", ["12.5%"], new Set([2])).status).toBe("blocked");
    expect(match("twelve. Point five percent", ["12.5%"] ).status).toBe("blocked");
    expect(match("twenty five", ["20", "5"]).status).toBe("blocked");
  });

  it("retains legacy numeric limits when no new policy is requested", () => {
    expect(matchPacingLexicalUnits({ approvedText: "one hundred thousand", measuredTexts: ["100000"], protectedEdges: new Set() }).status).toBe("blocked");
    expect(match("one hundred thousand", ["100000"]).status).toBe("matched");
  });
});
