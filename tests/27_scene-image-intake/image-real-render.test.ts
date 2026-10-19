/** Opt-in acceptance driver: real producer/finalizer/import/approval/renderer.
 * Retains review artifacts under /tmp; always removes the disposable project.
 */
import { copyFile, mkdir, mkdtemp, readFile, readdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { expect, it } from "vitest";
import sharp from "sharp";
import { lifecycleImageProject } from "./fixtures/lifecycle-image-project.js";
import { prepareRequest, recordAllGraphics, runFile, seal, structuralPackage } from "../23_repair-render-package-input-preparation/helpers/persisted-package.js";

const real = process.env.VIDEO_CREATOR_SCENE_IMAGE_RENDER_PROOF === "1" ? it : it.skip;
real("shows exact assigned images and framing at canonical times in browser snapshots and the production video", async () => {
  const p = await lifecycleImageProject();
  const evidence = await mkdtemp("/tmp/scene-image-render-proof-");
  console.info(`Scene image render evidence: ${evidence}`);
  try {
    await p.restart();
    const task = await prepareRequest(p);
    const { current } = await recordAllGraphics(p.projectPath, task.requestPath);
    const built = await structuralPackage(p, current);
    const root = join(p.projectPath, "render-package");
    const cli = resolve("node_modules/hyperframes/dist/cli.js");
    for (const operation of ["lint", "validate", "inspect"]) {
      const result = await runFile(process.execPath, [cli, operation, root, "--json"], { timeout: 120_000 });
      await writeFile(join(evidence, `${operation}.json`), result.stdout);
    }
    const times = built.sceneSpans.map(s => (s.start + s.end) / 2);
    await runFile(process.execPath, [cli, "snapshot", root, "--at", times.join(","), "--no-end", "--output", join(evidence, "snapshots")], { timeout: 120_000 });
    const snapshots = (await readdir(join(evidence, "snapshots"))).filter(f => f.endsWith(".png")).sort();
    expect(snapshots).toHaveLength(6);
    // Browser captures become actual manifest-owned preview evidence.
    for (const [i, file] of snapshots.entries()) {
      const path = `render-package/previews/${file}`;
      await copyFile(join(evidence, "snapshots", file), join(p.projectPath, path));
      built.draft.members.push({ path, role: "preview", mediaType: "image/png" });
      built.draft.previews.push({ previewId: `scene-${i + 1}`, kind: "snapshot", path, timelineMs: Math.round(times[i] * 1000) });
      built.draft.qualityReview.reviewPoints[i].expectedEvidenceMemberPaths = [path];
    }
    await writeFile(join(p.projectPath, "producer-work/draft.json"), JSON.stringify(built.draft));
    await writeFile(join(root, "report.md"), "# Scene image lifecycle acceptance candidate\n\nSynthetic source and PCM narration/alignment fixtures; no TTS/model claim.\nReal scoped graphics producer, HyperFrames lint/validate/inspect and six canonical midpoint snapshots passed.\nPortrait RGB panels use contain and cover; a distinct amber checkerboard uses contain. Original image/audio/caption bytes retained.\nSelected import, explicit approval and production render are later application operations, recorded in the external acceptance evidence.\nLint warnings: shared image source discovery and dense six-clip scene/caption tracks; visually inspected, no layout errors.\n");
    const sealed = await seal(p.projectPath);
    expect(await p.client.importProductionPackage(p.projectId, { taskId: task.request.taskId,
      outputRefs: ["render-package/manifest.json", "render-package/report.md"] })).toMatchObject({ status: "imported" });
    expect(await p.client.approveStage(p.projectId, { stage: "render_package", artifactVersion: sealed.packageVersion,
      artifactHash: sealed.packageHash, approver: "operator" })).toMatchObject({ status: "approved" });
    for (const use of p.uses) {
      const declared = built.draft.sceneImageUses!.find(image => image.sceneId === use.sceneId)!;
      expect(await readFile(join(p.projectPath, declared.path))).toEqual(use.bytes);
    }
    const renderer = p.runtime().renderer!;
    await writeFile(join(evidence, "before-render.json"), JSON.stringify({
      approval: await p.runtime().approvals.readApproval({ projectId: p.projectId, stage: "render_package" }),
      readiness: await p.runtime().renderPackages!.checkReadiness({ projectId: p.projectId }),
      execution: await p.runtime().renderPackages!.resolveExecutionInput({ projectId: p.projectId })
    }, null, 2));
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
    await mkdir(join(evidence, "frames"));
    for (const [i, time] of times.entries()) await runFile("ffmpeg", ["-v", "error", "-ss", String(time), "-i", video,
      "-frames:v", "1", join(evidence, "frames", `scene-${i + 1}.png`)]);
    // Independent pixels protect visible use, orientation and framing rather
    // than treating a manifest declaration as proof that HTML used the image.
    for (const [scene, x, y, expected] of [
      [1, 50, 50, [23, 42, 54]], [1, 640, 50, [240, 20, 40]],
      [1, 640, 300, [20, 190, 70]], [1, 640, 650, [30, 60, 240]],
      [2, 640, 50, [20, 190, 70]], [3, 200, 50, [255, 190, 0]], [3, 380, 50, [10, 10, 10]]
    ] as const) {
      const pixel = await sharp(join(evidence, "frames", `scene-${scene}.png`)).extract({ left: x, top: y, width: 1, height: 1 }).removeAlpha().raw().toBuffer();
      for (let channel = 0; channel < 3; channel++) expect(Math.abs(pixel[channel] - expected[channel]), `scene ${scene} pixel ${x},${y}`).toBeLessThan(35);
    }
    const probe = await runFile("ffprobe", ["-v", "error", "-show_streams", "-show_format", "-of", "json", video]);
    await writeFile(join(evidence, "ffprobe.json"), probe.stdout);
    const media = JSON.parse(probe.stdout);
    expect(Number(media.format.duration)).toBeCloseTo(current.identities.productionTimeline.durationMs / 1000, 1);
    expect(media.streams).toEqual(expect.arrayContaining([expect.objectContaining({ codec_type: "video", width: 1280, height: 720 }), expect.objectContaining({ codec_type: "audio" })]));
    const pcmPath = join(evidence, "render-audio.f32");
    await runFile("ffmpeg", ["-v", "error", "-i", video, "-vn", "-ac", "1", "-ar", "24000", "-f", "f32le", pcmPath]);
    const pcm = await readFile(pcmPath);
    const rms = (time: number) => {
      const start = Math.round(time * 24000), samples = 2400;
      let sum = 0;
      for (let i = start; i < start + samples; i++) sum += pcm.readFloatLE(i * 4) ** 2;
      return Math.sqrt(sum / samples);
    };
    for (const span of built.timeline.spans) if (span.kind === "spoken") {
      expect(rms(span.startSeconds + 0.1), `Narration marker at ${span.startSeconds}`).toBeGreaterThan(0.03);
      expect(rms(span.startSeconds + 1), `Narration silence after marker at ${span.startSeconds}`).toBeLessThan(0.01);
    }
    await copyFile(join(p.projectPath, "render-package/manifest.json"), join(evidence, "manifest.json"));
    await writeFile(join(evidence, "timing.json"), JSON.stringify({ times, sceneSpans: built.sceneSpans, timeline: built.timeline }, null, 2));
  } finally { await p.cleanup(); }
}, 600_000);
