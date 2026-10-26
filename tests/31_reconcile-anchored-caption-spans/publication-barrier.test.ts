import { describe, expect, it } from "vitest";
import { mkdtemp, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { createNarrationStateFixture } from "../09_narration-subtitle-pipeline/fixtures/narration-fixtures.js";
import { markSourceCaptionPublication, readSourceCaptionPublicationIssues } from "../../src/narration/source-caption-publication.js";

describe("publication barrier freshness", () => {
  it("invalidates an old failed attempt after narration was regenerated with identical media metadata", async () => {
    const root = await mkdtemp(join(tmpdir(), "caption-publication-freshness-"));
    try {
      const state = createNarrationStateFixture();
      await markSourceCaptionPublication(root, state, "pending", "hash");
      expect(await readSourceCaptionPublicationIssues(root, state)).toHaveLength(1);
      const regenerated = { ...state, segments: state.segments.map(s => ({ ...s, generatedAt: "2026-10-27T00:00:00Z" })) };
      expect(await readSourceCaptionPublicationIssues(root, regenerated)).toEqual([]);
    } finally { await rm(root, { recursive: true, force: true }); }
  });
});
