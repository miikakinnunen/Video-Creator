import { createHash } from "node:crypto";
import { readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import * as api from "../../src/index.js";
import { imageProject } from "./fixtures/production-image-project.js";
import { createImageLedgerFixture, imageFixtureNow, imageFixturePath } from "./fixtures/image-contract-fixtures.js";

describe("production image authority repository", () => {
  it("reads first-image authority without a package request or registry initialization", async () => {
    const h = await imageProject();
    try {
      const before = await h.files();
      const current = await h.read();
      expect(current).toMatchObject({ status: "ready", registryHash: "absent", registry: { assets: {} }, storyboard: { requirements: [expect.objectContaining({ definition: h.definition })] } });
      expect(api.createSceneImageExpectedIdentity(current, h.target)).toMatchObject({ registryHash: "absent", materializationHash: "absent", previousFulfillmentHash: "absent" });
      expect(await h.files()).toEqual(before);
      expect(await h.runtime().assets.inspectAssetRegistry(h.project)).toMatchObject({ status: "missing" });
    } finally { await h.cleanup(); }
  });

  it.each(["registry", "ledger"])("preserves invalid existing %s rather than resetting it", async kind => {
    const h = await imageProject();
    try {
      if (kind === "registry") await h.runtime().assets.ensureAssetRegistry(h.project);
      else await h.seed();
      await writeFile(join(h.path, kind === "registry" ? "assets/asset-registry.json" : "artifacts/visual-materialization/active.json"), "{broken");
      const before = await h.files();
      expect(await h.repository().read(h.project)).toMatchObject({ status: "blocked" });
      expect(await h.files()).toEqual(before);
    } finally { await h.cleanup(); }
  });

  it("preserves real registered state across reconstructed services and returns unchanged with current guards", async () => {
    const h = await imageProject();
    try {
      await h.seed();
      const current = await h.read();
      const before = await h.files();
      expect(await h.read()).toEqual(current);
      const result = await h.service().resolveImageCandidate(await h.input());
      expect(result).toMatchObject({ status: "unchanged", materialization: { version: { version: 1 } } });
      expect(await h.files()).toEqual(before);
    } finally { await h.cleanup(); }
  });

  it.each(["missing", "storyboard", "registryHash", "materializationHash", "previousFulfillmentHash"])("rejects %s expected state with refresh guidance before unchanged success", async problem => {
    const h = await imageProject();
    try {
      await h.seed();
      const input = await h.input();
      if (problem === "missing") delete (input as { expected?: unknown }).expected;
      else if (problem === "storyboard") input.expected = { ...input.expected, storyboard: { ...input.expected.storyboard, approvalId: "old-approval" } };
      else input.expected = { ...input.expected, [problem]: "absent" };
      const before = await h.files();
      expect(await h.service().resolveImageCandidate(input)).toMatchObject({ status: "blocked", issues: [expect.objectContaining({ code: "materialization-conflict", message: expect.stringMatching(/refresh/i) })] });
      expect(await h.files()).toEqual(before);
    } finally { await h.cleanup(); }
  });

  it.each(["registry", "workspace", "approval"])("rejects a %s change during decoding and leaves newer persisted state intact", async change => {
    const h = await imageProject();
    try {
      const input = await h.input();
      let newer: Awaited<ReturnType<typeof h.files>> | undefined;
      const service = h.service(async () => {
        if (change === "registry") await h.runtime().assets.ensureAssetRegistry(h.project);
        else if (change === "workspace") expect((await h.workspace.updateStageStatus({ ...h.project, stageId: "storyboard", status: "in-progress" })).status).toBe("updated");
        else expect((await h.approvals.invalidateApproval({ ...h.project, stage: "storyboard", reason: "manual-invalidation", invalidatedBy: "operator", invalidatedAt: imageFixtureNow, detail: "Concurrent editorial review" })).status).toBe("invalidated");
        newer = await h.files();
      });
      expect(await service.resolveImageCandidate(input)).toMatchObject({ status: "blocked", issues: [expect.objectContaining({ code: "materialization-conflict", message: expect.stringMatching(/refresh/i) })] });
      // Staged partials are disposable; every durable file written by the competing operation survives.
      expect(await h.files()).toEqual(Object.fromEntries(Object.entries(newer!).filter(([path]) => !path.endsWith(".partial"))));
    } finally { await h.cleanup(); }
  });

  it("fails actionably without a coordinated commit capability and never promotes first-image bytes", async () => {
    const h = await imageProject();
    try {
      const before = await h.files();
      expect(await h.service().resolveImageCandidate(await h.input())).toMatchObject({ status: "failed", issue: { code: "persistence-failed", message: expect.stringMatching(/coordinated.*activation/i) } });
      expect(await h.files()).toEqual(before);
    } finally { await h.cleanup(); }
  });

  it.each(["missing", "registry", "workspace", "approval"])("rechecks %s activation authority at the repository boundary", async change => {
    const h = await imageProject();
    try {
      const current = await h.read();
      const media = await h.mediaStore().prepare({ projectPath: h.path, candidate: { kind: "supplied-file", path: imageFixturePath("three-panels.png") } });
      if (media.status !== "prepared") throw new Error("Missing prepared image");
      try {
        if (change === "registry") await h.runtime().assets.ensureAssetRegistry(h.project);
        if (change === "workspace") await h.workspace.updateStageStatus({ ...h.project, stageId: "storyboard", status: "in-progress" });
        if (change === "approval") await h.approvals.invalidateApproval({ ...h.project, stage: "storyboard", reason: "manual-invalidation", invalidatedBy: "operator", invalidatedAt: imageFixtureNow });
        const before = await h.files();
        const result = await h.repository().activate({ ...h.project, expected: change === "missing" ? undefined : current.activationIdentity, registry: current.registry,
          materialization: { ...createImageLedgerFixture(), ...h.project, storyboard: current.storyboard.identity }, media: media.media });
        expect(result).toMatchObject({ status: "blocked", issues: [expect.objectContaining({ code: "materialization-conflict", message: expect.stringMatching(/refresh/i) })] });
        expect(await h.files()).toEqual(before);
      } finally { await media.media.discard(); }
    } finally { await h.cleanup(); }
  });

  it("reads the exact historical storyboard after a later version is saved", async () => {
    const h = await imageProject();
    try {
      const prior = (await h.read()).storyboard;
      expect((await h.artifacts.editArtifact({ ...h.project, edit: { field: "storyboard_scene_field", artifactKind: "storyboard", path: "scene-1.notes", value: "New editorial notes" } })).status).toBe("edited");
      expect(await h.repository().history.read({ ...h.project, identity: prior.identity })).toEqual({ status: "available", storyboard: prior });
      const path = join(h.path, "artifacts/research-script-storyboard/versions/v1.json");
      const raw = JSON.parse(await readFile(path, "utf8"));
      raw.storyboard.scenes[0].visualRequirement.brief = "Tampered old evidence";
      await writeFile(path, JSON.stringify(raw));
      expect(await h.repository().history.read({ ...h.project, identity: prior.identity })).toEqual({ status: "unavailable" });
    } finally { await h.cleanup(); }
  });

  it.each(["artifactHash", "artifactId", "artifactVersion", "approvalId", "projectId"])("does not substitute current history for a wrong %s identity", async problem => {
    const h = await imageProject();
    try {
      const identity = { ...(await h.read()).storyboard.identity };
      if (problem === "artifactVersion") identity.artifactVersion = 99;
      else if (problem !== "projectId") (identity as unknown as Record<string, unknown>)[problem] = "wrong";
      expect(await h.repository().history.read({ projectId: problem === "projectId" ? "another-project" : h.project.projectId, identity })).toEqual({ status: "unavailable" });
    } finally { await h.cleanup(); }
  });
});

