import { createHash } from "node:crypto";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import {
  createLocalVisualMediaCandidateStore,
  hashArtifactSet,
  hashVisualMaterialization,
  serializeVisualMaterialization,
  validateArtifactSet,
  validateVisualMaterialization
} from "../../src/index.js";
import { createArtifactSetFixture } from "../06_research-script-storyboard-artifacts/fixtures/artifact-fixtures.js";
import { createImageLedgerFixture, imageFixturePath } from "./fixtures/image-contract-fixtures.js";

describe("scene image fixture and legacy baselines", () => {
  it.each(["png", "jpg", "webp"])("fully decodes real %s bytes and freezes originals through the public store", async (format) => {
    const path = imageFixturePath(`three-panels.${format}`);
    const bytes = await readFile(path);
    const decoded = await sharp(bytes).raw().toBuffer({ resolveWithObject: true });
    expect(decoded.info).toMatchObject({ width: 96, height: 48, channels: 3 });
    const [red, green, blue] = decoded.data.subarray((24 * 96 + 16) * 3, (24 * 96 + 16) * 3 + 3);
    expect(red).toBeGreaterThan(200);
    expect(green).toBeLessThan(80);
    expect(blue).toBeLessThan(80);
    const projectPath = await mkdtemp(join(tmpdir(), "scene-image-baseline-"));
    try {
      const store = createLocalVisualMediaCandidateStore({ allowedTemporaryRoots: [imageFixturePath(".")] });
      const result = await store.prepare({ projectPath, candidate: { kind: "supplied-file", path } });
      expect(result.status).toBe("prepared");
      if (result.status !== "prepared") throw new Error("Fixture must be accepted by existing generic media store");
      expect(result.media.contentHash).toBe(`sha256:${createHash("sha256").update(bytes).digest("hex")}`);
      expect(result.media.mediaType).toBe(`image/${format === "jpg" ? "jpeg" : format}`);
      await result.media.promote();
      expect(await readFile(join(projectPath, result.media.reference.path))).toEqual(bytes);
    } finally {
      await rm(projectPath, { recursive: true, force: true });
    }
  });

  it("retains actual orientation and multiple-frame evidence in rejection fixtures", async () => {
    expect(await sharp(imageFixturePath("oriented.jpg")).metadata()).toMatchObject({ orientation: 6 });
    const decoded = await sharp(imageFixturePath("oriented.jpg")).rotate().raw().toBuffer({ resolveWithObject: true });
    expect(decoded.info).toMatchObject({ width: 48, height: 96 });
    expect(await sharp(imageFixturePath("animated.webp"), { animated: true }).metadata()).toMatchObject({ pages: 2, pageHeight: 48 });
  });

  it.each(["png", "jpg", "webp"])("retains a corrupt %s fixture that fails full decoding", async (format) => {
    await expect(sharp(imageFixturePath(`truncated.${format}`), { failOn: "warning" }).raw().toBuffer()).rejects.toThrow();
  });

  it("pins schema-3 artifact and absent-presentation ledger hashes without read migration", () => {
    const artifact = createArtifactSetFixture();
    expect(validateArtifactSet(artifact).valid).toBe(true);
    expect(hashArtifactSet(artifact)).toBe("sha256:77540e24801ef5284b02ce40b409f6359f51c48921e94ebb0cbef05ba19b21a2");
    const ledger = createImageLedgerFixture();
    const before = JSON.stringify(ledger);
    expect(validateVisualMaterialization(ledger).valid).toBe(true);
    expect(hashVisualMaterialization(ledger)).toBe("sha256:bcb5c0a6e48ba26546a2a001cea1b2b6a86e23c834619d710785051e2b44eff9");
    expect(serializeVisualMaterialization(ledger)).not.toContain("presentation");
    expect(JSON.stringify(ledger)).toBe(before);
  });
});
