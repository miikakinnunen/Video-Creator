import { describe, expect, it } from "vitest";
import { composeNumericSpeechPlan } from "../../src/narration/numeric-speech-plan.js";
import { createNarrationStateFixture } from "../09_narration-subtitle-pipeline/fixtures/narration-fixtures.js";
import { reviewedPhrases } from "./fixtures.js";

const scriptApproval = createNarrationStateFixture().scriptApproval;
const preflight = (displayText: string) => composeNumericSpeechPlan({
  segmentId: "scene", displayText, scriptApproval, documentRevision: 0,
});

describe("unreviewed pronunciation blockers", () => {
  it.each([reviewedPhrases.verb, reviewedPhrases.date, reviewedPhrases.missionNumbers])(
    "blocks preflight on the exact approved range $phrase", ({ source, phrase }) => {
      const start = source.indexOf(phrase);
      expect(preflight(source)).toEqual({ status: "blocked", issues: [{
        code: "numeric-expression-unsupported", segmentId: "scene", message: expect.any(String),
        expressionId: expect.any(String), expression: phrase, range: { start, end: start + phrase.length },
      }] });
    },
  );

  it("identifies both exact occurrences when the same phrase blocks a segment twice", () => {
    const { source, phrase } = reviewedPhrases.repeated;
    const result = preflight(source);
    if (result.status !== "blocked") throw new Error("Expected unreviewed occurrences to block preflight");
    expect(result.issues).toHaveLength(2);
    expect(result.issues.map(issue => issue.range)).toEqual([{ start: 8, end: 13 }, { start: 28, end: 33 }]);
    expect(result.issues.map(issue => issue.expression)).toEqual([phrase, phrase]);
    expect(new Set(result.issues.map(issue => issue.expressionId)).size).toBe(2);
  });
});
