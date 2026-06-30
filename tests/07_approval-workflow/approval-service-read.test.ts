/**
 * Verifies approval freshness reads through the public approval workflow
 * service. These tests assert lifecycle results observed by callers rather
 * than private state-file parsing helpers.
 */
import { writeFile } from "node:fs/promises";

import { describe, expect, it } from "vitest";

import { createApprovalWorkflowService } from "../../src/approvals/approval-workflow-service.js";
import type { ApprovalWorkflowServiceDependencies } from "../../src/approvals/approval-workflow-service.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";
import {
  approvalFixtureNow,
  createActiveApprovalFixture,
  createApprovalStateFileFixture,
  createCurrentApprovalMetadataFixture,
  createInvalidatedApprovalHistoryFixture
} from "./fixtures/approval-fixtures.js";

describe("approval workflow reads", () => {
  it("distinguishes missing, current, and stale approval reads", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-approval-reads",
        now: () => approvalFixtureNow
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "Approval reads"
        }
      });
      let metadata = createCurrentApprovalMetadataFixture("research_brief");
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

      await expect(service.readApproval({ projectId: project.projectId, stage: "research_brief" })).resolves.toEqual({
        status: "missing",
        stage: "research_brief"
      });
      const approved = await service.approve({
        projectId: project.projectId,
        stage: "research_brief",
        artifactVersion: metadata.artifactVersion,
        artifactHash: metadata.artifactHash,
        approver: "editor@example.com"
      });
      expect(approved.status).toBe("approved");

      const current = await service.readApproval({
        projectId: project.projectId,
        stage: "research_brief"
      });
      expect(current.status).toBe("current");
      if (current.status !== "current" || approved.status !== "approved") {
        throw new Error("expected current approval read");
      }
      expect(current.approval).toEqual(approved.approval);

      metadata = createCurrentApprovalMetadataFixture("research_brief", {
        artifactVersion: metadata.artifactVersion + 1,
        artifactHash: "sha256:research-v2"
      });
      await expect(service.readApproval({ projectId: project.projectId, stage: "research_brief" })).resolves.toEqual({
        status: "stale",
        stage: "research_brief",
        approval: approved.approval,
        warning: {
          stage: "research_brief",
          approved: {
            stage: "research_brief",
            artifactId: "research-brief",
            artifactVersion: 1,
            artifactHash: "sha256:research-v1"
          },
          current: metadata,
          recoveryDetail: "Review and approve the current research_brief artifact before continuing."
        }
      });
    } finally {
      await workspace.cleanup();
    }
  });

  it.each(["invalidated", "superseded"] as const)("reports %s approval history when no active approval remains", async (status) => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => `project-approval-${status}`,
        now: () => approvalFixtureNow
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: `Approval ${status}`
        }
      });
      const service = createApprovalWorkflowService(
        createDependencies({
          workspace: workspaceService
        })
      );
      const approvalWorkspace = await service.ensureApprovalWorkspace({
        projectId: project.projectId
      });
      expect(approvalWorkspace.status).toBe("ready");
      if (approvalWorkspace.status !== "ready") {
        throw new Error("expected ready approval workspace");
      }
      const historyEntry = {
        ...createInvalidatedApprovalHistoryFixture("script", {
          status,
          record: createActiveApprovalFixture("script"),
          reason: status === "superseded" ? "regenerate-requested" : "artifact-edited"
        }),
        historyId: `script-${status}-history`
      };
      const state = createApprovalStateFileFixture({
        projectId: project.projectId,
        activeApprovals: {},
        history: [historyEntry]
      });
      await writeFile(`${approvalWorkspace.projectPath}/${approvalWorkspace.statePath}`, `${JSON.stringify(state, null, 2)}\n`, "utf8");

      await expect(service.readApproval({ projectId: project.projectId, stage: "script" })).resolves.toEqual({
        status,
        stage: "script",
        historyEntry
      });
    } finally {
      await workspace.cleanup();
    }
  });

  it("returns stale approval warnings for active approvals that no longer match current metadata", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-approval-warnings",
        now: () => approvalFixtureNow
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "Approval warnings"
        }
      });
      let scriptMetadata = createCurrentApprovalMetadataFixture("script");
      const service = createApprovalWorkflowService(
        createDependencies({
          workspace: workspaceService,
          artifactMetadataReader: {
            readApprovalMetadata: async (input) => ({
              status: "available",
              metadata: input.stage === "script" ? scriptMetadata : createCurrentApprovalMetadataFixture(input.stage)
            })
          }
        })
      );
      const approved = await service.approve({
        projectId: project.projectId,
        stage: "script",
        artifactVersion: scriptMetadata.artifactVersion,
        artifactHash: scriptMetadata.artifactHash,
        approver: "editor@example.com"
      });
      expect(approved.status).toBe("approved");
      scriptMetadata = createCurrentApprovalMetadataFixture("script", {
        artifactVersion: 2,
        artifactHash: "sha256:script-v2"
      });

      await expect(service.readStaleApprovalWarnings({ projectId: project.projectId })).resolves.toEqual([
        {
          stage: "script",
          approved: {
            stage: "script",
            artifactId: "script",
            artifactVersion: 1,
            artifactHash: "sha256:script-v1"
          },
          current: scriptMetadata,
          recoveryDetail: "Review and approve the current script artifact before continuing."
        }
      ]);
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
