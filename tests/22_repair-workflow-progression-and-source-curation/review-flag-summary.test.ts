import { expect, it } from "vitest";
import { createShellArtifactReviewSummaries } from "../../src/backend/index.js";
import { createArtifactSetFixture, createReviewFlagFixture } from "../06_research-script-storyboard-artifacts/fixtures/artifact-fixtures.js";

it("exposes stage-relevant flags with full resolution history and routes source grounding to Research Brief", () => {
  const flags = [
    createReviewFlagFixture({ flagId: "research", artifactKind: "research_brief" }),
    createReviewFlagFixture({ flagId: "script", artifactKind: "script" }),
    createReviewFlagFixture({ flagId: "storyboard", artifactKind: "storyboard", blocking: false, resolution: { status: "resolved", notes: "Checked", resolvedAt: "2026-10-11T10:00:00Z" } }),
    createReviewFlagFixture({ flagId: "grounding", artifactKind: "source_claims_map", kind: "ungrounded_claim" })
  ];
  const summaries = createShellArtifactReviewSummaries(createArtifactSetFixture({ reviewFlags: flags }), { status: "blocked", issues: [], unresolvedBlockingFlags: flags.filter((flag) => flag.blocking) }, []);
  expect(summaries.map((summary) => summary.reviewFlags)).toEqual([[flags[0], flags[3]], [flags[1]], [flags[2]]]);
});
