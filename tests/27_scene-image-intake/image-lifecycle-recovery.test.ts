import { readFile, readdir, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { expect, it } from "vitest";
import { createShellApiClient } from "../../src/frontend/api-client.js";
import { lifecycleImageProject } from "./fixtures/lifecycle-image-project.js";
import { imageFixturePath } from "./fixtures/image-contract-fixtures.js";
import { prepareRequest, recordAllGraphics, seal, structuralPackage } from "../23_repair-render-package-input-preparation/helpers/persisted-package.js";

it("rejects invalid/corrupt/animated/video replacement bytes through normal HTTP without replacing any accepted assignment", async () => {
  const p = await lifecycleImageProject();
  try {
    const url = p.baseUrl;
    const client = createShellApiClient({ baseUrl: url });
    const paths = ["project.json", "assets/asset-registry.json", "artifacts/visual-materialization/active.json"];
    const before = await Promise.all(paths.map(path => readFile(join(p.projectPath, path))));
    const scene = (await client.readSceneVisuals!(p.projectId)).scenes[0];
    const cases = [
      ...await Promise.all(["truncated.png", "truncated.jpg", "truncated.webp", "animated.png", "animated.webp"].map(async name => ({ name, bytes: await readFile(imageFixturePath(name)) }))),
      { name: "video.mp4", bytes: Buffer.from("00000018667479706d703432000000006d70343269736f6d", "hex") },
      { name: "vector.svg", bytes: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>') },
      { name: "invalid-metadata", bytes: p.uses[0].bytes }
    ];
    for (const candidate of cases) {
      const metadata = { sceneId: scene.sceneId, requirementId: scene.requirementId, expected: scene.expected!,
        replaceAssetId: scene.assignment!.assetId, presentation: { fit: candidate.name === "invalid-metadata" ? "stretch" : "contain" }, asset: { type: "uploaded-asset" } };
      const body = new FormData();
      body.append("metadata", JSON.stringify(metadata));
      body.append("image", new Blob([new Uint8Array(candidate.bytes)]), candidate.name);
      const response = await fetch(`${url}/api/projects/${p.projectId}/visuals/images`, { method: "POST", body });
      expect(response.status, candidate.name).toBeGreaterThanOrEqual(400);
      expect(response.status, candidate.name).toBeLessThan(500);
      expect(await response.json()).toMatchObject({ issues: expect.any(Array) });
      expect(await Promise.all(paths.map(path => readFile(join(p.projectPath, path)))), candidate.name).toEqual(before);
      expect((await client.readSceneVisuals!(p.projectId)).scenes[0].assignment).toEqual(scene.assignment);
      expect((await readdir(join(p.projectPath, "tmp/image-intake"))).filter(path => path.endsWith(".partial"))).toEqual([]);
    }
  } finally { await p.cleanup(); }
}, 30_000);

it("blocks a tampered or missing frozen image with exact member recovery while retaining the active package and original uploads", async () => {
  const p = await lifecycleImageProject();
  try {
    const task = await prepareRequest(p);
    const { current } = await recordAllGraphics(p.projectPath, task.requestPath);
    const built = await structuralPackage(p, current);
    await seal(p.projectPath);
    expect(await p.client.importProductionPackage(p.projectId, { taskId: task.request.taskId,
      outputRefs: ["render-package/manifest.json", "render-package/report.md"] })).toMatchObject({ status: "imported" });
    const active = await p.runtime().renderPackages!.readState({ projectId: p.projectId });
    const member = built.draft.sceneImageUses![0].path;
    const bytes = await readFile(join(p.projectPath, member));
    for (const failure of ["tampered", "missing"] as const) {
      if (failure === "missing") await unlink(join(p.projectPath, member));
      else await writeFile(join(p.projectPath, member), Buffer.alloc(bytes.length, 1));
      const readiness = await p.runtime().renderPackages!.checkReadiness({ projectId: p.projectId });
      expect(readiness).toMatchObject({ status: "blocked", issues: expect.arrayContaining([expect.objectContaining({
        code: failure === "missing" ? "missing-member" : "changed-member-hash", memberPath: member, recovery: "restore-package-member"
      })]) });
      expect(await p.runtime().renderPackages!.readState({ projectId: p.projectId })).toEqual(active);
      expect(await readFile(join(p.projectPath, current.sceneImages[0].sourcePath))).toEqual(p.uses[0].bytes);
      await writeFile(join(p.projectPath, member), bytes);
      expect(await p.runtime().renderPackages!.checkReadiness({ projectId: p.projectId })).toMatchObject({ status: "ready" });
    }
  } finally { await p.cleanup(); }
}, 40_000);
