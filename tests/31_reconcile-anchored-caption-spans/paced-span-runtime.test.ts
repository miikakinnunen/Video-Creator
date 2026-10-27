import { expect, it } from "vitest";
import { readFile, writeFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { pacingShellFixture } from "../29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.js";

it.each(["span", "removal"])("publishes a %s paced successor through default HTTP and retains source bytes across restart", async kind => {
  const f = await pacingShellFixture();
  try {
    await f.client.generateNarration(f.projectId);
    await f.client.generateSubtitleTiming(f.projectId);
    const folder = (await readdir(f.root, { withFileTypes: true })).find(p => p.isDirectory())!.name;
    const root = join(f.root, folder), narration = join(root, "artifacts/narration");
    const rawPath = join(narration, "speech-alignment-raw.json");
    const raw = JSON.parse(await readFile(rawPath, "utf8"));
    const words = raw.segments[0].phrases[0].words;
    if (kind === "span") words.splice(3, 2, { ...words[3], text: "luminous", endSeconds: words[4].endSeconds });
    else {
      const original = words[2], middle = (original.startSeconds + original.endSeconds) / 2;
      words.splice(3, 0, { ...original, wordId: "recognized-extra", text: "extra", startSeconds: middle });
      original.endSeconds = middle;
    }
    raw.segments[0].phrases[0].text = words.map((w: any) => w.text).join(" ");
    await writeFile(rawPath, JSON.stringify(raw));
    await f.client.generateSubtitleTiming(f.projectId, { alignmentMode: "reuse-current" });
    await f.client.exportSubtitles(f.projectId);
    const before = await Promise.all(raw.segments.map((s: any) => readFile(join(root, s.audioArtifactRef))));
    const sourceRich = await readFile(join(narration, "subtitles.json"), "utf8");
    const calls = [f.audioCalls, f.alignmentCalls];
    expect(await f.client.generateProductionTimeline(f.projectId)).toMatchObject({ status: "succeeded" });
    const ready = await f.dependencies.timeline!.readiness({ projectId: f.projectId });
    expect(ready.status, JSON.stringify(ready)).toBe("ready");
    if (ready.status !== "ready") return;
    const captions = ready.timeline.pacing!.productionCaptions!;
    const rich = await readFile(join(root, captions.richJsonArtifactRef), "utf8");
    expect(JSON.parse(rich).cues.map((c: any) => c.text).join(" ")).toContain("Light creates the bright and dark fringes.");
    expect(JSON.parse(rich).cues.flatMap((c: any) => c.unitTiming ?? []).some((u: any) => u.kind === "replacement-span")).toBe(kind === "span");
    await f.restart();
    expect((await f.dependencies.timeline!.readiness({ projectId: f.projectId })).status).toBe("ready");
    expect(await readFile(join(root, captions.richJsonArtifactRef), "utf8")).toBe(rich);
    expect(await readFile(join(narration, "subtitles.json"), "utf8")).toBe(sourceRich);
    expect(await Promise.all(raw.segments.map((s: any) => readFile(join(root, s.audioArtifactRef))))).toEqual(before);
    expect([f.audioCalls, f.alignmentCalls]).toEqual(calls);
  } finally { await f.cleanup(); }
}, 30_000);
