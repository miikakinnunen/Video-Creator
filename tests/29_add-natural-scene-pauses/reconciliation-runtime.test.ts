import { describe, expect, it } from "vitest";
import { readFile, writeFile, readdir, unlink } from "node:fs/promises";
import { join } from "node:path";
import { pacingShellFixture } from "./fixtures/pacing-shell-fixture.js";

describe("script reconciliation on default production operations", () => {
  it("derives exact WAV frames when stored FFprobe duration was rounded to six decimals", async () => {
    const f = await pacingShellFixture({ roundedDuration: true });
    try {
      await f.client.generateNarration(f.projectId);
      await f.client.generateSubtitleTiming(f.projectId);
      await f.client.exportSubtitles(f.projectId);
      expect(await f.client.generateProductionTimeline(f.projectId)).toMatchObject({ status: "succeeded" });
      const ready = await f.dependencies.timeline!.readiness({ projectId: f.projectId });
      expect(ready.status).toBe("ready"); if (ready.status !== "ready") return;
      const ranges = ready.timeline.pacing!.sourceRanges.filter(r => r.segmentId === "script-hook");
      expect(ranges.at(-1)!.sourceEndFrame).toBe(125761);
    } finally { await f.cleanup(); }
  }, 20000);
  it("shares corrected source and paced captions, warns after restart, and refreshes cached raw alignment", async () => {
    const f = await pacingShellFixture({ substituteWord: true });
    try {
      expect(await f.client.generateNarration(f.projectId)).toMatchObject({ status: "succeeded" });
      expect(await f.client.generateSubtitleTiming(f.projectId)).toMatchObject({ status: "succeeded" });
      expect(await f.client.exportSubtitles(f.projectId)).toMatchObject({ status: "succeeded" });
      const folders = await readdir(f.root, { withFileTypes: true });
      const project = { projectPath: join(f.root, folders.find(p => p.isDirectory())!.name) };
      const timingPath = join(project.projectPath, "artifacts/narration/speech-timing.json");
      const timing = JSON.parse(await readFile(timingPath, "utf8"));
      expect(timing.reconciliation.corrections.length).toBeGreaterThan(0);
      expect(timing.segments[0].phrases[0].words[2].text).toBe("a");
      const source = JSON.parse(await readFile(join(project.projectPath, "artifacts/narration/subtitles.json"), "utf8"));
      expect(source.reconciliation).toEqual(timing.reconciliation);
      expect(source.cues.map((c: any) => c.text).join(" ")).toContain("Light creates the bright");
      expect(await f.client.generateProductionTimeline(f.projectId)).toMatchObject({ status: "succeeded" });
      const ready = await f.dependencies.timeline!.readiness({ projectId: f.projectId });
      expect(ready.status).toBe("ready"); if (ready.status !== "ready") return;
      const mapped = JSON.parse(await readFile(join(project.projectPath, ready.timeline.pacing!.productionCaptions!.richJsonArtifactRef), "utf8"));
      expect(mapped.reconciliation).toEqual(timing.reconciliation);
      expect(mapped.cues.map((c: any) => c.text).join(" ")).toContain("Light creates the bright");
      await f.restart();
      const stage = await f.dependencies.narration!.readStage({ projectId: f.projectId });
      expect(stage.warnings.some(w => /intended caption.*listening/i.test(w.message))).toBe(true);
      // Existing projects explicitly refresh old raw timing, without a new model invocation.
      delete timing.reconciliation;
      await writeFile(timingPath, JSON.stringify(timing));
      const calls = [f.audioCalls, f.alignmentCalls];
      expect(await f.dependencies.narration!.generateSubtitleTiming({ projectId: f.projectId, alignmentMode: "reuse-current" })).toMatchObject({ status: "generated" });
      expect([f.audioCalls, f.alignmentCalls]).toEqual(calls);
      expect((await f.dependencies.timeline!.readiness({ projectId: f.projectId })).status).not.toBe("ready");
      expect(await f.client.exportSubtitles(f.projectId)).toMatchObject({ status: "succeeded" });
      expect(await f.client.generateProductionTimeline(f.projectId)).toMatchObject({ status: "succeeded" });
      await unlink(join(project.projectPath, timing.segments[0].audioArtifactRef));
      const unavailable = await f.dependencies.narration!.readStage({ projectId: f.projectId });
      expect(unavailable.pacing!.status).not.toBe("current");
      expect(unavailable.pacing!.issues.some(i => i.code === "pacing-media-invalid")).toBe(true);
    } finally { await f.cleanup(); }
  }, 20000);
});
