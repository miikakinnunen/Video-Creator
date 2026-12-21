import { expect, it } from "vitest";
import { createLocalShellServer } from "../../src/backend/index.js";
import { createLocalShellServerDependencies } from "../../src/backend/start.js";
import type { AddManualUrlResult } from "../../src/sources/source-discovery-capture-service.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";

it("returns the persisted capture batch and canonical workflow when independent source reads fail", async () => {
  const workspace = await createTempWorkspace();
  const fetched: string[] = [];
  let sourceReadsUnavailable = false;
  let failedReads = 0;
  const dependencies = createLocalShellServerDependencies({
    workspaceRoot: workspace.rootPath,
    environment: {},
    fetch: async input => {
      const url = String(input);
      fetched.push(url);
      if (url.endsWith("/blocked")) return new Response("Forbidden", { status: 403 });
      return new Response(
        "<html><body><article>Readable source evidence with enough detail for downstream use.</article></body></html>",
        { headers: { "content-type": "text/html" } }
      );
    }
  });
  const { sources } = dependencies;
  function checkSourceRead() {
    if (!sourceReadsUnavailable) return;
    failedReads++;
    throw new Error("Independent source workflow read is unavailable.");
  }
  const server = createLocalShellServer({
    ...dependencies,
    sources: {
      ...sources,
      async ensureSourceCollection(input) {
        checkSourceRead();
        return sources.ensureSourceCollection(input);
      },
      async readReadiness(input) {
        checkSourceRead();
        return sources.readReadiness(input);
      }
    }
  });
  try {
    await server.ready();
    const project = await server.inject({ method: "POST", url: "/api/projects", payload: {
      source: { kind: "topic", value: "Capture acknowledgment" }
    } });
    expect(project.statusCode).toBe(201);
    const { project: { projectId } } = project.json<{ project: { projectId: string } }>();
    const sourceRoute = `/api/projects/${projectId}/sources`;
    async function addSource(path: string) {
      const response = await server.inject({
        method: "POST", url: `${sourceRoute}/manual-url`, payload: { url: `https://example.com/${path}` }
      });
      expect(response.statusCode).toBe(200);
      const { result } = response.json<{ result: AddManualUrlResult }>();
      if (result.status !== "added") throw new Error(`Source intake failed for ${path}`);
      return result.source.sourceId;
    }
    const readyId = await addSource("ready");
    const blockedId = await addSource("blocked");
    const pendingId = await addSource("pending");
    sourceReadsUnavailable = true;

    const capture = await server.inject({
      method: "POST", url: `${sourceRoute}/capture`, payload: { sourceIds: [readyId, blockedId] }
    });
    expect(capture.statusCode).toBe(200);
    const captured = capture.json();
    expect(Object.keys(captured).sort()).toEqual(["result", "workflow"]);
    expect(captured).toMatchObject({
      result: {
        status: "captured",
        sources: expect.arrayContaining([
          expect.objectContaining({ sourceId: readyId, status: "ready" }),
          expect.objectContaining({ sourceId: blockedId, status: "failed", issues: [
            expect.objectContaining({ actions: expect.arrayContaining(["retry", "paste-text"]) })
          ] })
        ]),
        collection: { projectId, sources: { [pendingId]: { status: "pending" } } }
      },
      workflow: {
        status: "ready", projectId,
        readiness: { readyCount: 1, pendingCount: 1, issueCount: 1, readySourceIds: [readyId], issueBuckets: { failed: [blockedId] } },
        approval: { status: "missing" }
      }
    });

    const empty = await server.inject({
      method: "POST", url: `${sourceRoute}/capture`, payload: { sourceIds: [readyId] }
    });
    expect(empty.statusCode).toBe(200);
    expect(empty.json()).toMatchObject({ result: { status: "captured", sources: [] }, workflow: captured.workflow });
    expect(fetched.sort()).toEqual(["https://example.com/blocked", "https://example.com/ready"]);
    expect(failedReads).toBe(0);

    const failedRead = await server.inject({ method: "GET", url: `${sourceRoute}/issues` });
    expect(failedRead.statusCode).toBe(500);
    expect(failedReads).toBeGreaterThan(0);
    sourceReadsUnavailable = false;
    const readback = await server.inject({ method: "GET", url: `${sourceRoute}/issues` });
    expect(readback.statusCode).toBe(200);
    expect(readback.json()).toEqual(captured.workflow);
  } finally {
    await server.close();
    await workspace.cleanup();
  }
});
