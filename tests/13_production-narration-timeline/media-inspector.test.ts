/**
 * Verifies narration media inspection and promotion through public boundaries.
 * It uses fake FFprobe output and disposable files, not a real codec process.
 */
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import {
  createFfprobeMediaInspector,
  createFfprobeMediaProbe,
  createKokoroMediaPromotionBoundary
} from "../../src/narration/media-inspector.js";

describe("narration media inspector", () => {
  it("accepts a readable contained WAV only from independently probed media properties", async () => {
    const allowedRoot = await mkdtemp(join(tmpdir(), "video-creator-media-inspector-"));
    const filePath = join(allowedRoot, "segment.wav");
    await writeFile(filePath, Buffer.from([1, 2, 3, 4]));

    try {
      const inspector = createFfprobeMediaInspector({
        probe: async () => ({
          status: "probed",
          container: "wav",
          codec: "pcm_s16le",
          sampleRate: 24_000,
          channels: 1,
          byteSize: 4,
          durationSeconds: 2.4
        })
      });

      await expect(inspector.inspect({ filePath, allowedRoot })).resolves.toEqual({
        status: "verified",
        media: {
          container: "wav",
          codec: "pcm_s16le",
          sampleRate: 24_000,
          channels: 1,
          byteSize: 4,
          durationSeconds: 2.4
        }
      });
    } finally {
      await rm(allowedRoot, { recursive: true, force: true });
    }
  });

  it.each([
    ["container", { container: "mp3" }, "media-container-unsupported"],
    ["codec", { codec: "mp3" }, "media-codec-unsupported"],
    ["sample rate", { sampleRate: 44_100 }, "media-sample-rate-unsupported"],
    ["channels", { channels: 2 }, "media-channel-count-unsupported"],
    ["byte size", { byteSize: 99 }, "media-byte-size-mismatch"],
    ["duration", { durationSeconds: 0 }, "media-duration-invalid"]
  ] as const)("rejects unsupported %s from FFprobe", async (_name, override, code) => {
    const allowedRoot = await mkdtemp(join(tmpdir(), "video-creator-media-invalid-"));
    const filePath = join(allowedRoot, "segment.wav");
    await writeFile(filePath, Buffer.from([1, 2, 3, 4]));

    try {
      const inspector = createFfprobeMediaInspector({
        probe: async () => ({
          status: "probed",
          container: "wav",
          codec: "pcm_s16le",
          sampleRate: 24_000,
          channels: 1,
          byteSize: 4,
          durationSeconds: 2.4,
          ...override
        })
      });

      await expect(inspector.inspect({ filePath, allowedRoot })).resolves.toMatchObject({
        status: "rejected",
        issue: { code }
      });
    } finally {
      await rm(allowedRoot, { recursive: true, force: true });
    }
  });

  it("rejects escaped, empty, and non-file provider output before probing", async () => {
    const parent = await mkdtemp(join(tmpdir(), "video-creator-media-paths-"));
    const allowedRoot = join(parent, "allowed");
    await mkdir(join(allowedRoot, "directory-output"), { recursive: true });
    await writeFile(join(allowedRoot, "empty.wav"), "");
    const escaped = join(parent, "escaped.wav");
    await writeFile(escaped, "not audio");
    const inspector = createFfprobeMediaInspector({
      probe: async () => ({
        status: "probed",
        container: "wav",
        codec: "pcm_s16le",
        sampleRate: 24_000,
        channels: 1,
        byteSize: 4096,
        durationSeconds: 1
      })
    });

    try {
      await expect(inspector.inspect({ filePath: escaped, allowedRoot })).resolves.toMatchObject({
        issue: { code: "media-path-escaped" }
      });
      await expect(inspector.inspect({ filePath: join(allowedRoot, "empty.wav"), allowedRoot })).resolves.toMatchObject({
        issue: { code: "media-empty" }
      });
      await expect(
        inspector.inspect({ filePath: join(allowedRoot, "directory-output"), allowedRoot })
      ).resolves.toMatchObject({ issue: { code: "media-unreadable" } });
    } finally {
      await rm(parent, { recursive: true, force: true });
    }
  });

  it("parses FFprobe JSON and atomically promotes only verified audio", async () => {
    const root = await mkdtemp(join(tmpdir(), "video-creator-media-promotion-"));
    const temporaryDirectory = join(root, "worker");
    const projectPath = join(root, "project");
    await mkdir(temporaryDirectory, { recursive: true });
    const temporaryAudioPath = join(temporaryDirectory, "segment.wav");
    await writeFile(temporaryAudioPath, Buffer.from([1, 2, 3, 4]));
    const probe = createFfprobeMediaProbe({
      run: async () => ({
        status: "exited",
        exitCode: 0,
        stdout: JSON.stringify({
          streams: [{ codec_name: "pcm_s16le", sample_rate: "24000", channels: 1 }],
          format: { format_name: "wav", duration: "2.4", size: "4" }
        }),
        stderr: ""
      })
    });
    const inspector = createFfprobeMediaInspector({ probe });
    const promotion = createKokoroMediaPromotionBoundary({ inspector, createId: () => "promotion-1" });

    try {
      const result = await promotion.inspectAndPromote({
        projectPath,
        segmentId: "script-hook",
        temporaryDirectory,
        temporaryAudioPath,
        provider: { id: "kokoro-local", version: "0.5.0", model: "kokoro-v1.0.int8", voice: "af_heart", speed: 1 }
      });

      expect(result).toMatchObject({
        status: "promoted",
        audioArtifactRef: "artifacts/narration/audio/script-hook.wav",
        durationSeconds: 2.4,
        timingQuality: "exact"
      });
      await expect(readFile(join(projectPath, "artifacts/narration/audio/script-hook.wav"))).resolves.toEqual(
        Buffer.from([1, 2, 3, 4])
      );
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });
});
