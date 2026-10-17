import { createHash } from "node:crypto";
import { request as httpRequest } from "node:http";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { defaultProject } from "../23_repair-render-package-input-preparation/helpers/default-project.js";
import { createLocalShellServer } from "../../src/backend/server.js";
import { createLocalShellServerDependencies } from "../../src/backend/start.js";
import type { AttachSceneImageMetadata, SceneVisualStateResponseDto } from "../../src/shared/index.js";
import { imageFixturePath } from "./fixtures/image-contract-fixtures.js";
import { multipartImage } from "./fixtures/multipart-image.js";

const fixture = () => defaultProject({ visualRequirements: [1, 2].map(index => ({ kind: "supplied-image", requirementId: `image-${index}`, brief: `Recognizable scene image ${index}.` })) });
type Project = Awaited<ReturnType<typeof fixture>>;
const root = (p: Project) => `/api/projects/${p.projectId}/visuals`;
async function metadata(p: Project, sceneId = "scene-1"): Promise<AttachSceneImageMetadata> {
  const state = (await p.server().inject({ method: "GET", url: root(p) })).json<SceneVisualStateResponseDto>();
  const scene = state.scenes.find(scene => scene.sceneId === sceneId);
  if (scene?.expected === undefined) throw new Error(JSON.stringify(state));
  return { sceneId, requirementId: scene.requirementId, expected: scene.expected, presentation: { fit: "contain" }, asset: { type: "uploaded-asset", rightsStatus: "user-provided", attribution: { text: "Synthetic test panels" } } };
}

describe("default startup actual-byte image HTTP capability", () => {
  it("uploads real bytes without image-service injection, reloads exact registry/ledger/registration identities and serves a safe preview", async () => {
    const p = await fixture();
    try {
      const bytes = await readFile(imageFixturePath("three-panels.webp"));
      const uploaded = await p.server().inject({ method: "POST", url: `${root(p)}/images`, ...multipartImage(await metadata(p), bytes) });
      expect(uploaded.statusCode).toBe(200);
      expect(uploaded.json()).toMatchObject({ status: "materialized", asset: { contentHash: `sha256:${createHash("sha256").update(bytes).digest("hex")}`, byteSize: bytes.length, mediaType: "image/webp" } });
      const registryBytes = await readFile(join(p.projectPath, "assets/asset-registry.json"));
      const ledgerBytes = await readFile(join(p.projectPath, "artifacts/visual-materialization/active.json"));
      const manifestBytes = await readFile(join(p.projectPath, "project.json"));
      await p.restart();
      const state = (await p.server().inject({ method: "GET", url: root(p) })).json<SceneVisualStateResponseDto>();
      expect(state.scenes[0]).toMatchObject({ readiness: "ready", assignment: { assetId: uploaded.json().asset.assetId, presentation: { fit: "contain" } } });
      const preview = await p.server().inject({ method: "GET", url: state.scenes[0].assignment!.previewUrl! });
      expect(preview.statusCode).toBe(200);
      expect(preview.rawPayload).toEqual(bytes);
      expect(preview.headers["content-type"]).toBe("image/webp");
      expect(await readFile(join(p.projectPath, "assets/asset-registry.json"))).toEqual(registryBytes);
      expect(await readFile(join(p.projectPath, "artifacts/visual-materialization/active.json"))).toEqual(ledgerBytes);
      expect(await readFile(join(p.projectPath, "project.json"))).toEqual(manifestBytes);
      const manifest = JSON.parse(manifestBytes.toString());
      expect(manifest.artifacts["asset-registry"].hash).toBe(`sha256:${createHash("sha256").update(registryBytes).digest("hex")}`);
      expect(manifest.artifacts["visual-materialization"].hash).toBe(`sha256:${createHash("sha256").update(ledgerBytes).digest("hex")}`);
    } finally { await p.cleanup(); }
  }, 20_000);

  it.each(["invalid-limits", "missing-decoder", "byte-limit", "pixel-limit", "storage", "lock"] as const)("returns typed %s recovery in default services while sibling reads remain available", async kind => {
    const p = await fixture();
    const sceneImageOptions = kind === "invalid-limits" ? { limits: { maxEncodedBytes: 0 } } : kind === "missing-decoder" ? { loadSharp: async () => { throw new Error("Native decoder not installed"); } } : kind === "byte-limit" ? { limits: { maxEncodedBytes: 16 } } : kind === "pixel-limit" ? { limits: { maxPixels: 16 } } : undefined;
    const server = createLocalShellServer(createLocalShellServerDependencies({ ...p.options, sceneImageOptions }));
    try {
      const input = await metadata(p);
      if (kind === "storage") { await mkdir(join(p.projectPath, "tmp"), { recursive: true }); await writeFile(join(p.projectPath, "tmp/image-intake"), "blocked storage"); }
      if (kind === "lock") await mkdir(join(p.projectPath, ".render-package-visuals.lock"));
      const response = await server.inject({ method: "POST", url: `${root(p)}/images`, ...multipartImage(input, await readFile(imageFixturePath("three-panels.png"))) });
      expect(response.statusCode).toBe(kind === "byte-limit" || kind === "pixel-limit" ? 413 : kind === "lock" ? 409 : 503);
      expect(response.json()).toMatchObject({ issues: expect.any(Array) });
      expect((await server.inject({ method: "GET", url: "/api/health" })).statusCode).toBe(200);
      expect((await server.inject({ method: "GET", url: `/api/projects/${p.projectId}` })).statusCode).toBe(200);
      const registryExists = (await readdir(p.projectPath, { recursive: true })).includes("assets/asset-registry.json");
      expect(registryExists).toBe(false);
    } finally { await server.close(); await p.cleanup(); }
  }, 20_000);

  it("serializes or rejects concurrent uploads from the same saved-state snapshot without losing an accepted assignment", async () => {
    const p = await fixture();
    try {
      const input = await metadata(p);
      const payload = multipartImage(input, await readFile(imageFixturePath("three-panels.png")));
      const results = await Promise.all([1, 2].map(() => p.server().inject({ method: "POST", url: `${root(p)}/images`, ...payload })));
      expect(results.map(result => result.statusCode).sort()).toEqual([200, 409]);
      const state = (await p.server().inject({ method: "GET", url: root(p) })).json<SceneVisualStateResponseDto>();
      expect(state.scenes[0].readiness).toBe("ready");
      const registry = JSON.parse(await readFile(join(p.projectPath, "assets/asset-registry.json"), "utf8"));
      expect(Object.keys(registry.assets)).toHaveLength(1);
      expect((await readdir(join(p.projectPath, "tmp/image-intake"))).filter(path => path.endsWith(".partial"))).toEqual([]);
    } finally { await p.cleanup(); }
  }, 20_000);

  it("rejects authority made obsolete during a streamed request and preserves the newer HTTP assignment", async () => {
    const p = await fixture();
    try {
      const input = await metadata(p);
      const address = await p.server().listen({ host: "127.0.0.1", port: 0 });
      const bytes = await readFile(imageFixturePath("three-panels.png"));
      const boundary = "delayed-image-upload";
      const request = httpRequest(`${address}${root(p)}/images`, { method: "POST", headers: { "content-type": `multipart/form-data; boundary=${boundary}` } });
      const response = new Promise<{ code?: number; body: string }>((resolve, reject) => {
        request.on("error", reject);
        request.on("response", result => { let body = ""; result.on("data", chunk => { body += String(chunk); }); result.on("end", () => resolve({ code: result.statusCode, body })); });
      });
      try {
        request.write(`--${boundary}\r\nContent-Disposition: form-data; name="metadata"\r\n\r\n${JSON.stringify(input)}\r\n--${boundary}\r\nContent-Disposition: form-data; name="image"; filename="panels.png"\r\nContent-Type: image/png\r\n\r\n`);
        request.write(bytes);
        await expect.poll(async () => (await readdir(join(p.projectPath, "tmp/image-intake"))).filter(path => path.endsWith(".partial")).length).toBe(1);
        const newer = await p.server().inject({ method: "POST", url: `${root(p)}/images`, ...multipartImage(input, await readFile(imageFixturePath("oriented.jpg"))) });
        expect(newer.statusCode).toBe(200);
        request.end(`\r\n--${boundary}--\r\n`);
        const obsolete = await response;
        expect(obsolete.code).toBe(409);
        expect(JSON.parse(obsolete.body)).toMatchObject({ status: "blocked", issues: [{ message: expect.stringMatching(/refresh/i) }] });
        const state = (await p.server().inject({ method: "GET", url: root(p) })).json<SceneVisualStateResponseDto>();
        expect(state.scenes[0].assignment?.assetId).toBe(newer.json().asset.assetId);
      } finally { request.destroy(); }
    } finally { await p.cleanup(); }
  }, 20_000);
});
