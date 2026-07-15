/**
 * Verifies the scriptable approval command entry point. These tests exercise
 * caller-visible command routing and result codes, not approval state file
 * layout or private service helpers.
 */
import { describe, expect, it } from "vitest";

import { runApprovalCommand } from "../../src/entrypoint/approval-command.js";
import type { ApprovalWorkflowServiceDependencies } from "../../src/approvals/approval-workflow-service.js";
import {
  approvalStages,
  createApprovalWorkflowService,
  runApprovalCommand as runExportedApprovalCommand
} from "../../src/index.js";
import type { ApprovalCommandResult, ApprovalStage, ApprovalWorkflowService } from "../../src/index.js";
import { approvalFixtureNow, createCurrentApprovalMetadataFixture } from "./fixtures/approval-fixtures.js";

describe("approval command entrypoint", () => {
  it("returns structured errors for missing and unrecognized commands", async () => {
    await expect(runApprovalCommand()).resolves.toEqual({
      ok: false,
      code: "command-not-provided"
    });

    await expect(
      runApprovalCommand({
        command: "publish",
        dependencies: createDependencies()
      } as never)
    ).resolves.toEqual({
      ok: false,
      code: "command-not-recognized",
      data: {
        command: "publish"
      }
    });
  });

  it("exposes approval constants, service factory, command entrypoint, and types from the package root", async () => {
    const stage: ApprovalStage = approvalStages[0];
    const service: ApprovalWorkflowService = createApprovalWorkflowService(createDependencies());
    const result: ApprovalCommandResult = await runExportedApprovalCommand({
      command: "read",
      dependencies: createDependencies(),
      projectId: "project-test",
      stage
    });

    expect(approvalStages).toEqual(["research_brief", "script", "storyboard", "render_package"]);
    expect(service.capability).toBe("approval-workflow");
    expect(result).toMatchObject({
      ok: true,
      code: "approval-read"
    });
  });

  it("routes approve commands through the approval workflow service", async () => {
    const metadata = createCurrentApprovalMetadataFixture("research_brief");

    const result = await runApprovalCommand({
      command: "approve",
      dependencies: createDependencies(),
      projectId: "project-test",
      stage: "research_brief",
      artifactVersion: metadata.artifactVersion,
      artifactHash: metadata.artifactHash,
      approver: "editor@example.com",
      notes: "Approved for script generation."
    });

    expect(result.ok).toBe(true);
    expect(result.code).toBe("approval-approved");
    expect(result.data).toMatchObject({
      status: "not-found",
      projectId: "project-test"
    });
  });

  it("returns structured invalid input results from approval commands", async () => {
    const metadata = createCurrentApprovalMetadataFixture("research_brief");

    const result = await runApprovalCommand({
      command: "approve",
      dependencies: createDependencies(),
      projectId: "project-test",
      stage: "research_brief",
      artifactVersion: metadata.artifactVersion,
      artifactHash: metadata.artifactHash,
      approver: ""
    });

    expect(result).toEqual({
      ok: true,
      code: "approval-approved",
      data: {
        status: "invalid",
        issues: [
          {
            code: "missing-required-field",
            stage: "research_brief",
            field: "approver",
            message: "approver is required to record an approval"
          }
        ]
      }
    });
  });

  it("routes read commands through the approval workflow service", async () => {
    const result = await runApprovalCommand({
      command: "read",
      dependencies: createDependencies(),
      projectId: "project-test",
      stage: "script"
    });

    expect(result.ok).toBe(true);
    expect(result.code).toBe("approval-read");
    expect(result.data).toMatchObject({
      status: "not-found",
      projectId: "project-test"
    });
  });

  it("routes stale-warnings commands through the approval workflow service", async () => {
    const result = await runApprovalCommand({
      command: "stale-warnings",
      dependencies: createDependencies(),
      projectId: "project-test"
    });

    expect(result.ok).toBe(true);
    expect(result.code).toBe("approval-stale-warnings-read");
    expect(result.data).toMatchObject({
      status: "not-found",
      projectId: "project-test"
    });
  });

  it("routes unlock-decision commands through the approval workflow service", async () => {
    const result = await runApprovalCommand({
      command: "unlock-decision",
      dependencies: createDependencies(),
      projectId: "project-test",
      target: "narration_generation"
    });

    expect(result).toEqual({
      ok: true,
      code: "approval-unlock-decision-read",
      data: {
        target: "narration_generation",
        unlocked: false,
        requiredStages: ["script"],
        blockingIssues: [
          {
            code: "missing-approval",
            stage: "script",
            message: "Current script approval is required before narration_generation."
          }
        ]
      }
    });
  });

  it("routes invalidate commands through the approval workflow service", async () => {
    const result = await runApprovalCommand({
      command: "invalidate",
      dependencies: createDependencies(),
      projectId: "project-test",
      stage: "script",
      reason: "artifact-edited",
      invalidatedBy: "artifact-service",
      invalidatedAt: "2026-06-30T10:00:00.000Z",
      detail: "Script changed after approval."
    });

    expect(result.ok).toBe(true);
    expect(result.code).toBe("approval-invalidated");
    expect(result.data).toMatchObject({
      status: "not-found",
      projectId: "project-test"
    });
  });

  it("routes request-regenerate commands through the approval workflow service", async () => {
    const result = await runApprovalCommand({
      command: "request-regenerate",
      dependencies: createDependencies(),
      projectId: "project-test",
      stage: "script",
      requestedBy: "editor@example.com",
      requestedAt: "2026-06-30T10:30:00.000Z",
      reason: "regenerate-requested",
      notes: "Rewrite script."
    });

    expect(result.ok).toBe(true);
    expect(result.code).toBe("approval-regenerate-requested");
    expect(result.data).toMatchObject({
      status: "not-found",
      projectId: "project-test"
    });
  });
});

function createDependencies(
  overrides: Partial<ApprovalWorkflowServiceDependencies> = {}
): ApprovalWorkflowServiceDependencies {
  return {
    createId: () => "approval-id",
    now: () => approvalFixtureNow,
    workspace: {
      capability: "project-workspace-manifest",
      loadProject: async (input) => ({
        status: "not-found",
        projectId: input.projectId
      })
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
