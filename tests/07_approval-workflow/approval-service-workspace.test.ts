/**
 * Verifies approval workflow project-local storage preparation through the
 * public approval service. These tests avoid direct helper calls so the
 * approval file layout can remain private to the service module.
 */
import { access, readFile } from "node:fs/promises";

import { describe, expect, it } from "vitest";

import { createApprovalWorkflowService } from "../../src/approvals/approval-workflow-service.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";
import { approvalFixtureNow } from "./fixtures/approval-fixtures.js";

describe("approval workflow workspace", () => {
  it("prepares project-local approval state and diagnostic references", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-approval-workspace",
        now: () => approvalFixtureNow
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "Approval workspace project"
        }
      });
      const service = createApprovalWorkflowService(
        createDependencies({
          workspace: workspaceService
        })
      );

      const result = await service.ensureApprovalWorkspace({
        projectId: project.projectId
      });

      expect(result.status).toBe("ready");
      if (result.status !== "ready") {
        throw new Error("expected approval workspace to be ready");
      }
      expect(result).toMatchObject({
        projectPath: project.projectPath,
        approvalRootDirectory: "approvals/approval-workflow",
        statePath: "approvals/approval-workflow/state.json",
        invalidationDiagnosticsDirectory: "approvals/approval-workflow/invalidation-diagnostics"
      });
      await expect(access(`${project.projectPath}/${result.approvalRootDirectory}`)).resolves.toBeUndefined();
      await expect(access(`${project.projectPath}/${result.invalidationDiagnosticsDirectory}`)).resolves.toBeUndefined();

      const state = JSON.parse(await readFile(`${project.projectPath}/${result.statePath}`, "utf8"));
      expect(state).toEqual({
        schemaVersion: 1,
        projectId: project.projectId,
        activeApprovals: {},
        history: [],
        createdAt: approvalFixtureNow,
        updatedAt: approvalFixtureNow
      });
    } finally {
      await workspace.cleanup();
    }
  });
});

function createDependencies(
  overrides: Partial<Parameters<typeof createApprovalWorkflowService>[0]> = {}
): Parameters<typeof createApprovalWorkflowService>[0] {
  return {
    createId: () => "approval-id",
    now: () => approvalFixtureNow,
    workspace: {
      capability: "project-workspace-manifest"
    },
    artifactMetadataReader: {
      readApprovalMetadata: async () => ({
        status: "unavailable",
        stage: "research_brief",
        reason: "not-found"
      })
    },
    artifactReadinessReader: {
      readReadiness: async () => ({
        status: "blocked",
        issues: [],
        unresolvedBlockingFlags: []
      })
    },
    ...overrides
  };
}
