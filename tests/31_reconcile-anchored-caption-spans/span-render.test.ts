/** Opt-in real renderer evidence; speech measurements/PCM are deterministic fixtures. */
import { expect, it } from "vitest";
import { copyFile, mkdir, mkdtemp, readFile, readdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import sharp from "sharp";
import { spanPackageFixture } from "./span-package-fixture.js";
import { runFile } from "../23_repair-render-package-input-preparation/helpers/persisted-package.js";

const render = process.env.VIDEO_CREATOR_CAPTION_RENDER_PROOF === "1" ? it : it.skip;
render.each([false, true])("renders the whole-span successor and matches video caption pixels; article=%s", async missingArticle => {
  const { p, built, corrected, approvedBytes } = await spanPackageFixture({ missingArticle });
  const evidence = await mkdtemp("/tmp/anchored-caption-render-");
  console.info(`Anchored caption render evidence: ${evidence}`);
  try {
    const time = (corrected.startSeconds + corrected.endSeconds) / 2;
    const candidate = join(p.projectPath, "render-package/span-successor");
    await runFile(process.execPath, [resolve("node_modules/hyperframes/dist/cli.js"), "snapshot", candidate,
      "--at", String(time), "--no-end", "--output", join(evidence, "browser")], { timeout: 120_000 });
    const snapshots = (await readdir(join(evidence, "browser"))).filter(f => f.endsWith(".png"));
    expect(snapshots.length).toBeGreaterThan(0);
    const renderer = p.runtime().renderer!;
    const started = await renderer.startRender!({ projectId: p.projectId });
    await writeFile(join(evidence, "render-start.json"), JSON.stringify(started, null, 2));
    expect(started, JSON.stringify(started)).toMatchObject({ status: "started" });
    await expect.poll(async () => (await renderer.readStatus!({ projectId: p.projectId })).status,
      { timeout: 300_000, interval: 1000 }).toMatch(/succeeded|failed|blocked/);
    const status = await renderer.readStatus!({ projectId: p.projectId });
    await writeFile(join(evidence, "render-status.json"), JSON.stringify(status, null, 2));
    await writeFile(join(evidence, "render-logs.json"), JSON.stringify(await renderer.readLogs!({ projectId: p.projectId }), null, 2));
    expect(status, JSON.stringify(status)).toMatchObject({ status: "succeeded" });
    const video = join(p.projectPath, status.outputs[0].artifactRef);
    await copyFile(video, join(evidence, "render.mp4"));
    const frame = join(evidence, "corrected-caption.png");
    await runFile("ffmpeg", ["-v", "error", "-ss", String(time), "-i", video, "-frames:v", "1", frame]);
    // Caption region is dark background plus white glyphs; compare independently
    // encoded output pixels with the frozen browser at the canonical cue time.
    const region = { left: 128, top: 540, width: 1024, height: 130 };
    const pixels = await sharp(frame).extract(region).removeAlpha().raw().toBuffer();
    const expected = await sharp(join(evidence, "browser", snapshots[0])).extract(region).removeAlpha().raw().toBuffer();
    expect(pixels.length).toBe(expected.length);
    let difference = 0, bright = 0;
    for (let i = 0; i < pixels.length; i++) { difference += Math.abs(pixels[i] - expected[i]); if (pixels[i] > 220) bright++; }
    expect(bright).toBeGreaterThan(1000);
    expect(difference / pixels.length).toBeLessThan(12);
    for (const [path, bytes] of approvedBytes) expect(await readFile(join(p.projectPath, path))).toEqual(bytes);
    await writeFile(join(evidence, "proof.json"), JSON.stringify({ syntheticSpeech: true, missingArticle, realProductionRenderer: true,
      corrected, time, meanPixelDifference: difference / pixels.length, brightChannels: bright,
      timeline: built.timeline, captions: built.draft.captions }, null, 2));
    await copyFile(join(p.projectPath, "render-package/manifest.json"), join(evidence, "manifest.json"));
  } finally { await p.cleanup(); }
}, 480_000);
