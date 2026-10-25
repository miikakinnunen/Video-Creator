import { afterEach, describe, expect, it } from "vitest";
import {
  mkdtemp,
  mkdir,
  readFile,
  writeFile,
  rm,
  symlink,
  readdir,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { createHash } from "node:crypto";
import { createPacingMediaAdapter, planScenePacing } from "../../src/index.js";
import { createPacingFixture } from "./fixtures/pacing-fixtures.js";

const roots: string[] = [];
afterEach(async () => {
  await Promise.all(
    roots.splice(0).map((p) => rm(p, { recursive: true, force: true })),
  );
});
const hash = (b: Buffer) =>
  `sha256:${createHash("sha256").update(b).digest("hex")}`;
export function wav(pcm: Buffer, sampleRate: number, channels: number) {
  const h = Buffer.alloc(44);
  h.write("RIFF");
  h.writeUInt32LE(36 + pcm.length, 4);
  h.write("WAVEfmt ", 8);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(channels, 22);
  h.writeUInt32LE(sampleRate, 24);
  h.writeUInt32LE(sampleRate * channels * 2, 28);
  h.writeUInt16LE(channels * 2, 32);
  h.writeUInt16LE(16, 34);
  h.write("data", 36);
  h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}
async function setup(sampleRate = 48000, channels = 2) {
  const root = await mkdtemp(join(tmpdir(), "pacing-media-"));
  roots.push(root);
  const f = createPacingFixture({ sampleRate, channels });
  const bytes = wav(f.pcm, sampleRate, channels);
  const inputAudioHash = hash(bytes);
  const segment = {
    ...f.inputs.narration.segments[0],
    sampleRate,
    channels,
    inputAudioHash,
  };
  const path = join(root, segment.audioArtifactRef);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, bytes);
  const inputs = {
    ...f.inputs,
    narration: { ...f.inputs.narration, segments: [segment] },
    speechTiming: {
      ...f.inputs.speechTiming,
      segments: [
        {
          ...f.inputs.speechTiming.segments[0],
          inputAudioHash,
          phrases: f.phrases,
        },
      ],
    },
  };
  const adapter = createPacingMediaAdapter({ projectPath: root });
  const planned = await planScenePacing({ inputs, pcmReader: adapter });
  expect(planned.status).toBe("planned");
  if (planned.status !== "planned") throw new Error(JSON.stringify(planned));
  return {
    ...f,
    root,
    bytes,
    path,
    segment,
    inputs,
    adapter,
    plan: planned.plan,
  };
}
describe("production immutable pacing media adapter", () => {
  it.each([
    [24000, 1],
    [44100, 2],
    [48000, 2],
  ])(
    "reads and materializes exact %i Hz / %i channel samples with real probing",
    async (rate, channels) => {
      const f = await setup(rate, channels);
      const read = await f.adapter.readFrames({
        ...f.segment,
        startFrame: 1,
        endFrame: 11,
      });
      expect(read.status).toBe("read");
      if (read.status === "read") {
        expect([...read.samples]).toEqual(
          Array.from(
            { length: 10 * channels },
            (_, i) => f.pcm.readInt16LE((channels + i) * 2) / 32768,
          ),
        );
      }
      const result = await f.adapter.materialize({ plan: f.plan });
      expect(result.status).toBe("materialized");
      if (result.status !== "materialized")
        throw new Error(JSON.stringify(result));
      const restored: Buffer[] = [];
      const scheduled: Buffer[] = [];
      for (const range of result.plan.sourceRanges) {
        const media = range.derivedMedia!;
        const bytes = await readFile(join(f.root, media.artifactRef));
        expect(hash(bytes)).toBe(media.hash);
        expect(media.frameCount).toBe(
          range.sourceEndFrame - range.sourceStartFrame,
        );
        expect(bytes.readUInt32LE(24)).toBe(rate);
        expect(bytes.readUInt16LE(22)).toBe(channels);
        restored.push(bytes.subarray(44));
        scheduled.push(bytes.subarray(44));
        const silence = result.plan.insertedSilences.find(
          (s) => s.afterRangeId === range.rangeId,
        );
        if (silence)
          scheduled.push(Buffer.alloc(silence.frameCount * channels * 2));
      }
      expect(Buffer.concat(restored)).toEqual(f.pcm);
      const actual = Buffer.concat(scheduled);
      const from = 2 * rate * channels * 2;
      const to = 3 * rate * channels * 2;
      expect(actual.subarray(from, to).every((b) => b === 0)).toBe(true);
      expect(actual.length / (rate * channels * 2)).toBeCloseTo(5, 8);
      expect(await readFile(f.path)).toEqual(f.bytes);
      expect(await f.adapter.materialize({ plan: f.plan })).toEqual(result);
    },
    15_000,
  );
  it("rejects changed source identity and leaves source bytes untouched", async () => {
    const f = await setup();
    const changed = Buffer.from(f.bytes);
    changed[50] ^= 1;
    await writeFile(f.path, changed);
    const result = await f.adapter.materialize({ plan: f.plan });
    expect(result).toMatchObject({
      status: "blocked",
      issues: [
        { code: "pacing-media-invalid", segmentId: f.segment.segmentId },
      ],
    });
    expect(await readFile(f.path)).toEqual(changed);
  });
  it("rejects missing media, format mismatch, invalid frames and escaped symlinks", async () => {
    const f = await setup();
    for (const change of [
      { audioArtifactRef: "missing.wav" },
      { channels: 1 },
      { sampleRate: 24000 },
      { startFrame: -1 },
      { endFrame: f.frameCount + 1 },
    ]) {
      expect(
        (
          await f.adapter.readFrames({
            ...f.segment,
            startFrame: 0,
            endFrame: 10,
            ...change,
          })
        ).status,
      ).toBe("unavailable");
    }
    const outside = await mkdtemp(join(tmpdir(), "pacing-outside-"));
    roots.push(outside);
    await writeFile(join(outside, "source.wav"), f.bytes);
    await symlink(join(outside, "source.wav"), join(f.root, "escape.wav"));
    expect(
      (
        await f.adapter.readFrames({
          ...f.segment,
          audioArtifactRef: "escape.wav",
          startFrame: 0,
          endFrame: 10,
        })
      ).status,
    ).toBe("unavailable");
  });
  it("requires independent chunk inspection to agree with exact samples", async () => {
    const f = await setup();
    const adapter = createPacingMediaAdapter({
      projectPath: f.root,
      probe: async () => ({
        status: "probed",
        container: "wav",
        codec: "pcm_s16le",
        sampleRate: 123,
        channels: 2,
        byteSize: 10,
        durationSeconds: 1,
      }),
    });
    expect(await adapter.materialize({ plan: f.plan })).toMatchObject({
      status: "blocked",
      issues: [
        {
          code: "pacing-media-invalid",
          message: expect.stringMatching(/FFprobe/),
        },
      ],
    });
  });
  it("rejects malformed or compressed source WAV even with a matching byte hash", async () => {
    const f = await setup();
    const broken = Buffer.from(f.bytes);
    broken.writeUInt16LE(3, 20);
    await writeFile(f.path, broken);
    expect(
      await f.adapter.readFrames({
        ...f.segment,
        inputAudioHash: hash(broken),
        startFrame: 0,
        endFrame: 10,
      }),
    ).toMatchObject({
      status: "unavailable",
      message: expect.stringMatching(/16-bit/),
    });
  });
  it("returns tool-specific recovery when FFprobe is missing", async () => {
    const f = await setup();
    const adapter = createPacingMediaAdapter({
      projectPath: f.root,
      ffprobeExecutable: "/missing/pacing-ffprobe",
    });
    const result = await adapter.materialize({ plan: f.plan });
    expect(result).toMatchObject({
      status: "blocked",
      issues: [
        {
          code: "pacing-tool-unavailable",
          message: expect.stringMatching(/FFprobe.*install/i),
        },
      ],
    });
  });
  it("rejects a corrupted content-addressed chunk rather than overwriting immutable history", async () => {
    const f = await setup();
    const result = await f.adapter.materialize({ plan: f.plan });
    if (result.status !== "materialized")
      throw new Error(JSON.stringify(result));
    const path = join(
      f.root,
      result.plan.sourceRanges[0].derivedMedia!.artifactRef,
    );
    await writeFile(path, "corrupt");
    expect(await f.adapter.materialize({ plan: f.plan })).toMatchObject({
      status: "blocked",
      issues: [{ code: "pacing-media-invalid" }],
    });
    expect(await readFile(path, "utf8")).toBe("corrupt");
  });
  it("does not create directories through an escaped storage symlink", async () => {
    const f = await setup();
    const outside = await mkdtemp(join(tmpdir(), "pacing-store-outside-"));
    roots.push(outside);
    await symlink(outside, join(f.root, "artifacts/production-timeline"));
    expect(await f.adapter.materialize({ plan: f.plan })).toMatchObject({
      status: "blocked",
    });
    expect(await readdir(outside)).toEqual([]);
  });
  it("returns actionable storage failure without registering or changing sources", async () => {
    const f = await setup();
    await mkdir(join(f.root, "artifacts/production-timeline"), {
      recursive: true,
    });
    await writeFile(
      join(f.root, "artifacts/production-timeline/media"),
      "occupied",
    );
    const result = await f.adapter.materialize({ plan: f.plan });
    expect(result).toMatchObject({
      status: "blocked",
      issues: [
        {
          code: "pacing-storage-failed",
          message: expect.stringMatching(/writable|storage/i),
        },
      ],
    });
    expect(await readFile(f.path)).toEqual(f.bytes);
  });
});
