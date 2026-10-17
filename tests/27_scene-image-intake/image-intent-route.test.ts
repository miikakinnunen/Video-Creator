import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { expect, it } from "vitest";
import { defaultProject } from "../23_repair-render-package-input-preparation/helpers/default-project.js";

it("guides a guarded scene image intent save through the existing production artifact route with honest reapproval effects", async () => {
  const p = await defaultProject();
  const url = `/api/projects/${p.projectId}/artifacts`;
  const activePath = join(p.projectPath, "artifacts/research-script-storyboard/active.json");
  try {
    const active = (await p.server().inject({ method: "GET", url: `${url}/active` })).json();
    expect(active.artifactSetVersion).toMatchObject({ version: expect.any(Number), hash: expect.stringMatching(/^sha256:/) });
    const body = { stageId: "storyboard", kind: "storyboard_scene_visual_requirement", path: "scene-1", expectedVersion: active.artifactSetVersion,
      value: { kind: "supplied-image", requirementId: "graphic-1", brief: "An operator-provided map of the approved transit expansion" } };
    const edited = await p.server().inject({ method: "POST", url: `${url}/edit`, payload: body });
    expect(edited.statusCode).toBe(200);
    expect(edited.json()).toMatchObject({ status: "edited", approvalChanges: [{ stage: "storyboard" }], artifactSet: { storyboard: { scenes: expect.arrayContaining([expect.objectContaining({ sceneId: "scene-1", visualDescription: body.value.brief, visualRequirement: body.value })]) } } });
    const refreshed = (await p.server().inject({ method: "GET", url: `${url}/active` })).json();
    expect(refreshed.approvals.map((a: { status: string }) => a.status)).toEqual(["stale", "stale", "stale"]);
    const sceneState = (await p.server().inject({ method: "GET", url: `/api/projects/${p.projectId}/visuals` })).json();
    expect(sceneState).toMatchObject({ approvalCurrent: false, scenes: expect.arrayContaining([expect.objectContaining({ sceneId: "scene-1", kind: "supplied-image", canAttach: false })]) });
    const persisted = await readFile(activePath);
    const obsolete = await p.server().inject({ method: "POST", url: `${url}/edit`, payload: { ...body, value: { ...body.value, brief: "Obsolete replacement" } } });
    expect(obsolete.statusCode).toBe(409);
    expect(obsolete.json()).toMatchObject({ status: "invalid", issues: [expect.objectContaining({ code: "artifact-edit-conflict" })] });
    expect(await readFile(activePath)).toEqual(persisted);
    const noop = await p.server().inject({ method: "POST", url: `${url}/edit`, payload: { ...body, expectedVersion: refreshed.artifactSetVersion } });
    expect(noop.statusCode).toBe(200);
    expect(noop.json()).toMatchObject({ status: "edited", approvalChanges: [] });
    expect(await readFile(activePath)).toEqual(persisted);
  } finally { await p.cleanup(); }
}, 20_000);

it("rejects missing guards, wrong stage, changed IDs and invalid image intent without writing", async () => {
  const p = await defaultProject();
  try {
    const url = `/api/projects/${p.projectId}/artifacts`;
    const active = (await p.server().inject({ method: "GET", url: `${url}/active` })).json();
    const body = { stageId: "storyboard", kind: "storyboard_scene_visual_requirement", path: "scene-1", expectedVersion: active.artifactSetVersion,
      value: { kind: "supplied-image", requirementId: "graphic-1", brief: "Map" } };
    for (const invalid of [{ ...body, expectedVersion: undefined }, { ...body, stageId: "script" }, { ...body, value: { ...body.value, brief: "" } }, { ...body, value: { ...body.value, requirementId: "different" } }]) {
      const result = await p.server().inject({ method: "POST", url: `${url}/edit`, payload: invalid });
      expect([400, 409]).toContain(result.statusCode);
      expect(result.json().status).toBe("invalid");
    }
    expect((await p.server().inject({ method: "GET", url: `${url}/active` })).json()).toEqual(active);
  } finally { await p.cleanup(); }
}, 20_000);
