import { readFile } from "node:fs/promises";
import { expect, it } from "vitest";
import { createShellApiClient } from "../../src/frontend/api-client.js";
import { defaultProject } from "../23_repair-render-package-input-preparation/helpers/default-project.js";
import { imageFixturePath } from "./fixtures/image-contract-fixtures.js";

it("uses browser multipart and validates persisted production image state, framing, review and preview bytes", async () => {
  const p = await defaultProject({ visualRequirements: [{ kind: "supplied-image", requirementId: "image-1", brief: "Recognizable supplied image" }] });
  try {
    const baseUrl = await p.server().listen({ host: "127.0.0.1", port: 0 });
    const client = createShellApiClient({ baseUrl });
    const first = await client.readSceneVisuals!(p.projectId);
    const scene = first.scenes[0];
    expect(scene).toMatchObject({ readiness: "unresolved", canAttach: true });
    if (!scene.expected) throw new Error("Missing expected identity");
    const bytes = await readFile(imageFixturePath("oriented.jpg"));
    const result = await client.attachSceneImage!(p.projectId, { sceneId: scene.sceneId, requirementId: scene.requirementId, expected: scene.expected,
      presentation: { fit: "contain" }, asset: { type: "uploaded-asset", rightsStatus: "user-provided" } }, new Blob([new Uint8Array(bytes)]));
    expect(result.status).toBe("materialized");
    const saved = (await client.readSceneVisuals!(p.projectId)).scenes[0];
    expect(saved.assignment).toMatchObject({ assetId: result.asset!.assetId, presentation: { fit: "contain" }, width: 48, height: 96 });
    const preview = await fetch(`${baseUrl}${saved.assignment!.previewUrl}`);
    expect(Buffer.from(await preview.arrayBuffer())).toEqual(bytes);
    expect(preview.headers.get("x-content-type-options")).toBe("nosniff");
    await client.changeSceneImagePresentation!(p.projectId, { sceneId: saved.sceneId, requirementId: saved.requirementId, expected: saved.expected!, presentation: { fit: "cover" } });
    expect((await client.readSceneVisuals!(p.projectId)).scenes[0].assignment!.presentation.fit).toBe("cover");
    const review = await client.reviewSceneImages!(p.projectId);
    expect(review.status).toBe("review");
    if (review.status !== "review") throw new Error("Missing review");
    expect((await client.reconcileSceneImages!(p.projectId, { expected: review.expected, mode: "carry-forward", reviewed: review.entries.filter(entry => entry.canCarryForward).map(({ sceneId, requirementId }) => ({ sceneId, requirementId })) })).refreshRequired).toBe(true);
  } finally { await p.cleanup(); }
}, 20_000);
