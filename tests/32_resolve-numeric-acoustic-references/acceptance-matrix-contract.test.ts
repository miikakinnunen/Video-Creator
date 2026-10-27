import { describe, expect, it } from "vitest";
import { numericAuthorityMatrix, numericCorrespondenceMatrix, numericOwnershipMatrix, numericPolicyMatrix, numericRejectionMatrix, type ExpressionSource } from "./numeric-acceptance-matrix.js";

/** Checks the acceptance corpus itself. These tests deliberately call no parser
 * or resolver and must never be reported as numeric behavior acceptance. */
describe("numeric acceptance data contract (not runtime acceptance)", () => {
  function checkSource(source: ExpressionSource) {
    expect(source.range.start).toBeGreaterThanOrEqual(0);
    expect(source.range.end).toBeGreaterThan(source.range.start);
    expect(source.text.slice(source.range.start, source.range.end)).toBe(source.expression);
    expect(source.text.slice(0, source.range.start) + source.expression + source.text.slice(source.range.end)).toBe(source.text);
  }

  it("has unique identities and complete original ranges in both correspondence directions", () => {
    expect(new Set(numericCorrespondenceMatrix.map(c => c.id)).size).toBe(numericCorrespondenceMatrix.length);
    expect([...new Set(numericCorrespondenceMatrix.map(c => c.family))].sort()).toEqual(["cardinal", "date", "decimal", "digits", "money", "ordinal", "percentage", "year"]);
    for (const row of numericCorrespondenceMatrix) {
      checkSource(row.approved); checkSource(row.observed);
      expect(row.originalSupport).toBe("indivisible");
      expect(row.referenceText).toMatch(/^[A-Z]+(?: [A-Z]+)*$/);
      const reverse = numericCorrespondenceMatrix.find(c => c.id === row.id.replace(/:(display-to-speech|speech-to-display)$/, row.direction === "display-to-speech" ? ":speech-to-display" : ":display-to-speech"));
      expect(reverse).toMatchObject({ approved: row.observed, observed: row.approved, meaning: row.meaning, referenceText: row.referenceText });
      for (const value of Object.values(row.meaning)) expect(typeof value).toBe("string");
    }
  });

  it("retains complete unsupported expressions and semantic counterexamples", () => {
    expect(new Set(numericRejectionMatrix.map(c => c.id)).size).toBe(numericRejectionMatrix.length);
    for (const row of numericRejectionMatrix) {
      checkSource(row.approved);
      if (row.observed) checkSource(row.observed);
      expect(row.reason.length).toBeGreaterThan(5);
      if (row.expected === "semantic-conflict") expect(row.observed).toBeDefined();
    }
    for (const id of ["range-overflow", "fraction-precision", "expression-length", "ordinal-invalid", "invalid-leap", "scientific", "fraction", "identifier", "fractional-yen"])
      expect(numericRejectionMatrix.some(c => c.id === id)).toBe(true);
  });

  it("distinguishes synthesis defaults from historical evidence and required interpretation", () => {
    for (const row of numericPolicyMatrix) {
      expect(row.alternatives.length).toBeGreaterThan(0);
      expect(row.alternatives.length).toBeLessThanOrEqual(8);
      expect(row.existingAudio).not.toBe("default");
      if (row.newSynthesis === "choice-required") expect(row).not.toHaveProperty("defaultReading");
      else expect(row.alternatives).toContain(row.defaultReading);
    }
    expect(numericPolicyMatrix.find(c => c.id === "plain-year")!.defaultReading).not.toBe(numericPolicyMatrix.find(c => c.id === "cued-year")!.defaultReading);
  });

  it("records separate repeated occurrences with original UTF-16 offsets", () => {
    for (const row of numericOwnershipMatrix) {
      const [first, second] = row.expressions;
      expect(first.end).toBeLessThan(second.start);
      expect(row.text.slice(first.start, first.end)).toBe(row.text.slice(second.start, second.end));
      expect(first).not.toEqual(second);
    }
  });

  it("keeps source authority, legacy compatibility and cut safety cases explicit", () => {
    expect(new Set(numericAuthorityMatrix.map(c => c.id)).size).toBe(numericAuthorityMatrix.length);
    for (const id of ["counterpart", "saved-plan", "saved-choice", "conflicting-authorities", "stale-choice", "new-intent", "unproven-family", "partial-group", "internal-cut", "removed-speech", "unsafe-pcm", "legacy-v1", "legacy-v2", "current-v3"])
      expect(numericAuthorityMatrix.some(c => c.id === id)).toBe(true);
  });
});
