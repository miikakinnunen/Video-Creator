import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it, onTestFinished } from "vitest";

import {
  createHyperframesRenderCommand,
  createProductionRenderToolAdapters
} from "../../src/index.js";

interface ToolCommandInput {
  readonly command: string;
  readonly args: readonly string[];
}

describe("production render tool adapters", () => {
  it("reports repository HyperFrames, browser, FFmpeg, FFprobe, and disk evidence", async () => {
    const repositoryRoot = await createRepositoryWithHyperframes();
    onTestFinished(() => rm(repositoryRoot, { recursive: true, force: true }));
    const projectPath = join(repositoryRoot, "workspace/project");
    const browserPath = "/opt/google/chrome";
    const commands: ToolCommandInput[] = [];
    const adapters = createProductionRenderToolAdapters({
      repositoryRoot,
      resolveProjectPath: async () => projectPath,
      managedBrowserCommand: { command: join(repositoryRoot, "node_modules/hyperframes/dist/cli.js"), args: ["browser", "path"] },
      browserCandidates: () => ["/missing/chrome"],
      pathExists: async (path) => path === browserPath,
      run: async (input) => {
        commands.push(input);
        const version = input.args[0] === "browser"
          ? browserPath
          : input.command.endsWith("dist/cli.js")
          ? "hyperframes 0.7.26"
          : input.command === browserPath
            ? "Google Chrome 126.0.0"
            : input.command === "ffmpeg"
              ? "ffmpeg version 7.1"
              : "ffprobe version 7.1";
        return { exitCode: 0, stdout: version, stderr: "" };
      },
      availableDiskBytes: async () => 12_000,
      minimumDiskBytes: 10_000
    });

    await expect(adapters.hyperframes.check({ projectId: "project" })).resolves.toMatchObject({
      status: "available",
      availability: {
        tool: "hyperframes",
        status: "available",
        version: "0.7.26",
        resolvedPath: join(repositoryRoot, "node_modules/hyperframes/dist/cli.js")
      }
    });
    await expect(adapters.browser.check({ projectId: "project" })).resolves.toMatchObject({
      status: "available",
      availability: { tool: "hyperframes-browser", version: "126.0.0", resolvedPath: browserPath }
    });
    await expect(adapters.ffmpeg.check({ projectId: "project" })).resolves.toMatchObject({
      status: "available",
      availability: { tool: "ffmpeg", version: "7.1", resolvedPath: "ffmpeg" }
    });
    await expect(adapters.ffprobe.check({ projectId: "project" })).resolves.toMatchObject({
      status: "available",
      availability: { tool: "ffprobe", version: "7.1", resolvedPath: "ffprobe" }
    });
    await expect(adapters.disk.check({ projectId: "project" })).resolves.toMatchObject({
      status: "available",
      availability: { tool: "disk", availableBytes: 12_000, requiredBytes: 10_000 }
    });
    expect(commands).toEqual(expect.arrayContaining([
      { command: join(repositoryRoot, "node_modules/hyperframes/dist/cli.js"), args: ["--version"] },
      { command: join(repositoryRoot, "node_modules/hyperframes/dist/cli.js"), args: ["browser", "path"] },
      { command: browserPath, args: ["--version"] },
      { command: "ffmpeg", args: ["-version"] },
      { command: "ffprobe", args: ["-version"] }
    ]));
  });

  it("does not fall back to a global HyperFrames command and reports actionable missing prerequisites", async () => {
    const repositoryRoot = await mkdtemp(join(tmpdir(), "video-creator-render-tools-missing-"));
    onTestFinished(() => rm(repositoryRoot, { recursive: true, force: true }));
    const commands: ToolCommandInput[] = [];
    const adapters = createProductionRenderToolAdapters({
      repositoryRoot,
      resolveProjectPath: async () => join(repositoryRoot, "workspace/project"),
      browserCandidates: () => ["/missing/chrome"],
      pathExists: async () => false,
      run: async (input) => {
        commands.push(input);
        return { exitCode: 127, stdout: "", stderr: "not found" };
      },
      availableDiskBytes: async () => 999,
      minimumDiskBytes: 1_000
    });

    await expect(adapters.hyperframes.check({ projectId: "project" })).resolves.toMatchObject({
      status: "unavailable",
      issue: { code: "tool-unavailable", tool: "hyperframes", message: expect.stringContaining("npm install") }
    });
    expect(commands).not.toContainEqual(expect.objectContaining({ command: "hyperframes" }));
    await expect(adapters.browser.check({ projectId: "project" })).resolves.toMatchObject({
      status: "unavailable",
      issue: { code: "browser-unavailable", message: expect.stringMatching(/Chrome|browser/) }
    });
    await expect(adapters.ffmpeg.check({ projectId: "project" })).resolves.toMatchObject({
      status: "unavailable",
      issue: { code: "ffmpeg-unavailable", message: expect.stringContaining("FFmpeg") }
    });
    await expect(adapters.ffprobe.check({ projectId: "project" })).resolves.toMatchObject({
      status: "unavailable",
      issue: { code: "ffprobe-unavailable", message: expect.stringContaining("FFprobe") }
    });
    await expect(adapters.disk.check({ projectId: "project" })).resolves.toMatchObject({
      status: "unavailable",
      issue: { code: "insufficient-disk-space", expectedIdentity: "1000", actualIdentity: "999" }
    });
  });

  it("maps rejected binary and disk probes to actionable unavailable state", async () => {
    const repositoryRoot = await mkdtemp(join(tmpdir(), "video-creator-render-tools-rejected-"));
    onTestFinished(() => rm(repositoryRoot, { recursive: true, force: true }));
    const adapters = createProductionRenderToolAdapters({
      repositoryRoot,
      resolveProjectPath: async () => repositoryRoot,
      browserCandidates: () => ["/configured/chrome"],
      pathExists: async () => true,
      run: async () => { throw new Error("ENOENT"); },
      availableDiskBytes: async () => { throw new Error("EACCES"); },
      minimumDiskBytes: 1_000
    });

    await expect(adapters.browser.check({ projectId: "project" })).resolves.toMatchObject({
      status: "unavailable",
      issue: { code: "browser-unavailable" }
    });
    await expect(adapters.ffmpeg.check({ projectId: "project" })).resolves.toMatchObject({
      status: "unavailable",
      issue: { code: "ffmpeg-unavailable" }
    });
    await expect(adapters.ffprobe.check({ projectId: "project" })).resolves.toMatchObject({
      status: "unavailable",
      issue: { code: "ffprobe-unavailable" }
    });
    await expect(adapters.disk.check({ projectId: "project" })).resolves.toMatchObject({
      status: "unavailable",
      issue: { code: "insufficient-disk-space" }
    });
  });

  it("constructs a non-interpolated HyperFrames argument vector", () => {
    const command = createHyperframesRenderCommand({
      executable: "/repo/node_modules/hyperframes/dist/cli.js",
      entrypoint: "composition/scene with spaces;touch-pwned.html",
      outputPath: "attempt/output $(touch-pwned).mp4",
      cwd: "/workspace/render-package",
      width: 1920,
      height: 1080,
      fps: 30,
      durationMs: 2_000
    });

    expect(command).toEqual({
      command: "/repo/node_modules/hyperframes/dist/cli.js",
      args: [
        "render",
        "--composition",
        "composition/scene with spaces;touch-pwned.html",
        "--output",
        "attempt/output $(touch-pwned).mp4",
        "--fps",
        "30"
      ],
      cwd: "/workspace/render-package"
    });
  });
});

async function createRepositoryWithHyperframes(): Promise<string> {
  const repositoryRoot = await mkdtemp(join(tmpdir(), "video-creator-render-tools-"));
  const packageRoot = join(repositoryRoot, "node_modules/hyperframes");
  await mkdir(join(packageRoot, "dist"), { recursive: true });
  await writeFile(join(packageRoot, "package.json"), JSON.stringify({
    name: "hyperframes",
    version: "0.7.26",
    bin: { hyperframes: "./dist/cli.js" }
  }));
  await writeFile(join(packageRoot, "dist/cli.js"), "#!/usr/bin/env node\n");
  return repositoryRoot;
}
