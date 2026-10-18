import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { expect, it } from "vitest";
import { createProductionRenderPackageUpstreamReader, createProductionVisualRuntime, parseRenderPackageVisualAuthorization } from "../../src/index.js";
import { imageProject } from "./fixtures/package-image-project.js";
import { prepareRequest, producer, recordAllGraphics } from "../23_repair-render-package-input-preparation/helpers/persisted-package.js";

it("carries exact shared-image uses through preparation, stored handoff, standalone producer and production reader after restart; rejects stale fit requests", async () => {
  const p = await imageProject();
  try {
    const task = await prepareRequest(p);
    const requestBytes = await readFile(join(p.projectPath, task.requestPath));
    const statusBytes = await readFile(join(p.projectPath, task.request.statusRef));
    const scope = parseRenderPackageVisualAuthorization(task.request.instructions) as unknown as { sceneImages: typeof p.images };
    expect(scope.sceneImages).toEqual(p.images);
    await p.restart();
    const inspected = (await producer(p.projectPath, task.requestPath)).data;
    expect(inspected).toMatchObject({ status: "current", sceneImages: p.images, pendingGraphics: expect.any(Array) });
    if (inspected.status !== "current") throw new Error(JSON.stringify(inspected));
    expect(inspected.pendingGraphics).toHaveLength(4);
    const { current } = await recordAllGraphics(p.projectPath, task.requestPath);
    const runtime = p.runtime();
    const upstream = await createProductionRenderPackageUpstreamReader({ workspace: runtime.workspace, timeline: runtime.timeline,
      materialization: createProductionVisualRuntime({ workspace: runtime.workspace, artifacts: runtime.artifacts, approvals: runtime.approvals, now: () => new Date().toISOString(), createId: () => crypto.randomUUID(), projectLocator: { resolve: async () => ({ status: "ready", projectPath: p.projectPath }) } }).materialization, assets: runtime.assets }).readCurrent(p.projectId);
    expect(upstream).toMatchObject({ status: "current", identities: current.identities, sceneImages: p.images });
    const state = await runtime.sceneImages!.readState({ projectId: p.projectId });
    if (state.status !== "ready") throw new Error(JSON.stringify(state));
    const scene = state.scenes[0];
    expect(await runtime.sceneImages!.changePresentation({ projectId: p.projectId, sceneId: scene.sceneId, requirementId: scene.requirementId,
      expected: scene.expected!, presentation: { fit: "cover" } })).toMatchObject({ status: "materialized" });
    await expect(producer(p.projectPath, task.requestPath)).rejects.toMatchObject({ stderr: expect.stringContaining("visual-producer-stale-image-input") });
    expect(await readFile(join(p.projectPath, task.requestPath))).toEqual(requestBytes);
    expect(await readFile(join(p.projectPath, task.request.statusRef))).toEqual(statusBytes);
    const successor = await prepareRequest(p);
    expect(successor.request.taskId).not.toBe(task.request.taskId);
    expect(parseRenderPackageVisualAuthorization(successor.request.instructions)).toMatchObject({ sceneImages: [expect.objectContaining({ fit: "cover" }), expect.objectContaining({ fit: "cover" })] });
  } finally { await p.cleanup(); }
}, 40_000);
