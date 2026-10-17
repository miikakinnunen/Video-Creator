import { mkdir, readFile, readdir } from "node:fs/promises";
import { request as httpRequest } from "node:http";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { createLocalShellServer } from "../../src/backend/server.js";
import { createLocalShellServerDependencies } from "../../src/backend/start.js";
import { createProductionVisualRuntime } from "../../src/index.js";
import { imageProject } from "./fixtures/production-image-project.js";
import { imageFixturePath } from "./fixtures/image-contract-fixtures.js";
import { multipartImage } from "./fixtures/multipart-image.js";

async function setup(maxEncodedBytes?: number) {
  const h = await imageProject();
  const sceneImages = createProductionVisualRuntime({ ...h.dependencies, sceneImageOptions: maxEncodedBytes === undefined ? undefined : { limits: { maxEncodedBytes } } }).sceneImages;
  const server = createLocalShellServer({ ...createLocalShellServerDependencies({ workspaceRoot: dirname(h.path), environment: {} }), sceneImages });
  return { ...h, server, sceneImages, url: `/api/projects/${h.project.projectId}/visuals`, async cleanup() { await server.close(); await h.cleanup(); } };
}

describe("guarded production image mutation routes", () => {
  it("cleans a partially streamed file when the real HTTP client disconnects", async () => {
    const h = await setup();
    try {
      await mkdir(join(h.path, "tmp/image-intake"), { recursive: true });
      const address = await h.server.listen({ host: "127.0.0.1", port: 0 });
      const input = await h.input();
      const { candidate: _, projectId: __, ...metadata } = input;
      const boundary = "aborted-scene-upload";
      const request = httpRequest(`${address}${h.url}/images`, { method: "POST", headers: { "content-type": `multipart/form-data; boundary=${boundary}` } });
      request.on("error", () => {}); // Disconnect is the behavior under test.
      try {
        request.write(`--${boundary}\r\nContent-Disposition: form-data; name="metadata"\r\n\r\n${JSON.stringify(metadata)}\r\n--${boundary}\r\nContent-Disposition: form-data; name="image"; filename="image.png"\r\nContent-Type: image/png\r\n\r\n`);
        request.write(Buffer.alloc(4096, 7));
        await expect.poll(async () => (await readdir(join(h.path, "tmp/image-intake"))).length).toBe(1);
      } finally { request.destroy(); }
      await expect.poll(async () => await readdir(join(h.path, "tmp/image-intake"))).toEqual([]);
      expect((await h.read()).registry.assets).toEqual({});
    } finally { await h.cleanup(); }
  });
  it("streams actual bytes and delegates framing and explicit reconciliation without exposing private paths", async () => {
    const h = await setup();
    try {
      const { candidate: _, projectId: __, ...metadata } = await h.input();
      const uploaded = await h.server.inject({ method: "POST", url: `${h.url}/images`, ...multipartImage(metadata, await readFile(imageFixturePath("three-panels.png"))) });
      expect(uploaded.statusCode).toBe(200);
      expect(uploaded.json()).toMatchObject({ status: "materialized", asset: { mediaType: "image/png" }, refreshRequired: true });
      expect(uploaded.body).not.toContain(h.path);
      expect(uploaded.body).not.toContain("activationIdentity");
      expect(uploaded.body).not.toContain("assets/media/");
      const state = await h.read();
      const current = await h.input();
      const framed = await h.server.inject({ method: "POST", url: `${h.url}/presentation`, payload: { sceneId: current.sceneId, requirementId: current.requirementId, expected: current.expected, presentation: { fit: "cover" } } });
      expect(framed.statusCode).toBe(200);
      expect(framed.json()).toMatchObject({ status: "materialized" });
      expect((await h.read()).registry).toEqual(state.registry);
      const review = await h.server.inject({ method: "GET", url: `${h.url}/reconciliation` });
      expect(review.json()).toMatchObject({ status: "review", entries: [{ canCarryForward: true }] });
      const reset = await h.server.inject({ method: "POST", url: `${h.url}/reconciliation`, payload: { expected: review.json().expected, mode: "reset", reviewed: [] } });
      expect(reset.statusCode).toBe(200);
      expect((await h.read()).materialization?.entries[0].status).toBe("unresolved");
      expect((await readdir(h.path, { recursive: true })).filter(path => path.startsWith("tmp/image-intake/") && path.endsWith(".partial"))).toEqual([]);
    } finally { await h.cleanup(); }
  });

  it.each(["multiple", "invalid-fit", "missing-expected", "caller-path", "caller-hash", "invalid-rights", "invalid-approval", "metadata-limit", "corrupt", "oversize"] as const)("rejects %s and cleans temporary files without replacing state", async kind => {
    const h = await setup(kind === "oversize" ? 16 : undefined);
    try {
      const { candidate: _, projectId: __, ...metadata } = await h.input();
      const body: Record<string, unknown> = { ...metadata };
      if (kind === "invalid-fit") body.presentation = { fit: "stretch" };
      if (kind === "missing-expected") delete body.expected;
      if (kind === "caller-path") body.path = "/etc/passwd";
      if (kind === "caller-hash") body.contentHash = `sha256:${"a".repeat(64)}`;
      if (kind === "invalid-rights") body.asset = { type: "uploaded-asset", rightsStatus: "invented" };
      if (kind === "invalid-approval") body.asset = { type: "uploaded-asset", approvalStatus: "invented" };
      if (kind === "metadata-limit") body.asset = { type: "uploaded-asset", rightsNotes: "a".repeat(20_000) };
      const response = await h.server.inject({ method: "POST", url: `${h.url}/images`, ...multipartImage(body, await readFile(imageFixturePath(kind === "corrupt" ? "truncated.png" : "three-panels.png")), kind === "multiple") });
      expect(response.statusCode).toBeGreaterThanOrEqual(400);
      expect(response.statusCode).toBeLessThan(500);
      expect(response.json()).toHaveProperty("status");
      expect((await h.read()).registry.assets).toEqual({});
      expect((await readdir(h.path, { recursive: true })).filter(path => path.startsWith("tmp/image-intake/") && path.endsWith(".partial"))).toEqual([]);
    } finally { await h.cleanup(); }
  });

  it("preserves a current assignment when a malformed or obsolete framing/reconciliation request is rejected", async () => {
    const h = await setup();
    try {
      await h.seed();
      const before = await h.files();
      const input = await h.input();
      const framed = await h.server.inject({ method: "POST", url: `${h.url}/presentation`, payload: { sceneId: input.sceneId, requirementId: input.requirementId, expected: { ...input.expected, registryHash: "absent" }, presentation: { fit: "cover" } } });
      expect(framed.statusCode).toBe(409);
      const malformed = await h.server.inject({ method: "POST", url: `${h.url}/reconciliation`, payload: { mode: "reset", reviewed: [] } });
      expect(malformed.statusCode).toBe(400);
      expect(await h.files()).toEqual(before);
    } finally { await h.cleanup(); }
  });

  it("returns typed unavailable when image services were explicitly omitted", async () => {
    const h = await setup();
    const server = createLocalShellServer({ ...createLocalShellServerDependencies({ workspaceRoot: dirname(h.path), environment: {} }), sceneImages: undefined });
    try {
      const response = await server.inject({ method: "POST", url: `${h.url}/images`, ...multipartImage({}, Buffer.from("image")) });
      expect(response.statusCode).toBe(501);
      expect(response.json()).toMatchObject({ status: "unavailable", issues: [{ message: expect.stringMatching(/configure|restart/i) }] });
    } finally { await server.close(); await h.cleanup(); }
  });
});
