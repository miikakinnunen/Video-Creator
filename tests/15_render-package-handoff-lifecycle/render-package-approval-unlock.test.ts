import { describe, expect, it } from "vitest";

import {
  createApprovalWorkflowService,
  renderPackageArtifactId,
  type ApprovalStage,
  type ApprovalWorkflowServiceDependencies
} from "../../src/index.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";
import { createCurrentApprovalMetadataFixture } from "../07_approval-workflow/fixtures/approval-fixtures.js";

const now = "2026-07-15T12:00:00.000Z";
const packageHash = `sha256:${"3".repeat(64)}`;

describe("render-package approval unlock and invalidation", () => {
  it("unlocks package preparation after storyboard approval and render preparation only after package approval", async () => {
    const fixture = await createFixture();
    try {
      for (const stage of ["research_brief", "script", "storyboard"] as const) {
        const metadata = createCurrentApprovalMetadataFixture(stage);
        await fixture.service.approve({
          projectId: fixture.projectId,
          stage,
          artifactVersion: metadata.artifactVersion,
          artifactHash: metadata.artifactHash,
          approver: "operator@example.com"
        });
      }

      await expect(fixture.service.readUnlockDecision({
        projectId: fixture.projectId,
        target: "render_package_preparation"
      })).resolves.toEqual({
        target: "render_package_preparation",
        unlocked: true,
        requiredStages: ["research_brief", "script", "storyboard"],
        blockingIssues: []
      });
      await expect(fixture.service.readUnlockDecision({
        projectId: fixture.projectId,
        target: "render_preparation"
      })).resolves.toEqual({
        target: "render_preparation",
        unlocked: false,
        requiredStages: ["research_brief", "script", "storyboard", "render_package"],
        blockingIssues: [{
          code: "missing-approval",
          stage: "render_package",
          message: "Current render_package approval is required before render_preparation."
        }]
      });

      await fixture.service.approve({
        projectId: fixture.projectId,
        stage: "render_package",
        artifactVersion: 1,
        artifactHash: packageHash,
        approver: "operator@example.com"
      });
      await expect(fixture.service.readUnlockDecision({
        projectId: fixture.projectId,
        target: "render_preparation"
      })).resolves.toEqual({
        target: "render_preparation",
        unlocked: true,
        requiredStages: ["research_brief", "script", "storyboard", "render_package"],
        blockingIssues: []
      });
    } finally {
      await fixture.cleanup();
    }
  });

  it.each([
    { stage: "research_brief", staleStages: ["script", "storyboard", "narration", "render-package", "render"] },
    { stage: "script", staleStages: ["storyboard", "narration", "subtitle", "render-package", "render"] },
    { stage: "storyboard", staleStages: ["render-package", "render"] },
    { stage: "render_package", staleStages: ["render"] }
  ] as const)("marks the correct downstream stages stale after $stage invalidation", async ({ stage, staleStages }) => {
    const fixture = await createFixture();
    try {
      for (const stageId of staleStages) {
        await fixture.workspace.updateStageStatus({
          projectId: fixture.projectId,
          stageId,
          status: "completed"
        });
      }
      const metadata = stage === "render_package"
        ? { artifactVersion: 1, artifactHash: packageHash }
        : createCurrentApprovalMetadataFixture(stage);
      await fixture.service.approve({
        projectId: fixture.projectId,
        stage,
        artifactVersion: metadata.artifactVersion,
        artifactHash: metadata.artifactHash,
        approver: "operator@example.com"
      });

      const invalidated = await fixture.service.invalidateApproval({
        projectId: fixture.projectId,
        stage,
        reason: "upstream-artifact-edited",
        invalidatedBy: "workflow-test",
        invalidatedAt: "2026-07-15T12:05:00.000Z"
      });
      expect(invalidated).toEqual(expect.objectContaining({ status: "invalidated", staleStages }));
      const loaded = await fixture.workspace.loadProject({ projectId: fixture.projectId });
      expect(loaded.status).toBe("loaded");
      if (loaded.status !== "loaded") throw new Error("expected loaded project");
      for (const stageId of staleStages) {
        expect(loaded.snapshot.manifest.stages[stageId]?.status).toBe("stale");
      }
    } finally {
      await fixture.cleanup();
    }
  });
});

async function createFixture() {
  const temporary = await createTempWorkspace();
  const workspace = createWorkspaceService({
    workspaceRoot: temporary.rootPath,
    idGenerator: () => "project-render-package-unlock",
    now: () => now
  });
  const project = await workspace.createProject({
    source: { kind: "topic", value: "Render-package approval unlock" }
  });
  const dependencies: ApprovalWorkflowServiceDependencies = {
    createId: (() => {
      let id = 0;
      return () => `approval-unlock-${++id}`;
    })(),
    now: () => now,
    workspace,
    artifactMetadataReader: {
      readApprovalMetadata: async (input) => ({
        status: "available",
        metadata: createCurrentApprovalMetadataFixture(input.stage as ApprovalStage)
      })
    },
    artifactReadinessReader: {
      readReadiness: async () => ({ status: "ready", issues: [], unresolvedBlockingFlags: [] })
    },
    renderPackageMetadataReader: {
      readApprovalMetadata: async () => ({
        status: "ready",
        metadata: {
          projectId: project.projectId,
          packageId: "package-unlock",
          packageVersion: 1,
          packageHash,
          artifactId: renderPackageArtifactId,
          previews: [],
          warnings: []
        }
      })
    }
  };
  return {
    projectId: project.projectId,
    workspace,
    service: createApprovalWorkflowService(dependencies),
    cleanup: temporary.cleanup
  };
}
