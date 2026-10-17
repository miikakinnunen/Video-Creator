import { mkdtemp, readFile, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import * as api from "../../src/index.js";
import { imageFixturePath } from "./fixtures/image-contract-fixtures.js";

describe("bounded static image intake", () => {
  it.each(["png", "jpg", "webp", "oriented.jpg"])("decodes %s from bytes and reports displayed dimensions", async format => {
    const bytes = await readFile(imageFixturePath(format.includes(".") ? format : `three-panels.${format}`));
    const before = Buffer.from(bytes);
    const result = await api.createStaticSceneImageDecoder().inspect(bytes);
    expect(result).toMatchObject({ status: "verified", width: format === "oriented.jpg" ? 48 : 96, height: format === "oriented.jpg" ? 96 : 48, frames: 1 });
    expect(bytes).toEqual(before);
  });

  it.each(["png", "jpg", "webp"])("rejects corrupt %s after signature inspection", async format => {
    const result = await api.createStaticSceneImageDecoder().inspect(await readFile(imageFixturePath(`truncated.${format}`)));
    expect(result).toMatchObject({ status: "rejected", reason: "decode-failed" });
  });

  it("rejects animated WebP and PNG animation control even when a decoder exposes only a default frame", async () => {
    const decoder = api.createStaticSceneImageDecoder();
    expect(await decoder.inspect(await readFile(imageFixturePath("animated.webp")))).toMatchObject({ status: "rejected", reason: "animated" });
    expect(await decoder.inspect(await readFile(imageFixturePath("animated.png")))).toMatchObject({ status: "rejected", reason: "animated" });
  });

  it.each([Buffer.from("<svg/>"), Buffer.from("GIF89a"), Buffer.from("000000186674797069736f6d", "hex"), Buffer.from([0x1a, 0x45, 0xdf, 0xa3])])("rejects unsupported bytes", async bytes => {
    expect(await api.createStaticSceneImageDecoder().inspect(bytes)).toMatchObject({ status: "rejected", reason: "unsupported" });
  });

  it.each([
    [{ maxEncodedBytes: 1 }, "encoded-limit"],
    [{ maxPixels: 96 * 48 - 1 }, "pixel-limit"],
    [{ maxDimension: 95 }, "dimension-limit"]
  ] as const)("enforces configured limits %j", async (limits, reason) => {
    expect(await api.createStaticSceneImageDecoder({ limits }).inspect(await readFile(imageFixturePath("three-panels.png")))).toMatchObject({ status: "rejected", reason });
  });

  it("accepts exact bounds and exposes immutable defaults", async () => {
    const bytes = await readFile(imageFixturePath("three-panels.png"));
    expect(api.defaultSceneImageLimits).toEqual({ maxEncodedBytes: 20 * 1024 * 1024, maxPixels: 40_000_000, maxDimension: 16384, maxFrames: 1 });
    expect(await api.createStaticSceneImageDecoder({ limits: { maxEncodedBytes: bytes.length, maxPixels: 96 * 48, maxDimension: 96 } }).inspect(bytes)).toMatchObject({ status: "verified", mediaType: "image/png" });
  });

  it.each([0, -1, NaN, Infinity, 1.5, Number.MAX_SAFE_INTEGER + 1])("returns actionable invalid configuration for %s", async maxPixels => {
    expect(await api.createStaticSceneImageDecoder({ limits: { maxPixels } }).inspect(Buffer.alloc(0))).toMatchObject({ status: "rejected", reason: "invalid-configuration", message: expect.stringContaining("maxPixels") });
  });

  it("cannot configure animation support", async () => {
    expect(await api.createStaticSceneImageDecoder({ limits: { maxFrames: 2 } }).inspect(Buffer.alloc(0))).toMatchObject({ status: "rejected", reason: "invalid-configuration" });
  });

  it("reports unavailable native decoding with install guidance and no signature-only success", async () => {
    const decoder = api.createStaticSceneImageDecoder({ loadSharp: async () => { throw new Error("native module missing"); } });
    expect(await decoder.inspect(await readFile(imageFixturePath("three-panels.png")))).toMatchObject({ status: "rejected", reason: "decoder-unavailable", message: expect.stringMatching(/npm ci.*sharp/i) });
  });

  it.each([
    [{ maxEncodedBytes: 1 }, undefined, "encoded-limit"],
    [{ maxPixels: 0 }, undefined, "invalid-configuration"],
    [{ maxEncodedBytes: 0 }, undefined, "invalid-configuration"],
    [undefined, async () => { throw new Error("missing decoder"); }, "decoder-unavailable"]
  ] as const)("rejects store failures before creating staged files", async (limits, loadSharp, reason) => {
    const projectPath = await mkdtemp(join(tmpdir(), "image-store-reject-"));
    try {
      const store = api.createLocalSceneImageCandidateStore({ allowedTemporaryRoots: [imageFixturePath(".")], limits, loadSharp });
      expect(await store.prepare({ projectPath, candidate: { kind: "supplied-file", path: imageFixturePath("three-panels.png") } })).toMatchObject({ status: "rejected", issue: { reason } });
      expect(await readdir(projectPath)).toEqual([]);
    } finally { await rm(projectPath, { recursive: true, force: true }); }
  });

  it("stages only decoded images and preserves original oriented bytes", async () => {
    const projectPath = await mkdtemp(join(tmpdir(), "image-decode-store-"));
    try {
      const store = api.createLocalSceneImageCandidateStore({ allowedTemporaryRoots: [imageFixturePath(".")] });
      for (const name of ["truncated.png", "animated.webp"]) {
        expect(await store.prepare({ projectPath, candidate: { kind: "supplied-file", path: imageFixturePath(name) } })).toMatchObject({ status: "rejected" });
      }
      expect(await readdir(projectPath)).toEqual([]);
      const result = await store.prepare({ projectPath, candidate: { kind: "supplied-file", path: imageFixturePath("oriented.jpg") } });
      expect(result.status).toBe("prepared");
      if (result.status !== "prepared") throw new Error("valid oriented image rejected");
      expect(await result.media.promote()).toEqual({ status: "promoted" });
      expect(await readFile(join(projectPath, result.media.reference.path))).toEqual(await readFile(imageFixturePath("oriented.jpg")));
    } finally { await rm(projectPath, { recursive: true, force: true }); }
  });
});
