/**
 * Verifies approval creation through the public approval workflow service.
 * These tests exercise observable approval state and dependency boundaries,
 * not private persistence helpers or file-layout constants.
 */
import { describe, expect, it } from "vitest";

import { createApprovalWorkflowService } from "../../src/approvals/approval-workflow-service.js";
import type { ApprovalWorkflowServiceDependencies } from "../../src/approvals/approval-workflow-service.js";
import type { ApprovalStage } from "../../src/approvals/index.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";
import { approvalFixtureNow, createCurrentApprovalMetadataFixture } from "./fixtures/approval-fixtures.js";

describe("approval workflow approval creation", () => {
  it.each(["research_brief", "script", "storyboard"] as const)(
    "persists an active %s approval bound to current artifact metadata",
    async (stage) => {
      const workspace = await createTempWorkspace();
      try {
        const workspaceService = createWorkspaceService({
          workspaceRoot: workspace.rootPath,
          idGenerator: () => `project-approve-${stage}`,
          now: () => approvalFixtureNow
        });
        const project = await workspaceService.createProject({
          source: {
            kind: "topic",
            value: `Approval creation ${stage}`
          }
        });
        const metadata = createCurrentApprovalMetadataFixture(stage);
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

        const result = await service.approve({
          projectId: project.projectId,
          stage,
          artifactVersion: metadata.artifactVersion,
          artifactHash: metadata.artifactHash,
          approver: "editor@example.com",
          notes: `Approved ${stage}`
        });

        expect(result.status).toBe("approved");
        if (result.status !== "approved") {
          throw new Error("expected approval to be recorded");
        }
        expect(result.approval).toEqual({
          approvalId: "approval-id",
          ...metadata,
          approver: "editor@example.com",
          approvedAt: approvalFixtureNow,
          notes: `Approved ${stage}`
        });
        expect(result.state.activeApprovals[stage]).toEqual(result.approval);
      } finally {
        await workspace.cleanup();
      }
    }
  );

  it("registers successful approval references in the workspace manifest", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-approve-manifest",
        now: () => approvalFixtureNow
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "Approval manifest registration"
        }
      });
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

      const result = await service.approve({
        projectId: project.projectId,
        stage: "script",
        artifactVersion: metadata.artifactVersion,
        artifactHash: metadata.artifactHash,
        approver: "editor@example.com",
        notes: "Script approved for narration."
      });
      const loaded = await workspaceService.loadProject({
        projectId: project.projectId
      });

      expect(result.status).toBe("approved");
      expect(loaded.status).toBe("loaded");
      if (result.status !== "approved" || loaded.status !== "loaded") {
        throw new Error("expected approval and loaded project");
      }
      expect(loaded.snapshot.manifest.approvals[result.approval.approvalId]).toEqual({
        approvalId: result.approval.approvalId,
        stageId: "script",
        artifactId: metadata.artifactId,
        artifactVersion: metadata.artifactVersion,
        artifactHash: metadata.artifactHash,
        approver: "editor@example.com",
        approvedAt: approvalFixtureNow,
        notes: "Script approved for narration."
      });
    } finally {
      await workspace.cleanup();
    }
  });

  it("rejects approval creation when required fields are missing", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-approve-required-fields",
        now: () => approvalFixtureNow
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "Approval required fields"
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

      const result = await service.approve({
        projectId: project.projectId,
        stage: "research_brief",
        artifactVersion: metadata.artifactVersion,
        artifactHash: metadata.artifactHash,
        approver: ""
      });

      expect(result).toEqual({
        status: "invalid",
        issues: [
          {
            code: "missing-required-field",
            stage: "research_brief",
            field: "approver",
            message: "approver is required to record an approval"
          }
        ]
      });
    } finally {
      await workspace.cleanup();
    }
  });

  it("rejects unsupported stages without mutating existing approval state", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-approve-unsupported",
        now: () => approvalFixtureNow
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "Approval unsupported stage"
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
      const initial = await service.approve({
        projectId: project.projectId,
        stage: "research_brief",
        artifactVersion: metadata.artifactVersion,
        artifactHash: metadata.artifactHash,
        approver: "editor@example.com"
      });
      expect(initial.status).toBe("approved");

      const rejected = await service.approve({
        projectId: project.projectId,
        stage: "render",
        artifactVersion: metadata.artifactVersion,
        artifactHash: metadata.artifactHash,
        approver: "editor@example.com"
      });
      const workspaceResult = await service.ensureApprovalWorkspace({
        projectId: project.projectId
      });

      expect(rejected).toEqual({
        status: "invalid",
        issues: [
          {
            code: "unsupported-approval-stage",
            field: "stage",
            message: "approval stage must be one of research_brief, script, or storyboard"
          }
        ]
      });
      expect(workspaceResult.status).toBe("ready");
      if (initial.status !== "approved" || workspaceResult.status !== "ready") {
        throw new Error("expected initial approval and ready workspace");
      }
      expect(workspaceResult.state.activeApprovals).toEqual({
        research_brief: initial.approval
      });
    } finally {
      await workspace.cleanup();
    }
  });

  it.each([
    {
      name: "stale artifact version",
      input: { artifactVersion: 1, artifactHash: "sha256:research-v2" },
      current: { artifactVersion: 2, artifactHash: "sha256:research-v2" },
      expectedCode: "stale-artifact-version"
    },
    {
      name: "mismatched artifact hash",
      input: { artifactVersion: 1, artifactHash: "sha256:not-current" },
      current: { artifactVersion: 1, artifactHash: "sha256:research-v1" },
      expectedCode: "mismatched-artifact-hash"
    }
  ] as const)("rejects $name without mutating existing approval state", async ({ input, current, expectedCode }) => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => `project-approve-${expectedCode}`,
        now: () => approvalFixtureNow
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: `Approval ${expectedCode}`
        }
      });
      let currentMetadata = createCurrentApprovalMetadataFixture("research_brief");
      const service = createApprovalWorkflowService(
        createDependencies({
          workspace: workspaceService,
          artifactMetadataReader: {
            readApprovalMetadata: async () => ({
              status: "available",
              metadata: currentMetadata
            })
          }
        })
      );
      const initial = await service.approve({
        projectId: project.projectId,
        stage: "research_brief",
        artifactVersion: currentMetadata.artifactVersion,
        artifactHash: currentMetadata.artifactHash,
        approver: "editor@example.com"
      });
      currentMetadata = createCurrentApprovalMetadataFixture("research_brief", current);

      const rejected = await service.approve({
        projectId: project.projectId,
        stage: "research_brief",
        artifactVersion: input.artifactVersion,
        artifactHash: input.artifactHash,
        approver: "editor@example.com"
      });
      const workspaceResult = await service.ensureApprovalWorkspace({
        projectId: project.projectId
      });

      expect(rejected.status).toBe("invalid");
      if (rejected.status !== "invalid" || initial.status !== "approved" || workspaceResult.status !== "ready") {
        throw new Error("expected invalid rejection with preserved approval state");
      }
      expect(rejected.issues.map((issue) => issue.code)).toContain(expectedCode);
      expect(workspaceResult.state.activeApprovals.research_brief).toEqual(initial.approval);
    } finally {
      await workspace.cleanup();
    }
  });

  it.each([
    { readinessStatus: "blocked", expectedCode: "blocked-artifact-readiness" },
    { readinessStatus: "stale", expectedCode: "stale-artifact-readiness" }
  ] as const)("rejects $readinessStatus artifact readiness without mutating existing approval state", async ({ readinessStatus, expectedCode }) => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => `project-approve-${expectedCode}`,
        now: () => approvalFixtureNow
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: `Approval ${expectedCode}`
        }
      });
      const metadata = createCurrentApprovalMetadataFixture("research_brief");
      let ready = true;
      const service = createApprovalWorkflowService(
        createDependencies({
          workspace: workspaceService,
          artifactMetadataReader: {
            readApprovalMetadata: async () => ({
              status: "available",
              metadata
            })
          },
          artifactReadinessReader: {
            readReadiness: async () =>
              ready
                ? {
                    status: "ready",
                    issues: [],
                    unresolvedBlockingFlags: []
                  }
                : {
                    status: readinessStatus,
                    issues: [
                      {
                        code: "stale-source-readiness",
                        field: "sourceCollectionHash",
                        message: `artifact readiness is ${readinessStatus}`
                      }
                    ],
                    unresolvedBlockingFlags: []
                  }
          }
        })
      );
      const initial = await service.approve({
        projectId: project.projectId,
        stage: "research_brief",
        artifactVersion: metadata.artifactVersion,
        artifactHash: metadata.artifactHash,
        approver: "editor@example.com"
      });
      ready = false;

      const rejected = await service.approve({
        projectId: project.projectId,
        stage: "research_brief",
        artifactVersion: metadata.artifactVersion,
        artifactHash: metadata.artifactHash,
        approver: "editor@example.com"
      });
      const workspaceResult = await service.ensureApprovalWorkspace({
        projectId: project.projectId
      });

      expect(rejected.status).toBe("invalid");
      if (rejected.status !== "invalid" || initial.status !== "approved" || workspaceResult.status !== "ready") {
        throw new Error("expected readiness rejection with preserved approval state");
      }
      expect(rejected.issues).toEqual([
        {
          code: expectedCode,
          stage: "research_brief",
          field: "sourceCollectionHash",
          message: `artifact readiness is ${readinessStatus}`
        }
      ]);
      expect(workspaceResult.state.activeApprovals.research_brief).toEqual(initial.approval);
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
