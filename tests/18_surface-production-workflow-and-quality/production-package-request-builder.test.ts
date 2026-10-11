/** Backend-derived declarations remain independent from other workflow resources. */
import { afterEach, describe, expect, it } from "vitest";
import { createProductionWorkflowService } from "../../src/index.js";
import { requestProject } from "../23_repair-render-package-input-preparation/helpers/request-project.js";
const cleanup: (() => Promise<void>)[] = [];
afterEach(async () => { await Promise.all(cleanup.splice(0).map((remove) => remove())); });
async function project() { const p = await requestProject(); cleanup.push(p.cleanup); return p; }

describe("production package request builder", () => {
  it("prepares canonical complete inputs after explicit domain preparation", async () => {
    const p = await project();
    await p.service.prepareForAuthoring({ projectId: p.projectId });
    expect(await p.builder.prepare({ projectId: p.projectId })).toMatchObject({ status: "ready", request: {
      taskKind: "render-package", targetSkill: "codex",
      projectArtifacts: expect.arrayContaining(["production-timeline", "visual-materialization", "asset-registry", "narration-state"]),
      expectedOutputs: [
        { outputId: "render-package-manifest", type: "structured-json", path: "render-package/manifest.json", schemaId: "video-render-package.v1" },
        { outputId: "render-package-report", type: "markdown-companion", path: "render-package/report.md" }
      ]
    } });
  });

  it("blocks a missing current production timeline registration", async () => {
    const p = await project();
    await p.workspace.unregisterArtifacts({ projectId: p.projectId, artifactIds: ["production-timeline"] });
    expect(await p.builder.prepare({ projectId: p.projectId })).toMatchObject({ status: "blocked", issues: expect.arrayContaining([expect.objectContaining({ code: "production-timeline-invalid" })]) });
  });

  it("exposes prepared, blocked and unavailable request state while retaining sibling resources", async () => {
    const p = await project();
    const renderer = { discoverOutputs: async () => ({ status: "no-outputs-yet" as const, outputs: [] }) };
    const workflow = createProductionWorkflowService({ packageRequests: p.builder, renderer });
    expect(await workflow.read({ projectId: p.projectId })).toMatchObject({ packageRequest: { state: "available", value: { taskKind: "render-package" } }, technicalRender: { state: "empty" } });
    p.timeline.setAvailable(false);
    expect(await workflow.read({ projectId: p.projectId })).toMatchObject({ packageRequest: { state: "blocked", issues: [{ code: "missing-narration" }] }, technicalRender: { state: "empty" } });
    expect(await createProductionWorkflowService({ renderer }).read({ projectId: p.projectId })).toMatchObject({ packageRequest: { state: "unavailable", code: "production-package-request-unavailable" }, technicalRender: { state: "empty" } });
  });
});
