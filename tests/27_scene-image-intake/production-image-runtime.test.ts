import { spawn } from "node:child_process";
import { copyFile, mkdir, readFile, readdir, rm, rmdir, symlink, utimes, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { createProductionVisualRuntime } from "../../src/index.js";
import { imageProject } from "./fixtures/production-image-project.js";
import { imageFixturePath } from "./fixtures/image-contract-fixtures.js";
import { createLocalShellServerDependencies } from "../../src/backend/start.js";
import { createLocalShellServer } from "../../src/backend/server.js";

describe("production scene image runtime", () => {
  it("leaves a fresh project's directory inventory unchanged after recovery", async () => {
    const h = await imageProject();
    try {
      const before = await readdir(h.path, { recursive: true });
      expect(await h.runtime().sceneImages.recover(h.project)).toEqual({ status: "recovered" });
      expect(await readdir(h.path, { recursive: true })).toEqual(before);
    } finally { await h.cleanup(); }
  });
  it("registers image dependencies and performs contained recovery at normal server startup", async () => {
    const h = await imageProject();
    const dependencies = createLocalShellServerDependencies({ workspaceRoot: dirname(h.path), environment: {}, sceneImageOptions: { limits: { maxEncodedBytes: 1000 } } });
    const server = createLocalShellServer(dependencies);
    try {
      const path = join(h.path, "tmp/image-intake/upload-old.partial");
      await mkdir(dirname(path), { recursive: true });
      await writeFile(path, "abandoned");
      await utimes(path, new Date(0), new Date(0));
      expect(dependencies.sceneImages.limits.maxEncodedBytes).toBe(1000);
      expect((await server.inject({ method: "GET", url: "/api/health" })).statusCode).toBe(200);
      expect(await readdir(dirname(path))).not.toContain("upload-old.partial");
    } finally { await server.close(); await h.cleanup(); }
  });

  it("recovers a real interrupted activation before admitting another image mutation", async () => {
    const h = await imageProject();
    try {
      const before = await h.files();
      const input = await h.input();
      const inputPath = join(dirname(h.path), "input.json"), outputPath = join(dirname(h.path), "output.json");
      await writeFile(inputPath, JSON.stringify(input));
      const code = await new Promise<number | null>((resolve, reject) => {
        const child = spawn(process.execPath, ["--import", "tsx", imageFixturePath("image-activation-process.ts"), h.path, inputPath, "after-registration", outputPath], { stdio: "ignore" });
        child.once("error", reject); child.once("close", resolve);
      });
      expect(code).toBe(86);
      expect(await h.runtime().sceneImages.recover(h.project)).toMatchObject({ status: "blocked" });
      await rm(join(h.path, ".render-package-visuals.lock/owner.json"));
      await rmdir(join(h.path, ".render-package-visuals.lock"));
      expect(await h.runtime().sceneImages.recover(h.project)).toMatchObject({ status: "recovered" });
      const restored = Object.fromEntries(Object.entries(await h.files()).filter(([path]) => !path.includes("/intake-transactions/")));
      expect(restored).toEqual(before);
    } finally { await h.cleanup(); }
  }, 20_000);

  it("preserves malformed recovery directories and blocks mutation with actionable recovery", async () => {
    const h = await imageProject();
    try {
      await mkdir(join(h.path, "artifacts/visual-materialization/intake-transactions/unknown"), { recursive: true });
      expect(await h.runtime().sceneImages.recover(h.project)).toMatchObject({ status: "blocked", message: expect.stringMatching(/recovery|journal/i) });
    } finally { await h.cleanup(); }
  });
  it("constructs real intake and reconciliation, persists original bytes and restores authority after restart", async () => {
    const h = await imageProject();
    try {
      const input = await h.input();
      await mkdir(join(h.path, "tmp/image-intake"), { recursive: true });
      await copyFile(imageFixturePath("three-panels.png"), join(h.path, "tmp/image-intake/candidate"));
      const runtime = h.runtime();
      const result = await runtime.sceneImages.resolveImageCandidate({ ...input, candidate: { kind: "project-file", path: "tmp/image-intake/candidate" } });
      expect(result).toMatchObject({ status: "materialized", materialization: { version: { version: 1 } } });
      const state = await h.runtime().sceneImages.readAuthority(h.project);
      expect(state.status).toBe("ready");
      if (state.status !== "ready") throw new Error("Missing authority");
      const asset = Object.values(state.registry.assets)[0];
      expect(await readFile(join(h.path, asset.reference.path))).toEqual(await readFile(imageFixturePath("three-panels.png")));
      expect(await h.runtime().sceneImages.review(h.project)).toMatchObject({ status: "review", entries: [{ canCarryForward: true }] });
      expect(await h.runtime().sceneImages.resolveImageCandidate({ ...input, candidate: { kind: "project-file", path: "tmp/image-intake/candidate" } })).toMatchObject({ status: "blocked" });
      const review = await h.runtime().sceneImages.review(h.project);
      if (review.status !== "review") throw new Error("Missing assignment review");
      expect(await h.runtime().sceneImages.reconcile({ ...h.project, expected: review.expected, mode: "reset", reviewed: [] })).toMatchObject({ status: "saved", materialization: { entries: [{ status: "unresolved" }] } });
      expect(await readFile(join(h.path, asset.reference.path))).toEqual(await readFile(imageFixturePath("three-panels.png")));
    } finally { await h.cleanup(); }
  });

  it.each(["invalid", "unavailable"] as const)("keeps sibling reads available with %s decoder configuration", async kind => {
    const h = await imageProject();
    try {
      const input = await h.input();
      await copyFile(imageFixturePath("three-panels.png"), join(h.path, "candidate.png"));
      const runtime = createProductionVisualRuntime({ ...h.dependencies, sceneImageOptions: kind === "invalid" ? { limits: { maxPixels: 0 } } : { loadSharp: async () => { throw new Error("Native module absent"); } } });
      expect(await runtime.sceneImages.resolveImageCandidate({ ...input, candidate: { kind: "project-file", path: "candidate.png" } })).toMatchObject({ status: "rejected", issue: { reason: kind === "invalid" ? "invalid-configuration" : "decoder-unavailable", message: expect.stringMatching(kind === "invalid" ? /configure/i : /npm ci/i) } });
      expect((await runtime.storyboard.readCurrent(h.project)).status).toBe("current");
      expect((await h.workspace.loadProject(h.project)).status).toBe("loaded");
      expect((await h.read()).registry.assets).toEqual({});
    } finally { await h.cleanup(); }
  });

  it("cleans stale private partials under the lease while preserving frozen bytes, recent files and unrelated partials", async () => {
    const h = await imageProject();
    try {
      await h.seed();
      const stale = `assets/media/.${"a".repeat(64)}.orphan.partial`;
      const paths = [stale, "tmp/image-intake/upload-old.partial", "artifacts/visual-materialization/intake-transactions/orphan/journal.json.00000000-0000-4000-8000-000000000000.partial", "assets/media/unrelated.partial", "tmp/image-intake/upload-recent.partial"];
      for (const path of paths) {
        await mkdir(join(h.path, path, ".."), { recursive: true });
        await writeFile(join(h.path, path), "private partial");
        if (!path.includes("recent")) await utimes(join(h.path, path), new Date(0), new Date(0));
      }
      const frozen = (await h.read()).registry;
      expect(await h.runtime().sceneImages.recover(h.project)).toMatchObject({ status: "recovered" });
      const remaining = await readdir(h.path, { recursive: true });
      expect(remaining).not.toContain(stale);
      expect(remaining).not.toContain(paths[1]);
      expect(remaining).not.toContain(paths[2]);
      expect(remaining).toContain(paths[3]);
      expect(remaining).toContain(paths[4]);
      expect((await h.read()).registry).toEqual(frozen);
    } finally { await h.cleanup(); }
  });

  it("reports storage containment and busy lock recovery without touching foreign bytes", async () => {
    const h = await imageProject();
    try {
      await mkdir(join(h.path, ".render-package-visuals.lock"));
      expect(await h.runtime().sceneImages.recover(h.project)).toMatchObject({ status: "blocked", message: expect.stringMatching(/lock/i) });
      expect((await h.runtime().storyboard.readCurrent(h.project)).status).toBe("current");
    } finally { await h.cleanup(); }
    const other = await imageProject();
    try {
      await symlink(imageFixturePath("."), join(other.path, "tmp"));
      expect(await other.runtime().sceneImages.recover(other.project)).toMatchObject({ status: "blocked", message: expect.stringMatching(/storage|contain/i) });
      expect((await other.runtime().storyboard.readCurrent(other.project)).status).toBe("current");
    } finally { await other.cleanup(); }
  });
});
