import { expect, it } from "vitest";
import { createLocalShellServer } from "../../src/backend/index.js";
import { createLocalShellServerDependencies } from "../../src/backend/start.js";
import { createShellApiClient } from "../../src/frontend/api-client.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";
import { createArtifactSetFixture, createReviewFlagFixture } from "../06_research-script-storyboard-artifacts/fixtures/artifact-fixtures.js";

it.each([1, 2])("requires explicit notes and delegates versioned resolution through default routes with fresh review and dashboard evidence with %i blockers", async (flagCount) => {
  const temporary = await createTempWorkspace();
  let sequence = 0;
  const options = { workspaceRoot: temporary.rootPath, environment: {}, createId: () => `source-${++sequence}`, fetch: async () => { throw new Error("offline"); } };
  const dependencies = createLocalShellServerDependencies(options);
  let server = createLocalShellServer(dependencies);
  const client = createShellApiClient({ fetch: async (url, init) => {
    const response = await server.inject({ method: (init?.method ?? "GET") as "GET" | "POST", url, ...(init?.body === undefined ? {} : { payload: String(init.body), headers: { "content-type": "application/json" } }) });
    return new Response(response.body, { status: response.statusCode, headers: { "content-type": "application/json" } });
  } });
  try {
    const project = await client.createProject({ source: { kind: "topic", value: "Flags" } });
    const projectId = project.project.projectId;
    for (let index = 1; index <= 3; index++) {
      await client.addManualSourceUrl(projectId, { url: `https://example.com/${index}` });
      await client.pasteSourceText(projectId, `source-${index}`, "Council members approved a transit budget with frequent services and maintenance for bus routes.");
    }
    const approval = await client.approveSourceReadiness(projectId, { approver: "operator" });
    const sourceCollectionHash = (approval.result as { approval: { collectionHash: string } }).approval.collectionHash;
    const artifactSet = createArtifactSetFixture({ projectId, sourceCollectionHash, reviewFlags: Array.from({ length: flagCount }, (_, index) => createReviewFlagFixture({ flagId: `flag-${index + 1}`, artifactKind: "research_brief" })) });
    expect(await client.importArtifacts(projectId, { source: "manual-json", artifactSet })).toMatchObject({ status: "imported" });
    const url = `/api/projects/${projectId}/artifacts/review-flags/flag-1/resolve`;
    for (const notes of ["", "   ", null]) {
      expect((await server.inject({ method: "POST", url, payload: { notes } })).statusCode).toBe(400);
    }
    const before = await dependencies.artifacts!.loadActiveArtifactSet!({ projectId });
    const response = await client.resolveReviewFlag!(projectId, "flag-1", { notes: "Verified against approved sources." });
    expect(response).toMatchObject({ status: "resolved", flagId: "flag-1", dashboard: { selectedStage: "research_brief" }, approvals: expect.arrayContaining([expect.objectContaining({ stage: "research_brief", canApprove: flagCount === 1 })]) });
    const after = await dependencies.artifacts!.loadActiveArtifactSet!({ projectId });
    if (before.status !== "loaded" || after.status !== "loaded") throw new Error("active bundle missing");
    expect(after.artifactSet.version!.version).toBe(before.artifactSet.version!.version + 1);
    expect(after.artifactSet.reviewFlags[0]?.resolution).toMatchObject({ status: "resolved", notes: "Verified against approved sources.", resolvedAt: expect.any(String) });
    if (flagCount === 2) {
      expect(after.artifactSet.reviewFlags[1]).toEqual(artifactSet.reviewFlags[1]);
      expect(response.dashboard.readiness.find((card) => card.stageId === "research_brief")?.status).toBe("blocked");
      const final = await client.resolveReviewFlag!(projectId, "flag-2", { notes: "Second concern checked." });
      expect(final.approvals.find((entry) => entry.stage === "research_brief")?.canApprove).toBe(true);
      expect(final.artifactVersion).toBe(response.artifactVersion + 1);
      const finalBundle = await dependencies.artifacts!.loadActiveArtifactSet!({ projectId });
      if (finalBundle.status !== "loaded") throw new Error("active bundle missing");
      expect(finalBundle.artifactSet.version!.hash).not.toBe(after.artifactSet.version!.hash);
      const metadata = await dependencies.artifacts!.readApprovalMetadata!({ projectId, stage: "research_brief" });
      if (metadata.status !== "available") throw new Error("approval metadata missing");
      expect(final.artifacts[0]?.artifactHash).toBe(metadata.metadata.artifactHash);
    }
    await server.close();
    server = createLocalShellServer(createLocalShellServerDependencies(options));
    const reloaded = await client.readActiveArtifacts(projectId) as { artifacts: Array<{ reviewFlags: Array<{ resolution: { status: string } }> }> };
    expect(reloaded.artifacts[0]?.reviewFlags.every((flag) => flag.resolution.status === "resolved")).toBe(true);
    expect(response.artifactVersion).toBe(after.artifactSet.version!.version);
    expect(response.artifacts[0]?.artifactHash).not.toBeUndefined();
    expect((await server.inject({ method: "POST", url: url.replace("flag-1", "absent"), payload: { notes: "Checked" } })).statusCode).toBe(404);
    const unavailable = createLocalShellServer({ ...dependencies, artifacts: undefined });
    try {
      expect((await unavailable.inject({ method: "POST", url, payload: { notes: "Checked" } })).statusCode).toBe(501);
    } finally { await unavailable.close(); }
  } finally { await server.close(); await temporary.cleanup(); }
});
