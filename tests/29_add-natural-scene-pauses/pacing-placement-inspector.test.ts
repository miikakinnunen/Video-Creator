import { createHash } from "node:crypto";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { expect, it } from "vitest";
import { createPacingPackagePlacementInspector } from "../../src/render-package/pacing-package-placement.js";
import type { RenderPackageManifest } from "../../src/render-package/index.js";
import { createPacedTimelineFixture } from "./fixtures/paced-timeline.js";
import { createValidRenderPackageManifestFixture } from "../15_render-package-handoff-lifecycle/fixtures/render-package-fixtures.js";

it.each(["canonical", "nested-scene", "continuous-source", "missing-chunk", "duplicate-chunk", "wrong-caption-text", "dynamic-time", "unreachable-decoy"])("inspects same-WAV chunk placement and reachable nested clocks: %s", async scenario => {
  const root = await mkdtemp(join(tmpdir(), "pacing-placement-"));
  try {
    const fixture = createPacedTimelineFixture();
    const plan = fixture.timeline.pacing!;
    const files = new Map<string, Buffer>();
    const hash = (bytes: Buffer) => `sha256:${createHash("sha256").update(bytes).digest("hex")}`;
    const wav = (pcm: Buffer) => {
      const h = Buffer.alloc(44); h.write("RIFF"); h.writeUInt32LE(36 + pcm.length, 4); h.write("WAVEfmt ", 8);
      h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(1000, 24);
      h.writeUInt32LE(2000, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write("data", 36); h.writeUInt32LE(pcm.length, 40);
      return Buffer.concat([h, pcm]);
    };
    const ranges = plan.sourceRanges.map(range => {
      const bytes = wav(fixture.pcm.subarray(range.sourceStartFrame * 2, range.sourceEndFrame * 2));
      const path = `render-package/${range.rangeId}.wav`; files.set(path, bytes);
      return { ...range, derivedMedia: { artifactRef: path, hash: hash(bytes), frameCount: range.sourceEndFrame-range.sourceStartFrame } };
    });
    const audioTracks = ranges.map((r, i) => ({ trackId: r.rangeId, order: i, path: r.derivedMedia.artifactRef, gainDb: 0 }));
    let audio = ranges.map(r => `<audio id="${r.rangeId}" data-source-range-id="${r.rangeId}" src="${r.rangeId}.wav" data-start="${r.productionStartSeconds}" data-duration="${r.productionEndSeconds-r.productionStartSeconds}" data-track-index="10"></audio>`).join("");
    const visuals = plan.sceneVisibility.map(s => `<section id="${s.sceneId}" data-scene-id="${s.sceneId}" class="clip" data-start="${s.startSeconds}" data-duration="${s.endSeconds-s.startSeconds}" data-track-index="1"></section>`);
    const captions = plan.captionMappings.map((c, i) => `<div id="${c.cueId}" data-cue-id="${c.cueId}" class="clip" data-start="${c.startSeconds}" data-duration="${c.endSeconds-c.startSeconds}" data-track-index="20">${fixture.phrases[i].text}</div>`);
    if (scenario === "continuous-source") { files.set("render-package/range-1.wav", wav(fixture.pcm)); audio = audio.replace('data-duration="2.31"', 'data-duration="4.62"'); }
    if (scenario === "missing-chunk") audio = audio.replace(/<audio[^>]*><\/audio>/u, "");
    if (scenario === "duplicate-chunk") audio += audio;
    if (scenario === "wrong-caption-text") captions[0] = captions[0].replace(fixture.phrases[0].text, "Wrong words.");
    if (scenario === "dynamic-time") audio = audio.replace('data-start="0"', 'data-start="timelineStart"');
    let visible = visuals.join("") + captions.join("");
    if (scenario === "nested-scene") {
      visible = visuals[0] + captions[0] + '<div id="slot" class="clip" data-composition-id="child" data-composition-src="nested/scene.html" data-start="2.6" data-duration="2.4" data-track-index="2"></div>';
      files.set("render-package/nested/scene.html", Buffer.from(`<template><div id="child-root" data-composition-id="child" data-duration="2.4">${visuals[1].replace('data-start="2.6"', 'data-start="0"')}${captions[1].replace('data-start="3"', 'data-start="0.4"')}</div></template>`));
    }
    if (scenario === "unreachable-decoy") { files.set("render-package/decoy.html", Buffer.from(`<div data-composition-id="decoy" data-duration="5">${visible}</div>`)); visible = ""; }
    files.set("render-package/index.html", Buffer.from(`<div id="main" data-composition-id="main" data-duration="5">${audio}${visible}</div>`));
    const subtitle = Buffer.from("WEBVTT\n\n00:00.000 --> 00:02.000\nLight creates the bright and dark fringes.\n");
    files.set("render-package/captions.vtt", subtitle);
    for (const [path, bytes] of files) { await mkdir(dirname(join(root, path)), { recursive: true }); await writeFile(join(root, path), bytes); }
    const members = await Promise.all([...files.keys()].map(async path => { const bytes = await readFile(join(root, path)); return { path, byteSize: bytes.length, contentHash: hash(bytes), resolvedProjectPath: join(root, path) }; }));
    const base = createValidRenderPackageManifestFixture();
    const manifest = { ...base, packageRoot: "render-package", renderSettings: { ...(base.renderSettings as object), entrypoint: "render-package/index.html", durationMs: 5000, audioMixPolicy: "replace" },
      audioTracks, captions: [{ captionId: "captions", path: "render-package/captions.vtt", format: "vtt", order: 0, language: "en" }] } as unknown as RenderPackageManifest;
    const issues = await createPacingPackagePlacementInspector().inspect({ manifest, members, pacing: { plan: { ...plan, sourceRanges: ranges }, captions: plan.captionMappings.map((c, i) => ({ cueId: c.cueId, text: fixture.phrases[i].text })), subtitleHashes: { vtt: hash(subtitle), srt: "unused" } } });
    expect(issues.length === 0).toBe(scenario === "canonical" || scenario === "nested-scene");
  } finally { await rm(root, { recursive: true, force: true }); }
});
