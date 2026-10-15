import { rm } from "node:fs/promises";
import { expect, it } from "vitest";
import { defaultPublishCandidateQualityPolicy } from "../../src/quality/policy.js";
import { narrationCaptionFixture, timedSegment } from "./fixtures/narration-caption-fixture.js";

it("normal production narration uses the unchanged publication speed ceiling", async () => {
  const fixture = await narrationCaptionFixture([timedSegment()]);
  try {
    const generated = await fixture.service.generateSubtitleTiming(fixture.input);
    expect(generated.status).toBe("generated");
    if (generated.status !== "generated") return;
    expect(defaultPublishCandidateQualityPolicy.maxCaptionReadingSpeedCharactersPerSecond).toBe(20);
    for (const cue of generated.cues) {
      expect(cue.text.length / (cue.endSeconds - cue.startSeconds)).toBeLessThanOrEqual(20);
    }
  } finally { await rm(fixture.root, { recursive: true, force: true }); }
});
