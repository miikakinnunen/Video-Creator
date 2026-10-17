import { copyFile, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { createLocalShellServer } from "../../src/backend/server.js";
import { createLocalShellServerDependencies } from "../../src/backend/start.js";
import { imageProject } from "./fixtures/production-image-project.js";
import { imageFixtureNow, imageFixturePath } from "./fixtures/image-contract-fixtures.js";

async function setup(oriented = false) {
  const h = await imageProject();
  if (oriented) {
    const input = await h.input();
    await copyFile(imageFixturePath("oriented.jpg"), join(h.path, "candidate.jpg"));
    const result = await h.runtime().sceneImages.resolveImageCandidate({ ...input, candidate: { kind: "project-file", path: "candidate.jpg" }, presentation: { fit: "cover" } });
    expect(result.status).toBe("materialized");
  } else await h.seed();
  const server = createLocalShellServer({ ...createLocalShellServerDependencies({ workspaceRoot: dirname(h.path), environment: {} }), sceneImages: h.runtime().sceneImages });
  const state = await h.read();
  const asset = Object.values(state.registry.assets)[0];
  return { ...h, asset, server, url: `/api/projects/${h.project.projectId}/visuals`, async cleanup() { await server.close(); await h.cleanup(); } };
}

describe("registered image preview and scene state routes", () => {
  it("shows unresolved first-image state and retains prior assignment while approval and reconciliation are pending", async () => {
    const h = await imageProject();
    const server = createLocalShellServer({ ...createLocalShellServerDependencies({ workspaceRoot: dirname(h.path), environment: {} }), sceneImages: h.runtime().sceneImages });
    const url = `/api/projects/${h.project.projectId}/visuals`;
    try {
      expect((await server.inject({ method: "GET", url })).json()).toMatchObject({ approvalCurrent: true, scenes: [{ readiness: "unresolved", canAttach: true }] });
      await h.seed();
      const active = await h.artifacts.loadActiveArtifactSet(h.project);
      if (active.status !== "loaded") throw new Error("Missing storyboard");
      expect((await h.artifacts.editArtifact({ ...h.project, expectedVersion: active.artifactSet.version!, edit: { field: "storyboard_scene_visual_requirement", artifactKind: "storyboard", path: "scene-1", value: { ...h.definition, brief: "A revised image intent." } } })).status).toBe("edited");
      expect((await server.inject({ method: "GET", url })).json()).toMatchObject({ approvalCurrent: false, scenes: [{ readiness: "blocked", canAttach: false, assignment: { assetId: expect.any(String) } }] });
      for (const stage of ["research_brief", "script", "storyboard"] as const) {
        await h.approvals.invalidateApproval({ ...h.project, stage, reason: "artifact-edited", invalidatedBy: "operator", invalidatedAt: imageFixtureNow });
        const metadata = await h.artifacts.readApprovalMetadata({ ...h.project, stage });
        if (metadata.status !== "available") throw new Error("Missing metadata");
        expect((await h.approvals.approve({ ...h.project, stage, artifactVersion: metadata.metadata.artifactVersion, artifactHash: metadata.metadata.artifactHash, approver: "operator" })).status).toBe("approved");
      }
      const before = await readFile(join(h.path, "artifacts/visual-materialization/active.json"));
      expect((await server.inject({ method: "GET", url })).json()).toMatchObject({ approvalCurrent: true, reviewRequired: true, scenes: [{ readiness: "stale", canAttach: false, assignment: { assetId: expect.any(String) } }] });
      expect(await readFile(join(h.path, "artifacts/visual-materialization/active.json"))).toEqual(before);
    } finally { await server.close(); await h.cleanup(); }
  });
  it("returns persisted scene fit, rights warnings, readiness and exact guards without exposing local file paths", async () => {
    const h = await setup();
    try {
      const result = await h.server.inject({ method: "GET", url: h.url });
      expect(result.statusCode).toBe(200);
      expect(result.json()).toMatchObject({ status: "ready", approvalCurrent: true, reviewRequired: false, scenes: [{ sceneId: "scene-1", requirementId: "visual-scene-1", readiness: "ready", canAttach: true, expected: (await h.input()).expected, assignment: { assetId: h.asset.assetId, presentation: { fit: "contain" }, warnings: expect.any(Array), previewUrl: `${h.url}/images/${h.asset.assetId}` } }] });
      expect(result.body).not.toContain(h.path);
      expect(result.body).not.toContain(h.asset.reference.path);
      expect(result.body).not.toContain("activationIdentity");
      const preview = await h.server.inject({ method: "GET", url: `${h.url}/images/${h.asset.assetId}` });
      expect(preview.statusCode).toBe(200);
      expect(preview.headers["content-type"]).toBe("image/png");
      expect(preview.headers["x-content-type-options"]).toBe("nosniff");
      expect(preview.rawPayload).toEqual(await readFile(imageFixturePath("three-panels.png")));
    } finally { await h.cleanup(); }
  });

  it("preserves EXIF bytes while reporting orientation-aware dimensions and per-use cover framing", async () => {
    const h = await setup(true);
    try {
      const result = await h.server.inject({ method: "GET", url: h.url });
      expect(result.json()).toMatchObject({ scenes: [{ assignment: { presentation: { fit: "cover" }, width: 48, height: 96 } }] });
      const preview = await h.server.inject({ method: "GET", url: `${h.url}/images/${h.asset.assetId}` });
      expect(preview.headers["content-type"]).toBe("image/jpeg");
      expect(preview.rawPayload).toEqual(await readFile(imageFixturePath("oriented.jpg")));
    } finally { await h.cleanup(); }
  });

  it.each(["missing", "tampered", "unsafe"] as const)("blocks %s bytes with recovery and leaves persisted assignment intact", async kind => {
    const h = await setup();
    try {
      const path = join(h.path, h.asset.reference.path);
      if (kind === "tampered") await writeFile(path, "different bytes");
      else { await rm(path); if (kind === "unsafe") await symlink(imageFixturePath("three-panels.png"), path); }
      const ledger = await readFile(join(h.path, "artifacts/visual-materialization/active.json"));
      const preview = await h.server.inject({ method: "GET", url: `${h.url}/images/${h.asset.assetId}` });
      expect(preview.statusCode).toBe(409);
      expect(preview.json()).toMatchObject({ status: "blocked", issues: [{ message: expect.stringMatching(/restore|registered|contain/i) }] });
      const state = await h.server.inject({ method: "GET", url: h.url });
      expect(state.json()).toMatchObject({ scenes: [{ readiness: "blocked", assignment: { assetId: h.asset.assetId } }] });
      expect(await readFile(join(h.path, "artifacts/visual-materialization/active.json"))).toEqual(ledger);
    } finally { await h.cleanup(); }
  });

  it("rejects arbitrary paths, unknown assets and assets from another project", async () => {
    const h = await setup();
    const other = await imageProject();
    const server = createLocalShellServer({ ...createLocalShellServerDependencies({ workspaceRoot: dirname(other.path), environment: {} }), sceneImages: other.runtime().sceneImages });
    try {
      expect((await h.server.inject({ method: "GET", url: `${h.url}/images/${h.asset.assetId}?path=/etc/passwd` })).statusCode).toBe(400);
      expect((await h.server.inject({ method: "GET", url: `${h.url}/images/unknown` })).statusCode).toBe(404);
      expect((await server.inject({ method: "GET", url: `/api/projects/${other.project.projectId}/visuals/images/${h.asset.assetId}` })).statusCode).toBe(404);
    } finally { await server.close(); await other.cleanup(); await h.cleanup(); }
  });
});
