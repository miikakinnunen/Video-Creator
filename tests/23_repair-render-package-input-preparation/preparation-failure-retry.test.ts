import { readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { createAssetRightsRegistryService, visualMaterializationActivePath, visualMaterializationVersionsDirectory } from "../../src/index.js";
import { materializationProject, now } from "./helpers/materialization-project.js";

const cleanup: (() => Promise<void>)[] = [];
afterEach(async () => { await Promise.all(cleanup.splice(0).map((remove) => remove())); });
async function project() { const value = await materializationProject(); cleanup.push(value.cleanup); return value; }
const declaration = { declarationId: "graphic-1", kind: "typography", sourceRefs: [], dataIdentities: [], parameters: { text: "Approved original" } } as const;

describe("preparation failure, retry, and conflict preservation", () => {
  it("reports missing registry registration dependency without creating files", async () => {
    const p = await project();
    const assets = createAssetRightsRegistryService({ now: () => now, createId: () => "unused", workspace: { capability: p.workspace.capability, loadProject: p.workspace.loadProject }, fileReferences: { exists: async () => true } });
    expect(await assets.ensureAssetRegistry({ projectId: p.projectId })).toEqual({ status: "dependency-missing", dependency: "workspace.registerArtifact" });
    expect(await assets.inspectAssetRegistry({ projectId: p.projectId })).toEqual({ status: "missing" });
  });

  it("preserves absent registry state on failed registration and prepares successfully on retry", async () => {
    const p = await project();
    p.setFailAssetRegistration(true);
    expect(await p.service.prepareForAuthoring({ projectId: p.projectId })).toMatchObject({ status: "blocked", issues: [{ code: "missing-asset" }] });
    expect(await p.assets.inspectAssetRegistry({ projectId: p.projectId })).toEqual({ status: "missing" });
    expect(await p.persistence.read({ projectId: p.projectId })).toEqual({ status: "missing" });
    p.setFailAssetRegistration(false);
    expect(await p.service.prepareForAuthoring({ projectId: p.projectId })).toMatchObject({ status: "saved", materialization: { version: { version: 1 } } });
  });

  it("retains valid registry preparation after ledger registration fails and retries without redundant versions", async () => {
    const p = await project();
    p.setFailRegistration(true);
    expect(await p.service.prepareForAuthoring({ projectId: p.projectId })).toMatchObject({ status: "failed", issues: [{ code: "persistence-failed", recovery: "retry-materialization-save" }] });
    const registry = await p.assets.inspectAssetRegistry({ projectId: p.projectId });
    expect(registry.status).toBe("ready");
    const bytes = await readFile(join(p.projectPath, "assets/asset-registry.json"), "utf8");
    expect(await p.persistence.read({ projectId: p.projectId })).toEqual({ status: "missing" });
    expect(await readdir(join(p.projectPath, visualMaterializationVersionsDirectory))).toEqual([]);
    p.setFailRegistration(false);
    expect(await p.service.prepareForAuthoring({ projectId: p.projectId })).toMatchObject({ status: "saved", materialization: { version: { version: 1 } } });
    expect(await p.service.prepareForAuthoring({ projectId: p.projectId })).toMatchObject({ status: "unchanged", materialization: { version: { version: 1 } } });
    expect(await readFile(join(p.projectPath, "assets/asset-registry.json"), "utf8")).toBe(bytes);
    expect(await readdir(join(p.projectPath, visualMaterializationVersionsDirectory))).toEqual(["v1.json"]);
  });

  it("preserves prior fulfillment and package bytes after failed successor persistence", async () => {
    const p = await project();
    await p.service.recordCompositionDeclaration({ projectId: p.projectId, sceneId: "scene-1", requirementId: "graphic-1", declaration });
    const ledger = await readFile(join(p.projectPath, visualMaterializationActivePath), "utf8");
    const packagePath = join(p.projectPath, "prior-package.json");
    await writeFile(packagePath, "Prior valid package sentinel");
    p.setFailRegistration(true);
    expect(await p.service.recordFailure({ projectId: p.projectId, sceneId: "scene-2", requirementId: "graphic-2", code: "candidate-inspection-failed", message: "Failed successor", recovery: "resolve-visual-requirement" })).toMatchObject({ status: "failed", previousValidVersion: { version: 1 } });
    expect(await readFile(join(p.projectPath, visualMaterializationActivePath), "utf8")).toBe(ledger);
    expect(await readFile(packagePath, "utf8")).toBe("Prior valid package sentinel");
    expect(await p.service.prepareForAuthoring({ projectId: p.projectId })).toMatchObject({ status: "unchanged", materialization: { version: { version: 1 } } });
  });

  it.each(["storyboard", "approval", "coverage", "unapproved"])("rejects a mid-preparation %s change before publishing a ledger", async (changed) => {
    const p = await project();
    let reads = 0;
    p.setReadHook(async () => {
      if (++reads !== 1) return;
      if (changed === "unapproved") p.setApprovalCurrent(false);
      else p.setStoryboard({
        ...p.storyboard(),
        identity: { ...p.storyboard().identity, ...(changed === "storyboard" ? { artifactVersion: 2 } : changed === "approval" ? { approvalId: "approval-2" } : {}) },
        requirements: changed === "coverage" ? [...p.storyboard().requirements, { sceneId: "scene-4", requirementId: "graphic-4", kind: "generated-graphic" }] : p.storyboard().requirements
      });
    });
    expect(await p.service.prepareForAuthoring({ projectId: p.projectId })).toMatchObject({ status: "blocked", issues: expect.arrayContaining([expect.objectContaining({ code: changed === "unapproved" ? "stale-storyboard-approval" : "materialization-conflict" })]) });
    expect(await p.persistence.read({ projectId: p.projectId })).toEqual({ status: "missing" });
  });

  it("rejects intervening fulfillment without overwriting it with unresolved preparation", async () => {
    const p = await project();
    let interrupted = false;
    p.setReadHook(async () => {
      if (interrupted) return;
      interrupted = true;
      await p.service.recordCompositionDeclaration({ projectId: p.projectId, sceneId: "scene-1", requirementId: "graphic-1", declaration });
    });
    expect(await p.service.prepareForAuthoring({ projectId: p.projectId })).toMatchObject({ status: "blocked", issues: expect.arrayContaining([expect.objectContaining({ code: "materialization-conflict" })]) });
    const current = await p.persistence.read({ projectId: p.projectId });
    expect(current).toMatchObject({ status: "current", materialization: { version: { version: 1 }, entries: [expect.objectContaining({ status: "fulfilled" }), expect.objectContaining({ status: "unresolved" }), expect.objectContaining({ status: "unresolved" })] } });
    expect(await readdir(join(p.projectPath, visualMaterializationVersionsDirectory))).toEqual(["v1.json"]);
  });

  it("reports input inspection failure as structured preparation diagnostics", async () => {
    const p = await project();
    p.setReadHook(async () => { throw new Error("Current approval storage unavailable"); });
    expect(await p.service.prepareForAuthoring({ projectId: p.projectId })).toMatchObject({ status: "blocked", issues: [expect.objectContaining({ code: "preparation-input-failed", message: expect.stringContaining("approval storage") })] });
    expect(await p.persistence.read({ projectId: p.projectId })).toEqual({ status: "missing" });
  });

  it("rejects overlapping preparation with refresh guidance and retains the first valid version", async () => {
    const p = await project();
    let release!: () => void;
    let entered!: () => void;
    const gate = new Promise<void>((resolve) => { release = resolve; });
    const started = new Promise<void>((resolve) => { entered = resolve; });
    let first = true;
    p.setReadHook(async () => { if (!first) return; first = false; entered(); await gate; });
    const preparing = p.service.prepareForAuthoring({ projectId: p.projectId });
    await started;
    try {
      expect(await p.service.prepareForAuthoring({ projectId: p.projectId })).toMatchObject({ status: "blocked", issues: expect.arrayContaining([expect.objectContaining({ code: "materialization-conflict", recovery: "retry-materialization-save" })]) });
    } finally { release(); await preparing; }
    expect(await p.persistence.read({ projectId: p.projectId })).toMatchObject({ status: "current", materialization: { version: { version: 1 } } });
    expect(await readdir(join(p.projectPath, visualMaterializationVersionsDirectory))).toEqual(["v1.json"]);
  });

  it("rejects a valid ledger belonging to another project without changing either evidence or registration", async () => {
    const p = await project();
    await p.service.prepareForAuthoring({ projectId: p.projectId });
    const current = await p.persistence.read({ projectId: p.projectId });
    if (current.status !== "current") throw new Error("Expected ledger");
    await p.persistence.save({ projectId: p.projectId, materialization: { ...current.materialization, projectId: "other-project" } });
    const before = await readFile(join(p.projectPath, visualMaterializationActivePath), "utf8");
    const manifest = await p.workspace.loadProject({ projectId: p.projectId });
    expect(await p.service.prepareForAuthoring({ projectId: p.projectId })).toMatchObject({ status: "invalid", issues: [expect.objectContaining({ code: "malformed-field", field: "projectId" })] });
    expect(await readFile(join(p.projectPath, visualMaterializationActivePath), "utf8")).toBe(before);
    expect(await p.workspace.loadProject({ projectId: p.projectId })).toEqual(manifest);
  });
});
