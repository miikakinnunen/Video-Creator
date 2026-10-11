import { readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { runVisualMaterializationCommand, visualMaterializationActivePath, visualMaterializationArtifactId, visualMaterializationVersionsDirectory } from "../../src/index.js";
import { materializationProject } from "./helpers/materialization-project.js";

const cleanup: (() => Promise<void>)[] = [];
afterEach(async () => { await Promise.all(cleanup.splice(0).map((remove) => remove())); });
async function project() {
  const value = await materializationProject();
  cleanup.push(value.cleanup);
  return value;
}
const declaration = { declarationId: "original-title", kind: "typography", sourceRefs: [], dataIdentities: [], parameters: { text: "Approved title" } } as const;

describe("explicit public materialization preparation", () => {
  it("initializes and registers complete unresolved graphics coverage, without claiming visual readiness", async () => {
    const p = await project();
    const before = await p.workspace.loadProject({ projectId: p.projectId });
    expect(before.status === "loaded" && before.snapshot.manifest.artifacts[visualMaterializationArtifactId]).toBeUndefined();
    await expect(readFile(join(p.projectPath, "assets/asset-registry.json"))).rejects.toMatchObject({ code: "ENOENT" });
    const prepared = await p.service.prepareForAuthoring({ projectId: p.projectId });
    expect(prepared).toMatchObject({ status: "saved", materialization: { storyboard: p.storyboard().identity, version: { version: 1 } } });
    if (prepared.status !== "saved") throw new Error("Expected preparation");
    expect(prepared.materialization.entries).toEqual(p.storyboard().requirements.map(({ sceneId, requirementId }) => expect.objectContaining({ sceneId, requirementId, status: "unresolved" })));
    const loaded = await p.workspace.loadProject({ projectId: p.projectId });
    expect(loaded).toMatchObject({ status: "loaded", snapshot: { manifest: { artifacts: { [visualMaterializationArtifactId]: { path: visualMaterializationActivePath } } } } });
    expect(await p.assets.ensureAssetRegistry({ projectId: p.projectId })).toMatchObject({ status: "ready", registry: { assets: {} } });
    expect(await p.service.readState({ projectId: p.projectId })).toMatchObject({ status: "blocked", issues: expect.arrayContaining([expect.objectContaining({ code: "fulfillment-required", sceneId: "scene-1" })]) });
  });

  it("repeats preparation through the root command without changing bytes, registrations, or semantic versions", async () => {
    const p = await project();
    await p.service.prepareForAuthoring({ projectId: p.projectId });
    const bytes = await readFile(join(p.projectPath, visualMaterializationActivePath), "utf8");
    const workspace = await p.workspace.loadProject({ projectId: p.projectId });
    const result = await runVisualMaterializationCommand({
      command: "prepare-for-authoring", projectId: p.projectId,
      dependencies: { service: p.service, candidateIntake: { resolveCandidate: async () => { throw new Error("Preparation must not acquire media"); } } }
    });
    expect(result).toMatchObject({ ok: true, code: "visual-authoring-prepared", data: { status: "unchanged" } });
    expect(await readFile(join(p.projectPath, visualMaterializationActivePath), "utf8")).toBe(bytes);
    expect(await p.workspace.loadProject({ projectId: p.projectId })).toEqual(workspace);
    expect(await readdir(join(p.projectPath, visualMaterializationVersionsDirectory))).toEqual(["v1.json"]);
  });

  it("preserves fulfilled, failed, unresolved, attribution, and rights-warning evidence unchanged", async () => {
    const p = await project();
    await p.service.recordCompositionDeclaration({ projectId: p.projectId, sceneId: "scene-1", requirementId: "graphic-1", declaration, context: { attributionRefs: ["source:1"], rightsWarningRefs: ["review:1"], assumptions: ["Original typography"] } });
    await p.service.recordFailure({ projectId: p.projectId, sceneId: "scene-2", requirementId: "graphic-2", code: "candidate-inspection-failed", message: "Inspect original graphic", recovery: "resolve-visual-requirement" });
    const before = await p.persistence.read({ projectId: p.projectId });
    const bytes = await readFile(join(p.projectPath, visualMaterializationActivePath), "utf8");
    const prepared = await p.service.prepareForAuthoring({ projectId: p.projectId });
    expect(prepared.status).toBe("unchanged");
    if (before.status !== "current" || prepared.status !== "unchanged") throw new Error("Expected current unchanged ledger");
    expect(prepared.materialization).toEqual(before.materialization);
    expect(prepared.materialization.entries.map((entry) => entry.status)).toEqual(["fulfilled", "failed", "unresolved"]);
    expect(await readFile(join(p.projectPath, visualMaterializationActivePath), "utf8")).toBe(bytes);
  });

  it.each(["storyboard", "approval", "coverage"] as const)("rejects changed %s without rebinding previous fulfillment", async (changed) => {
    const p = await project();
    await p.service.recordCompositionDeclaration({ projectId: p.projectId, sceneId: "scene-1", requirementId: "graphic-1", declaration });
    const before = await readFile(join(p.projectPath, visualMaterializationActivePath), "utf8");
    const storyboard = p.storyboard();
    p.setStoryboard({
      ...storyboard,
      identity: { ...storyboard.identity, ...(changed === "storyboard" ? { artifactVersion: 2, artifactHash: `sha256:${"b".repeat(64)}` } : changed === "approval" ? { approvalId: "approval-2" } : {}) },
      requirements: changed === "coverage" ? [...storyboard.requirements, { sceneId: "scene-4", requirementId: "graphic-4", kind: "generated-graphic" }] : storyboard.requirements
    });
    expect(await p.service.prepareForAuthoring({ projectId: p.projectId })).toMatchObject({ status: "blocked", issues: expect.arrayContaining([expect.objectContaining({ code: changed === "storyboard" ? "stale-storyboard" : changed === "approval" ? "stale-storyboard-approval" : "incomplete-scene-coverage" })]) });
    expect(await readFile(join(p.projectPath, visualMaterializationActivePath), "utf8")).toBe(before);
    expect(await readdir(join(p.projectPath, visualMaterializationVersionsDirectory))).toEqual(["v1.json"]);
  });

  it.each(["corrupt", "tampered"] as const)("returns exact recovery for %s input and preserves the historical valid version", async (changed) => {
    const p = await project();
    await p.service.recordCompositionDeclaration({ projectId: p.projectId, sceneId: "scene-1", requirementId: "graphic-1", declaration });
    const historical = await readFile(join(p.projectPath, visualMaterializationVersionsDirectory, "v1.json"), "utf8");
    const raw = JSON.parse(historical);
    raw.entries[0].fulfillment.declaration.parameters.text = "Unauthorized edit";
    const invalid = changed === "corrupt" ? "{ invalid JSON" : JSON.stringify(raw);
    await writeFile(join(p.projectPath, visualMaterializationActivePath), invalid);
    expect(await p.service.prepareForAuthoring({ projectId: p.projectId })).toMatchObject({ status: "invalid", issues: expect.arrayContaining([expect.objectContaining({ code: changed === "corrupt" ? "malformed-field" : "materialization-hash-mismatch" })]) });
    expect(await readFile(join(p.projectPath, visualMaterializationActivePath), "utf8")).toBe(invalid);
    expect(await readFile(join(p.projectPath, visualMaterializationVersionsDirectory, "v1.json"), "utf8")).toBe(historical);
  });

  it("blocks missing current approval with public recovery and no ledger", async () => {
    const p = await project();
    p.setApprovalCurrent(false);
    expect(await p.service.prepareForAuthoring({ projectId: p.projectId })).toMatchObject({ status: "blocked", issues: [{ code: "stale-storyboard-approval", recovery: "refresh-storyboard-approval" }] });
    expect(await p.persistence.read({ projectId: p.projectId })).toEqual({ status: "missing" });
  });
});
