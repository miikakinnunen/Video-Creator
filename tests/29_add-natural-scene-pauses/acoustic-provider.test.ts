import { afterEach, describe, expect, it, vi } from "vitest";
import { mkdtemp, readdir, rm, writeFile, mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { createSceneSpeechEdgeProvider, matchSceneSpeechBoundaries, sceneSpeechEdgeBindingHash,
  hashSceneSpeechEdgeEvidence, acousticModelFiles } from "../../src/index.js";
import { createSpeechEdgeContexts } from "../../src/timeline/speech-edge-contexts.js";
import { createAcousticPacingFixture } from "./fixtures/acoustic-pacing-fixture.js";

const roots: string[] = [];
afterEach(async () => { await Promise.all(roots.splice(0).map(p => rm(p, { recursive: true, force: true }))); });
async function setup() {
  const root = await mkdtemp(join(tmpdir(), "edge-provider-")); roots.push(root);
  const f = createAcousticPacingFixture(true);
  const matched = matchSceneSpeechBoundaries(f.inputs);
  if (matched.status !== "matched") throw new Error(JSON.stringify(matched));
  const request = { inputs: f.inputs, boundaries: matched.boundaries, bindingHash: sceneSpeechEdgeBindingHash(f.inputs, matched.boundaries) };
  const response = await f.speechEdgeProvider.verify(request);
  const contexts = createSpeechEdgeContexts(f.inputs, matched.boundaries);
  const { evidenceHash: _old, ...base } = response.evidence;
  base.boundaries.forEach((b: any, i: number) => b.crops.forEach((c: any, j: number) => { c.contextHash = contexts[i].crops[j].contextHash; }));
  const evidence = { ...base, evidenceHash: hashSceneSpeechEdgeEvidence(base) };
  const execute = vi.fn(async () => { throw new Error("Cache reuse must not execute the model"); });
  const provider = (cached: unknown = evidence) => createSceneSpeechEdgeProvider({ projectPath: root,
    modelDirectory: join(root, "missing-model"), temporaryRoot: root, executor: { execute }, readCachedEvidence: async () => cached });
  return { root, request, evidence, execute, provider };
}

describe("published source-bound acoustic evidence reuse", () => {
  it("honors cancellation before cache reuse without launching or writing", async () => {
    const f = await setup();
    const controller = new AbortController(); controller.abort();
    expect(await f.provider().verify({ ...f.request, signal: controller.signal } as any)).toMatchObject({
      status: "blocked", issues: [{ code: "pacing-tool-unavailable", message: expect.stringContaining("cancelled") }],
    });
    expect(f.execute).not.toHaveBeenCalled();
    expect(await readdir(f.root)).toEqual([]);
  });

  it.each([0, -1, NaN, Infinity])("rejects invalid worker timeout %s even with a warm cache", async timeoutMs => {
    const f = await setup();
    const provider = createSceneSpeechEdgeProvider({ projectPath: f.root, timeoutMs,
      readCachedEvidence: async () => f.evidence, executor: { execute: f.execute } });
    expect(await provider.verify(f.request)).toMatchObject({ status: "blocked", issues: [
      { code: "pacing-tool-unavailable", message: expect.stringContaining("timeoutMs") },
    ] });
    expect(f.execute).not.toHaveBeenCalled();
  });

  it("honors cancellation while loading cached evidence", async () => {
    const f = await setup(); const controller = new AbortController();
    const provider = createSceneSpeechEdgeProvider({ projectPath: f.root,
      readCachedEvidence: async () => { controller.abort(); return f.evidence; } });
    expect(await provider.verify({ ...f.request, signal: controller.signal })).toMatchObject({ status: "blocked",
      issues: [{ code: "pacing-tool-unavailable", message: expect.stringContaining("cancelled") }] });
  });
  it("reuses canonical published evidence without model files or temporary writes", async () => {
    const f = await setup();
    expect(await f.provider().verify(f.request)).toEqual({ status: "verified", evidence: f.evidence });
    expect(f.execute).not.toHaveBeenCalled();
    expect(await readdir(f.root)).toEqual([]);
  });

  it("rejects a caller binding mismatch even when cached evidence matches the underlying inputs", async () => {
    const f = await setup();
    expect(await f.provider().verify({ ...f.request, bindingHash: "unrelated-request" })).toMatchObject({ status: "blocked",
      issues: [{ code: "unsafe-scene-boundary" }] });
    expect(f.execute).not.toHaveBeenCalled();
  });

  it.each(["hash", "context", "model", "runtime", "source"])("refuses %s drift and returns explicit model setup recovery", async kind => {
    const f = await setup();
    const changed: any = structuredClone(f.evidence);
    if (kind === "hash") changed.evidenceHash = "invalid";
    if (kind === "context") changed.boundaries[0].crops[0].contextHash = "invalid";
    if (kind === "model") changed.model.revision = "unreviewed";
    if (kind === "runtime") changed.runtime = { onnxruntime: "unreviewed" };
    if (kind === "source") {
      (f.request.inputs.speechTiming.segments[0].phrases![0].words![0] as any).confidence = .8;
      f.request.bindingHash = sceneSpeechEdgeBindingHash(f.request.inputs, f.request.boundaries);
    }
    if (kind !== "hash") { const { evidenceHash: _hash, ...base } = changed; changed.evidenceHash = hashSceneSpeechEdgeEvidence(base); }
    expect(await f.provider(changed).verify(f.request)).toMatchObject({ status: "blocked", issues: [
      { code: "pacing-tool-unavailable", message: expect.stringContaining("setup_acoustic_alignment.py") }
    ] });
    expect(f.execute).not.toHaveBeenCalled();
  });

  it("surfaces unreadable cache storage instead of silently invoking a model", async () => {
    const f = await setup();
    const provider = createSceneSpeechEdgeProvider({ projectPath: f.root,
      readCachedEvidence: async () => { throw new Error("permission denied"); }, executor: { execute: f.execute } });
    expect(await provider.verify(f.request)).toMatchObject({ status: "blocked", issues: [{ code: "pacing-storage-failed" }] });
    expect(f.execute).not.toHaveBeenCalled();
  });

  it("rejects altered model bytes before launching a worker", async () => {
    const f = await setup();
    const directory = join(f.root, "altered-model"); await mkdir(directory);
    await writeFile(join(directory, "model_quantized.onnx"), "wrong model");
    const provider = createSceneSpeechEdgeProvider({ projectPath: f.root, modelDirectory: directory, executor: { execute: f.execute } });
    expect(await provider.verify(f.request)).toMatchObject({ status: "blocked", issues: [{ code: "pacing-tool-unavailable", message: expect.stringContaining("identity is invalid") }] });
    expect(f.execute).not.toHaveBeenCalled();
  });

  it("setup rejects an incorrect download and removes only its owned partial directory", async () => {
    const f = await setup();
    const source = join(f.root, "downloaded"); await mkdir(source);
    for (const name of Object.keys(acousticModelFiles)) await writeFile(join(source, name), "wrong bytes");
    await expect(promisify(execFile)("python3", [resolve("scripts/setup_acoustic_alignment.py"),
      "--source-directory", source, "--model-directory", join(f.root, "installed")])).rejects.toThrow(/hash mismatch/);
    expect(await readdir(f.root)).toEqual(["downloaded"]);
  });
});
