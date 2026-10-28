import { describe, expect, it } from "vitest";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { pacingShellFixture } from "../29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.js";

describe("default source span publication and recovery", () => {
  it("publishes corrected source JSON/SRT/VTT, persists original failure and recovers after restart without inference", async () => {
    const f = await pacingShellFixture();
    try {
      await f.client.generateNarration(f.projectId);
      await f.client.generateSubtitleTiming(f.projectId);
      await f.client.exportSubtitles(f.projectId);
      const folder = (await readdir(f.root, { withFileTypes: true })).find(p => p.isDirectory())!.name;
      const narration = join(f.root, folder, "artifacts/narration"), rawPath = join(narration, "speech-alignment-raw.json");
      const raw = JSON.parse(await readFile(rawPath, "utf8"));
      const oldRich = await readFile(join(narration, "subtitles.json"), "utf8");
      const originalWords = raw.segments[0].phrases[0].words;
      const first = originalWords[3], last = originalWords[4];
      originalWords.splice(3, 2, { ...first, text: "luminous", endSeconds: last.endSeconds });
      await writeFile(rawPath, JSON.stringify(raw));
      const rawBytes = await readFile(rawPath, "utf8"), calls = [f.audioCalls, f.alignmentCalls];
      const refreshed = await f.client.generateSubtitleTiming(f.projectId, { alignmentMode: "reuse-current" });
      expect(refreshed).toMatchObject({ status: "succeeded", stage: { recommendedNextAction: "export-subtitles",
        warnings: expect.arrayContaining([expect.objectContaining({ code: "script-word-reconciled", segmentId: raw.segments[0].segmentId,
          replacement: { observedText: "luminous", approvedText: "bright and", startSeconds: first.startSeconds,
            endSeconds: last.endSeconds, sourceWordIds: [first.wordId], replacementSpanId: expect.any(String) } })]) } });
      if (refreshed.status !== "succeeded") throw new Error("Expected stage-bearing success");
      await f.restart();
      expect((await f.client.readNarrationPreview(f.projectId)).stage!.warnings).toEqual(refreshed.stage.warnings);
      await f.client.exportSubtitles(f.projectId);
      const rich = JSON.parse(await readFile(join(narration, "subtitles.json"), "utf8"));
      expect(rich.reconciliation.replacements).toContainEqual(expect.objectContaining({ approvedText: "bright and", observedText: "luminous" }));
      expect(rich.cues.map((c: any) => c.text).join(" ")).toContain("Light creates the bright and dark fringes.");
      for (const name of ["subtitles.srt", "subtitles.vtt"]) expect(await readFile(join(narration, name), "utf8")).not.toContain("luminous");
      expect(await readFile(rawPath, "utf8")).toBe(rawBytes);
      const versionFolders = await readdir(join(narration, "versions"));
      const history = await Promise.all(versionFolders.map(name => readFile(join(narration, "versions", name, "subtitles.json"), "utf8").catch(() => "")));
      expect(history).toContain(oldRich);

      raw.segments[0].phrases[0].words[3].text = "not";
      await writeFile(rawPath, JSON.stringify(raw));
      await expect(f.client.generateSubtitleTiming(f.projectId, { alignmentMode: "reuse-current" })).rejects.toMatchObject({ statusCode: 409,
        payload: { issues: [expect.objectContaining({ code: "caption-correspondence-unresolved", conflict: expect.objectContaining({ observedText: "not", approvedText: "bright and" }) })] } });
      const failed = JSON.parse(await readFile(join(narration, "speech-caption-failure.json"), "utf8"));
      expect(failed).toMatchObject({ rawTimingHash: expect.any(String), approvedTextHash: expect.any(String) });
      await f.restart();
      const preview = await f.client.readNarrationPreview(f.projectId);
      expect(preview.stage!.readiness.status).toBe("blocked");
      expect(preview.stage!.recommendedNextAction).toBe("review-caption-failure");
      expect(preview.stage!.issues).toContainEqual(expect.objectContaining({ code: "caption-correspondence-unresolved",
        conflict: expect.objectContaining({ observedText: "not", approvedText: "bright and", sourceWordIds: [first.wordId],
          beforeAnchors: expect.any(Array), afterAnchors: expect.any(Array), reason: expect.any(String) }) }));
      expect(preview.stage!.readiness.issues).toContainEqual(expect.objectContaining({ code: "caption-correspondence-unresolved" }));
      await writeFile(rawPath, rawBytes);
      expect(await f.client.generateSubtitleTiming(f.projectId, { alignmentMode: "reuse-current" })).toMatchObject({ status: "succeeded" });
      await f.client.exportSubtitles(f.projectId);
      expect([f.audioCalls, f.alignmentCalls]).toEqual(calls);
      expect(JSON.parse(await readFile(join(narration, "speech-caption-failure.json"), "utf8"))).toBeNull();
    } finally { await f.cleanup(); }
  }, 30_000);

  it("keeps prior rich bytes and blocks readiness after an atomic caption-write failure", async () => {
    const f = await pacingShellFixture();
    try {
      await f.client.generateNarration(f.projectId); await f.client.generateSubtitleTiming(f.projectId); await f.client.exportSubtitles(f.projectId);
      const folder = (await readdir(f.root, { withFileTypes: true })).find(p => p.isDirectory())!.name;
      const narration = join(f.root, folder, "artifacts/narration"), richPath = join(narration, "subtitles.json");
      const before = await readFile(richPath, "utf8"), calls = [f.audioCalls, f.alignmentCalls];
      await mkdir(`${richPath}.partial`);
      await expect(f.client.generateSubtitleTiming(f.projectId, { alignmentMode: "reuse-current" })).rejects.toMatchObject({ statusCode: 409 });
      expect(await readFile(richPath, "utf8")).toBe(before);
      await f.restart();
      expect((await f.client.readNarrationPreview(f.projectId)).stage!.readiness.status).not.toBe("ready");
      await rm(`${richPath}.partial`, { recursive: true });
      expect(await f.client.generateSubtitleTiming(f.projectId, { alignmentMode: "reuse-current" })).toMatchObject({ status: "succeeded" });
      expect([f.audioCalls, f.alignmentCalls]).toEqual(calls);
    } finally { await f.cleanup(); }
  }, 30_000);

  it("invalidates current source captions when the bound audio bytes change", async () => {
    const f = await pacingShellFixture();
    try {
      await f.client.generateNarration(f.projectId); await f.client.generateSubtitleTiming(f.projectId); await f.client.exportSubtitles(f.projectId);
      const folder = (await readdir(f.root, { withFileTypes: true })).find(p => p.isDirectory())!.name;
      const project = join(f.root, folder), state = JSON.parse(await readFile(join(project, "artifacts/narration/active.json"), "utf8"));
      const audio = join(project, state.segments[0].audioArtifactRef), bytes = await readFile(audio);
      await writeFile(audio, Buffer.concat([bytes, Buffer.from([0])]));
      const stage = (await f.client.readNarrationPreview(f.projectId)).stage!;
      expect(stage.readiness.status).not.toBe("ready");
      expect(stage.readiness.issues).toContainEqual(expect.objectContaining({ code: "numeric-choice-stale",
        message: expect.stringMatching(/audio binding.*invalid|regenerate/i) }));
    } finally { await f.cleanup(); }
  }, 30_000);
});
