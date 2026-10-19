/** Disposable production HTTP graph with distinct pixels and shared per-scene framing.
 * Owns only fixture inputs/cleanup; production services own all image persistence.
 */
import { readFile } from "node:fs/promises";
import sharp from "sharp";
import { expect } from "vitest";
import { createShellApiClient } from "../../../src/frontend/api-client.js";
import { defaultProject } from "../../23_repair-render-package-input-preparation/helpers/default-project.js";
import { imageFixturePath } from "./image-contract-fixtures.js";

export async function lifecycleImageProject() {
  const p = await defaultProject({ audibleNarrationFixture: true, visualRequirements: [1, 2, 3].map(n => ({
    kind: "supplied-image", requirementId: `image-${n}`, brief: `Recognizable supplied image ${n}`
  })) });
  try {
    // A second recognizable subject: amber/black checkerboard, independent of
    // the RGB panels. Generate raw fixture pixels, never rewrite uploaded bytes.
    const pixels = Buffer.alloc(120 * 80 * 3);
    for (let y = 0; y < 80; y++) for (let x = 0; x < 120; x++) {
      const color = (Math.floor(x / 20) + Math.floor(y / 20)) % 2 === 0 ? [255, 190, 0] : [10, 10, 10];
      pixels.set(color, (y * 120 + x) * 3);
    }
    const checkerboard = await sharp(pixels, { raw: { width: 120, height: 80, channels: 3 } }).png().toBuffer();
    const oriented = await readFile(imageFixturePath("oriented.jpg"));
    const uses = [
      { sceneId: "scene-1", fit: "contain" as const, bytes: oriented, mediaType: "image/jpeg", width: 48, height: 96 },
      { sceneId: "scene-2", fit: "cover" as const, bytes: oriented, mediaType: "image/jpeg", width: 48, height: 96 },
      { sceneId: "scene-3", fit: "contain" as const, bytes: checkerboard, mediaType: "image/png", width: 120, height: 80 }
    ];
    const baseUrl = await p.server().listen({ host: "127.0.0.1", port: 0 });
    const client = createShellApiClient({ baseUrl });
    for (const use of uses) {
      const scene = (await client.readSceneVisuals!(p.projectId)).scenes.find(s => s.sceneId === use.sceneId)!;
      expect(await client.attachSceneImage!(p.projectId, { sceneId: scene.sceneId, requirementId: scene.requirementId,
        expected: scene.expected!, presentation: { fit: use.fit }, asset: { type: "uploaded-asset", rightsStatus: "user-provided",
          attribution: { text: "Synthetic lifecycle fixtures" } } }, new Blob([new Uint8Array(use.bytes)]))).toMatchObject({ status: "materialized" });
    }
    return { ...p, uses, baseUrl };
  } catch (error) { await p.cleanup(); throw error; }
}
