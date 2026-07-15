/**
 * Verifies approval workflow behavior integrated with the research/script/
 * storyboard artifact service. These tests use public service boundaries and
 * do not inspect approval or artifact persistence internals.
 */
import { describe, expect, it } from "vitest";

import { createApprovalWorkflowService } from "../../src/approvals/approval-workflow-service.js";
import { createResearchScriptStoryboardArtifactService } from "../../src/artifacts/research-script-storyboard-artifact-service.js";
import type {
  ArtifactHandoffResultReader,
  ArtifactSourceCollectionReader,
  ResearchScriptStoryboardArtifactDependencies
} from "../../src/artifacts/research-script-storyboard-artifact-service.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";
import { createArtifactSetFixture } from "../06_research-script-storyboard-artifacts/fixtures/artifact-fixtures.js";
import { approvalFixtureNow } from "./fixtures/approval-fixtures.js";

describe("approval workflow artifact integration", () => {
  it("detects stale approvals after accepted artifact edits while rejected edits preserve current approval state", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-approval-artifact-stale",
        now: () => approvalFixtureNow
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "Approval artifact stale integration"
        }
      });
      const artifactService = createResearchScriptStoryboardArtifactService(
        createArtifactDependencies({
          workspace: workspaceService
        })
      );
      const approvalService = createApprovalWorkflowService({
        createId: () => "approval-id",
        now: () => approvalFixtureNow,
        workspace: workspaceService,
        artifactMetadataReader: artifactService,
        artifactReadinessReader: artifactService
      });
      const imported = await artifactService.importArtifactSet({
        projectId: project.projectId,
        artifactSet: createArtifactSetFixture({
          projectId: project.projectId,
          version: undefined,
          versionHistory: []
        })
      });
      expect(imported.status).toBe("imported");
      if (imported.status !== "imported") {
        throw new Error("expected artifact import");
      }
      const metadata = await artifactService.readApprovalMetadata({
        projectId: project.projectId,
        stage: "script"
      });
      expect(metadata.status).toBe("available");
      if (metadata.status !== "available") {
        throw new Error("expected script metadata");
      }
      const approved = await approvalService.approve({
        projectId: project.projectId,
        stage: "script",
        artifactVersion: metadata.metadata.artifactVersion,
        artifactHash: metadata.metadata.artifactHash,
        approver: "editor@example.com"
      });
      expect(approved.status).toBe("approved");
      if (approved.status !== "approved") {
        throw new Error("expected script approval");
      }

      const rejected = await artifactService.editArtifact({
        projectId: project.projectId,
        edit: {
          field: "storyboard_scene_field",
          artifactKind: "storyboard",
          path: "scene-1.startSeconds",
          value: "99"
        }
      });
      expect(rejected.status).toBe("invalid");
      expect(await approvalService.readApproval({ projectId: project.projectId, stage: "script" })).toEqual({
        status: "current",
        approval: approved.approval
      });

      const edited = await artifactService.editArtifact({
        projectId: project.projectId,
        edit: {
          field: "script_section_text",
          artifactKind: "script",
          path: "hook",
          value: "A CITY budget vote could change how often buses arrive!"
        }
      });
      expect(edited.status).toBe("edited");
      if (edited.status !== "edited") {
        throw new Error("expected normalization-equivalent script edit");
      }
      expect(edited.approvalChanges).toHaveLength(1);
      expect(edited.approvalChanges[0].stage).toBe("script");

      const stale = await approvalService.readApproval({
        projectId: project.projectId,
        stage: "script"
      });
      expect(stale.status).toBe("stale");
      if (stale.status !== "stale") {
        throw new Error("expected stale script approval");
      }
      expect(stale.warning.approved).toEqual({
        stage: "script",
        artifactId: "script",
        artifactVersion: metadata.metadata.artifactVersion,
        artifactHash: metadata.metadata.artifactHash
      });
      expect(stale.warning.current).toEqual(edited.approvalChanges[0].current);
    } finally {
      await workspace.cleanup();
    }
  });

  it("supersedes affected approvals on regenerate and unlocks downstream work after fresh approvals", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-approval-regenerate-integration",
        now: () => approvalFixtureNow
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "Approval regenerate integration"
        }
      });
      for (const stageId of ["storyboard", "narration", "subtitle", "render-package", "render"]) {
        await workspaceService.updateStageStatus({
          projectId: project.projectId,
          stageId,
          status: "completed"
        });
      }
      const artifactService = createResearchScriptStoryboardArtifactService(
        createArtifactDependencies({
          workspace: workspaceService
        })
      );
      let idCounter = 0;
      const approvalService = createApprovalWorkflowService({
        createId: () => `approval-integration-${(idCounter += 1)}`,
        now: () => approvalFixtureNow,
        workspace: workspaceService,
        artifactMetadataReader: artifactService,
        artifactReadinessReader: artifactService
      });
      const imported = await artifactService.importArtifactSet({
        projectId: project.projectId,
        artifactSet: createArtifactSetFixture({
          projectId: project.projectId,
          version: undefined,
          versionHistory: []
        })
      });
      expect(imported.status).toBe("imported");
      if (imported.status !== "imported") {
        throw new Error("expected artifact import");
      }
      await approveCurrentStage(approvalService, artifactService, project.projectId, "script");
      await approveCurrentStage(approvalService, artifactService, project.projectId, "storyboard");

      const regenerated = await approvalService.requestRegenerate({
        projectId: project.projectId,
        stage: "script",
        requestedBy: "editor@example.com",
        requestedAt: "2026-06-30T10:30:00.000Z",
        reason: "regenerate-requested",
        notes: "Rewrite script before narration."
      });
      const narrationLocked = await approvalService.readUnlockDecision({
        projectId: project.projectId,
        target: "narration_generation"
      });
      const renderLocked = await approvalService.readUnlockDecision({
        projectId: project.projectId,
        target: "render_preparation"
      });
      const loadedAfterRegenerate = await workspaceService.loadProject({
        projectId: project.projectId
      });

      expect(regenerated.status).toBe("superseded");
      expect(loadedAfterRegenerate.status).toBe("loaded");
      if (regenerated.status !== "superseded" || loadedAfterRegenerate.status !== "loaded") {
        throw new Error("expected regenerate supersession");
      }
      expect(regenerated.historyEntries.map((entry) => entry.stage)).toEqual(["script", "storyboard"]);
      expect(regenerated.staleStages).toEqual(["storyboard", "narration", "subtitle", "render-package", "render"]);
      expect(narrationLocked).toMatchObject({
        target: "narration_generation",
        unlocked: false,
        requiredStages: ["script"],
        blockingIssues: [
          {
            code: "superseded-approval",
            stage: "script"
          }
        ]
      });
      expect(renderLocked.unlocked).toBe(false);
      expect(renderLocked.blockingIssues.map((issue) => issue.code)).toContain("superseded-approval");
      expect(loadedAfterRegenerate.snapshot.manifest.stages.narration.status).toBe("stale");
      expect(loadedAfterRegenerate.snapshot.manifest.stages.render.status).toBe("stale");

      await approveCurrentStage(approvalService, artifactService, project.projectId, "script");
      await approveCurrentStage(approvalService, artifactService, project.projectId, "storyboard");

      await expect(
        approvalService.readUnlockDecision({
          projectId: project.projectId,
          target: "narration_generation"
        })
      ).resolves.toEqual({
        target: "narration_generation",
        unlocked: true,
        requiredStages: ["script"],
        blockingIssues: []
      });
    } finally {
      await workspace.cleanup();
    }
  });
});

async function approveCurrentStage(
  approvalService: ReturnType<typeof createApprovalWorkflowService>,
  artifactService: ReturnType<typeof createResearchScriptStoryboardArtifactService>,
  projectId: string,
  stage: "research_brief" | "script" | "storyboard"
): Promise<void> {
  const metadata = await artifactService.readApprovalMetadata({
    projectId,
    stage
  });
  expect(metadata.status).toBe("available");
  if (metadata.status !== "available") {
    throw new Error(`expected ${stage} metadata`);
  }

  const approved = await approvalService.approve({
    projectId,
    stage,
    artifactVersion: metadata.metadata.artifactVersion,
    artifactHash: metadata.metadata.artifactHash,
    approver: "editor@example.com"
  });
  expect(approved.status).toBe("approved");
}

function createArtifactDependencies(
  overrides: Partial<ResearchScriptStoryboardArtifactDependencies> = {}
): ResearchScriptStoryboardArtifactDependencies {
  const sourceCollectionReader: ArtifactSourceCollectionReader = {
    read: async () => ({
      status: "read",
      sourceIds: ["source-1", "source-2", "source-3"],
      sourceRecords: [],
      sourceCollectionHash: "sha256:source-collection",
      approvedSourceCollectionHash: "sha256:source-collection"
    })
  };
  const handoffResultReader: ArtifactHandoffResultReader = {
    readArtifactSet: async () => ({
      status: "read",
      artifactSet: {}
    })
  };

  return {
    createId: () => "artifact-integration",
    now: () => approvalFixtureNow,
    workspace: {
      capability: "project-workspace-manifest"
    },
    sourceCollectionReader,
    handoffResultReader,
    ...overrides
  };
}
