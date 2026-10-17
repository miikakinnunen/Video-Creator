import { createHash } from "node:crypto";
import { copyFile, mkdir, readFile, readdir, rename, rm, symlink, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import * as api from "../../src/index.js";
import { imageProject } from "./fixtures/production-image-project.js";
import { transactional } from "./fixtures/production-image-transaction.js";
import { imageFixtureNow, imageFixturePath } from "./fixtures/image-contract-fixtures.js";

describe("persisted image assignments after reconstructed services", () => {
  it("reuses shared images, preserves fit-only registry identity and keeps replacement history", async () => {
    const h = await imageProject(3);
    try {
      const first = await transactional(h).intake.resolveImageCandidate(await h.input());
      expect(first.status).toBe("materialized");
      if (first.status !== "materialized") throw new Error("First attachment failed");
      const v1 = await readFile(join(h.path, "artifacts/visual-materialization/versions/v1.json"));
      const oldImage = Object.values((await h.read()).registry.assets)[0];
      expect(await transactional(h).intake.resolveImageCandidate({ ...await h.input("scene-2"), candidate: { kind: "supplied-file", path: imageFixturePath("three-panels.webp") } })).toMatchObject({ status: "materialized" });
      expect(await transactional(h).intake.resolveImageCandidate({ ...await h.input("scene-3"), presentation: { fit: "cover" } })).toMatchObject({ status: "materialized", asset: first.asset });
      const shared = await h.read();
      expect(Object.keys(shared.registry.assets)).toHaveLength(2);
      expect(shared.registry.assets[first.asset.assetId].intendedUsages).toHaveLength(2);
      const beforeRepeat = await h.files();
      expect(await transactional(h).intake.resolveImageCandidate({ ...await h.input("scene-3"), presentation: { fit: "cover" } })).toMatchObject({ status: "unchanged" });
      expect(await h.files()).toEqual(beforeRepeat);
      const registryBeforeFit = shared.registryHash;
      expect(await transactional(h).intake.resolveImageCandidate({ ...await h.input(), presentation: { fit: "cover" } })).toMatchObject({ status: "materialized" });
      expect((await h.read()).registryHash).toBe(registryBeforeFit);
      const replaced = await transactional(h).intake.resolveImageCandidate({ ...await h.input(), candidate: { kind: "supplied-file", path: imageFixturePath("oriented.jpg") } });
      expect(replaced).toMatchObject({ status: "materialized", materialization: { version: { version: 5 } } });
      expect(await readFile(join(h.path, oldImage.reference.path))).toEqual(await readFile(imageFixturePath("three-panels.png")));
      expect(await readFile(join(h.path, "artifacts/visual-materialization/versions/v1.json"))).toEqual(v1);
      expect((await h.runtime().materialization.readState(h.project)).status).toBe("ready");
    } finally { await h.cleanup(); }
  });

  it("reconciles exact real historical scenes after reapproval, then attaches without losing selected unrelated images", async () => {
    const h = await imageProject(3);
    try {
      for (const sceneId of ["scene-1", "scene-2", "scene-3"]) expect((await transactional(h).intake.resolveImageCandidate(await h.input(sceneId))).status).toBe("materialized");
      const before = await h.read();
      const active = await h.artifacts.loadActiveArtifactSet(h.project);
      if (active.status !== "loaded") throw new Error("Missing editorial fixture");
      expect((await h.artifacts.editArtifact({ ...h.project, expectedVersion: active.artifactSet.version!, edit: { field: "storyboard_scene_visual_requirement", artifactKind: "storyboard", path: "scene-1", value: { ...h.definition, brief: "A revised image intent." } } })).status).toBe("edited");
      for (const stage of ["research_brief", "script", "storyboard"] as const) {
        await h.approvals.invalidateApproval({ ...h.project, stage, reason: "artifact-edited", invalidatedBy: "operator", invalidatedAt: imageFixtureNow });
        const metadata = await h.artifacts.readApprovalMetadata({ ...h.project, stage });
        if (metadata.status !== "available") throw new Error("Missing metadata");
        expect((await h.approvals.approve({ ...h.project, stage, artifactVersion: metadata.metadata.artifactVersion, artifactHash: metadata.metadata.artifactHash, approver: "operator" })).status).toBe("approved");
      }
      expect(await transactional(h).intake.resolveImageCandidate(await h.input())).toMatchObject({ status: "blocked", issues: [expect.objectContaining({ code: "stale-storyboard" })] });
      const visual = h.runtime();
      const reconciliation = api.createVisualReconciliationService({ now: () => imageFixtureNow, inputReader: visual.inputReader, persistence: visual.persistence, history: transactional(h).repository.history });
      const review = await reconciliation.review(h.project);
      expect(review).toMatchObject({ status: "review", historyAvailable: true, entries: [{ canCarryForward: false }, { canCarryForward: true }, { canCarryForward: true }] });
      if (review.status !== "review") throw new Error("Missing real review");
      const result = await visual.mutations.run({ projectPath: h.path }, () => reconciliation.reconcile({ ...h.project, expected: review.expected, mode: "carry-forward", reviewed: ["scene-2", "scene-3"].map(sceneId => ({ sceneId, requirementId: `visual-${sceneId}` })) }));
      expect(result).toMatchObject({ status: "completed", value: { status: "saved" } });
      expect((await h.read()).materialization?.entries).toEqual([expect.objectContaining({ status: "unresolved" }), ...before.materialization!.entries.slice(1)]);
      expect((await transactional(h).intake.resolveImageCandidate({ ...await h.input(), candidate: { kind: "supplied-file", path: imageFixturePath("three-panels.jpg") } })).status).toBe("materialized");
      expect((await h.read()).materialization?.entries.slice(1)).toEqual(before.materialization!.entries.slice(1));
      expect((await h.runtime().materialization.readState(h.project)).status).toBe("ready");
    } finally { await h.cleanup(); }
  });

  it.each(["missing", "tampered"])("does not return unchanged when registered frozen bytes are %s", async problem => {
    const h = await imageProject();
    try {
      await h.seed();
      const state = await h.read(), input = await h.input();
      const asset = Object.values(state.registry.assets)[0];
      if (problem === "missing") await rm(join(h.path, asset.reference.path));
      else await writeFile(join(h.path, asset.reference.path), "tampered bytes");
      const before = await h.files();
      expect(await transactional(h).intake.resolveImageCandidate(input)).toMatchObject({ status: "blocked", issues: [expect.objectContaining({ recovery: "restore-registered-asset" })] });
      expect(await h.files()).toEqual(before);
    } finally { await h.cleanup(); }
  });

  it.each(["source", "destination-directory", "destination-file"])("rejects a symlinked %s through the strict public store", async problem => {
    const h = await imageProject();
    try {
      const outside = join(dirname(h.path), "external-media");
      await mkdir(outside);
      const original = await readFile(imageFixturePath("three-panels.png"));
      const digest = createHash("sha256").update(original).digest("hex");
      await writeFile(join(outside, "original.png"), original);
      let candidate = imageFixturePath("three-panels.png"), temporaryRoot = imageFixturePath(".");
      if (problem === "source") {
        const intake = join(h.path, "intake");
        await mkdir(intake); await copyFile(imageFixturePath("three-panels.png"), join(intake, "original.png"));
        await symlink(join(intake, "original.png"), join(intake, "selected.png"));
        candidate = join(intake, "selected.png"); temporaryRoot = intake;
      } else if (problem === "destination-directory") {
        await mkdir(join(h.path, "assets")); await symlink(outside, join(h.path, "assets/media"));
      } else {
        await mkdir(join(h.path, "assets/media"), { recursive: true });
        await symlink(join(outside, "original.png"), join(h.path, `assets/media/${digest}.png`));
      }
      const store = api.createLocalSceneImageCandidateStore({ allowedTemporaryRoots: [temporaryRoot] });
      const prepared = await store.prepare({ projectPath: h.path, candidate: { kind: "supplied-file", path: candidate } });
      if (prepared.status === "prepared") {
        const promoted = problem === "destination-file" ? await prepared.media.promote() : undefined;
        await prepared.media.discard();
        if (problem === "destination-file") expect(promoted).toMatchObject({ status: "failed" });
        else expect(prepared.status).toBe("rejected");
      } else expect(prepared.issue.reason).toBe("unsafe");
      expect(await readdir(outside)).toEqual(["original.png"]);
      expect(await readFile(join(outside, "original.png"))).toEqual(original);
    } finally { await h.cleanup(); }
  });

  it("does not promote or clean through a destination directory replaced after staging", async () => {
    const h = await imageProject();
    try {
      const store = h.mediaStore();
      const prepared = await store.prepare({ projectPath: h.path, candidate: { kind: "supplied-file", path: imageFixturePath("three-panels.png") } });
      if (prepared.status !== "prepared") throw new Error("Staging failed");
      const outside = join(dirname(h.path), "replaced-media");
      await mkdir(outside);
      const partialName = prepared.media.staging!.partialPath.split("/").at(-1)!;
      await writeFile(join(outside, partialName), "unrelated external file");
      await rename(join(h.path, "assets/media"), join(h.path, "assets/original-staging"));
      await symlink(outside, join(h.path, "assets/media"));
      expect(await prepared.media.promote()).toMatchObject({ status: "failed" });
      await prepared.media.rollback();
      expect(await readFile(join(outside, partialName), "utf8")).toBe("unrelated external file");
      expect(await readdir(outside)).toEqual([partialName]);
    } finally { await h.cleanup(); }
  });
});
