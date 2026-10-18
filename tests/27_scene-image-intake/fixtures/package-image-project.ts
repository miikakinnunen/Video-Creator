/** Real HTTP original-byte intake on disposable default services; synthetic source/speech only. */
import { readFile } from "node:fs/promises";
import { expect } from "vitest";
import { createShellApiClient } from "../../../src/frontend/api-client.js";
import type { RenderPackageSceneImageInput } from "../../../src/index.js";
import { defaultProject } from "../../23_repair-render-package-input-preparation/helpers/default-project.js";
import { imageFixturePath } from "./image-contract-fixtures.js";
export async function imageProject() {
  const p = await defaultProject({ visualRequirements: [1, 2].map((n) => ({ kind: "supplied-image", requirementId: `image-${n}`, brief: "Exact supplied image" })) });
  try {
    const url = await p.server().listen({ host: "127.0.0.1", port: 0 });
    const client = createShellApiClient({ baseUrl: url });
    const bytes = await readFile(imageFixturePath("three-panels.png"));
    const images: RenderPackageSceneImageInput[] = [];
    for (const n of [0, 1]) {
      const scene = (await client.readSceneVisuals!(p.projectId)).scenes[n];
      const fit = n === 0 ? "contain" : "cover";
      expect(await client.attachSceneImage!(p.projectId, { sceneId: scene.sceneId, requirementId: scene.requirementId, expected: scene.expected!,
        presentation: { fit }, asset: { type: "uploaded-asset", rightsStatus: "user-provided", attribution: { text: "Recognizable synthetic image fixture" } } }, new Blob([new Uint8Array(bytes)]))).toMatchObject({ status: "materialized" });
      const registry = await p.runtime().assets.inspectAssetRegistry({ projectId: p.projectId });
      const saved = (await client.readSceneVisuals!(p.projectId)).scenes[n].assignment!;
      if (registry.status !== "ready") throw new Error(JSON.stringify(registry));
      const asset = registry.registry.assets[saved.assetId];
      images.push({ sceneId: scene.sceneId, requirementId: scene.requirementId, assetId: asset.assetId, contentHash: asset.contentHash,
        sourcePath: asset.reference.path, byteSize: asset.byteSize, mediaType: asset.mediaType!, fit });
    }
    expect(images[0].assetId).toBe(images[1].assetId);
    return { ...p, images };
  } catch (error) { await p.cleanup(); throw error; }
}
