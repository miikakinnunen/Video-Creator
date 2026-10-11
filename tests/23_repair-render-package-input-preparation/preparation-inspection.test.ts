import { readFile, readdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { afterEach, describe, expect, it } from "vitest";
import { createProductionPackagePreparationInspector, visualMaterializationActivePath, type AssetFileReferenceChecker } from "../../src/index.js";
import { materializationProject } from "./helpers/materialization-project.js";
import { currentTimeline } from "./helpers/current-timeline.js";

const cleanup: (() => Promise<void>)[] = [];
afterEach(async () => { await Promise.all(cleanup.splice(0).map((remove) => remove())); });
async function project() {
  const p = await materializationProject();
  cleanup.push(p.cleanup);
  const timeline = await currentTimeline(p);
  let approved = true;
  const fileReferences: AssetFileReferenceChecker = {
    exists: async () => true,
    async inspectIdentity(input) {
      try {
        const bytes = await readFile(join(input.projectPath, input.path));
        return { status: "verified", byteSize: bytes.length, contentHash: `sha256:${createHash("sha256").update(bytes).digest("hex")}` };
      } catch { return { status: "missing", message: "Restore the frozen file." }; }
    }
  };
  const inspector = createProductionPackagePreparationInspector({
    workspace: p.workspace, timeline: timeline.service, assets: p.assets, materialization: p.persistence, fileReferences,
    storyboard: { readCurrent: async () => approved ? { status: "current", value: p.storyboard() } : { status: "blocked", issues: [{ code: "stale-storyboard-approval", message: "Approve current storyboard.", recovery: "refresh-storyboard-approval" }] } }
  });
  return { ...p, inspector, timeline, setApproved: (value: boolean) => { approved = value; } };
}

describe("nonmutating preparation inspection", () => {
  it("reports missing preparable registry/ledger without changing the project or claiming render readiness", async () => {
    const p = await project();
    const before = await p.workspace.loadProject({ projectId: p.projectId });
    const files = await readdir(p.projectPath, { recursive: true });
    expect(await p.inspector.inspect({ projectId: p.projectId })).toMatchObject({
      status: "authorable", preparationRequired: { registry: true, materialization: true }, visualReadiness: "blocked",
      pendingGraphics: p.storyboard().requirements
    });
    expect(await readdir(p.projectPath, { recursive: true })).toEqual(files);
    expect(await p.workspace.loadProject({ projectId: p.projectId })).toEqual(before);
    expect(await p.assets.inspectAssetRegistry({ projectId: p.projectId })).toMatchObject({ status: "missing" });
    expect(await p.persistence.read({ projectId: p.projectId })).toEqual({ status: "missing" });
  });

  it("preserves prepared unresolved state on repeated inspection", async () => {
    const p = await project();
    await p.service.prepareForAuthoring({ projectId: p.projectId });
    const before = await p.workspace.loadProject({ projectId: p.projectId });
    const bytes = await readFile(join(p.projectPath, visualMaterializationActivePath), "utf8");
    expect(await p.inspector.inspect({ projectId: p.projectId })).toMatchObject({ status: "authorable", preparationRequired: { registry: false, materialization: false }, visualReadiness: "blocked", pendingGraphics: p.storyboard().requirements });
    expect(await p.workspace.loadProject({ projectId: p.projectId })).toEqual(before);
    expect(await readFile(join(p.projectPath, visualMaterializationActivePath), "utf8")).toBe(bytes);
  });

  it("distinguishes fulfilled readiness from pending authoring and retains warnings", async () => {
    const p = await project();
    for (const requirement of p.storyboard().requirements) {
      await p.service.recordCompositionDeclaration({ ...requirement, projectId: p.projectId,
        declaration: { declarationId: requirement.requirementId, kind: "typography", parameters: { text: "Approved graphic" }, sourceRefs: [], dataIdentities: [] },
        context: { attributionRefs: ["source:1"], rightsWarningRefs: ["review:1"], assumptions: [] }
      });
    }
    expect(await p.inspector.inspect({ projectId: p.projectId })).toMatchObject({ status: "authorable", visualReadiness: "ready", pendingGraphics: [], warnings: expect.arrayContaining([expect.objectContaining({ code: "rights-warning" })]) });
  });

  it.each(["missing", "prepared"])("blocks unsupported unresolved treatment in a %s ledger", async (state) => {
    const p = await project();
    p.setStoryboard({ ...p.storyboard(), requirements: p.storyboard().requirements.map((requirement, index) => index === 0 ? { ...requirement, kind: "approved-asset" } : requirement) });
    if (state === "prepared") await p.service.prepareForAuthoring({ projectId: p.projectId });
    expect(await p.inspector.inspect({ projectId: p.projectId })).toMatchObject({ status: "blocked", issues: expect.arrayContaining([expect.objectContaining({ code: "unsupported-visual-authoring", sceneId: "scene-1", requirementId: "graphic-1", recovery: "resolve-visual-requirement" })]) });
  });

  it("blocks failed entries with their exact recovery instead of treating them as pending graphics", async () => {
    const p = await project();
    await p.service.recordFailure({ projectId: p.projectId, sceneId: "scene-2", requirementId: "graphic-2", code: "candidate-inspection-failed", message: "Fix original graphic", recovery: "resolve-visual-requirement" });
    expect(await p.inspector.inspect({ projectId: p.projectId })).toMatchObject({ status: "blocked", issues: expect.arrayContaining([expect.objectContaining({ code: "candidate-inspection-failed", sceneId: "scene-2", requirementId: "graphic-2" })]) });
  });

  it("blocks tampered ledger content without repairing it during inspection", async () => {
    const p = await project();
    await p.service.prepareForAuthoring({ projectId: p.projectId });
    const path = join(p.projectPath, visualMaterializationActivePath);
    const raw = JSON.parse(await readFile(path, "utf8"));
    raw.entries[0].issue.message = "Tampered";
    const bytes = JSON.stringify(raw);
    await writeFile(path, bytes);
    expect(await p.inspector.inspect({ projectId: p.projectId })).toMatchObject({ status: "blocked", issues: expect.arrayContaining([expect.objectContaining({ code: "materialization-hash-mismatch" })]) });
    expect(await readFile(path, "utf8")).toBe(bytes);
  });

  it.each(["bytes", "byte-size"])("blocks fulfilled media with changed %s while preserving all prior entries", async (changed) => {
    const p = await project();
    await p.assets.ensureAssetRegistry({ projectId: p.projectId });
    const path = "assets/original.png";
    const bytes = Buffer.from("original frozen bytes");
    await writeFile(join(p.projectPath, path), bytes);
    const hash = `sha256:${createHash("sha256").update(bytes).digest("hex")}`;
    const registered = await p.assets.registerAsset({ projectId: p.projectId, type: "uploaded-asset", reference: { kind: "project-file", path }, contentHash: hash, byteSize: bytes.length, intendedUsages: [{ sceneId: "scene-1", requirementId: "graphic-1" }] });
    if (registered.status !== "registered") throw new Error(JSON.stringify(registered));
    await p.service.prepareForAuthoring({ projectId: p.projectId });
    const persisted = await p.persistence.read({ projectId: p.projectId });
    if (persisted.status !== "current") throw new Error("Expected current ledger");
    await p.persistence.save({ projectId: p.projectId, materialization: { ...persisted.materialization, entries: persisted.materialization.entries.map((entry, index) => index === 0 ? { sceneId: entry.sceneId, requirementId: entry.requirementId, status: "fulfilled", fulfillment: { kind: "registered-asset", assetId: registered.asset.assetId, contentHash: hash } } : entry) } });
    const ledger = await readFile(join(p.projectPath, visualMaterializationActivePath), "utf8");
    expect(await p.inspector.inspect({ projectId: p.projectId })).toMatchObject({ status: "authorable" });
    if (changed === "bytes") await writeFile(join(p.projectPath, path), "tampered frozen bytes");
    else {
      await p.assets.updateAssetMetadata({ projectId: p.projectId, assetId: registered.asset.assetId, byteSize: bytes.length + 1 });
      await p.assets.ensureAssetRegistry({ projectId: p.projectId });
    }
    expect(await p.inspector.inspect({ projectId: p.projectId })).toMatchObject({ status: "blocked", issues: expect.arrayContaining([expect.objectContaining({ code: changed === "bytes" ? "asset-file-hash-mismatch" : "missing-asset-file", sceneId: "scene-1", requirementId: "graphic-1" })]) });
    expect(await readFile(join(p.projectPath, visualMaterializationActivePath), "utf8")).toBe(ledger);
  });

  it.each(["approval", "narration", "storyboard"])("blocks changed current %s evidence", async (changed) => {
    const p = await project();
    if (changed === "approval") p.setApproved(false);
    if (changed === "narration") p.timeline.setAvailable(false);
    if (changed === "storyboard") p.setStoryboard({ ...p.storyboard(), identity: { ...p.storyboard().identity, artifactVersion: 2 } });
    expect(await p.inspector.inspect({ projectId: p.projectId })).toMatchObject({ status: "blocked", issues: expect.arrayContaining([expect.objectContaining({ code: changed === "approval" ? "stale-storyboard-approval" : changed === "narration" ? "missing-narration" : "stale-storyboard" })]) });
  });

  it("blocks missing dependencies with setup guidance", async () => {
    const p = await project();
    const inspector = createProductionPackagePreparationInspector({ workspace: p.workspace });
    expect(await inspector.inspect({ projectId: p.projectId })).toMatchObject({ status: "blocked", issues: expect.arrayContaining([expect.objectContaining({ code: "preparation-dependency-missing", message: expect.stringContaining("storyboard") })]) });
  });

  it("blocks a structurally valid registry that differs from its registered bytes", async () => {
    const p = await project();
    await p.service.prepareForAuthoring({ projectId: p.projectId });
    const path = join(p.projectPath, "assets/asset-registry.json");
    const raw = JSON.parse(await readFile(path, "utf8"));
    raw.updatedAt = "2026-10-11T13:00:00.000Z";
    const bytes = JSON.stringify(raw);
    await writeFile(path, bytes);
    expect(await p.inspector.inspect({ projectId: p.projectId })).toMatchObject({ status: "blocked", issues: expect.arrayContaining([expect.objectContaining({ code: "asset-registry-registration-invalid" })]) });
    expect(await readFile(path, "utf8")).toBe(bytes);
  });

  it.each(["registry", "materialization"])("requires recovery when registered %s evidence disappears", async (missing) => {
    const p = await project();
    await p.service.prepareForAuthoring({ projectId: p.projectId });
    await rm(join(p.projectPath, missing === "registry" ? "assets/asset-registry.json" : visualMaterializationActivePath));
    const files = await readdir(p.projectPath, { recursive: true });
    expect(await p.inspector.inspect({ projectId: p.projectId })).toMatchObject({ status: "blocked", issues: expect.arrayContaining([expect.objectContaining({ code: missing === "registry" ? "asset-registry-missing" : "missing-materialization" })]) });
    expect(await readdir(p.projectPath, { recursive: true })).toEqual(files);
  });

  it("requires explicit recovery for an unregistered current ledger", async () => {
    const p = await project();
    await p.service.prepareForAuthoring({ projectId: p.projectId });
    await p.workspace.unregisterArtifacts({ projectId: p.projectId, artifactIds: ["visual-materialization"] });
    const before = await p.workspace.loadProject({ projectId: p.projectId });
    expect(await p.inspector.inspect({ projectId: p.projectId })).toMatchObject({ status: "blocked", issues: expect.arrayContaining([expect.objectContaining({ code: "materialization-registration-invalid" })]) });
    expect(await p.workspace.loadProject({ projectId: p.projectId })).toEqual(before);
  });

  it("reports registry registration as explicit preparation without registering during inspection", async () => {
    const p = await project();
    await p.assets.ensureAssetRegistry({ projectId: p.projectId });
    await p.workspace.unregisterArtifacts({ projectId: p.projectId, artifactIds: ["asset-registry"] });
    const before = await p.workspace.loadProject({ projectId: p.projectId });
    expect(await p.inspector.inspect({ projectId: p.projectId })).toMatchObject({ status: "authorable", preparationRequired: { registry: true, materialization: true } });
    expect(await p.workspace.loadProject({ projectId: p.projectId })).toEqual(before);
  });

  it("blocks a ledger bound to a different project during inspection", async () => {
    const p = await project();
    await p.service.prepareForAuthoring({ projectId: p.projectId });
    const current = await p.persistence.read({ projectId: p.projectId });
    if (current.status !== "current") throw new Error("Expected current ledger");
    await p.persistence.save({ projectId: p.projectId, materialization: { ...current.materialization, projectId: "another-project" } });
    expect(await p.inspector.inspect({ projectId: p.projectId })).toMatchObject({ status: "blocked", issues: expect.arrayContaining([expect.objectContaining({ code: "malformed-field", field: "projectId" })]) });
  });
});
