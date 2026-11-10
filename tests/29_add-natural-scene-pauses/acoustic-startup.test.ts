import { describe, expect, it } from "vitest";
import { pacingShellFixture } from "./fixtures/pacing-shell-fixture.js";

describe("independent speech edges through normal production startup", () => {
  it("publishes the current schema/algorithm for strict verified gaps without invoking an acoustic model", async () => {
    const f = await pacingShellFixture({ speechEdgeModelDirectory: "/tmp/video-creator-deliberately-missing-acoustic-model" });
    try {
      await f.client.generateNarration(f.projectId);
      await f.client.generateSubtitleTiming(f.projectId);
      await f.client.exportSubtitles(f.projectId);
      expect(await f.client.generateProductionTimeline(f.projectId)).toMatchObject({ status: "succeeded" });
      expect(await f.dependencies.timeline!.read({ projectId: f.projectId })).toMatchObject({ status: "current",
        timeline: { pacing: { schemaVersion: 5, policy: { algorithmVersion: 5 }, acceptancePolicy: "boundary-recovery-v2" } } });
      expect(await f.dependencies.timeline!.readiness({ projectId: f.projectId })).toMatchObject({ status: "ready" });
    } finally { await f.cleanup(); }
  }, 20000);

  it("returns pinned-model setup recovery through the existing action and after restart", async () => {
    const f = await pacingShellFixture({ speechEdgeModelDirectory: "/tmp/video-creator-deliberately-missing-acoustic-model" });
    try {
      await f.client.generateNarration(f.projectId);
      f.setUnsafe(true);
      await f.client.generateSubtitleTiming(f.projectId);
      await f.client.exportSubtitles(f.projectId);
      await expect(f.client.generateProductionTimeline(f.projectId)).rejects.toMatchObject({ statusCode: 409,
        payload: { status: "blocked", issues: expect.arrayContaining([expect.objectContaining({ code: "pacing-tool-unavailable",
          message: expect.stringContaining("setup_acoustic_alignment.py") })]), stage: { recommendedNextAction: "review-pacing-failure" } } });
      await f.restart();
      const readiness = await f.dependencies.timeline!.readiness({ projectId: f.projectId });
      expect(readiness).toMatchObject({ status: "blocked", issues: expect.arrayContaining([
        expect.objectContaining({ code: "pacing-tool-unavailable" })
      ]) });
    } finally { await f.cleanup(); }
  }, 20000);
});
