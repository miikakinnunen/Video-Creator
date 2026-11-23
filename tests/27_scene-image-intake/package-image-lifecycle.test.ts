import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { expect, it } from "vitest";
import { hashRenderPackageManifest, type RenderPackageManifest } from "../../src/index.js";
import { createShellApiClient } from "../../src/frontend/api-client.js";
import { imageProject } from "./fixtures/package-image-project.js";
import { imageFixturePath } from "./fixtures/image-contract-fixtures.js";
import { prepareRequest, producer, recordAllGraphics, seal, structuralPackage } from "../23_repair-render-package-input-preparation/helpers/persisted-package.js";

it("binds selected imports to pinned images, preserves approved package history and recovers fit/replacement only with fresh tasks", async () => {
  const p = await imageProject();
  try {
    const firstTask = await prepareRequest(p);
    const firstRequestBytes = await readFile(join(p.projectPath, firstTask.requestPath));
    const { current } = await recordAllGraphics(p.projectPath, firstTask.requestPath);
    await structuralPackage(p, current);
    const first = await seal(p.projectPath);
    const outputRefs = ["render-package/manifest.json", "render-package/report.md"];
    expect(await p.client.importProductionPackage(p.projectId, { taskId: firstTask.request.taskId, outputRefs })).toMatchObject({ status: "imported" });
    expect(await p.client.approveStage(p.projectId, { stage: "render_package", artifactVersion: first.packageVersion, artifactHash: first.packageHash, approver: "operator" })).toMatchObject({ status: "approved" });
    expect(await p.runtime().renderPackages!.resolveExecutionInput({ projectId: p.projectId })).toMatchObject({ status: "ready" });
    await p.restart();
    const active = await p.runtime().renderPackages!.readState({ projectId: p.projectId });
    expect(active.status).toBe("active");
    if (active.status !== "active") throw new Error("Missing active package");
    const previousMembers = await Promise.all(active.manifest.members.map(async (member) => ({ path: member.path, bytes: await readFile(join(p.projectPath, member.path)) })));
    expect(await p.runtime().renderPackages!.resolveExecutionInput({ projectId: p.projectId })).toMatchObject({ status: "ready" });
    const state = await p.runtime().sceneImages.readState({ projectId: p.projectId });
    const scene = state.scenes[0];
    expect(await p.runtime().sceneImages.changePresentation({ projectId: p.projectId, sceneId: scene.sceneId, requirementId: scene.requirementId, expected: scene.expected!, presentation: { fit: "cover" } })).toMatchObject({ status: "materialized" });
    expect((await p.runtime().renderPackages!.checkReadiness({ projectId: p.projectId })).status).not.toBe("ready");
    expect(await p.runtime().renderPackages!.readState({ projectId: p.projectId })).toEqual(active);
    const secondTask = await prepareRequest(p);
    const inspected = (await producer(p.projectPath, secondTask.requestPath)).data;
    if (inspected.status !== "current") throw new Error(JSON.stringify(inspected));
    await structuralPackage(p, inspected, { prefix: `render-package/${secondTask.request.taskId}`, retainedMembers: active.manifest.members });
    for (const member of previousMembers) expect(await readFile(join(p.projectPath, member.path))).toEqual(member.bytes);
    await seal(p.projectPath);
    const manifestPath = join(p.projectPath, "render-package/manifest.json");
    const validBytes = await readFile(manifestPath);
    // A current candidate cannot be imported under the obsolete selected task.
    expect(await p.client.importProductionPackage(p.projectId, { taskId: firstTask.request.taskId, outputRefs })).toMatchObject({ status: "invalid", issues: expect.arrayContaining([expect.objectContaining({ code: "stale-upstream-input", field: "sceneImageUses" })]) });
    expect(await p.runtime().renderPackages!.readState({ projectId: p.projectId })).toEqual(active);
    const valid = JSON.parse(validBytes.toString()) as RenderPackageManifest;
    for (const mutation of ["omitted", "duplicate", "fit", "asset", "scene", "hash"] as const) {
      const candidate = structuredClone(valid);
      const uses = [...candidate.sceneImageUses!].map((image) => ({ ...image }));
      if (mutation === "omitted") delete (candidate as { sceneImageUses?: unknown }).sceneImageUses;
      else {
        if (mutation === "duplicate") uses.push({ ...uses[0] });
        if (mutation === "fit") uses[0].fit = "contain";
        if (mutation === "asset") uses[0].assetId = "forged";
        if (mutation === "scene") uses[0].sceneId = "forged";
        if (mutation === "hash") uses[0].contentHash = `sha256:${"b".repeat(64)}`;
        (candidate as unknown as { sceneImageUses: typeof uses }).sceneImageUses = uses;
      }
      (candidate as { packageHash: string }).packageHash = hashRenderPackageManifest(candidate);
      await writeFile(manifestPath, JSON.stringify(candidate));
      expect(await p.client.importProductionPackage(p.projectId, { taskId: secondTask.request.taskId, outputRefs })).toMatchObject({ status: "invalid" });
      expect(await p.runtime().renderPackages!.readState({ projectId: p.projectId })).toEqual(active);
    }
    await writeFile(manifestPath, validBytes);
    expect(await p.client.importProductionPackage(p.projectId, { taskId: secondTask.request.taskId, outputRefs })).toMatchObject({ status: "imported" });
    expect(await p.runtime().renderPackages!.resolveExecutionInput({ projectId: p.projectId })).toMatchObject({ status: "blocked" });
    expect(await p.client.approveStage(p.projectId, { stage: "render_package", artifactVersion: valid.packageVersion, artifactHash: valid.packageHash, approver: "operator" })).toMatchObject({ status: "approved" });
    expect(await p.runtime().renderPackages!.resolveExecutionInput({ projectId: p.projectId })).toMatchObject({ status: "ready" });
    const second = await p.runtime().renderPackages!.readState({ projectId: p.projectId });
    // Replacement changes registry identity, preserves shared and historical bytes.
    const baseUrl = await p.server().listen({ host: "127.0.0.1", port: 0 });
    const client = createShellApiClient({ baseUrl });
    const target = (await client.readSceneVisuals!(p.projectId)).scenes[0];
    expect(await client.attachSceneImage!(p.projectId, { sceneId: target.sceneId, requirementId: target.requirementId, expected: target.expected!, replaceAssetId: target.assignment!.assetId,
      presentation: { fit: "contain" }, asset: { type: "uploaded-asset" } }, new Blob([new Uint8Array(await readFile(imageFixturePath("oriented.jpg")))]))).toMatchObject({ status: "materialized" });
    expect((await p.runtime().renderPackages!.checkReadiness({ projectId: p.projectId })).status).not.toBe("ready");
    expect(await p.runtime().renderPackages!.readState({ projectId: p.projectId })).toEqual(second);
    const thirdTask = await prepareRequest(p);
    const thirdCurrent = (await producer(p.projectPath, thirdTask.requestPath)).data;
    if (thirdCurrent.status !== "current") throw new Error(JSON.stringify(thirdCurrent));
    const replacement = thirdCurrent.sceneImages.find((image) => image.sceneId === "scene-1")!;
    expect(replacement.contentHash).not.toBe(p.images[0].contentHash);
    expect(thirdCurrent.sceneImages.find((image) => image.sceneId === "scene-2")).toEqual(p.images[1]);
    if (second.status !== "active") throw new Error("Missing successor package");
    const secondMembers = await Promise.all(second.manifest.members.map(async (member) => ({ path: member.path, bytes: await readFile(join(p.projectPath, member.path)) })));
    const built = await structuralPackage(p, thirdCurrent, { prefix: `render-package/${thirdTask.request.taskId}`, retainedMembers: second.manifest.members });
    for (const member of secondMembers) expect(await readFile(join(p.projectPath, member.path))).toEqual(member.bytes);
    expect(built.draft.sceneImageUses).toHaveLength(2);
    const third = await seal(p.projectPath);
    await expect(producer(p.projectPath, secondTask.requestPath)).rejects.toMatchObject({ stderr: expect.stringContaining("visual-producer-stale-input") });
    expect(await p.client.importProductionPackage(p.projectId, { taskId: secondTask.request.taskId, outputRefs })).toMatchObject({ status: "invalid" });
    expect(await p.runtime().renderPackages!.readState({ projectId: p.projectId })).toEqual(second);
    expect(await p.client.importProductionPackage(p.projectId, { taskId: thirdTask.request.taskId, outputRefs })).toMatchObject({ status: "imported" });
    expect(await p.client.approveStage(p.projectId, { stage: "render_package", artifactVersion: third.packageVersion, artifactHash: third.packageHash, approver: "operator" })).toMatchObject({ status: "approved" });
    await p.restart();
    expect(await p.runtime().renderPackages!.resolveExecutionInput({ projectId: p.projectId })).toMatchObject({ status: "ready" });
    const orientedUse = built.draft.sceneImageUses!.find((image) => image.sceneId === "scene-1")!;
    expect(await readFile(join(p.projectPath, orientedUse.path))).toEqual(await readFile(imageFixturePath("oriented.jpg")));
    expect(await readFile(join(p.projectPath, p.images[0].sourcePath))).toEqual(await readFile(imageFixturePath("three-panels.png")));
    expect(await readFile(join(p.projectPath, firstTask.requestPath))).toEqual(firstRequestBytes);
    expect(await p.runtime().renderPackages!.readVersion({ projectId: p.projectId, packageVersion: first.packageVersion })).toMatchObject({ status: "found", identity: { packageHash: first.packageHash } });
  } finally { await p.cleanup(); }
}, 240_000);
