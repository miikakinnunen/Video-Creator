import { mkdir, readFile, rmdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createLocalShellServer } from "../../src/backend/server.js";
import { createLocalShellServerDependencies, type LocalShellServerDependencyOptions } from "../../src/backend/start.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";
import { publishGeneratedHandoff } from "./fixtures/generated-handoff.js";

const route = (projectId: string) => `/api/projects/${projectId}/artifacts/generated-results`;
const receiptRoot = "artifacts/research-script-storyboard/imported-generated-results";

describe("generated result HTTP through the default backend graph", () => {
  let temporary: Awaited<ReturnType<typeof createTempWorkspace>>;
  let server: ReturnType<typeof createLocalShellServer> | undefined;
  beforeEach(async () => { temporary = await createTempWorkspace(); });
  afterEach(async () => {
    try { await server?.close(); } finally { server = undefined; await temporary.cleanup(); }
  });

  async function setup(overrides: Partial<LocalShellServerDependencyOptions> = {}) {
    let sequence = 0;
    const options: LocalShellServerDependencyOptions = {
      workspaceRoot: temporary.rootPath,
      environment: { BRAVE_SEARCH_API_KEY: "test-key" },
      createId: () => `source-${++sequence}`,
      fetch: async () => Response.json({ web: { results: [1, 2, 3].map(i => ({ url: `https://example.com/transit/${i}`, title: `Evidence ${i}` })) } }),
      ...overrides
    };
    const runtime = createLocalShellServerDependencies(options);
    const project = await runtime.workspace.createProject({ source: { kind: "topic", value: "Generated storyboard handoff" } });
    server = createLocalShellServer(runtime);
    const { projectId } = project;
    const discovered = await server.inject({ method: "POST", url: `/api/projects/${projectId}/sources/discover`, payload: {} });
    expect(discovered.statusCode).toBe(200);
    for (const i of [1, 2, 3]) {
      const sourceId = `source-${i}`;
      const saved = await server.inject({ method: "POST", url: `/api/projects/${projectId}/sources/${sourceId}/paste-text`,
        payload: { sourceId, text: "Council members approved funding for more frequent buses in the next fiscal year." } });
      expect(saved.statusCode).toBe(200);
    }
    return { runtime, project, options, app: server, url: route(projectId) };
  }

  it("reads actual project files and serves frozen PNG bytes over HTTP while rejecting foreign, raw and altered previews", async () => {
    const { app, runtime, project, url } = await setup();
    const { projectId, projectPath } = project;
    const { manifest } = await publishGeneratedHandoff(projectPath, projectId);
    const address = await app.listen({ host: "127.0.0.1", port: 0 });
    const imported = await fetch(address + url, { method: "POST" });
    expect(imported.status).toBe(200);
    const { status, result } = await imported.json();
    expect(status).toBe("imported");
    const candidate = result.candidates[0];
    expect(candidate).toMatchObject({ sceneId: "scene-1", fit: "cover", provenance: { kind: "ai-generated" } });
    expect(candidate.previewUrl).toBe(`${url}/${result.resultId}/images/${candidate.candidateId}`);
    const state = await fetch(address + url);
    expect(await state.json()).toEqual({ status: "ready", result });

    const other = await runtime.workspace.createProject({ source: { kind: "topic", value: "A different project" } });
    const preview = await fetch(`${address}${candidate.previewUrl}`);
    expect(preview.status).toBe(200);
    expect(preview.headers.get("content-type")).toBe("image/png");
    expect(preview.headers.get("x-content-type-options")).toBe("nosniff");
    expect(preview.headers.get("cache-control")).toBe("private, no-store");
    const original = await readFile(join(projectPath, manifest.images[0].path));
    expect(Buffer.from(await preview.arrayBuffer())).toEqual(original);
    for (const [path, code] of [
      [candidate.previewUrl.replace(url, route(other.projectId)), 404],
      [`${candidate.previewUrl}?path=active.json`, 400],
      [`${url}/${result.resultId}/images/${encodeURIComponent("../../project.json")}`, 404]
    ] as const) {
      const rejected = await fetch(address + path);
      expect(rejected.status).toBe(code);
      expect((await rejected.json()).issues).toEqual(expect.any(Array));
    }

    const staged = join(projectPath, receiptRoot, result.resultId, `${candidate.candidateId}.image`);
    await writeFile(staged, Buffer.alloc(original.length));
    const altered = await fetch(`${address}${candidate.previewUrl}`);
    expect(altered.status).toBe(404);
    expect(await altered.json()).toMatchObject({ status: "not-found", issues: [{ code: "preview-unavailable" }] });
    expect((await app.inject({ method: "POST", url })).json()).toEqual({ status: "imported", result });
    expect(await readFile(staged)).toEqual(original);
  });

  it("reports missing or stale input, accepts empty input, and keeps normal editorial import available", async () => {
    const { app, project, url } = await setup();
    const request = () => app.inject({ method: "POST", url });
    expect((await app.inject({ method: "GET", url })).json()).toEqual({ status: "empty" });
    const missing = await request();
    expect(missing.statusCode).toBe(400);
    expect(missing.json()).toMatchObject({ status: "invalid", issues: [{ code: "missing-handoff", message: expect.stringMatching(/pasted JSON/) }] });
    await publishGeneratedHandoff(project.projectPath, project.projectId, "stale");
    expect((await request()).json()).toMatchObject({ status: "invalid", issues: [{ code: "identity-mismatch" }] });
    const pathRequest = await app.inject({ method: "POST", url, payload: { path: "project.json" } });
    expect(pathRequest.statusCode).toBe(400);
    expect(pathRequest.json()).toMatchObject({ issues: [{ code: "invalid-request" }] });
    const { editorial } = await publishGeneratedHandoff(project.projectPath, project.projectId, "empty");
    const empty = await request();
    expect(empty.statusCode).toBe(200);
    expect(empty.json()).toMatchObject({ status: "imported", result: { candidates: [] } });
    const manual = await app.inject({ method: "POST", url: `/api/projects/${project.projectId}/artifacts/import`, payload: { source: "manual-json", artifactSet: editorial } });
    expect(manual.json()).toMatchObject({ status: "imported" });
    const stale = await app.inject({ method: "GET", url });
    expect(stale.statusCode).toBe(409);
    expect(stale.json()).toMatchObject({ status: "conflict", issues: [{ code: "editorial-changed" }] });
  });

  it("returns actionable decoder and storage failures through the normal route", async () => {
    const { app, project, options, url } = await setup({ sceneImageOptions: { loadSharp: async () => { throw Error("missing"); } } });
    await publishGeneratedHandoff(project.projectPath, project.projectId);
    const decoder = await app.inject({ method: "POST", url });
    expect(decoder.statusCode).toBe(503);
    expect(decoder.json()).toMatchObject({ status: "unavailable", issues: [{ code: "decoder-unavailable", message: expect.stringContaining("npm ci") }] });
    await app.close();
    server = createLocalShellServer(createLocalShellServerDependencies({ ...options, sceneImageOptions: undefined }));
    await writeFile(join(project.projectPath, receiptRoot), "occupied");
    const storage = await server.inject({ method: "POST", url });
    expect(storage.statusCode).toBe(503);
    expect(storage.json()).toMatchObject({ status: "unavailable", issues: [{ code: "storage-unavailable", message: expect.stringMatching(/writable project storage/) }] });
    expect((await server.inject({ method: "GET", url: "/api/health" })).statusCode).toBe(200);
    expect((await server.inject({ method: "GET", url: `/api/projects/${project.projectId}` })).statusCode).toBe(200);
  });

  it("reports a stopped-owner project lock and imports after its documented recovery", async () => {
    const { app, project, url } = await setup();
    await publishGeneratedHandoff(project.projectPath, project.projectId);
    const lock = join(project.projectPath, ".render-package-visuals.lock");
    await mkdir(lock);
    const blocked = await app.inject({ method: "POST", url });
    expect(blocked.statusCode).toBe(409);
    expect(blocked.json()).toMatchObject({ issues: [{ message: expect.stringMatching(/owning process has stopped/) }] });
    await rmdir(lock);
    expect((await app.inject({ method: "POST", url })).json()).toMatchObject({ status: "imported" });
  });
});
