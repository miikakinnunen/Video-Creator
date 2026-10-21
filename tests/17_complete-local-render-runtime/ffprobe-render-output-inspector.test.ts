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

  it.each([
    { name: "the double-slit render's AAC rounding tail", video: 379.7, duration: 379.734, packet: "0.021333", status: "passed" },
    { name: "a substantial overrun", video: 379.7, duration: 380, packet: "0.021333", status: "failed" },
    { name: "extra video duration", video: 379.734, duration: 379.734, packet: "0.021333", status: "failed" },
    { name: "a shortened output", video: 379.64, duration: 379.64, packet: "0.021333", status: "failed" },
    { name: "missing packet duration", video: 379.7, duration: 379.734, packet: undefined, status: "failed" },
    { name: "invalid packet duration", video: 379.7, duration: 379.734, packet: "NaN", status: "failed" },
    { name: "an oversized packet", video: 379.7, duration: 379.9, packet: "1", status: "failed" },
    { name: "a failed packet probe", video: 379.7, duration: 379.734, packet: "0.021333", exitCode: 1, status: "failed" },
    { name: "malformed packet metadata", video: 379.7, duration: 379.734, packet: "0.021333", malformed: true, status: "failed" },
    { name: "an unsupported audio codec", video: 379.7, duration: 379.734, packet: "0.021333", codec: "opus", status: "failed" },
    { name: "missing frame rate evidence", video: 379.7, duration: 379.734, packet: "0.021333", fps: 0, status: "failed" }
  ])("checks $name without relaxing shortfall or video integrity", async (example) => {
    const fixture = await outputFixture("rendered bytes");
    const inspector = createFfprobeRenderOutputInspector({
      executable: "ffprobe",
      resolveProjectPath: async () => fixture.projectPath,
      run: async (input) => input.args.includes("-select_streams")
        ? {
          exitCode: example.exitCode ?? 0,
          stdout: example.malformed ? "not-json" : JSON.stringify({ packets: [{ duration_time: example.packet }] }),
          stderr: ""
        }
        : probe({
          streams: [
            { index: 0, codec_type: "video", codec_name: "h264", duration: String(example.video) },
            { index: 1, codec_type: "audio", codec_name: example.codec ?? "aac", duration: String(example.duration - 0.001) }
          ],
          format: { duration: String(example.duration) }
        })
    });

    const result = await inspector.inspect({
      projectId: "project", attemptId: "attempt-1", temporaryVideoPath: fixture.videoPath,
      expectedDurationSeconds: 379.691, toleranceSeconds: 1 / 30,
      ...(example.fps === 0 ? {} : { fps: 30 })
    });
    expect(result.status).toBe(example.status);
    if (result.status === "passed") {
      expect(result.inspection?.measuredDurationSeconds).toBe(379.734);
      expect(result.inspection?.toleranceSeconds).toBeCloseTo(1 / 30 + 0.021333 + 0.001);
    }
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
