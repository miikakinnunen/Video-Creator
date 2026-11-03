import { createHash } from "node:crypto";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { expect, it } from "vitest";
import { createPacingPackagePlacementInspector } from "../../src/render-package/pacing-package-placement.js";
import type { RenderPackageManifest } from "../../src/render-package/index.js";
import { createPacedTimelineFixture } from "./fixtures/paced-timeline.js";
import { createRefinedTimelineFixture } from "./fixtures/refined-timeline.js";
import { createValidRenderPackageManifestFixture } from "../15_render-package-handoff-lifecycle/fixtures/render-package-fixtures.js";

it.each([false, true].flatMap(refined => ["canonical", "nested-scene", "continuous-source", "missing-chunk", "duplicate-chunk", "wrong-caption-text", "dynamic-time", "unreachable-decoy", "rounded-down", "rounded-up", "rounded-chunk-retimed", "rounded-scene-retimed", "rounded-caption-retimed", "rounded-nested-overrun", "rounded-package-too-short", "rounded-root-mismatch"].map(scenario => ({ refined, scenario }))))("inspects same-WAV chunk placement and reachable nested clocks: $scenario refined=$refined", async ({ scenario, refined }) => {
  const root = await mkdtemp(join(tmpdir(), "pacing-placement-"));
  try {
    const fixture = refined ? await createRefinedTimelineFixture() : createPacedTimelineFixture();
    const rounded = scenario.startsWith("rounded-");
    // Five 24 kHz samples reproduce the real project's sub-millisecond tail.
    const tail = rounded ? (scenario === "rounded-up" ? -5 : 5) / 24_000 : 0;
    const original = fixture.timeline.pacing!;
    const plan = { ...original,
      sourceRanges: original.sourceRanges.map((r, i, all) => ({ ...r, productionEndSeconds: r.productionEndSeconds + (i === all.length - 1 ? tail : 0) })),
      sceneVisibility: original.sceneVisibility.map((s, i, all) => ({ ...s, endSeconds: s.endSeconds + (i === all.length - 1 ? tail : 0) })),
      captionMappings: original.captionMappings.map((c, i, all) => ({ ...c, endSeconds: c.endSeconds + (i === all.length - 1 ? tail : 0) }))
    };
    const duration = fixture.timeline.coverage.totalDurationSeconds + tail;
    const packageDuration = rounded ? Math.round(duration * 1000) / 1000 - (scenario === "rounded-package-too-short" ? 0.001 : 0) : duration;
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
    if (scenario === "rounded-chunk-retimed") {
      const last = ranges.at(-1)!;
      audio = audio.replace(`data-duration="${last.productionEndSeconds-last.productionStartSeconds}"`, `data-duration="${last.productionEndSeconds-last.productionStartSeconds+0.0001}"`);
    }
    const visuals = plan.sceneVisibility.map(s => `<section id="${s.sceneId}" data-scene-id="${s.sceneId}" class="clip" data-start="${s.startSeconds}" data-duration="${s.endSeconds-s.startSeconds}" data-track-index="1"></section>`);
    const captions = plan.captionMappings.map((c, i) => `<div id="${c.cueId}" data-cue-id="${c.cueId}" class="clip" data-start="${c.startSeconds}" data-duration="${c.endSeconds-c.startSeconds}" data-track-index="20">${fixture.phrases[i].text}</div>`);
    if (scenario === "rounded-scene-retimed") {
      const last = plan.sceneVisibility.at(-1)!;
      visuals[visuals.length - 1] = visuals.at(-1)!.replace(`data-duration="${last.endSeconds-last.startSeconds}"`, `data-duration="${last.endSeconds-last.startSeconds-0.0001}"`);
    }
    if (scenario === "rounded-caption-retimed") {
      const last = plan.captionMappings.at(-1)!;
      captions[captions.length - 1] = captions.at(-1)!.replace(`data-duration="${last.endSeconds-last.startSeconds}"`, `data-duration="${last.endSeconds-last.startSeconds-0.0001}"`);
    }
    if (scenario === "continuous-source") { files.set(ranges[0].derivedMedia.artifactRef, wav(fixture.pcm)); audio = audio.replace(`data-duration="${ranges[0].productionEndSeconds}"`, `data-duration="${fixture.frameCount / fixture.sampleRate}"`); }
    if (scenario === "missing-chunk") audio = audio.replace(/<audio[^>]*><\/audio>/u, "");
    if (scenario === "duplicate-chunk") audio += audio;
    if (scenario === "wrong-caption-text") captions[0] = captions[0].replace(fixture.phrases[0].text, "Wrong words.");
    if (scenario === "dynamic-time") audio = audio.replace('data-start="0"', 'data-start="timelineStart"');
    let visible = visuals.join("") + captions.join("");
    if (scenario === "nested-scene" || scenario === "rounded-nested-overrun") {
      const start = plan.sceneVisibility[1].startSeconds, length = duration - start;
      visible = visuals[0] + captions[0] + `<div id="slot" class="clip" data-composition-id="child" data-composition-src="nested/scene.html" data-start="${start}" data-duration="${length}" data-track-index="2"></div>`;
      files.set("render-package/nested/scene.html", Buffer.from(`<template><div id="child-root" data-composition-id="child" data-duration="${length - (scenario === "rounded-nested-overrun" ? 0.0001 : 0)}">${visuals[1].replace(`data-start="${start}"`, 'data-start="0"')}${captions[1].replace(`data-start="${plan.captionMappings[1].startSeconds}"`, `data-start="${plan.captionMappings[1].startSeconds-start}"`)}</div></template>`));
    }
    if (scenario === "unreachable-decoy") { files.set("render-package/decoy.html", Buffer.from(`<div data-composition-id="decoy" data-duration="5">${visible}</div>`)); visible = ""; }
    files.set("render-package/index.html", Buffer.from(`<div id="main" data-composition-id="main" data-duration="${packageDuration + (scenario === "rounded-root-mismatch" ? 0.0001 : 0)}">${audio}${visible}</div>`));
    const subtitle = Buffer.from("WEBVTT\n\n00:00.000 --> 00:02.000\nLight creates the bright and dark fringes.\n");
    files.set("render-package/captions.vtt", subtitle);
    for (const [path, bytes] of files) { await mkdir(dirname(join(root, path)), { recursive: true }); await writeFile(join(root, path), bytes); }
    const members = await Promise.all([...files.keys()].map(async path => { const bytes = await readFile(join(root, path)); return { path, byteSize: bytes.length, contentHash: hash(bytes), resolvedProjectPath: join(root, path) }; }));
    const base = createValidRenderPackageManifestFixture();
    const manifest = { ...base, packageRoot: "render-package", renderSettings: { ...(base.renderSettings as object), entrypoint: "render-package/index.html", durationMs: packageDuration * 1000, audioMixPolicy: "replace" },
      audioTracks, captions: [{ captionId: "captions", path: "render-package/captions.vtt", format: "vtt", order: 0, language: "en" }] } as unknown as RenderPackageManifest;
    const issues = await createPacingPackagePlacementInspector().inspect({ manifest, members, pacing: { plan: { ...plan, sourceRanges: ranges }, captions: plan.captionMappings.map((c, i) => ({ cueId: c.cueId, text: fixture.phrases[i].text })), subtitleHashes: { vtt: hash(subtitle), srt: "unused" } } });
    expect(issues.length === 0).toBe(["canonical", "nested-scene", "rounded-down", "rounded-up"].includes(scenario));
  } finally { await rm(root, { recursive: true, force: true }); }
});
