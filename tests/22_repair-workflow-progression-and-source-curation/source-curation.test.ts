import { describe, expect, it } from "vitest";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { createSourceDiscoveryCaptureService } from "../../src/sources/source-discovery-capture-service.js";
import { createProviderConfigurationService } from "../../src/providers/provider-configuration-service.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";

async function fixture() {
  const temporary = await createTempWorkspace();
  const workspace = createWorkspaceService({ workspaceRoot: temporary.rootPath, idGenerator: () => "curation" });
  const project = await workspace.createProject({ source: { kind: "topic", value: "curation" } });
  let sequence = 0;
  const fetched: string[] = [];
  const service = createSourceDiscoveryCaptureService({
    workspace, createId: () => `source-${++sequence}`,
    now: () => new Date(1800000000000 + sequence++ * 1000).toISOString(),
    providerConfiguration: createProviderConfigurationService(),
    discovery: { discover: async () => [] },
    fetcher: { fetch: async ({ url }) => { fetched.push(url); throw new Error("offline"); } },
    extractor: { extract: async () => { throw new Error("not reached"); } }
  });
  await service.addManualUrl({ projectId: project.projectId, url: "https://example.com/remove" });
  await service.addManualUrl({ projectId: project.projectId, url: "https://example.com/keep" });
  const initial = await service.ensureSourceCollection({ projectId: project.projectId });
  if (initial.status !== "ready") throw new Error("collection not ready");
  const records = Object.values(initial.collection.sources);
  return { service, fetched, projectPath: project.projectPath, projectId: project.projectId, remove: records[0]!, keep: records[1]!, cleanup: temporary.cleanup };
}

describe("pre-capture source curation", () => {
  it("removing captured evidence retains local artifacts and unrelated source records", async () => {
    const f = await fixture();
    try {
      const input = { projectId: f.projectId, sourceId: f.remove.sourceId };
      const text = "Captured local evidence retained for audit after removal.";
      const captured = await f.service.attachFallback({ ...input, kind: "pasted-text", text });
      if (captured.status !== "updated") throw new Error("fallback failed");
      const removed = await f.service.removeSource(input);
      if (removed.status !== "updated") throw new Error("removal failed");
      expect(removed.source.artifacts).toEqual(captured.source.artifacts);
      expect(removed.collection.sources[f.keep.sourceId]).toEqual(f.keep);
      expect(await readFile(join(f.projectPath, captured.source.artifacts[0]!.path), "utf8")).toBe(`${text}\n`);
    } finally { await f.cleanup(); }
  });
  it("repeated removal preserves the source, collection hash, and a renewed approval", async () => {
    const f = await fixture();
    try {
      const input = { projectId: f.projectId, sourceId: f.remove.sourceId };
      const first = await f.service.removeSource(input);
      if (first.status !== "updated") throw new Error("removal failed");
      await f.service.approveReadiness({ projectId: f.projectId, approver: "operator" });
      const before = await f.service.ensureSourceCollection(input);
      const repeated = await f.service.removeSource(input);
      expect(repeated.status).toBe("updated");
      if (repeated.status !== "updated" || before.status !== "ready") throw new Error("removal failed");
      expect(repeated.source).toEqual(first.source);
      expect(repeated.collection).toEqual(before.collection);
      expect(await f.service.readReadiness(input)).toMatchObject({ readiness: { approval: { status: "approved" } } });
    } finally { await f.cleanup(); }
  });
  it("retains pending source audit identity, excludes removal from capture and readiness, and stales approval", async () => {
    const f = await fixture();
    try {
      const input = { projectId: f.projectId };
      expect(f.remove.status).toBe("pending");
      await f.service.approveReadiness({ ...input, approver: "operator" });
      const result = await f.service.removeSource({ ...input, sourceId: f.remove.sourceId });
      expect(result.status).toBe("updated");
      if (result.status !== "updated") throw new Error("removal failed");
      expect(result.source).toMatchObject({ sourceId: f.remove.sourceId, url: f.remove.url, origin: f.remove.origin, status: "removed" });
      expect(result.collection.sources[f.keep.sourceId]).toEqual(f.keep);
      const readiness = await f.service.readReadiness(input);
      expect(readiness).toMatchObject({ status: "ready", readiness: { approval: { status: "stale" } } });
      if (readiness.status !== "ready") throw new Error("readiness failed");
      expect(readiness.readiness.activeSourceIds).not.toContain(f.remove.sourceId);
      await f.service.captureSources(input);
      expect(f.fetched).toEqual([f.keep.url]);
      const reloaded = await f.service.ensureSourceCollection(input);
      if (reloaded.status !== "ready") throw new Error("reload failed");
      expect(reloaded.collection.sources[f.remove.sourceId]).toEqual(result.source);
    } finally { await f.cleanup(); }
  });
});
