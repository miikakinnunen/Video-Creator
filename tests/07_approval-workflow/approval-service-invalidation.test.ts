/**
 * Verifies explicit approval invalidation through the public approval workflow
 * service. These tests assert audit history and workspace stage effects rather
 * than private invalidation helper details.
 */
import { describe, expect, it } from "vitest";

import { createApprovalWorkflowService } from "../../src/approvals/approval-workflow-service.js";
import type { ApprovalWorkflowServiceDependencies } from "../../src/approvals/approval-workflow-service.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";
import { approvalFixtureNow, createCurrentApprovalMetadataFixture } from "./fixtures/approval-fixtures.js";

describe("approval workflow invalidation", () => {
  it("invalidates an active script approval, preserves history, and marks dependent workspace stages stale", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-approval-invalidation",
        now: () => approvalFixtureNow
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "Approval invalidation"
        }
      });
      for (const stageId of ["storyboard", "narration", "subtitle", "render-package", "render"]) {
        await workspaceService.updateStageStatus({
          projectId: project.projectId,
          stageId,
          status: "completed"
        });
      }
      const metadata = createCurrentApprovalMetadataFixture("script");
      const service = createApprovalWorkflowService(
        createDependencies({
          workspace: workspaceService,
          artifactMetadataReader: {
            readApprovalMetadata: async () => ({
              status: "available",
              metadata
            })
          }
        })
      );
      const approved = await service.approve({
        projectId: project.projectId,
        stage: "script",
        artifactVersion: metadata.artifactVersion,
        artifactHash: metadata.artifactHash,
        approver: "editor@example.com"
      });
      expect(approved.status).toBe("approved");
      if (approved.status !== "approved") {
        throw new Error("expected script approval");
      }

      const invalidated = await service.invalidateApproval({
        projectId: project.projectId,
        stage: "script",
        reason: "artifact-edited",
        invalidatedBy: "artifact-service",
        invalidatedAt: "2026-06-30T10:00:00.000Z",
        detail: "Script edit changed approved content."
      });
      const read = await service.readApproval({
        projectId: project.projectId,
        stage: "script"
      });
      const loaded = await workspaceService.loadProject({
        projectId: project.projectId
      });

      expect(invalidated.status).toBe("invalidated");
      expect(read.status).toBe("invalidated");
      expect(loaded.status).toBe("loaded");
      if (invalidated.status !== "invalidated" || read.status !== "invalidated" || loaded.status !== "loaded") {
        throw new Error("expected invalidated approval and loaded project");
      }
      expect(invalidated.historyEntry).toEqual({
        historyId: "approval-id",
        stage: "script",
        status: "invalidated",
        record: approved.approval,
        reason: "artifact-edited",
        recordedAt: "2026-06-30T10:00:00.000Z",
        detail: "Script edit changed approved content."
      });
      expect(invalidated.state.activeApprovals.script).toBeUndefined();
      expect(read.historyEntry).toEqual(invalidated.historyEntry);
      expect(invalidated.staleStages).toEqual(["storyboard", "narration", "subtitle", "render-package", "render"]);
      expect(loaded.snapshot.manifest.stages.storyboard.status).toBe("stale");
      expect(loaded.snapshot.manifest.stages.narration.status).toBe("stale");
      expect(loaded.snapshot.manifest.stages.subtitle.status).toBe("stale");
      expect(loaded.snapshot.manifest.stages["render-package"].status).toBe("stale");
      expect(loaded.snapshot.manifest.stages.render.status).toBe("stale");
    } finally {
      await workspace.cleanup();
    }
  });

  it("request-regenerate supersedes script-dependent approvals and marks downstream stages stale", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-approval-regenerate",
        now: () => approvalFixtureNow
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "Approval regenerate"
        }
      });
      for (const stageId of ["storyboard", "narration", "subtitle", "render-package", "render"]) {
        await workspaceService.updateStageStatus({
          projectId: project.projectId,
          stageId,
          status: "completed"
        });
      }
      const service = createApprovalWorkflowService(
        createDependencies({
          workspace: workspaceService
        })
      );
      const scriptMetadata = createCurrentApprovalMetadataFixture("script");
      const storyboardMetadata = createCurrentApprovalMetadataFixture("storyboard");
      const scriptApproval = await service.approve({
        projectId: project.projectId,
        stage: "script",
        artifactVersion: scriptMetadata.artifactVersion,
        artifactHash: scriptMetadata.artifactHash,
        approver: "editor@example.com"
      });
      const storyboardApproval = await service.approve({
        projectId: project.projectId,
        stage: "storyboard",
        artifactVersion: storyboardMetadata.artifactVersion,
        artifactHash: storyboardMetadata.artifactHash,
        approver: "editor@example.com"
      });
      expect(scriptApproval.status).toBe("approved");
      expect(storyboardApproval.status).toBe("approved");
      if (scriptApproval.status !== "approved" || storyboardApproval.status !== "approved") {
        throw new Error("expected approvals before regenerate");
      }

      const result = await service.requestRegenerate({
        projectId: project.projectId,
        stage: "script",
        requestedBy: "editor@example.com",
        requestedAt: "2026-06-30T10:30:00.000Z",
        reason: "regenerate-requested",
        notes: "Rewrite the script before continuing."
      });
      const loaded = await workspaceService.loadProject({
        projectId: project.projectId
      });

      expect(result.status).toBe("superseded");
      expect(loaded.status).toBe("loaded");
      if (result.status !== "superseded" || loaded.status !== "loaded") {
        throw new Error("expected regenerate supersession and loaded project");
      }
      expect(result.historyEntries.map((entry) => entry.stage)).toEqual(["script", "storyboard"]);
      expect(result.historyEntries.every((entry) => entry.status === "superseded")).toBe(true);
      expect(result.historyEntries.every((entry) => entry.reason === "regenerate-requested")).toBe(true);
      expect(result.state.activeApprovals.script).toBeUndefined();
      expect(result.state.activeApprovals.storyboard).toBeUndefined();
      expect(result.staleStages).toEqual(["storyboard", "narration", "subtitle", "render-package", "render"]);
      expect(loaded.snapshot.manifest.stages.storyboard.status).toBe("stale");
      expect(loaded.snapshot.manifest.stages.narration.status).toBe("stale");
      expect(loaded.snapshot.manifest.stages.subtitle.status).toBe("stale");
      expect(loaded.snapshot.manifest.stages["render-package"].status).toBe("stale");
      expect(loaded.snapshot.manifest.stages.render.status).toBe("stale");
    } finally {
      await workspace.cleanup();
    }
  });
});

function createDependencies(
  overrides: Partial<ApprovalWorkflowServiceDependencies> = {}
): ApprovalWorkflowServiceDependencies {
  return {
    createId: () => "approval-id",
    now: () => approvalFixtureNow,
    workspace: {
      capability: "project-workspace-manifest"
    },
    artifactMetadataReader: {
      readApprovalMetadata: async (input) => ({
        status: "available",
        metadata: createCurrentApprovalMetadataFixture(input.stage)
      })
    },
    artifactReadinessReader: {
      readReadiness: async () => ({
        status: "ready",
        issues: [],
        unresolvedBlockingFlags: []
      })
    },
    ...overrides
  };
}
