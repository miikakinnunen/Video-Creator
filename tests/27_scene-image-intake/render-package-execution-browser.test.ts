/** Small real HyperFrames proof for document/CSS/module and sibling-media lowering. */
import { createHash } from "node:crypto";
import { spawn } from "node:child_process";
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { expect, it } from "vitest";
import sharp from "sharp";
import { createHyperframesRenderCommand, createRenderPackageExecutionPreparer, type RenderPackageExecutionInput } from "../../src/index.js";
import { runFile } from "../23_repair-render-package-input-preparation/helpers/persisted-package.js";

const real = process.env.VIDEO_CREATOR_SCENE_IMAGE_RENDER_PROOF === "1" ? it : it.skip;
real("renders nested child CSS/media, sibling image/audio and file-relative modules from a source-bound execution copy", async () => {
  const root = await mkdtemp("/tmp/scene-image-execution-browser-");
  const evidence = await mkdtemp("/tmp/scene-image-execution-browser-evidence-");
  console.info(`Execution adapter browser evidence: ${evidence}`);
  let prepared: Awaited<ReturnType<ReturnType<typeof createRenderPackageExecutionPreparer>["prepare"]>> | undefined;
  try {
    const sourceRoot = join(root, "package");
    await mkdir(join(sourceRoot, "nested/media"), { recursive: true });
    await mkdir(join(sourceRoot, "nested/styles")); await mkdir(join(sourceRoot, "shared"));
    await copyFile(resolve("tests/27_scene-image-intake/fixtures/three-panels.png"), join(sourceRoot, "nested/media/panels.png"));
    await copyFile(resolve("tests/27_scene-image-intake/fixtures/oriented.jpg"), join(sourceRoot, "shared/portrait.jpg"));
    await runFile("ffmpeg", ["-v", "error", "-f", "lavfi", "-i", "sine=frequency=440:duration=1", "-ar", "24000", "-ac", "1", join(sourceRoot, "shared/tone.wav")]);
    const sources: Record<string, string> = {
      "nested/index.html": `<!doctype html><html><head><link rel="stylesheet" href="styles/main.css"></head><body style="margin:0"><div id="root" data-composition-id="path-proof" data-start="0" data-duration="1" data-width="320" data-height="180" style="position:relative;width:320px;height:180px">
        <section id="panel" class="clip panel" data-start="0" data-duration="1" data-track-index="1"></section>
        <img id="portrait" src="../shared/portrait.jpg" style="position:absolute;left:0;top:0;width:90px;height:180px;object-fit:contain;image-orientation:from-image">
        <div id="module-marker" style="position:absolute;left:280px;top:10px;width:30px;height:30px"></div>
        <audio id="audio" class="clip" src="../shared/tone.wav" data-start="0" data-duration="1" data-track-index="10"></audio></div>
        <script type="module">import { color } from '../shared/state.js'; document.getElementById('module-marker').style.backgroundColor = color;</script>
        <script>window.__timelines={"path-proof":{current:0,duration(){return 1},time(value){if(value===undefined)return this.current;this.current=Number(value)||0;return this},seek(value){return this.time(value)},totalTime(value){return this.time(value)},play(){return this},pause(){return this}}}</script></body></html>`,
      "nested/styles/main.css": "html,body{font-family:Arial,sans-serif;width:320px;height:180px;overflow:hidden}.panel{position:absolute;inset:0;background:url('../media/panels.png') center/cover}",
      "shared/state.js": "export { color } from './color.js';",
      "shared/color.js": "export const color = '#ff00ff';"
    };
    for (const [path, text] of Object.entries(sources)) await writeFile(join(sourceRoot, path), text);
    const paths = [...Object.keys(sources), "nested/media/panels.png", "shared/portrait.jpg", "shared/tone.wav"];
    const originals = await Promise.all(paths.map(async path => ({ path, bytes: await readFile(join(sourceRoot, path)) })));
    const attemptDirectory = join(root, "attempt");
    await mkdir(join(attemptDirectory, "workspace"), { recursive: true });
    const hash = (bytes: Uint8Array) => `sha256:${createHash("sha256").update(bytes).digest("hex")}`;
    const input: RenderPackageExecutionInput = { projectId: "proof", packageId: "package", packageVersion: 1, packageHash: hash(Buffer.from("approved-manifest")), approvalId: "approval",
      packageRoot: sourceRoot, entrypoint: "nested/index.html", renderSettings: { entrypoint: "package/nested/index.html", width: 320, height: 180, fps: 24, durationMs: 1000, background: "#000000", audioMixPolicy: "replace" },
      members: originals.map(({ path, bytes }) => ({ path: `package/${path}`, resolvedProjectPath: join(sourceRoot, path), byteSize: bytes.length, contentHash: hash(bytes) })),
      timelineIdentity: { artifactId: "timeline", artifactVersion: 1, artifactHash: hash(Buffer.from("timeline")), durationMs: 1000 } };
    prepared = await createRenderPackageExecutionPreparer().prepare({ package: input, workspace: { attemptDirectory,
      compositionDirectory: join(attemptDirectory, "workspace"), temporaryVideoPath: join(root, "out.mp4") } });
    const command = createHyperframesRenderCommand({ executable: resolve("node_modules/hyperframes/dist/cli.js"), cwd: prepared.cwd, entrypoint: prepared.entrypoint,
      outputPath: join(evidence, "render.mp4"), width: 320, height: 180, fps: 24, durationMs: 1000 });
    await copyFile(join(prepared.cwd, prepared.entrypoint), join(evidence, "execution-entry.html"));
    const result = await new Promise<{ stdout: string; stderr: string }>((resolveRender, reject) => {
      // This small asset-semantics probe uses screenshot capture. The separate
      // guided lifecycle proves the application's unchanged default profile.
      const child = spawn(process.execPath, [command.command, ...command.args, "--low-memory-mode"], { cwd: command.cwd, detached: true });
      let stdout = "", stderr = "";
      child.stdout.on("data", chunk => { stdout += chunk; });
      child.stderr.on("data", chunk => { stderr += chunk; });
      const timer = setTimeout(() => {
        if (child.pid !== undefined) { try { process.kill(-child.pid, "SIGTERM"); } catch { /* Owned group already exited. */ } }
      }, 120_000);
      child.on("error", error => { clearTimeout(timer); reject(error); });
      child.on("close", (code, signal) => {
        clearTimeout(timer);
        if (code === 0) resolveRender({ stdout, stderr });
        else writeFile(join(evidence, "render-failure.log"), stdout + stderr).then(() => reject(new Error(`Render failed: ${code ?? signal}`)), reject);
      });
    });
    await writeFile(join(evidence, "render.log"), result.stdout + result.stderr);
    await runFile("ffmpeg", ["-v", "error", "-ss", "0.5", "-i", join(evidence, "render.mp4"), "-frames:v", "1", join(evidence, "frame.png")]);
    for (const [x, y, expected] of [[200, 100, [20, 190, 70]], [40, 30, [240, 20, 40]], [295, 25, [255, 0, 255]]] as const) {
      const pixel = await sharp(join(evidence, "frame.png")).extract({ left: x, top: y, width: 1, height: 1 }).removeAlpha().raw().toBuffer();
      for (let channel = 0; channel < 3; channel++) expect(Math.abs(pixel[channel] - expected[channel]), `Pixel ${x},${y}`).toBeLessThan(40);
    }
    await runFile("ffmpeg", ["-v", "error", "-i", join(evidence, "render.mp4"), "-vn", "-ac", "1", "-ar", "24000", "-f", "f32le", join(evidence, "audio.f32")]);
    const audio = await readFile(join(evidence, "audio.f32")); let sum = 0;
    for (let i = 2400; i < 4800; i++) sum += audio.readFloatLE(i * 4) ** 2;
    expect(Math.sqrt(sum / 2400)).toBeGreaterThan(0.02);
    for (const { path, bytes } of originals) expect(await readFile(join(sourceRoot, path))).toEqual(bytes);
    await copyFile(prepared.diagnosticsPath, join(evidence, "execution.json"));
    await prepared.cleanup();
    await expect(readFile(join(prepared.cwd, prepared.entrypoint))).rejects.toMatchObject({ code: "ENOENT" });
    expect(await readFile(prepared.diagnosticsPath)).toEqual(await readFile(join(evidence, "execution.json")));
    prepared = undefined;
  } finally { await prepared?.cleanup(); await rm(root, { recursive: true, force: true }); }
}, 180_000);
