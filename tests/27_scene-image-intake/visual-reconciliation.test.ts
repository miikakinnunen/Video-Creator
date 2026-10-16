import { createHash } from "node:crypto";
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import * as api from "../../src/index.js";
import { inspectProductionVisualFile } from "../../src/visual-materialization/production-visual-runtime.js";
import type { AssetRegistry, VisualMaterializationFile, VisualRequirement } from "../../src/index.js";
import type { VisualMaterializationCurrentInputs, VisualMaterializationStoryboardInput } from "../../src/visual-materialization/materialization-input-reader.js";
import { createImageLedgerFixture, imageFixtureNow, imageFixturePath } from "./fixtures/image-contract-fixtures.js";

const definitions: VisualRequirement[] = [
  { kind: "supplied-image", requirementId: "visual-scene-1", brief: "Unchanged supplied panels." },
  { kind: "generated-graphic", requirementId: "visual-scene-2", brief: "An approved chart." },
  { kind: "supplied-image", requirementId: "visual-scene-3", brief: "A removed image." }
];

describe("reviewed visual assignment reconciliation", () => {
  it("reviews exact semantics, carries only confirmed unchanged verified entries, and persists complete successor coverage", async () => {
    const h = await harness();
    try {
      const before = await h.stored();
      const review = await h.review();
      expect(review).toMatchObject({ status: "review", historyAvailable: true, entries: [
        { sceneId: "scene-1", requirementId: "visual-scene-1", canCarryForward: true },
        { sceneId: "scene-2", requirementId: "visual-scene-2", canCarryForward: false },
        { sceneId: "scene-4", requirementId: "visual-scene-4", canCarryForward: false }
      ] });
      expect(await h.stored()).toEqual(before);
      const result = await h.service().reconcile({ projectId: "image-project", expected: review.expected, mode: "carry-forward", reviewed: [{ sceneId: "scene-1", requirementId: "visual-scene-1" }] });
      expect(result).toMatchObject({ status: "saved", materialization: { version: { version: 2 }, versionHistory: [{ version: 1, active: false }, { version: 2, active: true }], storyboard: h.current.storyboard.identity, entries: [
        expect.objectContaining({ sceneId: "scene-1", status: "fulfilled", fulfillment: { kind: "registered-asset", assetId: "image-1", contentHash: h.hash, presentation: { fit: "cover" } } }),
        expect.objectContaining({ sceneId: "scene-2", status: "unresolved" }),
        expect.objectContaining({ sceneId: "scene-4", status: "unresolved" })
      ] } });
      expect(JSON.parse(await readFile(join(h.projectPath, "artifacts/visual-materialization/versions/v1.json"), "utf8"))).toEqual(before);
      expect((await h.stored()).entries.some(entry => entry.sceneId === "scene-3")).toBe(false);
      expect((await h.normalService().readState({ projectId: "image-project" })).status).toBe("blocked");
    } finally { await h.cleanup(); }
  });

  it("blocks inferred carry-forward without matching historical identity and permits explicit unresolved reset", async () => {
    const h = await harness();
    try {
      await rm(join(h.projectPath, "historical-storyboard.json"));
      const before = await h.stored();
      const review = await h.review();
      expect(review).toMatchObject({ status: "review", historyAvailable: false });
      expect(review.entries.every((entry: { canCarryForward: boolean }) => !entry.canCarryForward)).toBe(true);
      expect((await h.service().reconcile({ projectId: "image-project", expected: review.expected, mode: "carry-forward", reviewed: [] })).status).toBe("blocked");
      expect(await h.stored()).toEqual(before);
      const reset = await h.service().reconcile({ projectId: "image-project", expected: review.expected, mode: "reset", reviewed: [] });
      expect(reset.status).toBe("saved");
      expect((await h.stored()).entries.every(entry => entry.status === "unresolved")).toBe(true);
      expect(await readFile(join(h.projectPath, "assets/media/panels.png"))).toEqual(await readFile(imageFixturePath("three-panels.png")));
      expect(JSON.parse(await readFile(join(h.projectPath, "artifacts/visual-materialization/versions/v1.json"), "utf8"))).toEqual(before);
    } finally { await h.cleanup(); }
  });

  it("carries an explicitly reviewed unchanged graphic declaration without inventing image fulfillment", async () => {
    const h = await harness();
    try {
      const historical = JSON.parse(await readFile(join(h.projectPath, "historical-storyboard.json"), "utf8"));
      h.current.storyboard.requirements[1] = historical.requirements[1];
      const before = await h.stored();
      const review = await h.review();
      expect(review.entries[1]).toMatchObject({ canCarryForward: true, reason: "unchanged-verified" });
      const result = await h.service().reconcile({ projectId: "image-project", expected: review.expected, mode: "carry-forward", reviewed: [{ sceneId: "scene-2", requirementId: "visual-scene-2" }] });
      expect(result.status).toBe("saved");
      const after = await h.stored();
      expect(after.entries[1]).toEqual(before.entries[1]);
      expect(after.entries[0].status).toBe("unresolved");
    } finally { await h.cleanup(); }
  });

  it.each(["brief", "kind", "source", "asset", "missing-definition", "wrong-history"])("does not infer equivalence when %s evidence changes", async problem => {
    const h = await harness();
    try {
      const first = h.current.storyboard.requirements[0];
      if (problem === "brief") first.definition = { ...definitions[0], brief: "New image content" };
      if (problem === "kind") { first.kind = "footage-placeholder"; first.definition = { ...definitions[0], kind: "footage-placeholder" }; }
      if (problem === "source" || problem === "asset") {
        const make = (suffix: string): VisualRequirement => problem === "source"
          ? { kind: "source-capture", requirementId: first.requirementId, brief: "Same brief", sourceRefs: [{ sourceId: suffix, excerpt: "Transit" }] }
          : { kind: "approved-asset", requirementId: first.requirementId, brief: "Same brief", assetId: suffix };
        const historical = JSON.parse(await readFile(join(h.projectPath, "historical-storyboard.json"), "utf8"));
        historical.requirements[0] = { ...first, kind: make("old").kind, definition: make("old") };
        await writeFile(join(h.projectPath, "historical-storyboard.json"), JSON.stringify(historical));
        first.kind = make("new").kind; first.definition = make("new");
      }
      if (problem === "missing-definition") delete first.definition;
      if (problem === "wrong-history") {
        const historical = JSON.parse(await readFile(join(h.projectPath, "historical-storyboard.json"), "utf8"));
        historical.identity.artifactHash = `sha256:${"f".repeat(64)}`;
        await writeFile(join(h.projectPath, "historical-storyboard.json"), JSON.stringify(historical));
      }
      const review = await h.review();
      expect(review.entries[0].canCarryForward).toBe(false);
      expect(review.entries[0].reason).toBe(problem === "wrong-history" || problem === "missing-definition" ? "history-unavailable" : "requirement-changed");
    } finally { await h.cleanup(); }
  });

  it.each(["tampered", "missing", "size", "declaration"])("reverifies %s fulfillment before permitting carry-forward", async problem => {
    const h = await harness();
    try {
      // Use unchanged graphic semantics so declaration verification is reached.
      if (problem === "declaration") {
        const history = JSON.parse(await readFile(join(h.projectPath, "historical-storyboard.json"), "utf8"));
        h.current.storyboard.requirements[1] = history.requirements[1];
        const ledger = await h.stored();
        const entry = ledger.entries[1];
        if (entry.status !== "fulfilled" || entry.fulfillment.kind !== "composition-generated") throw new Error("Expected graphic");
        await h.persistence.save({ projectId: "image-project", materialization: { ...ledger, entries: ledger.entries.map(candidate => candidate === entry ? { ...entry, fulfillment: { ...entry.fulfillment, declarationHash: `sha256:${"e".repeat(64)}` } } : candidate) } });
      } else if (problem === "missing") await rm(join(h.projectPath, "assets/media/panels.png"));
      else if (problem === "tampered") await writeFile(join(h.projectPath, "assets/media/panels.png"), "changed image bytes");
      else h.current.registry.assets["image-1"].byteSize++;
      const review = await h.review();
      expect(review.entries[problem === "declaration" ? 1 : 0].canCarryForward).toBe(false);
    } finally { await h.cleanup(); }
  });

  it.each(["approval", "registry", "ledger"])("rejects %s changes after review without replacing newer state", async problem => {
    const h = await harness();
    try {
      const review = await h.review();
      if (problem === "approval") h.current.storyboard.identity.approvalId = "a-new-approval";
      if (problem === "registry") h.current.registry.assets["image-1"].rightsStatus = "licensed";
      if (problem === "ledger") {
        const prior = await h.stored();
        await h.persistence.save({ projectId: "image-project", materialization: { ...prior, entries: prior.entries.slice(0, 2) } });
      }
      const before = await h.stored();
      expect(await h.service().reconcile({ projectId: "image-project", expected: review.expected, mode: "reset", reviewed: [] })).toMatchObject({ status: "blocked", issues: [expect.objectContaining({ code: "materialization-conflict" })] });
      expect(await h.stored()).toEqual(before);
    } finally { await h.cleanup(); }
  });

  it("rechecks approval after reading historical evidence", async () => {
    const h = await harness();
    try {
      const review = await h.review();
      h.afterHistory(() => { h.current.storyboard.identity.approvalId = "approval-during-reconciliation"; });
      const before = await h.stored();
      expect((await h.service().reconcile({ projectId: "image-project", expected: review.expected, mode: "reset", reviewed: [] })).status).toBe("blocked");
      expect(await h.stored()).toEqual(before);
    } finally { await h.cleanup(); }
  });

  it("rechecks frozen image bytes before carrying a reviewed assignment", async () => {
    const h = await harness();
    try {
      const review = await h.review();
      h.afterHistory(async () => { await writeFile(join(h.projectPath, "assets/media/panels.png"), "changed after review"); });
      const before = await h.stored();
      expect((await h.service().reconcile({ projectId: "image-project", expected: review.expected, mode: "carry-forward", reviewed: [{ sceneId: "scene-1", requirementId: "visual-scene-1" }] })).status).toBe("blocked");
      expect(await h.stored()).toEqual(before);
    } finally { await h.cleanup(); }
  });

  it.each(["changed", "duplicate", "reset-selection"])("rejects an invalid %s review selection without persistence", async problem => {
    const h = await harness();
    try {
      const review = await h.review();
      const before = await h.stored();
      const selected = { sceneId: "scene-1", requirementId: "visual-scene-1" };
      const reviewed = problem === "changed" ? [{ sceneId: "scene-2", requirementId: "visual-scene-2" }] : problem === "duplicate" ? [selected, selected] : [selected];
      expect((await h.service().reconcile({ projectId: "image-project", expected: review.expected, mode: problem === "reset-selection" ? "reset" : "carry-forward", reviewed })).status).toBe("invalid");
      expect(await h.stored()).toEqual(before);
    } finally { await h.cleanup(); }
  });

  it("leaves unconfirmed eligible assignments unresolved", async () => {
    const h = await harness();
    try {
      const review = await h.review();
      expect(review.entries[0].canCarryForward).toBe(true);
      const result = await h.service().reconcile({ projectId: "image-project", expected: review.expected, mode: "carry-forward", reviewed: [] });
      expect(result.status).toBe("saved");
      expect((await h.stored()).entries.every(entry => entry.status === "unresolved")).toBe(true);
    } finally { await h.cleanup(); }
  });

  it("guards the persisted write against an obsolete ledger hash", async () => {
    const h = await harness();
    try {
      const old = await h.stored();
      const changed = await h.persistence.save({ projectId: "image-project", materialization: { ...old, entries: [] } });
      expect(changed.status).toBe("saved");
      const before = await h.stored();
      expect(await h.persistence.save({ projectId: "image-project", materialization: old, expectedHash: old.version!.hash })).toMatchObject({ status: "invalid", issues: [expect.objectContaining({ code: "materialization-conflict" })] });
      expect(await h.stored()).toEqual(before);
    } finally { await h.cleanup(); }
  });

  it("requires review for stale preparation and ordinary reads without mutating the ledger", async () => {
    const h = await harness();
    try {
      const before = await h.stored();
      expect((await h.normalService().readState({ projectId: "image-project" })).status).toBe("stale");
      expect((await h.normalService().prepareForAuthoring({ projectId: "image-project" })).status).toBe("blocked");
      expect((await h.normalService().recordUnresolved({ projectId: "image-project", sceneId: "scene-2", requirementId: "visual-scene-2", message: "Resolve this scene" })).status).toBe("blocked");
      expect(await h.stored()).toEqual(before);
    } finally { await h.cleanup(); }
  });
});

async function harness() {
  const projectPath = await mkdtemp(join(tmpdir(), "scene-image-reconciliation-"));
  await mkdir(join(projectPath, "assets/media"), { recursive: true });
  await copyFile(imageFixturePath("three-panels.png"), join(projectPath, "assets/media/panels.png"));
  const bytes = await readFile(imageFixturePath("three-panels.png"));
  const hash = `sha256:${createHash("sha256").update(bytes).digest("hex")}`;
  const base = createImageLedgerFixture();
  const history: VisualMaterializationStoryboardInput = { identity: base.storyboard, requirements: definitions.map((definition, i) => ({ sceneId: `scene-${i+1}`, requirementId: definition.requirementId, kind: definition.kind, definition })) };
  await writeFile(join(projectPath, "historical-storyboard.json"), JSON.stringify(history));
  let attempts = 0;
  const persistence = api.createVisualMaterializationPersistence({ now: () => imageFixtureNow, createAttemptId: () => `attempt-${++attempts}`, projectLocator: { resolve: async () => ({ status: "ready", projectPath }) }, registry: { registerActive: async () => {} } });
  const declaration = { declarationId: "chart-2", kind: "chart" as const, sourceRefs: [], dataIdentities: [], parameters: { value: 4 } };
  const ledger: VisualMaterializationFile = { ...base, entries: [
    { sceneId: "scene-1", requirementId: "visual-scene-1", status: "fulfilled", fulfillment: { kind: "registered-asset", assetId: "image-1", contentHash: hash, presentation: { fit: "cover" } } },
    { sceneId: "scene-2", requirementId: "visual-scene-2", status: "fulfilled", fulfillment: { kind: "composition-generated", declaration, declarationHash: api.hashVisualCompositionDeclaration(declaration) } },
    { sceneId: "scene-3", requirementId: "visual-scene-3", status: "fulfilled", fulfillment: { kind: "registered-asset", assetId: "image-1", contentHash: hash } }
  ] };
  expect((await persistence.save({ projectId: "image-project", materialization: ledger })).status).toBe("saved");
  const registry: AssetRegistry = { schemaVersion: 2, projectId: "image-project", assets: { "image-1": {
    assetId: "image-1", type: "uploaded-asset", reference: { kind: "project-file", path: "assets/media/panels.png" }, contentHash: hash, byteSize: bytes.length, mediaType: "image/png",
    intendedUsages: [{ sceneId: "scene-1", requirementId: "visual-scene-1" }, { sceneId: "scene-3", requirementId: "visual-scene-3" }], rightsStatus: "unknown", approvalStatus: "needs-review", warnings: [], createdAt: imageFixtureNow, updatedAt: imageFixtureNow
  } }, createdAt: imageFixtureNow, updatedAt: imageFixtureNow };
  // Mutable test evidence sits outside the domain; reads always return snapshots.
  const current = structuredClone({ storyboard: {
    identity: { ...history.identity, artifactVersion: 2, artifactHash: `sha256:${"c".repeat(64)}`, approvalId: "approval-2" },
    requirements: [history.requirements[0], { ...history.requirements[1], kind: "supplied-image", definition: { kind: "supplied-image", requirementId: "visual-scene-2", brief: "Change graphic to photo" } },
      { sceneId: "scene-4", requirementId: "visual-scene-4", kind: "supplied-image", definition: { kind: "supplied-image", requirementId: "visual-scene-4", brief: "A new image" } }]
  }, registry }) as MutableCurrentInputs;
  let afterHistoryHook: (() => void | Promise<void>) | undefined;
  const inputReader = { read: async () => {
    const value = structuredClone(current);
    const inspected = await inspectProductionVisualFile({ projectPath, path: "assets/media/panels.png" });
    return { status: "ready" as const, value: { ...value, assetFiles: [{ assetId: "image-1", ...inspected }] } };
  } };
  const historyReader: api.VisualReconciliationDependencies["history"] = { read: async () => {
    let result: Awaited<ReturnType<api.VisualReconciliationDependencies["history"]["read"]>>;
    try { result = { status: "available", storyboard: JSON.parse(await readFile(join(projectPath, "historical-storyboard.json"), "utf8")) }; }
    catch { result = { status: "unavailable" }; }
    await afterHistoryHook?.();
    return result;
  } };
  return {
    projectPath, current, hash, persistence,
    service: () => api.createVisualReconciliationService({ now: () => imageFixtureNow, inputReader, persistence, history: historyReader }),
    async review() {
      const review = await api.createVisualReconciliationService({ now: () => imageFixtureNow, inputReader, persistence, history: historyReader }).review({ projectId: "image-project" });
      expect(review.status).toBe("review");
      if (review.status !== "review") throw new Error("Expected a public review result");
      return review;
    },
    normalService: () => api.createVisualMaterializationService({ now: () => imageFixtureNow, inputReader, persistence }),
    afterHistory(hook: () => void | Promise<void>) { afterHistoryHook = hook; },
    async stored() { const result = await persistence.read({ projectId: "image-project" }); if (result.status !== "current") throw new Error("Expected stored ledger"); return result.materialization; },
    cleanup: () => rm(projectPath, { recursive: true, force: true })
  };
}
type Mutable<T> = { -readonly [K in keyof T]: T[K] };
type MutableCurrentInputs = {
  storyboard: {
    identity: Mutable<api.VisualMaterializationStoryboardIdentity>;
    requirements: Mutable<api.VisualMaterializationStoryboardRequirementInput>[];
  };
  registry: Omit<AssetRegistry, "assets"> & { assets: Record<string, Mutable<api.AssetRecord>> };
};
