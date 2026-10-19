import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { expect, it } from "vitest";
import { parseRenderPackageVisualAuthorization } from "../../src/index.js";
import { createShellApiClient } from "../../src/frontend/api-client.js";
import { prepareRequest, producer } from "../23_repair-render-package-input-preparation/helpers/persisted-package.js";
import { lifecycleImageProject } from "./fixtures/lifecycle-image-project.js";

const hash = (bytes: Uint8Array) => `sha256:${createHash("sha256").update(bytes).digest("hex")}`;

it("reloads distinct HTTP-uploaded images and shared different-fit uses with exact registered bytes into a mixed handoff", async () => {
  const p = await lifecycleImageProject();
  try {
    const paths = ["assets/asset-registry.json", "artifacts/visual-materialization/active.json", "project.json"];
    const before = await Promise.all(paths.map(path => readFile(join(p.projectPath, path))));
    await p.restart();
    const baseUrl = await p.server().listen({ host: "127.0.0.1", port: 0 });
    const client = createShellApiClient({ baseUrl });
    const state = await client.readSceneVisuals!(p.projectId);
    const registry = await p.runtime().assets.inspectAssetRegistry({ projectId: p.projectId });
    if (registry.status !== "ready") throw new Error(JSON.stringify(registry));
    expect(Object.keys(registry.registry.assets)).toHaveLength(2);
    const images = [];
    for (const use of p.uses) {
      const scene = state.scenes.find(s => s.sceneId === use.sceneId)!;
      expect(scene).toMatchObject({ readiness: "ready", assignment: { presentation: { fit: use.fit } } });
      const asset = registry.registry.assets[scene.assignment!.assetId];
      expect(asset).toMatchObject({ contentHash: hash(use.bytes), byteSize: use.bytes.length, mediaType: use.mediaType });
      expect(await readFile(join(p.projectPath, asset.reference.path))).toEqual(use.bytes);
      const preview = await fetch(`${baseUrl}${scene.assignment!.previewUrl}`);
      expect(preview.status).toBe(200);
      expect(preview.headers.get("content-type")).toBe(use.mediaType);
      expect(preview.headers.get("x-content-type-options")).toBe("nosniff");
      expect(Buffer.from(await preview.arrayBuffer())).toEqual(use.bytes);
      images.push({ sceneId: use.sceneId, requirementId: scene.requirementId, assetId: asset.assetId, contentHash: hash(use.bytes),
        byteSize: use.bytes.length, mediaType: use.mediaType, sourcePath: asset.reference.path, fit: use.fit });
    }
    expect(images[0].assetId).toBe(images[1].assetId);
    expect(images[2].assetId).not.toBe(images[0].assetId);
    expect(await Promise.all(paths.map(path => readFile(join(p.projectPath, path))))).toEqual(before);
    const workspace = JSON.parse(before[2].toString());
    expect(workspace.artifacts["asset-registry"].hash).toBe(hash(before[0]));
    expect(workspace.artifacts["visual-materialization"].hash).toBe(hash(before[1]));
    const ledger = JSON.parse(before[1].toString());
    expect(ledger.entries).toHaveLength(6);
    for (const image of images) expect(ledger.entries).toContainEqual(expect.objectContaining({ sceneId: image.sceneId, status: "fulfilled",
      fulfillment: expect.objectContaining({ assetId: image.assetId, contentHash: image.contentHash, presentation: { fit: image.fit } }) }));
    const task = await prepareRequest(p);
    expect(parseRenderPackageVisualAuthorization(task.request.instructions)).toMatchObject({ sceneImages: images });
    const inspected = (await producer(p.projectPath, task.requestPath)).data;
    expect(inspected).toMatchObject({ status: "current", sceneImages: images, pendingGraphics: expect.any(Array) });
    if (inspected.status !== "current") throw new Error(JSON.stringify(inspected));
    expect(inspected.pendingGraphics).toHaveLength(3);
    expect(inspected.pendingGraphics.map(g => g.sceneId)).toEqual(["scene-4", "scene-5", "scene-6"]);
  } finally { await p.cleanup(); }
}, 40_000);
