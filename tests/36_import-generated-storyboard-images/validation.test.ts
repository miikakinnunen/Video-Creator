import { mkdtemp, mkdir, readFile, rm, symlink, truncate, unlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { generatedResultLimits, generatedResultPaths } from "../../src/artifacts/generated-result-contract.js";
import { inspectGeneratedResult } from "../../src/artifacts/generated-result-validation.js";
import { createStaticSceneImageDecoder } from "../../src/visual-materialization/static-scene-image-decoder.js";
import { publishGeneratedHandoff, publishManifest, sha256 } from "./fixtures/generated-handoff.js";

const projectId = "generated-validation";
const active = "artifacts/research-script-storyboard/active.json";
const ledger = "artifacts/visual-materialization/active.json";
const production = {
  decoder: createStaticSceneImageDecoder(),
  readSources: async () => ({ status: "read" as const, sourceIds: ["source-1", "source-2", "source-3"], sourceRecords: [] })
};

describe("inspect the project-local generated handoff", () => {
  let projectPath: string;
  beforeEach(async () => {
    projectPath = await mkdtemp(join(tmpdir(), "generated-validation-"));
    for (const path of [active, ledger]) {
      await mkdir(dirname(join(projectPath, path)), { recursive: true });
      await writeFile(join(projectPath, path), path);
    }
  });
  afterEach(async () => {
    await rm(projectPath, { recursive: true, force: true });
  });
  const inspect = (dependencies = production) => inspectGeneratedResult(dependencies, { projectId, projectPath });

  it.each(["valid", "empty"] as const)("accepts the %s handoff with the exact scene evidence", async variant => {
    const { manifest } = await publishGeneratedHandoff(projectPath, projectId, variant);
    const result = await inspect();
    expect(result).toMatchObject({ status: "validated", artifactSetSha256: manifest.artifactSetSha256 });
    if (result.status !== "validated") throw Error(JSON.stringify(result));
    expect(result.images).toHaveLength(variant === "valid" ? 2 : 0);
    for (const [index, entry] of result.images.entries()) {
      expect(entry).toMatchObject(manifest.images[index]);
      expect(entry.image.mediaType).toBe(index === 0 ? "image/png" : "image/jpeg");
      expect(sha256(entry.bytes)).toBe(entry.sha256);
    }
  });

  it.each([
    ["missing manifest", "missing-handoff"],
    ["malformed manifest", "invalid-manifest"],
    ["unsupported manifest", "invalid-manifest"],
    ["stale editorial", "identity-mismatch"],
    ["other project", "identity-mismatch"],
    ["invalid editorial", "invalid-editorial"],
    ["unknown sources", "invalid-editorial"],
    ["duplicate mapping", "invalid-mapping"],
    ["non-image mapping", "invalid-mapping"],
    ["missing image", "invalid-file"],
    ["unsafe path", "invalid-file"],
    ["remote path", "invalid-file"],
    ["unsafe archival source URL", "invalid-manifest"],
    ["missing archival credit", "invalid-manifest"],
    ["symlinked image", "invalid-file"],
    ["altered bytes", "identity-mismatch"],
    ["oversized manifest", "size-limit"],
    ["oversized editorial", "size-limit"],
    ["oversized image", "size-limit"],
    ["too many images", "size-limit"],
    ["undecodable image", "invalid-image"]
  ] as const)("rejects %s without changing editorial or visual state", async (variant, code) => {
    const { manifest, editorial } = await publishGeneratedHandoff(
      projectPath, projectId, variant === "stale editorial" ? "stale" : variant === "unsupported manifest" ? "invalid" : "valid"
    );
    const [image] = manifest.images;
    const manifestFile = join(projectPath, generatedResultPaths.manifest);
    const imageFile = join(projectPath, image.path);
    const replaceImage = (entry: typeof image) => publishManifest(projectPath, { ...manifest, images: [entry, manifest.images[1]] });
    if (variant === "missing manifest") await unlink(manifestFile);
    if (variant === "malformed manifest") await writeFile(manifestFile, "{");
    if (variant === "other project") await publishManifest(projectPath, { ...manifest, projectId: "other-project" });
    if (variant === "invalid editorial") {
      const bytes = Buffer.from(JSON.stringify({ ...editorial, script: null }));
      await writeFile(join(projectPath, generatedResultPaths.editorial), bytes);
      await publishManifest(projectPath, { ...manifest, artifactSetSha256: sha256(bytes) });
    }
    if (variant === "duplicate mapping") await publishManifest(projectPath, { ...manifest, images: [image, image] });
    if (variant === "non-image mapping") await replaceImage({ ...image, sceneId: "scene-3", requirementId: "visual-scene-3" });
    if (variant === "missing image") await unlink(imageFile);
    if (variant === "unsafe path") await replaceImage({ ...image, path: `${generatedResultPaths.images}/../active.json` });
    if (variant === "remote path") await replaceImage({ ...image, path: "https://example.com/image.png" });
    if (variant === "unsafe archival source URL" || variant === "missing archival credit") {
      await replaceImage({ ...image, provenance: { kind: "archival", rightsStatus: "unclear",
        sourceUrl: variant === "unsafe archival source URL" ? "file:///archive/photo.png" : "https://example.com/photo",
        credit: variant === "missing archival credit" ? "" : "City archive" } });
    }
    if (variant === "symlinked image") {
      await unlink(imageFile);
      await symlink(join(projectPath, active), imageFile);
    }
    if (variant === "altered bytes") await writeFile(imageFile, "different");
    if (variant === "oversized manifest") await truncate(manifestFile, generatedResultLimits.manifestBytes + 1);
    if (variant === "oversized editorial") await truncate(join(projectPath, generatedResultPaths.editorial), generatedResultLimits.editorialBytes + 1);
    if (variant === "oversized image") await truncate(imageFile, production.decoder.limits.maxEncodedBytes + 1);
    if (variant === "too many images") await publishManifest(projectPath, { ...manifest, images: Array(generatedResultLimits.imageCount + 1).fill(image) });
    if (variant === "undecodable image") {
      const bytes = (await readFile(imageFile)).subarray(0, 20);
      await writeFile(imageFile, bytes);
      await replaceImage({ ...image, sha256: sha256(bytes) });
    }
    const dependencies = variant === "unknown sources"
      ? { ...production, readSources: async () => ({ status: "read" as const, sourceIds: [], sourceRecords: [] }) }
      : production;
    expect(await inspect(dependencies)).toMatchObject({ status: "invalid", issues: [{ code, message: expect.any(String) }] });
    for (const path of [active, ledger]) expect(await readFile(join(projectPath, path), "utf8")).toBe(path);
  });

  it("applies the remaining batch budget even when the per-image limit permits more", async () => {
    const { manifest } = await publishGeneratedHandoff(projectPath, projectId);
    await truncate(join(projectPath, manifest.images[1].path), generatedResultLimits.batchBytes);
    const decoder = createStaticSceneImageDecoder({ limits: { maxEncodedBytes: generatedResultLimits.batchBytes } });
    expect(await inspect({ ...production, decoder })).toMatchObject({
      status: "invalid", issues: [{ code: "size-limit", sceneId: "scene-2" }]
    });
  });

  it("reports the missing native decoder with setup guidance", async () => {
    await publishGeneratedHandoff(projectPath, projectId);
    const decoder = createStaticSceneImageDecoder({ loadSharp: async () => { throw Error("missing"); } });
    expect(await inspect({ ...production, decoder })).toMatchObject({
      status: "unavailable", issues: [{ code: "decoder-unavailable", sceneId: "scene-1", message: expect.stringContaining("npm ci") }]
    });
  });
});
