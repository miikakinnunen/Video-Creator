import { describe, expect, it } from "vitest";
import { pacingShellFixture } from "./fixtures/pacing-shell-fixture.js";

describe("default paced startup and existing HTTP route", () => {
  it("publishes the shared default through normal approved operations without more model calls", async () => {
    const f = await pacingShellFixture();
    try {
      expect(await f.client.generateNarration(f.projectId)).toMatchObject({
        status: "succeeded",
      });
      await f.client.generateSubtitleTiming(f.projectId);
      await f.client.exportSubtitles(f.projectId);
      const before = [f.audioCalls, f.alignmentCalls];
      const result = await f.client.generateProductionTimeline(f.projectId);
      expect(result).toMatchObject({ status: "succeeded" });
      expect(
        await f.dependencies.timeline!.read({ projectId: f.projectId }),
      ).toMatchObject({
        status: "current",
        timeline: { pacing: { policy: { scenePauseSeconds: 1 } } },
      });
      expect(
        await f.dependencies.timeline!.readiness({ projectId: f.projectId }),
      ).toMatchObject({ status: "ready" });
      expect([f.audioCalls, f.alignmentCalls]).toEqual(before);
      expect(
        f.requests.filter((r) => r.url.endsWith("/narration/timeline")).at(-1)
          ?.status,
      ).toBe(200);
    } finally {
      await f.cleanup();
    }
  }, 20000);
});
