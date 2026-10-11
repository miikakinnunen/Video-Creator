import type { AddManualUrlResult } from "../../src/sources/source-discovery-capture-service.js";
import { expect, it } from "vitest";
import { createLocalShellServer } from "../../src/backend/index.js";
import { createLocalShellServerDependencies } from "../../src/backend/start.js";
import { createShellApiClient } from "../../src/frontend/api-client.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";

it("removes pending candidates through the real client and default routes and preserves removal across restart and capture", async () => {
  const temporary = await createTempWorkspace();
  let externalRequests = 0;
  const options = { workspaceRoot: temporary.rootPath, environment: {}, fetch: async () => { externalRequests++; throw new Error("offline"); } };
  let server = createLocalShellServer(createLocalShellServerDependencies(options));
  const statuses: number[] = [];
  const client = createShellApiClient({ fetch: async (url, init) => {
    const result = await server.inject({ method: (init?.method ?? "GET") as "GET" | "POST", url, ...(init?.body === undefined ? {} : { payload: String(init.body), headers: { "content-type": "application/json" } }) });
    statuses.push(result.statusCode);
    return new Response(result.body, { status: result.statusCode, headers: { "content-type": "application/json" } });
  } });
  try {
    const created = await client.createProject({ source: { kind: "topic", value: "Curation" } });
    const id = created.project.projectId;
    const removed = await client.addManualSourceUrl(id, { url: "https://example.com/remove" });
    const sibling = await client.addManualSourceUrl(id, { url: "https://example.com/keep" });
    const removedResult = removed.result as AddManualUrlResult;
    const siblingResult = sibling.result as AddManualUrlResult;
    if (removedResult.status !== "added" || siblingResult.status !== "added") throw new Error("intake failed");
    await client.pasteSourceText(id, siblingResult.source.sourceId, "A detailed local evidence text supporting the approved remaining source.");
    await client.approveSourceReadiness(id, { approver: "operator" });
    const before = await client.readSourceIssues(id);
    const result = await client.removeSource(id, removedResult.source.sourceId);
    expect(result).toMatchObject({ status: "updated", source: { status: "removed", origin: { kind: "manual" } } });
    const after = await client.readSourceIssues(id);
    expect(after).toMatchObject({ approval: { status: "stale" }, readiness: { pendingCount: 0, activeSourceIds: [siblingResult.source.sourceId] } });
    const workflowBefore = before as { sources: Array<{ sourceId: string }> };
    const workflowAfter = after as { sources: Array<{ sourceId: string }> };
    expect(workflowAfter.sources.find((s) => s.sourceId === siblingResult.source.sourceId)).toEqual(workflowBefore.sources.find((s) => s.sourceId === siblingResult.source.sourceId));
    await server.close();
    server = createLocalShellServer(createLocalShellServerDependencies(options));
    expect(await client.readSourceIssues(id)).toEqual(after);
    await client.captureSources(id, {});
    expect(externalRequests).toBe(0);
    expect(await client.readSourceIssues(id)).toMatchObject({ sources: workflowAfter.sources, readiness: { pendingCount: 0, activeSourceIds: [siblingResult.source.sourceId] }, approval: { status: "stale" } });
    const dashboard = await client.openProject(id);
    expect(dashboard.project.lastValidStage).toBe("sources");
    expect(dashboard.readiness[0]?.status).toBe("stale");
    expect(statuses.every((status) => status === 200 || status === 201)).toBe(true);
  } finally {
    await server.close();
    await temporary.cleanup();
  }
});
