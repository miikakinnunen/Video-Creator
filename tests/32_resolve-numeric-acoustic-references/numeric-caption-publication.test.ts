import { expect, it } from "vitest";
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { pacingShellFixture } from "../29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.js";

it("publishes numeric source and paced captions through default runtime and refreshes after restart without models", async () => {
  const f = await pacingShellFixture({ numeric: true });
  try {
    await f.client.generateNarration(f.projectId);
    expect(await f.client.generateSubtitleTiming(f.projectId)).toMatchObject({ status: "succeeded" });
    await f.client.exportSubtitles(f.projectId);
    const folder = (await readdir(f.root, { withFileTypes: true })).find(d => d.isDirectory())!.name;
    const root = join(f.root, folder), narration = join(root, "artifacts/narration");
    const rawPath = join(narration, "speech-alignment-raw.json"), rawBytes = await readFile(rawPath);
    const raw = JSON.parse(rawBytes.toString());
    const audio = await Promise.all(raw.segments.map((s: any) => readFile(join(root, s.audioArtifactRef))));
    const rich = JSON.parse(await readFile(join(narration, "subtitles.json"), "utf8"));
    expect(rich.reconciliation).toMatchObject({ schemaVersion: 3, algorithmVersion: 4 });
    expect(rich.cues.map((c: any) => c.text).join(" ")).toContain("bright 12 dark");
    expect(rich.reconciliation.numericAuthority.groups.some((g: any) => g.referenceText === "TWELVE"
      && g.selections[0]?.provenance === "speech-plan")).toBe(true);
    for (const extension of ["srt", "vtt"])
      expect(await readFile(join(narration, `subtitles.${extension}`), "utf8")).toContain("12");
    expect(await f.client.generateProductionTimeline(f.projectId)).toMatchObject({ status: "succeeded" });
    const ready = await f.dependencies.timeline!.readiness({ projectId: f.projectId });
    expect(ready.status, JSON.stringify(ready)).toBe("ready");
    if (ready.status !== "ready") return;
    const paced = JSON.parse(await readFile(join(root, ready.timeline.pacing!.productionCaptions!.richJsonArtifactRef), "utf8"));
    expect(paced.cues.map((c: any) => c.text).join(" ")).toContain("bright 12 dark");
    const calls = [f.audioCalls, f.alignmentCalls];
    await f.restart();
    expect((await f.dependencies.timeline!.readiness({ projectId: f.projectId })).status).toBe("ready");
    expect(await f.client.generateSubtitleTiming(f.projectId, { alignmentMode: "reuse-current" })).toMatchObject({ status: "succeeded" });
    await f.client.exportSubtitles(f.projectId);
    expect(await readFile(rawPath)).toEqual(rawBytes);
    expect(await Promise.all(raw.segments.map((s: any) => readFile(join(root, s.audioArtifactRef))))).toEqual(audio);
    expect([f.audioCalls, f.alignmentCalls]).toEqual(calls);
  } finally { await f.cleanup(); }
}, 30_000);
