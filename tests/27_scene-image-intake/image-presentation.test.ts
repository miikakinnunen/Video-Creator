import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  createSceneImageExpectedIdentity, createLocalVisualMediaCandidateStore, createVisualMaterializationCandidateIntakeService,
  hashVisualMaterialization, serializeVisualMaterialization, validateVisualMaterialization,
  type AssetRegistry, type VisualMaterializationFile, type VisualRequirement
} from "../../src/index.js";
import type { VisualMaterializationStoryboardRequirementInput } from "../../src/visual-materialization/materialization-input-reader.js";
import { createImageLedgerFixture, imageFixtureNow, imageFixturePath } from "./fixtures/image-contract-fixtures.js";

const supplied: VisualRequirement = { kind: "supplied-image", requirementId: "visual-scene-1", brief: "Transit panels" };

describe("per-scene image presentation", () => {
  it.each([null, {}, { fit: "stretch" }, { fit: "contain", crop: 0.5 }])("rejects invalid presentation %j", presentation => {
    const base = createImageLedgerFixture();
    const first = base.entries[0];
    if (first.status !== "fulfilled") throw new Error("Expected asset");
    expect(validateVisualMaterialization({ ...base, entries: [{ ...first, fulfillment: { ...first.fulfillment, presentation } }] })).toMatchObject({
      valid: false, issues: expect.arrayContaining([expect.objectContaining({ code: "malformed-field", field: "entries.0.fulfillment.presentation" })])
    });
  });

  it("hashes explicit framing without inserting defaults into legacy content", () => {
    const base = createImageLedgerFixture();
    const first = base.entries[0];
    if (first.status !== "fulfilled") throw new Error("Expected asset");
    const framed = (fit: string) => ({ ...base, entries: [{ ...first, fulfillment: { ...first.fulfillment, presentation: { fit } } }] });
    expect(validateVisualMaterialization(framed("contain")).valid).toBe(true);
    expect(validateVisualMaterialization(framed("cover")).valid).toBe(true);
    expect(hashVisualMaterialization(framed("contain") as never)).not.toBe(hashVisualMaterialization(framed("cover") as never));
    expect(hashVisualMaterialization(base)).toBe("sha256:bcb5c0a6e48ba26546a2a001cea1b2b6a86e23c834619d710785051e2b44eff9");
    expect(serializeVisualMaterialization(base)).not.toContain("presentation");
  });

  it("reuses an image across scenes with different fit, repeats unchanged, and mutates only ledger on fit change", async () => {
    const h = await harness(supplied);
    try {
      const first = await h.service.resolveImageCandidate(h.input("contain"));
      expect(first).toMatchObject({ status: "materialized", asset: { assetId: "image-1" }, materialization: { entries: [expect.objectContaining({ fulfillment: expect.objectContaining({ presentation: { fit: "contain" } }) }), expect.anything()] } });
      const repeated = await h.service.resolveImageCandidate(h.input("contain"));
      expect(repeated.status).toBe("unchanged");
      const registryBefore = structuredClone(h.registry());
      const second = await h.service.resolveImageCandidate({ ...h.input("cover", "scene-2") });
      expect(second).toMatchObject({ status: "materialized", asset: { assetId: "image-1" } });
      expect(Object.keys(h.registry().assets)).toEqual(["image-1"]);
      expect(h.registry().assets["image-1"].intendedUsages).toHaveLength(2);
      const beforeFit = structuredClone(h.registry());
      const hashBefore = hashVisualMaterialization(h.ledger()!);
      expect((await h.service.resolveImageCandidate(h.input("cover"))).status).toBe("materialized");
      expect(h.registry()).toEqual(beforeFit);
      expect(hashVisualMaterialization(h.ledger()!)).not.toBe(hashBefore);
      expect(h.ledger()!.entries[1]).toMatchObject({ fulfillment: { presentation: { fit: "cover" } } });
      expect(registryBefore.assets["image-1"].intendedUsages).toHaveLength(1);
    } finally { await h.cleanup(); }
  });

  it.each(["generated-graphic", "typography-only", "footage-placeholder"] as const)("rejects image intake for %s editorial intent", async kind => {
    const h = await harness({ ...supplied, kind, ...(kind === "typography-only" ? { text: "Title" } : {}) } as VisualRequirement);
    try {
      expect(await h.service.resolveImageCandidate(h.input("contain"))).toMatchObject({ status: "invalid", issues: [expect.objectContaining({ code: "image-requirement-mismatch" })] });
      expect(h.activations()).toBe(0);
      expect(h.registry().assets).toEqual({});
    } finally { await h.cleanup(); }
  });

  it("requires declared source linkage for source capture", async () => {
    const h = await harness({ ...supplied, kind: "source-capture", sourceRefs: [{ sourceId: "source-1", excerpt: "Transit" }] });
    try {
      expect((await h.service.resolveImageCandidate(h.input("contain"))).status).toBe("invalid");
      expect((await h.service.resolveImageCandidate({ ...h.input("contain"), asset: { type: "source-page-capture", sourceReference: { sourceId: "other-source" } } })).status).toBe("invalid");
      expect((await h.service.resolveImageCandidate({ ...h.input("contain"), asset: { type: "source-page-capture", sourceReference: { sourceId: "source-1" } } })).status).toBe("materialized");
    } finally { await h.cleanup(); }
  });

  it.each(["image", "generic"])("%s attachment cannot silently rebind stale assignments after reapproval", async flow => {
    const h = await harness(supplied);
    try {
      expect((await h.service.resolveImageCandidate(h.input("contain"))).status).toBe("materialized");
      const before = structuredClone({ registry: h.registry(), ledger: h.ledger() });
      h.reapprove();
      const result = flow === "image"
        ? await h.service.resolveImageCandidate({ ...h.input("cover", "scene-2") })
        : await h.service.resolveCandidate({ ...h.input("cover", "scene-2") });
      expect(result).toMatchObject({ status: "blocked", issues: [expect.objectContaining({ code: "stale-storyboard" })] });
      expect({ registry: h.registry(), ledger: h.ledger() }).toEqual(before);
    } finally { await h.cleanup(); }
  });

  it("treats legacy absent presentation as contain without rewriting its hash", async () => {
    const h = await harness(supplied);
    try {
      expect((await h.service.resolveCandidate(h.input("contain"))).status).toBe("materialized");
      const before = structuredClone(h.ledger());
      expect(serializeVisualMaterialization(before!)).not.toContain("presentation");
      expect((await h.service.resolveImageCandidate(h.input("contain"))).status).toBe("unchanged");
      expect(h.ledger()).toEqual(before);
      expect(h.activations()).toBe(1);
    } finally { await h.cleanup(); }
  });

  it("requires exact approved asset identity and preserves previous assignment on divergent bytes", async () => {
    const h = await harness(supplied);
    try {
      expect((await h.service.resolveImageCandidate(h.input("contain"))).status).toBe("materialized");
      h.requirement({ ...supplied, kind: "approved-asset", assetId: "different-image" });
      const before = structuredClone(h.ledger());
      expect((await h.service.resolveImageCandidate(h.input("contain"))).status).toBe("invalid");
      h.requirement({ ...supplied, kind: "approved-asset", assetId: "image-1" });
      expect((await h.service.resolveImageCandidate(h.input("cover"))).status).toBe("materialized");
      expect((await h.service.resolveImageCandidate({ ...h.input("cover"), candidate: { kind: "supplied-file", path: imageFixturePath("three-panels.jpg") } })).status).toBe("invalid");
      expect(Object.keys(h.registry().assets)).toEqual(["image-1"]);
      expect(before!.entries[0]).toMatchObject({ fulfillment: { assetId: "image-1" } });
      expect((await readdir(join(h.projectPath, "assets/media"))).filter(name => name.endsWith(".partial"))).toEqual([]);
    } finally { await h.cleanup(); }
  });

  it("rejects non-image categories and malformed framing without activation", async () => {
    const h = await harness(supplied);
    try {
      expect((await h.service.resolveImageCandidate({ ...h.input("contain"), asset: { type: "user-provided-clip" } })).status).toBe("invalid");
      expect((await h.service.resolveImageCandidate({ ...h.input("contain"), presentation: { fit: "stretch" } as never })).status).toBe("invalid");
      expect((await h.service.resolveImageCandidate({ ...h.input("contain"), presentation: undefined as never })).status).toBe("invalid");
      expect(h.activations()).toBe(0);
    } finally { await h.cleanup(); }
  });
});

async function harness(initial: VisualRequirement) {
  const projectPath = await mkdtemp(join(tmpdir(), "scene-image-presentation-"));
  let registry: AssetRegistry = { schemaVersion: 2, projectId: "image-project", assets: {}, createdAt: imageFixtureNow, updatedAt: imageFixtureNow };
  let ledger: VisualMaterializationFile | undefined;
  let requirement = initial;
  let activations = 0, ids = 0, ticks = 0;
  let storyboardIdentity = createImageLedgerFixture().storyboard;
  const snapshot = () => ({ status: "ready" as const, projectPath, registry, materialization: ledger, storyboard: {
        identity: storyboardIdentity,
        requirements: [
          { sceneId: "scene-1", requirementId: requirement.requirementId, kind: requirement.kind, definition: requirement },
          { sceneId: "scene-2", requirementId: "visual-scene-2", kind: "supplied-image", definition: { ...supplied, requirementId: "visual-scene-2" } }
        ] as VisualMaterializationStoryboardRequirementInput[]
      } });
  const service = createVisualMaterializationCandidateIntakeService({
    now: () => new Date(Date.parse(imageFixtureNow) + ticks++ * 1000).toISOString(), createAssetId: () => `image-${++ids}`,
    mediaStore: createLocalVisualMediaCandidateStore({ allowedTemporaryRoots: [imageFixturePath(".")] }),
    repository: {
      read: async () => snapshot(),
      activate: async input => {
        const promoted = await input.media.promote();
        if (promoted.status === "failed") return promoted;
        registry = input.registry; ledger = input.materialization; activations++;
        return { status: "activated" };
      }
    }
  });
  return {
    service, projectPath, registry: () => registry, ledger: () => ledger, activations: () => activations,
    requirement(value: VisualRequirement) { requirement = value; },
    reapprove() { storyboardIdentity = { ...storyboardIdentity, approvalId: "new-approval" }; },
    input(fit: "contain" | "cover", sceneId = "scene-1") { const target = { sceneId, requirementId: `visual-${sceneId}` }; return { projectId: "image-project", ...target, expected: createSceneImageExpectedIdentity(snapshot(), target), candidate: { kind: "supplied-file" as const, path: imageFixturePath("three-panels.png") }, asset: { type: "uploaded-asset" as const }, presentation: { fit } }; },
    cleanup: () => rm(projectPath, { recursive: true, force: true })
  };
}
