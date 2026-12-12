import { expect, it } from "vitest";
import { createLocalShellServer } from "../../src/backend/index.js";
import { createLocalShellServerDependencies } from "../../src/backend/start.js";
import type { ShellDashboardDto } from "../../src/shared/index.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";
import { createArtifactSetFixture, createReviewFlagFixture } from "../06_research-script-storyboard-artifacts/fixtures/artifact-fixtures.js";

it("returns the Script recovery destination from both canonical workflow reads", async () => {
  const workspace = await createTempWorkspace();
  let sequence = 0;
  const dependencies = createLocalShellServerDependencies({
    workspaceRoot: workspace.rootPath, environment: {}, createId: () => `source-${++sequence}`
  });
  const server = createLocalShellServer(dependencies);
  try {
    const created = await server.inject({ method: "POST", url: "/api/projects", payload: { source: { kind: "topic", value: "Transit funding" } } });
    expect(created.statusCode).toBe(201);
    const projectId: string = created.json().project.projectId;
    const url = `/api/projects/${projectId}`;
    for (const index of [1, 2, 3]) {
      const added = await server.inject({ method: "POST", url: `${url}/sources/manual-url`, payload: { url: `https://example.com/transit/${index}` } });
      expect(added.json().result.status).toBe("added");
      const sourceId: string = added.json().result.source.sourceId;
      const captured = await server.inject({ method: "POST", url: `${url}/sources/${sourceId}/paste-text`, payload: {
        text: "Council members approved the transit budget, increasing bus frequency and maintenance for core bus routes in the next fiscal year."
      } });
      expect(captured.json().status).toBe("updated");
    }
    const approved = await server.inject({ method: "POST", url: `${url}/sources/approve-readiness`, payload: { approver: "operator" } });
    expect(approved.json().result.status).toBe("approved");
    const flag = createReviewFlagFixture();
    const imported = await server.inject({ method: "POST", url: `${url}/artifacts/import`, payload: {
      source: "manual-json", artifactSet: createArtifactSetFixture({
        projectId, sourceCollectionHash: approved.json().result.approval.collectionHash, reviewFlags: [flag]
      })
    } });
    expect(imported.json().status).toBe("imported");

    const address = await server.listen({ host: "127.0.0.1", port: 0 });
    const opened = await fetch(address + url);
    const readiness = await fetch(`${address}${url}/readiness`);
    const resumed = await server.inject({ method: "POST", url: `${url}/resume`, payload: {} });
    for (const response of [opened, readiness]) expect(response.status).toBe(200);
    expect(resumed.statusCode).toBe(200);
    const dashboard: ShellDashboardDto = await opened.json();
    expect(dashboard.selectedStage).toBe("research_brief");
    expect(dashboard.project.lastValidStage).toBe("research_brief");
    expect(resumed.json().stageId).toBe("research_brief");
    expect(await readiness.json()).toMatchObject({ readiness: dashboard.readiness });
    expect(dashboard.readiness.find(({ stageId }) => stageId === "sources")).not.toHaveProperty("recoveryDestinations");
    expect(dashboard.readiness.find(({ stageId }) => stageId === "script")).toMatchObject({
      status: "blocked", actionable: false,
      issues: expect.arrayContaining([{ code: "unresolved-review-flag", field: flag.path, message: flag.message }]),
      recoveryDestinations: [{ ownerStageId: "script", section: "review-flags" }]
    });
    for (const stage of ["research_brief", "storyboard"]) {
      expect(dashboard.readiness.find(({ stageId }) => stageId === stage)).toMatchObject({
        status: "blocked", actionable: false,
        issues: expect.arrayContaining([expect.objectContaining({ code: "blocked-artifact-readiness" })]),
        recoveryDestinations: [{ ownerStageId: "script", section: "review-flags" }]
      });
    }
    expect(dashboard.readiness.find(({ stageId }) => stageId === "narration_subtitles")).toMatchObject({
      status: "blocked", actionable: false,
      recoveryDestinations: [{ ownerStageId: "script", section: "editorial-approval" }]
    });

    const changed = await server.inject({ method: "POST", url: `${url}/sources/source-1/paste-text`, payload: {
      text: "The council published updated evidence about the funding changes for core bus routes in the next fiscal year."
    } });
    expect(changed.json().status).toBe("updated");
    const stale = await fetch(`${address}${url}/readiness`);
    expect(stale.status).toBe(200);
    expect(await stale.json()).toMatchObject({ readiness: expect.arrayContaining([
      expect.objectContaining({ stageId: "sources", status: "stale", recoveryDestinations: [{ ownerStageId: "sources", section: "source-approval" }] }),
      expect.objectContaining({ stageId: "storyboard", status: "stale", recoveryDestinations: expect.arrayContaining([
        { ownerStageId: "sources", section: "source-approval" }
      ]) })
    ]) });
  } finally {
    await server.close();
    await workspace.cleanup();
  }
});
