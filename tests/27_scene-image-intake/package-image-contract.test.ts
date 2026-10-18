/** Public manifest/hash/input-reader proof; production construction is covered separately. */
import { describe, expect, it } from "vitest";
import { createRenderPackageInputReader, hashRenderPackageManifest, validateRenderPackageManifest, type RenderPackageManifest, type RenderPackageSceneImageInput } from "../../src/index.js";
import { createValidRenderPackageManifestFixture } from "../15_render-package-handoff-lifecycle/fixtures/render-package-fixtures.js";

const hash = `sha256:${"a".repeat(64)}`;
const use = { sceneId: "scene-1", requirementId: "visual-1", assetId: "image-1", contentHash: hash, path: "render-package/media/image.png", fit: "contain" };
const current: RenderPackageSceneImageInput = { ...use, fit: "contain", sourcePath: "assets/media/image.png", byteSize: 123, mediaType: "image/png" };
function fixture(): RenderPackageManifest & { sceneImageUses: typeof use[] } {
  const legacy = createValidRenderPackageManifestFixture() as unknown as RenderPackageManifest;
  return { ...legacy, sceneImageUses: [{ ...use }], frozenMedia: [...legacy.frozenMedia, { assetId: use.assetId, path: use.path }],
    members: [...legacy.members, { path: use.path, role: "frozen-media", contentHash: hash, byteSize: 123, mediaType: "image/png" }] } as never;
}
async function read(value: RenderPackageManifest, images: typeof current[] | null = [current]) {
  const reader = createRenderPackageInputReader({
    upstreamReader: { readCurrent: async () => ({ status: "current", identities: value.upstream, ...(images === null ? {} : { sceneImages: images }) }) },
    memberValidator: { validate: async () => ({ valid: true, members: value.members.map((m) => ({ ...m, resolvedProjectPath: `/project/${m.path}` })), issues: [] }) }
  });
  return reader.read({ projectId: value.projectId, projectPath: "/project", identity: { projectId: value.projectId, packageId: value.packageId, packageVersion: 1, packageHash: value.packageHash }, manifest: value });
}
describe("scene image package contracts", () => {
  it("accepts complete declarations and shared bytes with independent framing", async () => {
    const value = fixture();
    value.sceneImageUses.push({ ...use, sceneId: "scene-2", requirementId: "visual-2", fit: "cover" });
    expect(validateRenderPackageManifest(value).valid).toBe(true);
    expect((await read(value, [current, { ...current, sceneId: "scene-2", requirementId: "visual-2", fit: "cover" }])).status).toBe("ready");
  });
  it.each([
    ["invalid fit", (v: ReturnType<typeof fixture>) => { (v.sceneImageUses[0] as { fit: string }).fit = "stretch"; }],
    ["invalid hash", (v: ReturnType<typeof fixture>) => { v.sceneImageUses[0].contentHash = "claimed"; }],
    ["duplicate scene", (v: ReturnType<typeof fixture>) => { v.sceneImageUses.push({ ...use, requirementId: "other" }); }],
    ["duplicate requirement", (v: ReturnType<typeof fixture>) => { v.sceneImageUses.push({ ...use, sceneId: "other" }); }],
    ["unfrozen asset", (v: ReturnType<typeof fixture>) => { v.sceneImageUses[0].assetId = "other"; }],
    ["wrong member", (v: ReturnType<typeof fixture>) => { v.sceneImageUses[0].path = v.previews[0].path; }],
    ["unsafe path", (v: ReturnType<typeof fixture>) => { v.sceneImageUses[0].path = "render-package/../outside.png"; }],
    ["different member bytes", (v: ReturnType<typeof fixture>) => { v.sceneImageUses[0].contentHash = `sha256:${"b".repeat(64)}`; }]
  ])("rejects %s structurally", (_name, mutate) => {
    const value = fixture(); mutate(value);
    expect(validateRenderPackageManifest(value)).toMatchObject({ valid: false, issues: expect.arrayContaining([expect.objectContaining({ field: expect.stringContaining("sceneImageUses") })]) });
  });
  it.each(["sceneId", "requirementId", "assetId", "contentHash", "fit"] as const)("rejects a forged %s against current authority", async (field) => {
    const value = fixture(); (value.sceneImageUses[0] as unknown as Record<string, unknown>)[field] = field === "contentHash" ? `sha256:${"b".repeat(64)}` : "forged";
    expect(await read(value)).toMatchObject({ status: "blocked", issues: expect.arrayContaining([expect.objectContaining({ recovery: "regenerate-render-package", message: expect.stringContaining("scene-1") })]) });
  });
  it("rejects missing coverage with regeneration guidance, never synthesizing declarations", async () => {
    const value = fixture(); delete (value as Partial<typeof value>).sceneImageUses;
    expect(await read(value)).toMatchObject({ status: "blocked", issues: expect.arrayContaining([expect.objectContaining({ recovery: "regenerate-render-package", message: expect.stringContaining("visual-1") })]) });
    expect(value).not.toHaveProperty("sceneImageUses");
  });
  it("rejects unexpected images and unavailable current image evidence", async () => {
    expect((await read(fixture(), [])).status).toBe("blocked");
    expect((await read(fixture(), null)).status).toBe("blocked");
  });
  it.each(["byteSize", "mediaType"] as const)("rejects different frozen member %s", async (field) => {
    const value = fixture(); const m = value.members.find((m) => m.path === use.path)!;
    (m as unknown as Record<string, unknown>)[field] = field === "byteSize" ? 999 : "video/mp4";
    expect((await read(value)).status).toBe("blocked");
  });
  it("preserves non-image legacy acceptance and its exact hash", async () => {
    const legacy = createValidRenderPackageManifestFixture() as unknown as RenderPackageManifest;
    expect(validateRenderPackageManifest(legacy).valid).toBe(true);
    expect((await read(legacy, [])).status).toBe("ready");
    expect(hashRenderPackageManifest(legacy)).toBe("sha256:9262d89e0df1770a14537d15ff7a6649a449e05e9678826abc4c0406df57899e");
  });
  it("canonicalizes unordered uses and hashes meaningful framing", () => {
    const value = fixture(); value.sceneImageUses.push({ ...use, sceneId: "scene-2", requirementId: "visual-2", fit: "cover" });
    const before = hashRenderPackageManifest(value);
    expect(hashRenderPackageManifest({ ...value, sceneImageUses: [...value.sceneImageUses].reverse() } as never)).toBe(before);
    value.sceneImageUses[0].fit = "cover";
    expect(hashRenderPackageManifest(value)).not.toBe(before);
  });
});
