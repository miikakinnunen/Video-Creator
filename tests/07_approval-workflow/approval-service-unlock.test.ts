/**
 * Verifies downstream unlock decisions through the public approval workflow
 * service. These tests assert caller-visible decision results rather than the
 * private dependency mapping used to compute them.
 */
import { describe, expect, it } from "vitest";

import { createApprovalWorkflowService } from "../../src/approvals/approval-workflow-service.js";
import type { ApprovalWorkflowServiceDependencies } from "../../src/approvals/approval-workflow-service.js";
import type { ApprovalStage } from "../../src/approvals/index.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";
import { approvalFixtureNow, createCurrentApprovalMetadataFixture } from "./fixtures/approval-fixtures.js";

describe("approval workflow unlock decisions", () => {
  it("unlocks script generation only after current research approval exists", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-unlock-script",
        now: () => approvalFixtureNow
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "Unlock script"
        }
      });
      const metadata = createCurrentApprovalMetadataFixture("research_brief");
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

      await expect(service.readUnlockDecision({ projectId: project.projectId, target: "script_generation" })).resolves.toEqual({
        target: "script_generation",
        unlocked: false,
        requiredStages: ["research_brief"],
        blockingIssues: [
          {
            code: "missing-approval",
            stage: "research_brief",
            message: "Current research_brief approval is required before script_generation."
          }
        ]
      });

      await service.approve({
        projectId: project.projectId,
        stage: "research_brief",
        artifactVersion: metadata.artifactVersion,
        artifactHash: metadata.artifactHash,
        approver: "editor@example.com"
      });

      await expect(service.readUnlockDecision({ projectId: project.projectId, target: "script_generation" })).resolves.toEqual({
        target: "script_generation",
        unlocked: true,
        requiredStages: ["research_brief"],
        blockingIssues: []
      });
    } finally {
      await workspace.cleanup();
    }
  });

  it("locks narration when the required script approval is stale", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-unlock-stale",
        now: () => approvalFixtureNow
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "Unlock stale"
        }
      });
      let metadata = createCurrentApprovalMetadataFixture("script");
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
      await service.approve({
        projectId: project.projectId,
        stage: "script",
        artifactVersion: metadata.artifactVersion,
        artifactHash: metadata.artifactHash,
        approver: "editor@example.com"
      });
      metadata = createCurrentApprovalMetadataFixture("script", {
        artifactVersion: 2,
        artifactHash: "sha256:script-v2"
      });

      await expect(service.readUnlockDecision({ projectId: project.projectId, target: "narration_generation" })).resolves.toEqual({
        target: "narration_generation",
        unlocked: false,
        requiredStages: ["script"],
        blockingIssues: [
          {
            code: "stale-approval",
            stage: "script",
            message: "Current script approval is required before narration_generation."
          }
        ]
      });
    } finally {
      await workspace.cleanup();
    }
  });

  it("keeps render preparation locked until render-package approval is current", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-unlock-render",
        now: () => approvalFixtureNow
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "Unlock render"
        }
      });
      const service = createApprovalWorkflowService(
        createDependencies({
          workspace: workspaceService
        })
      );
      for (const stage of ["research_brief", "script", "storyboard"] as const) {
        const metadata = createCurrentApprovalMetadataFixture(stage);
        await service.approve({
          projectId: project.projectId,
          stage,
          artifactVersion: metadata.artifactVersion,
          artifactHash: metadata.artifactHash,
          approver: "editor@example.com"
        });
      }

      await expect(service.readUnlockDecision({ projectId: project.projectId, target: "render_preparation" })).resolves.toEqual({
        target: "render_preparation",
        unlocked: false,
        requiredStages: ["research_brief", "script", "storyboard", "render_package"],
        blockingIssues: [
          {
            code: "missing-approval",
            stage: "render_package",
            message: "Current render_package approval is required before render_preparation."
          }
        ]
      });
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
        metadata: createCurrentApprovalMetadataFixture(input.stage as ApprovalStage)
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
