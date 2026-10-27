import { describe, expect, it } from "vitest";
import { parseNumericSpeech } from "../../src/shared/numeric-speech.js";
import { numericCorrespondenceMatrix, numericPolicyMatrix } from "./numeric-acceptance-matrix.js";

const options = { policy: "english-numeric-speech-v1" as const, sourceId: "section" };
describe("bounded deterministic English numeric speech readings", () => {
  it.each(numericCorrespondenceMatrix.filter(r => r.direction === "display-to-speech"))("provides reviewed exact default: $id", row => {
    const e = parseNumericSpeech(row.approved.text, options).expressions[0];
    expect(e.status).toBe("parsed");
    if (e.status !== "parsed") return;
    expect(e.readings.find(r => r.readingId === e.defaultReadingId)?.spokenText).toBe(row.referenceText.toLowerCase().replace(/^([a-z]+)(?= )/, first => row.family === "date" ? first[0].toUpperCase() + first.slice(1) : first));
    expect(e.readings.length).toBeGreaterThan(0);
    expect(e.readings.length).toBeLessThanOrEqual(8);
    expect(new Set(e.readings.map(r => r.readingId)).size).toBe(e.readings.length);
    for (const reading of e.readings) {
      expect(reading.spokenText.length).toBeLessThanOrEqual(512);
      expect(reading.selectionReason.length).toBeGreaterThan(0);
    }
  });

  it.each(numericPolicyMatrix.filter(r => r.newSynthesis === "default"))("exposes the documented contextual default/alternatives: $id", row => {
    const text = ("prefix" in row ? row.prefix : "") + row.expression;
    const e = parseNumericSpeech(text, options).expressions[0];
    if (e.status !== "parsed") throw new Error(JSON.stringify(e));
    expect(e.readings.find(r => r.readingId === e.defaultReadingId)?.spokenText).toBe(row.defaultReading);
    expect(e.readings.map(r => r.spokenText)).toEqual(expect.arrayContaining([...row.alternatives]));
  });

  it("keeps quantity contexts cardinal and exposes alternatives for unmarked years", () => {
    for (const text of ["1989 items", "12 years old", "In 1989 items"]) {
      const e = parseNumericSpeech(text, options).expressions[0];
      expect(e).toMatchObject({ status: "parsed", meaning: { kind: "cardinal" } });
      if (e.status === "parsed") expect(e.readings).toHaveLength(1);
      for (const numberMode of ["year", "digits"] as const) expect(parseNumericSpeech(text, { ...options,
        interpretations: [{ range: { start: text.indexOf(text.match(/\d+/)![0]), end: text.indexOf(text.match(/\d+/)![0]) + text.match(/\d+/)![0].length }, numberMode }],
      }).expressions[0].status).toBe("unsupported");
    }
    const e = parseNumericSpeech("1989", options).expressions[0];
    if (e.status !== "parsed") throw new Error(JSON.stringify(e));
    expect(e.readings).toContainEqual(expect.objectContaining({ spokenText: "nineteen eighty nine", interpretation: { numberMode: "year" } }));
    expect(e.readings).toContainEqual(expect.objectContaining({ spokenText: "one nine eight nine", interpretation: { numberMode: "digits" } }));
  });

  it.each(numericCorrespondenceMatrix.filter(r => r.direction === "display-to-speech"))("round-trips every bounded interpretation: $id", row => {
    const e = parseNumericSpeech(row.approved.text, options).expressions[0];
    if (e.status !== "parsed") throw new Error(JSON.stringify(e));
    for (const reading of e.readings) {
      const intended = parseNumericSpeech(row.approved.text, { ...options, interpretations: [{ range: e.range, ...reading.interpretation }] }).expressions[0];
      const initial = parseNumericSpeech(reading.spokenText, options).expressions;
      expect(initial).toHaveLength(1);
      const spoken = parseNumericSpeech(reading.spokenText, { ...options, interpretations: [{ range: initial[0].range, ...reading.interpretation }] }).expressions[0];
      expect(intended.status).toBe("parsed");
      expect(spoken.status).toBe("parsed");
      if (intended.status === "parsed" && spoken.status === "parsed") expect(spoken.meaning).toEqual(intended.meaning);
    }
  });

  it("requires currency and date interpretation with explicit bounded choices", () => {
    expect(parseNumericSpeech("$12.50", options).expressions[0]).toMatchObject({ status: "choice-required", interpretationChoices: [{ currency: "USD" }] });
    expect(parseNumericSpeech("¥12", options).expressions[0]).toMatchObject({ status: "choice-required", interpretationChoices: [{ currency: "JPY" }] });
    expect(parseNumericSpeech("03/04/1989", options).expressions[0]).toMatchObject({ status: "choice-required", interpretationChoices: [{ dateOrder: "month-day" }, { dateOrder: "day-month" }] });
    const e = parseNumericSpeech("$12.50", { ...options, interpretations: [{ range: { start: 0, end: 6 }, currency: "USD" }] }).expressions[0];
    if (e.status !== "parsed") throw new Error(JSON.stringify(e));
    expect(e.readings.find(r => r.readingId === e.defaultReadingId)?.spokenText).toBe("twelve dollars and fifty cents");
  });

  it.each([
    ["USD 1.00", "one dollar and zero cents"], ["GBP 1.01", "one pound and one penny"],
    ["GBP 2.02", "two pounds and two pence"], ["USD 12.5", "twelve point five dollars"],
    ["EUR -1.20", "minus one euro and twenty cents"], ["JPY 1", "one yen"],
    ["0.100000", "zero point one zero zero zero zero zero"],
    ["9999-12-31", "December thirty first nine thousand nine hundred ninety nine"],
    ["0001-01-01", "January first one"],
  ])("retains complete exact meaning in generated %s -> %s", (text, expected) => {
    const e = parseNumericSpeech(text, options).expressions[0];
    if (e.status !== "parsed") throw new Error(JSON.stringify(e));
    expect(e.readings.find(r => r.readingId === e.defaultReadingId)?.spokenText).toBe(expected);
    for (const reading of e.readings) {
      const initial = parseNumericSpeech(reading.spokenText, options).expressions;
      expect(initial).toHaveLength(1);
      const roundTrip = parseNumericSpeech(reading.spokenText, { ...options, interpretations: [
        { range: initial[0].range, ...reading.interpretation },
      ] }).expressions[0];
      expect(roundTrip).toMatchObject({ status: "parsed", meaning: e.meaning });
    }
  });

  it("produces stable reading identities and bounded long digit pronunciation", () => {
    const text = "0" + "7".repeat(63);
    const first = parseNumericSpeech(text, options).expressions[0];
    expect(parseNumericSpeech(text, options).expressions[0]).toEqual(first);
    if (first.status !== "parsed") throw new Error(JSON.stringify(first));
    expect(first.readings).toHaveLength(1);
    expect(first.readings[0].spokenText.split(" ")).toHaveLength(64);
    expect(first.readings[0].spokenText.length).toBeLessThanOrEqual(512);
  });

  it.each(["-twelve", "+twelve", "$twelve", "twelve%", "one/two"])("does not strip semantic punctuation from unsupported mixed notation %s", text => {
    expect(parseNumericSpeech(text, options).expressions).toEqual([expect.objectContaining({ status: "unsupported", text })]);
  });
});
