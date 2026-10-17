import { spawn } from "node:child_process";
import { mkdir, readFile, readdir, rm, rmdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import * as api from "../../src/index.js";
import { imageProject } from "./fixtures/production-image-project.js";
import { transactional } from "./fixtures/production-image-transaction.js";
import { imageFixtureNow, imageFixturePath } from "./fixtures/image-contract-fixtures.js";

describe("coordinated production image activation", () => {
  it("activates first-image bytes, registry, versioned ledger and registrations without a package request", async () => {
    const h = await imageProject();
    try {
      const service = transactional(h);
      const result = await service.intake.resolveImageCandidate(await h.input());
      expect(result).toMatchObject({ status: "materialized", materialization: { version: { version: 1 } } });
      const state = await h.read();
      expect(state.materialization).toEqual(result.status === "materialized" ? result.materialization : undefined);
      expect(Object.keys(state.registry.assets)).toHaveLength(1);
      const loaded = await h.workspace.loadProject(h.project);
      if (loaded.status !== "loaded") throw new Error("Missing manifest");
      expect(loaded.snapshot.manifest.artifacts).toMatchObject({ "asset-registry": { hash: expect.any(String) }, "visual-materialization": { hash: expect.any(String) } });
      expect(await service.activation.recover({ projectPath: h.path })).toMatchObject({ status: "recovered" });
      expect(await h.read()).toEqual(state);
      const changed = await service.intake.resolveImageCandidate({ ...await h.input(), presentation: { fit: "cover" } });
      expect(changed).toMatchObject({ status: "materialized", materialization: { version: { version: 2 } } });
      const active = await h.read();
      expect(Object.keys(active.registry.assets)).toHaveLength(1);
      expect(active.materialization?.versionHistory.map(item => item.version)).toEqual([1, 2]);
    } finally { await h.cleanup(); }
  });

  it.each(["after-promotion", "after-registry-write", "after-ledger-write", "after-registration"] as const)("restores original active documents on %s failure", async point => {
    const h = await imageProject();
    try {
      const before = await h.files();
      const service = transactional(h, { fault: async actual => { if (actual === point) throw new Error("injected transaction failure"); } });
      expect(await service.intake.resolveImageCandidate(await h.input())).toMatchObject({ status: "failed" });
      expect(await durableFiles(h)).toEqual(before);
      const files = await readdir(h.path, { recursive: true });
      expect(files.some(path => path.endsWith(".partial"))).toBe(false);
      expect(await readdir(h.path)).not.toContain(".render-package-visuals.lock");
      expect(await transactional(h).activation.recover({ projectPath: h.path })).toMatchObject({ status: "recovered" });
    } finally { await h.cleanup(); }
  });

  it("preserves existing shared bytes and registrations when replacement activation fails", async () => {
    const h = await imageProject();
    try {
      await h.seed();
      const before = await h.files();
      const input = await h.input();
      const service = transactional(h, { fault: async point => { if (point === "after-registration") throw new Error("failed fit change"); } });
      expect(await service.intake.resolveImageCandidate({ ...input, presentation: { fit: "cover" } })).toMatchObject({ status: "failed" });
      expect(await durableFiles(h)).toEqual(before);
    } finally { await h.cleanup(); }
  });

  it("rejects a legacy producer lock without removing or modifying foreign evidence", async () => {
    const h = await imageProject();
    try {
      await mkdir(join(h.path, ".render-package-visuals.lock"));
      const before = await h.files();
      expect(await transactional(h).intake.resolveImageCandidate(await h.input())).toMatchObject({ status: "blocked", issues: [expect.objectContaining({ message: expect.stringMatching(/lock|busy/i) })] });
      expect(await h.files()).toEqual(before);
      expect(await readdir(h.path)).toContain(".render-package-visuals.lock");
    } finally { await h.cleanup(); }
  });

  it("serializes production registry and ledger mutations with nested owned registrations", async () => {
    const h = await imageProject();
    try {
      const coordinator = api.createProjectVisualMutationCoordinator();
      const visual = api.createProductionVisualRuntime({ ...h.dependencies, mutations: coordinator });
      let enter!: () => void, release!: () => void;
      const entered = new Promise<void>(resolve => { enter = resolve; });
      const released = new Promise<void>(resolve => { release = resolve; });
      const first = coordinator.run({ projectPath: h.path }, async () => { enter(); await released; return visual.assets.ensureAssetRegistry(h.project); });
      await entered;
      try {
        await expect(h.workspace.updateStageStatus({ ...h.project, stageId: "storyboard", status: "in-progress" })).rejects.toThrow(/lock|busy/i);
        expect(await visual.assets.ensureAssetRegistry(h.project)).toMatchObject({ status: "dependency-failed", message: expect.stringMatching(/lock|busy/i) });
        expect(await visual.materialization.prepareForAuthoring(h.project)).toMatchObject({ status: "blocked" });
      } finally { release(); }
      expect(await first).toMatchObject({ status: "completed", value: { status: "ready" } });
    } finally { await h.cleanup(); }
  });

  it.each(["after-promotion", "after-registry-write", "after-ledger-write", "after-registration"] as const)("recovers a real process interrupted at %s after explicit stopped-owner lock recovery", async point => {
    const h = await imageProject();
    try {
      const before = await h.files();
      const input = await h.input();
      const inputPath = join(dirname(h.path), "image-input.json"), outputPath = join(dirname(h.path), "image-output.json");
      await writeFile(inputPath, JSON.stringify(input));
      expect(await runProcess(h.path, inputPath, point, outputPath)).toBe(86);
      expect(await transactional(h).activation.recover({ projectPath: h.path })).toMatchObject({ status: "blocked", message: expect.stringMatching(/lock/i) });
      expect(await readdir(h.path)).toContain(".render-package-visuals.lock");
      // The child has exited; simulate the documented explicit operator lock cleanup.
      await rm(join(h.path, ".render-package-visuals.lock/owner.json"));
      await rmdir(join(h.path, ".render-package-visuals.lock"));
      expect(await transactional(h).activation.recover({ projectPath: h.path })).toEqual({ status: "recovered" });
      expect(await durableFiles(h)).toEqual(before);
      expect(await transactional(h).intake.resolveImageCandidate(input)).toMatchObject({ status: "materialized", materialization: { version: { version: 1 } } });
    } finally { await h.cleanup(); }
  }, 20_000);

  it("rejects a separate production process while another operation owns the shared lease", async () => {
    const h = await imageProject();
    try {
      const inputPath = join(dirname(h.path), "image-input.json"), outputPath = join(dirname(h.path), "image-output.json");
      await writeFile(inputPath, JSON.stringify(await h.input()));
      await api.createProjectVisualMutationCoordinator().run({ projectPath: h.path }, async () => {
        expect(await runProcess(h.path, inputPath, "none", outputPath)).toBe(0);
        expect(JSON.parse(await readFile(outputPath, "utf8"))).toMatchObject({ status: "blocked", issues: [expect.objectContaining({ message: expect.stringMatching(/lock|busy/i) })] });
      });
      expect((await h.read()).registry.assets).toEqual({});
    } finally { await h.cleanup(); }
  }, 20_000);

  it("preserves divergent newer documents and frozen media when rollback cannot safely restore them", async () => {
    const h = await imageProject();
    try {
      let newer = "";
      const service = transactional(h, { fault: async point => {
        if (point !== "after-registration") return;
        const project = JSON.parse(await readFile(join(h.path, "project.json"), "utf8"));
        newer = JSON.stringify({ ...project, title: "Newer external operator decision" });
        await writeFile(join(h.path, "project.json"), newer);
        throw new Error("storage interruption with external divergence");
      } });
      expect(await service.intake.resolveImageCandidate(await h.input())).toMatchObject({ status: "blocked", preservePreparedMedia: true });
      expect(await readFile(join(h.path, "project.json"), "utf8")).toBe(newer);
      expect((await readdir(join(h.path, "assets/media"))).filter(path => path.endsWith(".png"))).toHaveLength(1);
      expect(await transactional(h).activation.recover({ projectPath: h.path })).toMatchObject({ status: "blocked" });
      expect(await h.runtime().assets.ensureAssetRegistry(h.project)).toMatchObject({ status: "dependency-failed", message: expect.stringMatching(/recovery/i) });
    } finally { await h.cleanup(); }
  });

  it.each(["asset-registry", "visual-materialization"])("restores documents when actual %s workspace registration fails", async artifactId => {
    const h = await imageProject();
    try {
      const before = await h.files();
      const workspace = { ...h.workspace, async registerArtifact(input: Parameters<typeof h.workspace.registerArtifact>[0]) {
        if (input.artifactId === artifactId) throw new Error("injected registration storage failure");
        return h.workspace.registerArtifact(input);
      } };
      const visual = api.createProductionVisualRuntime({ ...h.dependencies, workspace });
      const activation = api.createCoordinatedVisualIntakeActivation({ workspace, persistence: visual.persistence, now: () => imageFixtureNow, createId: () => crypto.randomUUID() });
      const repository = api.createProductionVisualIntakeRepository({ ...h.dependencies, workspace, storyboard: visual.storyboard, assets: visual.assets, persistence: visual.persistence, activation });
      const intake = api.createVisualMaterializationCandidateIntakeService({ now: () => imageFixtureNow, createAssetId: () => crypto.randomUUID(), repository, mediaStore: h.mediaStore() });
      expect(await intake.resolveImageCandidate(await h.input())).toMatchObject({ status: "failed" });
      expect(await durableFiles(h)).toEqual(before);
    } finally { await h.cleanup(); }
  });

  it("rejects malformed recovery evidence before restoring any document", async () => {
    const h = await imageProject();
    try {
      const directory = join(h.path, "artifacts/visual-materialization/intake-transactions/forged");
      await mkdir(directory, { recursive: true });
      await writeFile(join(directory, "journal.json"), JSON.stringify({ schemaVersion: 1, transactionId: "forged", projectId: h.project.projectId, status: "pending", documents: [{ path: "../../outside", original: null }] }));
      const before = await h.files();
      expect(await transactional(h).activation.recover({ projectPath: h.path })).toMatchObject({ status: "blocked" });
      expect(await h.files()).toEqual(before);
    } finally { await h.cleanup(); }
  });
});

async function durableFiles(h: Awaited<ReturnType<typeof imageProject>>) {
  return Object.fromEntries(Object.entries(await h.files()).filter(([path]) => !path.includes("/intake-transactions/") && !path.includes("/failed-attempts/")));
}

async function runProcess(projectPath: string, inputPath: string, fault: string, outputPath: string): Promise<number | null> {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ["--import", "tsx", imageFixturePath("image-activation-process.ts"), projectPath, inputPath, fault, outputPath], { stdio: ["ignore", "ignore", "pipe"] });
    let error = "";
    child.stderr.on("data", chunk => { error += String(chunk); });
    child.once("error", reject);
    child.once("close", code => code === 0 || code === 86 ? resolve(code) : reject(new Error(`Image activation process exited ${code}: ${error}`)));
  });
}
