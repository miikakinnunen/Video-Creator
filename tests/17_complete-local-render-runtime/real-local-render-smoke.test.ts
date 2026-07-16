import { execFile } from "node:child_process";
import { access, mkdtemp, rm, statfs, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it, onTestFinished } from "vitest";

import {
  createFfprobeRenderOutputInspector,
  createHyperframesRenderCommand,
  createNodeRenderExecutionAdapters,
  createProductionRenderToolAdapters
} from "../../src/index.js";

const realSmoke = process.env.VIDEO_CREATOR_REAL_RENDER_SMOKE === "1" ? it : it.skip;

describe("real local render smoke", () => {
  realSmoke("renders repository-pinned HyperFrames output with technical video/audio/duration integrity", async () => {
    const repositoryRoot = process.cwd();
    const projectPath = await mkdtemp(join(tmpdir(), "video-creator-real-render-smoke-"));
    onTestFinished(() => rm(projectPath, { recursive: true, force: true }));
    const entrypoint = join(projectPath, "index.html");
    const audioPath = join(projectPath, "tone.wav");
    const outputPath = join(projectPath, "render.mp4");
    await runFile("ffmpeg", [
      "-y", "-f", "lavfi", "-i", "sine=frequency=440:duration=1",
      "-ar", "48000", "-ac", "1", audioPath
    ]).then(requireSuccess("FFmpeg smoke audio generation"));
    await writeFile(entrypoint, smokeCompositionHtml());

    const hyperframesExecutable = join(repositoryRoot, "node_modules/hyperframes/dist/cli.js");
    const tools = createProductionRenderToolAdapters({
      repositoryRoot,
      resolveProjectPath: async () => projectPath,
      managedBrowserCommand: { command: hyperframesExecutable, args: ["browser", "path"] },
      browserCandidates: () => [],
      pathExists: async (path) => {
        try { await access(path); return true; } catch { return false; }
      },
      run: (input) => runFile(input.command, input.args),
      availableDiskBytes: async (path) => {
        const details = await statfs(path);
        return details.bavail * details.bsize;
      },
      minimumDiskBytes: 10_000_000
    });
    for (const checker of [tools.hyperframes, tools.browser, tools.ffmpeg, tools.ffprobe, tools.disk]) {
      await expect(checker.check({ projectId: "real-render-smoke" })).resolves.toMatchObject({ status: "available" });
    }

    const execution = createNodeRenderExecutionAdapters({
      ownerId: "real-render-smoke",
      processId: process.pid,
      now: () => new Date().toISOString(),
      resolveProjectPath: async () => projectPath
    });
    const command = createHyperframesRenderCommand({
      executable: hyperframesExecutable,
      entrypoint: "index.html",
      outputPath,
      cwd: projectPath,
      width: 320,
      height: 180,
      fps: 24,
      durationMs: 1_000
    });
    const rendered = await execution.commandExecutor.run(command);
    expect(rendered.exitCode, rendered.stderr || rendered.stdout).toBe(0);

    const inspector = createFfprobeRenderOutputInspector({
      executable: "ffprobe",
      resolveProjectPath: async () => projectPath,
      run: (input) => runFile(input.command, input.args)
    });
    await expect(inspector.inspect({
      projectId: "real-render-smoke",
      attemptId: "real-render-smoke-attempt",
      temporaryVideoPath: outputPath,
      expectedDurationSeconds: 1,
      toleranceSeconds: 0.15
    })).resolves.toMatchObject({
      status: "passed",
      inspection: {
        measuredDurationSeconds: expect.closeTo(1, 1),
        streams: expect.arrayContaining([
          expect.objectContaining({ type: "video" }),
          expect.objectContaining({ type: "audio" })
        ])
      }
    });
  }, 120_000);
});

function runFile(command: string, args: readonly string[]): Promise<{ exitCode: number; stdout: string; stderr: string }> {
  return new Promise((resolveResult) => {
    execFile(command, [...args], { encoding: "utf8", maxBuffer: 10_000_000 }, (error, stdout, stderr) => {
      resolveResult({ exitCode: error === null ? 0 : typeof error.code === "number" ? error.code : 1, stdout, stderr });
    });
  });
}

function requireSuccess(label: string) {
  return (result: { exitCode: number; stdout: string; stderr: string }) => {
    if (result.exitCode !== 0) throw new Error(`${label} failed: ${result.stderr || result.stdout}`);
  };
}

function smokeCompositionHtml(): string {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=320, height=180" />
    <title>Video Creator technical render smoke</title>
    <style>
      html, body { margin: 0; width: 320px; height: 180px; overflow: hidden; background: #10131a; }
      #smoke-root { position: relative; width: 320px; height: 180px; overflow: hidden; }
      #smoke-fill { position: absolute; inset: 0; display: grid; place-items: center; background: #10131a; color: #f4f7fb; font: 700 22px system-ui, sans-serif; }
    </style>
  </head>
  <body>
    <div id="smoke-root" data-composition-id="technical-smoke" data-width="320" data-height="180" data-duration="1">
      <section id="smoke-fill" class="clip" data-start="0" data-duration="1" data-track-index="1">Technical render smoke</section>
      <audio id="smoke-audio" class="clip" src="./tone.wav" data-start="0" data-duration="1" data-track-index="10" data-volume="0.2"></audio>
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      const timeline = {
        current: 0,
        duration() { return 1; },
        time(value) { if (value === undefined) return this.current; this.current = Number(value) || 0; return this; },
        seek(value) { this.current = Number(value) || 0; return this; },
        totalTime(value) { if (value === undefined) return this.current; this.current = Number(value) || 0; return this; },
        play() { return this; },
        pause() { return this; }
      };
      window.__timelines["technical-smoke"] = timeline;
    </script>
  </body>
</html>\n`;
}
