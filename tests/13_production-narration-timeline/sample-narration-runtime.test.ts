import { execFile } from "node:child_process";
import { readFile } from "node:fs/promises";
import { join, relative, resolve } from "node:path";
import { promisify } from "node:util";

import { describe, expect, it } from "vitest";

const execFileAsync = promisify(execFile);
const sampleRoot = join(process.cwd(), "Projects/path-of-exile-2-return-of-the-ancients-content");

describe("Path of Exile sample production narration", () => {
  it("registers six contained Kokoro WAVs that FFprobe reads with measured nonzero duration", async () => {
    const state = JSON.parse(await readFile(join(sampleRoot, "artifacts/narration/active.json"), "utf8"));
    const manifest = JSON.parse(await readFile(join(sampleRoot, "project.json"), "utf8"));

    expect(state.schemaVersion).toBe(2);
    expect(state.segments).toHaveLength(6);

    for (const segment of state.segments) {
      expect(segment).toEqual(expect.objectContaining({
        status: "generated",
        providerId: "kokoro-local",
        timingQuality: "exact",
        providerMetadata: expect.objectContaining({ id: "kokoro-local" }),
        media: expect.objectContaining({ kind: "verified-audio" })
      }));
      expect(segment.audioArtifactRef).toMatch(/^artifacts\/narration\/audio\/.+\.wav$/u);
      expect(segment.durationSeconds).toBeGreaterThan(0);
      expect(segment.media.durationSeconds).toBe(segment.durationSeconds);

      const absoluteAudioPath = resolve(sampleRoot, segment.audioArtifactRef);
      expect(relative(sampleRoot, absoluteAudioPath)).not.toMatch(/^\.\.(?:\/|$)/u);

      const registration = manifest.artifacts[`narration-audio-${segment.segmentId}`];
      expect(registration).toEqual(expect.objectContaining({
        path: segment.audioArtifactRef,
        type: "narration-audio"
      }));

      const { stdout } = await execFileAsync("ffprobe", [
        "-v", "error",
        "-show_entries", "stream=codec_name,sample_rate,channels",
        "-show_entries", "format=duration",
        "-of", "json",
        absoluteAudioPath
      ]);
      const probe = JSON.parse(stdout);
      expect(probe.streams).toEqual([
        expect.objectContaining({ codec_name: "pcm_s16le", sample_rate: "24000", channels: 1 })
      ]);
      expect(Number(probe.format.duration)).toBeCloseTo(segment.durationSeconds, 3);
      expect(Number(probe.format.duration)).toBeGreaterThan(0);
    }
  });
});
