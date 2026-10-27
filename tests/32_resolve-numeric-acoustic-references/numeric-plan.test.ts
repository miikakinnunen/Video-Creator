import { describe, expect, it } from "vitest";
import { composeNumericSpeechPlan, validateNumericReading } from "../../src/narration/numeric-speech-plan.js";
import { parseNumericSpeech } from "../../src/shared/numeric-speech.js";
import { numericCorrespondenceMatrix, numericRejectionMatrix } from "./numeric-acceptance-matrix.js";

const options = { policy: "english-numeric-speech-v1" as const, sourceId: "section" };
const scriptApproval = { stage: "script" as const, artifactId: "script", artifactVersion: 1, artifactHash: "sha256:script", approvalId: "approval", approvedAt: "2026-10-27T00:00:00Z" };
const base = (displayText: string) => ({ segmentId: "section", displayText, scriptApproval, documentRevision: 0 });

describe("pure source-mapped numeric synthesis plans", () => {
  it.each(numericCorrespondenceMatrix.filter(r => r.direction === "display-to-speech"))("expands only original numeric ranges: $id", row => {
    const source = base(row.approved.text), before = structuredClone(source);
    const result = composeNumericSpeechPlan(source);
    expect(result.status).toBe("resolved");
    if (result.status !== "resolved") throw new Error(JSON.stringify(result));
    const spoken = row.observed.text;
    expect(result.plan).toMatchObject({ schemaVersion: 1, policy: options.policy, segmentId: "section", displayText: row.approved.text,
      spokenText: spoken, scriptApproval, documentRevision: 0, planHash: expect.stringMatching(/^sha256:/) });
    expect(result.plan.sourceMap).toEqual([expect.objectContaining({ displayRange: row.approved.range, spokenRange: row.observed.range,
      spokenText: row.observed.expression, meaning: row.meaning })]);
    expect(composeNumericSpeechPlan(source)).toEqual(result);
    expect(source).toEqual(before);
  });

  it("keeps surrounding Unicode, whitespace and punctuation byte-equivalent", () => {
    const source = base("🔢\t12 — in 1989!  End.\n");
    const result = composeNumericSpeechPlan(source);
    if (result.status !== "resolved") throw new Error(JSON.stringify(result));
    expect(result.plan.spokenText).toBe("🔢\ttwelve — in nineteen eighty nine!  End.\n");
    for (const mapping of result.plan.sourceMap) expect(result.plan.spokenText.slice(mapping.spokenRange.start, mapping.spokenRange.end)).toBe(mapping.spokenText);
    const unchanged = composeNumericSpeechPlan(base("No numbers — same text.\n"));
    expect(unchanged).toMatchObject({ status: "resolved", plan: { spokenText: "No numbers — same text.\n", sourceMap: [] } });
  });

  it("blocks required choices and unsupported expressions without a partial plan", () => {
    for (const text of ["12 and then $12.50", "03/04/1989", "A12", "1e3"]) {
      const result = composeNumericSpeechPlan(base(text));
      expect(result.status).toBe("blocked");
      expect(result).not.toHaveProperty("plan");
      if (result.status === "blocked") expect(result.issues[0]).toMatchObject({ segmentId: "section", expressionId: expect.any(String) });
    }
  });

  it("selects explicit interpretation and reading/custom text by exact expression identity", () => {
    const displayText = "$12.50 on 03/04/1989 then 1989";
    const expressions = parseNumericSpeech(displayText, options).expressions;
    const source = { ...base(displayText), documentRevision: 3, choices: [
      { choiceId: "currency", revision: 1, expressionId: expressions[0].expressionId, customText: "twelve dollars and fifty cents", interpretation: { currency: "USD" as const } },
      { choiceId: "date", revision: 2, expressionId: expressions[1].expressionId, customText: "April third nineteen eighty nine", interpretation: { dateOrder: "day-month" as const } },
      { choiceId: "year", revision: 3, expressionId: expressions[2].expressionId, customText: "nineteen eighty nine", interpretation: { numberMode: "year" as const } },
    ] };
    const result = composeNumericSpeechPlan(source);
    expect(result).toMatchObject({ status: "resolved", plan: { spokenText: "twelve dollars and fifty cents on April third nineteen eighty nine then nineteen eighty nine", documentRevision: 3 } });
    const plain = parseNumericSpeech("1989", options).expressions[0];
    if (plain.status !== "parsed") throw new Error(JSON.stringify(plain));
    const year = plain.readings.find(r => r.interpretation?.numberMode === "year")!;
    expect(composeNumericSpeechPlan({ ...base("1989"), choices: [{ choiceId: "year", revision: 1, expressionId: plain.expressionId, readingId: year.readingId }] }))
      .toMatchObject({ status: "resolved", plan: { spokenText: "nineteen eighty nine" } });
  });

  it("protects repeated occurrences, stale source choices and invalid choice shapes", () => {
    const text = "12 then 12", expressions = parseNumericSpeech(text, options).expressions;
    const choice = { choiceId: "second", revision: 1, expressionId: expressions[1].expressionId, customText: "one two", interpretation: { numberMode: "digits" as const } };
    const result = composeNumericSpeechPlan({ ...base(text), choices: [choice] });
    expect(result).toMatchObject({ status: "resolved", plan: { spokenText: "twelve then one two" } });
    for (const source of [
      { ...base("12 then 13"), choices: [choice] }, { ...base(text), choices: [choice, choice] },
      { ...base(text), choices: [{ ...choice, revision: -1 }] }, { ...base(text), choices: [{ ...choice, readingId: "unknown" }] },
      { ...base(text), choices: [{ ...choice, customText: "thirteen" }] },
    ]) expect(composeNumericSpeechPlan(source).status).toBe("blocked");
    if (result.status !== "resolved") return;
    expect(composeNumericSpeechPlan({ ...base(text), documentRevision: 1, choices: [choice] })).not.toEqual(result);
    expect(composeNumericSpeechPlan({ ...base(text), scriptApproval: { ...scriptApproval, approvalId: "changed" }, choices: [choice] })).not.toEqual(result);
  });

  it("returns a plan snapshot independent of caller-owned approval and choice objects", () => {
    const source = structuredClone(base("1989")), expression = parseNumericSpeech(source.displayText, options).expressions[0];
    const interpretation = { numberMode: "year" as "year" | "digits" };
    const result = composeNumericSpeechPlan({ ...source, choices: [{ choiceId: "year", revision: 1, expressionId: expression.expressionId, customText: "nineteen eighty nine", interpretation }] });
    if (result.status !== "resolved") throw new Error(JSON.stringify(result));
    const snapshot = structuredClone(result.plan);
    source.scriptApproval.approvalId = "changed-after-planning";
    interpretation.numberMode = "digits";
    expect(result.plan).toEqual(snapshot);
  });
});

describe("semantic custom-reading validation", () => {
  it.each(numericRejectionMatrix.filter(row => row.expected === "semantic-conflict"))("rejects changed meaning: $id", row => {
    const expression = parseNumericSpeech(row.approved.text, options).expressions[0];
    expect(validateNumericReading(expression, row.observed!.expression).status).toBe("blocked");
  });
  it.each([
    ["105", "one hundred and five"], ["21st", "twenty-first"], ["1.20", "one point two zero"],
    ["007", "zero zero seven"], ["1989-06-04", "June fourth one thousand nine hundred eighty nine"],
  ])("accepts equivalent complete wording for %s", (text, words) => {
    expect(validateNumericReading(parseNumericSpeech(text, options).expressions[0], words)).toMatchObject({ status: "valid", spokenText: words });
  });
  it.each(["twelve please", "twelve then twelve", "12", "thirteen", "twelve ".repeat(80)])("rejects non-reading/partial/oversized custom text", words => {
    expect(validateNumericReading(parseNumericSpeech("12", options).expressions[0], words).status).toBe("blocked");
  });
  it("rejects custom reinterpretation of quantity context", () => {
    const expression = parseNumericSpeech("1989 items", options).expressions[0];
    expect(validateNumericReading(expression, "nineteen eighty nine", { numberMode: "year" }).status).toBe("blocked");
  });
});
