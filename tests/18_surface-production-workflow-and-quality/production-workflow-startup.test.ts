import { describe, expect, it } from "vitest";

import { createLocalShellServerDependencies } from "../../src/backend/start.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";

describe("default production workflow startup", () => {
  it("constructs package handoff, package, renderer, quality, and facade boundaries by default", async () => {
    const workspace = await createTempWorkspace();
    try {
      const dependencies = createLocalShellServerDependencies({
        workspaceRoot: workspace.rootPath,
        repositoryRoot: process.cwd(),
        environment: {},
        now: () => "2026-07-17T12:00:00.000Z"
      });
      const created = await dependencies.workspace.createProject?.({ source: { kind: "topic", value: "production workflow startup" } });
      if (created === undefined) throw new Error("Expected startup workspace project creation.");

      expect(dependencies.handoffs?.capability).toBe("agent-skill-handoff");
      expect(dependencies.renderPackages).toBeDefined();
      expect(dependencies.renderer?.capability).toBe("storyboard-renderer-output");
      expect(dependencies.quality).toBeDefined();
      expect(dependencies.productionWorkflow?.capability).toBe("production-workflow");

      const requested = await dependencies.productionWorkflow?.createPackageRequest?.({
        projectId: created.projectId,
        request: {
          taskKind: "render-package",
          targetSkill: "codex",
          expectedInputs: [],
          expectedOutputs: [
            { outputId: "render-package-manifest", type: "structured-json", path: "render-package/manifest.json", schemaId: "video-render-package.v1" },
            { outputId: "render-package-report", type: "markdown-companion", path: "render-package/report.md" }
          ],
          projectArtifacts: []
        }
      });
      expect(requested).toMatchObject({ status: "conflict", issues: [{ code: "package-request-conflict" }] });
      // Existing low-level legacy tasks remain readable; the production facade
      // cannot create new unprepared requests through this old path.
      const legacy = await dependencies.handoffs?.createTaskRequest?.({ projectId: created.projectId, request: {
        taskKind: "render-package", targetSkill: "codex", expectedInputs: [], projectArtifacts: [],
        expectedOutputs: [{ outputId: "render-package-manifest", type: "structured-json", path: "render-package/manifest.json", schemaId: "video-render-package.v1" }]
      } });
      const packageTaskId = legacy?.status === "created" ? legacy.request.taskId : undefined;
      const read = await dependencies.productionWorkflow?.read?.({ projectId: created.projectId, packageTaskId });
      expect(read).toMatchObject({
        packageRequest: {
          state: "blocked",
          issues: expect.any(Array)
        },
        packageHandoffs: {
          state: "available",
          value: {
            tasks: [{ taskId: packageTaskId, taskKind: "render-package" }],
            issues: [],
            selection: { state: "explicit", taskId: packageTaskId }
          }
        },
        packageHandoff: { state: "available", value: { taskKind: "render-package" } },
        packagePreview: { state: "empty" },
        packageApproval: { state: "empty" },
        technicalRender: { state: "empty" },
        qualityReport: { state: "empty" },
        frames: { state: "empty" },
        review: { state: "empty" }
      });
    } finally {
      await workspace.cleanup();
    }
  });

  it("retains explicit typed absence for a focused shell", () => {
    const dependencies = createLocalShellServerDependencies({ productionWorkflow: null });

    expect(dependencies.productionWorkflow).toBeUndefined();
  });
});
