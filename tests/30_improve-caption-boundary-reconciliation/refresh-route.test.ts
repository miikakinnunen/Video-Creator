import { describe, expect, it } from "vitest";
import { readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { pacingShellFixture } from "../29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.js";

describe("explicit caption refresh through default startup and typed client", () => {
  it("blocks missing cache without inference, preserves default generation and refreshes corrected cached alignment", async () => {
    const f = await pacingShellFixture({ substituteWord: "sentence-start" });
    try {
      await f.client.generateNarration(f.projectId);
      const before = [f.audioCalls, f.alignmentCalls];
      await expect(f.client.generateSubtitleTiming(f.projectId, { alignmentMode: "reuse-current" })).rejects.toMatchObject({ statusCode: 409,
        payload: { status: "blocked", issues: [expect.objectContaining({ message: expect.stringMatching(/cached.*alignment.*generate/i) })] } });
      expect([f.audioCalls, f.alignmentCalls]).toEqual(before);
      expect(await f.client.generateSubtitleTiming(f.projectId)).toMatchObject({ status: "succeeded" });
      expect(f.alignmentCalls).toBeGreaterThan(before[1]);
      await f.client.exportSubtitles(f.projectId);
      const calls = [f.audioCalls, f.alignmentCalls];
      const refreshed = await f.client.generateSubtitleTiming(f.projectId, { alignmentMode: "reuse-current" });
      expect(refreshed).toMatchObject({ status: "succeeded", outcome: { action: "generate-timing",
        invalidated: expect.arrayContaining([expect.objectContaining({ kind: "production-timeline", current: false })]) },
        stage: { recommendedNextAction: "export-subtitles" } });
      expect([f.audioCalls, f.alignmentCalls]).toEqual(calls);
      const folder = (await readdir(f.root, { withFileTypes: true })).find(p => p.isDirectory())!.name;
      const timing = JSON.parse(await readFile(join(f.root, folder, "artifacts/narration/speech-timing.json"), "utf8"));
      expect(timing.reconciliation).toMatchObject({ algorithmVersion: 3, corrections: expect.arrayContaining([expect.objectContaining({
        observedText: "Lite", approvedText: "Light", basis: "sentence-start" })]) });
      expect(f.requests.filter(r => r.url.endsWith("/narration/timing")).map(r => r.status)).toEqual([409, 200, 200]);
      for (const body of [{ alignmentMode: "invalid" }, { unexpected: true }, null, []]) {
        await expect(f.client.generateSubtitleTiming(f.projectId, body as never)).rejects.toMatchObject({ statusCode: 400 });
      }
      timing.segments[0].inputAudioHash = "sha256:superseded";
      const timingPath = join(f.root, folder, "artifacts/narration/speech-timing.json");
      const staleBytes = JSON.stringify(timing);
      await writeFile(timingPath, staleBytes);
      const rawPath = join(f.root, folder, "artifacts/narration/speech-alignment-raw.json");
      const raw = JSON.parse(await readFile(rawPath, "utf8")); raw.segments[0].inputAudioHash = "sha256:superseded";
      await writeFile(rawPath, JSON.stringify(raw));
      await expect(f.client.generateSubtitleTiming(f.projectId, { alignmentMode: "reuse-current" })).rejects.toMatchObject({ statusCode: 409,
        payload: { issues: [expect.objectContaining({ message: expect.stringMatching(/superseded audio/i) })] } });
      expect(await readFile(timingPath, "utf8")).toBe(staleBytes);
      expect([f.audioCalls, f.alignmentCalls]).toEqual(calls);
    } finally { await f.cleanup(); }
  }, 20_000);
});
