import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("video-render-package quality-review producer contract", () => {
  it("documents the required declaration and carries it through every maintained evaluation", async () => {
    const [skill, contract, evaluation, rawCases] = await Promise.all([
      readFile(".codex/skills/video-render-package/SKILL.md", "utf8"),
      readFile(".codex/skills/video-render-package/references/contract-map.md", "utf8"),
      readFile(".codex/skills/video-render-package/references/evaluation.md", "utf8"),
      readFile(".codex/skills/video-render-package/references/eval-cases.json", "utf8")
    ]);
    const cases = JSON.parse(rawCases) as { cases: { qualityReview?: Record<string, unknown> }[] };

    expect(skill).toContain("including `qualityReview`");
    expect(contract).toContain("The producer-authored `qualityReview` object");
    expect(evaluation).toContain("deterministic `qualityReview`");
    expect(cases.cases).toHaveLength(4);
    expect(cases.cases.every((entry) => entry.qualityReview?.requiresRepresentativeReviewPoint === true)).toBe(true);
  });
});
