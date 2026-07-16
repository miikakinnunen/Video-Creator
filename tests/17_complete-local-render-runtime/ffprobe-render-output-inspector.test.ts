import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it, onTestFinished } from "vitest";

import { createFfprobeRenderOutputInspector } from "../../src/index.js";

type ProbeResult = { readonly exitCode: number; readonly stdout: string; readonly stderr: string };

describe("FFprobe render output inspector", () => {
  it("records video, audio, subtitle, size, and duration evidence for valid output", async () => {
    const fixture = await outputFixture("rendered bytes");
    const commands: unknown[] = [];
    const inspector = createFfprobeRenderOutputInspector({
      executable: "/usr/bin/ffprobe",
      resolveProjectPath: async () => fixture.projectPath,
      run: async (input) => {
        commands.push(input);
        return probe({
          streams: [
            { index: 0, codec_type: "video", codec_name: "h264", duration: "2.02" },
            { index: 1, codec_type: "audio", codec_name: "aac", duration: "2.01" },
            { index: 2, codec_type: "subtitle", codec_name: "mov_text" }
          ],
          format: { duration: "2.02", size: "14" }
        });
      }
    });

    await expect(inspector.inspect({
      projectId: "project",
      attemptId: "attempt-1",
      temporaryVideoPath: fixture.videoPath,
      expectedDurationSeconds: 2,
      toleranceSeconds: 0.05
    })).resolves.toEqual({
      status: "passed",
      sizeBytes: 14,
      durationSeconds: 2.02,
      inspection: {
        sizeBytes: 14,
        measuredDurationSeconds: 2.02,
        expectedDurationSeconds: 2,
        toleranceSeconds: 0.05,
        streams: [
          { index: 0, type: "video", codecName: "h264", durationSeconds: 2.02 },
          { index: 1, type: "audio", codecName: "aac", durationSeconds: 2.01 },
          { index: 2, type: "subtitle", codecName: "mov_text" }
        ]
      }
    });
    expect(commands).toEqual([{
      command: "/usr/bin/ffprobe",
      args: [
        "-v", "error",
        "-show_entries", "stream=index,codec_type,codec_name,duration:format=duration,size",
        "-of", "json",
        fixture.videoPath
      ]
    }]);
  });

  it.each([
    ["unreadable", undefined, probe({ streams: [], format: {} })],
    ["empty", "", probe({ streams: [], format: {} })],
    ["malformed", "bytes", { exitCode: 0, stdout: "not-json", stderr: "" }],
    ["silent", "bytes", probe({ streams: [{ index: 0, codec_type: "video" }], format: { duration: "2" } })],
    ["video-less", "bytes", probe({ streams: [{ index: 0, codec_type: "audio" }], format: { duration: "2" } })],
    ["duration-drifted", "bytes", probe({
      streams: [{ index: 0, codec_type: "video" }, { index: 1, codec_type: "audio" }],
      format: { duration: "2.2" }
    })]
  ])("blocks %s temporary output without promotion-ready evidence", async (_case, contents, result) => {
    const fixture = await outputFixture(contents);
    const inspector = createFfprobeRenderOutputInspector({
      executable: "ffprobe",
      resolveProjectPath: async () => fixture.projectPath,
      run: async () => result
    });

    await expect(inspector.inspect({
      projectId: "project",
      attemptId: "attempt-1",
      temporaryVideoPath: fixture.videoPath,
      expectedDurationSeconds: 2,
      toleranceSeconds: 0.05
    })).resolves.toMatchObject({
      status: "failed",
      issues: [expect.objectContaining({ code: "output-integrity-failed", severity: "blocking" })]
    });
  });

  it("returns expected, actual, and tolerance evidence for duration drift", async () => {
    const fixture = await outputFixture("bytes");
    const inspector = createFfprobeRenderOutputInspector({
      executable: "ffprobe",
      resolveProjectPath: async () => fixture.projectPath,
      run: async () => probe({
        streams: [{ index: 0, codec_type: "video" }, { index: 1, codec_type: "audio" }],
        format: { duration: "3" }
      })
    });

    await expect(inspector.inspect({
      projectId: "project",
      attemptId: "attempt-1",
      temporaryVideoPath: fixture.videoPath,
      expectedDurationSeconds: 2,
      toleranceSeconds: 0.05
    })).resolves.toMatchObject({
      status: "failed",
      issues: [{
        code: "output-integrity-failed",
        expectedDurationSeconds: 2,
        actualDurationSeconds: 3,
        toleranceSeconds: 0.05
      }]
    });
  });
});

async function outputFixture(contents: string | undefined) {
  const projectPath = await mkdtemp(join(tmpdir(), "video-creator-output-inspection-"));
  onTestFinished(() => rm(projectPath, { recursive: true, force: true }));
  const videoPath = join(projectPath, "artifacts/render/attempts/attempt-1/temporary/render.mp4");
  if (contents !== undefined) {
    await mkdir(join(videoPath, ".."), { recursive: true });
    await writeFile(videoPath, contents);
  }
  return { projectPath, videoPath };
}

function probe(value: unknown): ProbeResult {
  return { exitCode: 0, stdout: JSON.stringify(value), stderr: "" };
}
