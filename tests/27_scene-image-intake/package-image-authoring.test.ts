import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { expect, it } from "vitest";
import { imageProject } from "./fixtures/package-image-project.js";
import { prepareRequest, recordAllGraphics, seal, structuralPackage } from "../23_repair-render-package-input-preparation/helpers/persisted-package.js";

it("finalizes exact supplied-image bytes and framing; rejects omitted, forged, stale and altered uses before replacing a valid manifest", async () => {
  const p = await imageProject();
  try {
    const task = await prepareRequest(p);
    const { current } = await recordAllGraphics(p.projectPath, task.requestPath);
    const built = await structuralPackage(p, current);
    const draftPath = join(p.projectPath, "producer-work/draft.json");
    // Existing authoring has no image uses; a new producer must be explicit.
    const omitted = { ...built.draft, sceneImageUses: undefined };
    await writeFile(draftPath, JSON.stringify(omitted));
    await expect(seal(p.projectPath)).rejects.toMatchObject({ stderr: expect.stringContaining("sceneImageUses") });
    await writeFile(draftPath, JSON.stringify(built.draft));
    expect(await seal(p.projectPath)).toMatchObject({ status: "created" });
    const manifestPath = join(p.projectPath, "render-package/manifest.json");
    const previous = await readFile(manifestPath);
    const manifest = JSON.parse(previous.toString());
    expect(manifest.sceneImageUses).toEqual(p.images.map(({ sourcePath: _source, byteSize: _size, mediaType: _mime, ...image }) => ({ ...image, path: `render-package/media/${image.assetId}.png` })));
    for (const use of manifest.sceneImageUses) {
      expect(await readFile(join(p.projectPath, use.path))).toEqual(await readFile(join(p.projectPath, p.images[0].sourcePath)));
    }
    const html = await readFile(join(p.projectPath, "render-package/index.html"), "utf8");
    expect(html).toContain('object-fit:contain'); expect(html).toContain('object-fit:cover'); expect(html).toContain('image-orientation:from-image');
    expect(await seal(p.projectPath)).toMatchObject({ status: "idempotent" });
    for (const field of ["fit", "assetId", "contentHash", "sceneId"] as const) {
      const forged = structuredClone(built.draft);
      (forged.sceneImageUses![0] as unknown as Record<string, unknown>)[field] = field === "contentHash" ? `sha256:${"b".repeat(64)}` : field === "fit" ? "cover" : "forged";
      await writeFile(draftPath, JSON.stringify(forged));
      await expect(seal(p.projectPath)).rejects.toMatchObject({ stderr: expect.stringContaining("sceneImageUses") });
      expect(await readFile(manifestPath)).toEqual(previous);
    }
    await writeFile(draftPath, JSON.stringify(built.draft));
    await writeFile(join(p.projectPath, manifest.sceneImageUses[0].path), "altered");
    await expect(seal(p.projectPath)).rejects.toMatchObject({ stderr: expect.stringContaining("sceneImageUses") });
    expect(await readFile(manifestPath)).toEqual(previous);
  } finally { await p.cleanup(); }
}, 90_000);
