/**
 * Verifies end-to-end artifact integration behavior across command, handoff,
 * source grounding, readiness, and workspace boundaries. These tests do not
 * invoke AI providers or browser UI.
 */
import { describe, expect, it } from "vitest";

import { runArtifactCommand } from "../../src/entrypoint/artifact-command.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";
import { createArtifactSetFixture, createReviewFlagFixture } from "./fixtures/artifact-fixtures.js";
import { createArtifactCommandDependencies } from "./helpers/artifact-command-dependencies.js";

describe("research script storyboard artifact integration", () => {
  it("imports handoff-style artifact output, validates source grounding, and reports ready readiness", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-artifact-integration-ready",
        now: () => "2026-06-30T15:00:00.000Z"
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "Artifact integration ready project"
        }
      });
      const handoffArtifactSet = createArtifactSetFixture({
        projectId: project.projectId,
        version: undefined,
        versionHistory: []
      });
      const dependencies = createArtifactCommandDependencies({
        workspace: workspaceService,
        handoffResultReader: {
          readArtifactSet: async () => ({
            status: "read",
            artifactSet: handoffArtifactSet
          })
        }
      });

      const validation = await runArtifactCommand({
        command: "validate",
        artifactSet: handoffArtifactSet,
        knownSourceIds: ["source-1", "source-2", "source-3"]
      });
      expect(validation).toMatchObject({
        ok: true,
        code: "artifact-set-validated",
        data: {
          valid: true
        }
      });

      await expect(
        runArtifactCommand({
          command: "import-from-handoff",
          dependencies,
          projectId: project.projectId,
          taskId: "task-ready-artifacts"
        })
      ).resolves.toMatchObject({
        ok: true,
        code: "artifact-set-imported-from-handoff",
        data: {
          status: "imported"
        }
      });

      await expect(
        runArtifactCommand({
          command: "readiness",
          dependencies,
          projectId: project.projectId
        })
      ).resolves.toMatchObject({
        ok: true,
        code: "artifact-readiness-read",
        data: {
          status: "ready",
          issues: [],
          unresolvedBlockingFlags: []
        }
      });
    } finally {
      await workspace.cleanup();
    }
  });

  it("reports blocked readiness for handoff artifact output with unresolved blocking review flags", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-artifact-integration-blocked",
        now: () => "2026-06-30T15:10:00.000Z"
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "Artifact integration blocked project"
        }
      });
      const blockedArtifactSet = createArtifactSetFixture({
        projectId: project.projectId,
        version: undefined,
        versionHistory: [],
        reviewFlags: [createReviewFlagFixture()]
      });
      const dependencies = createArtifactCommandDependencies({
        workspace: workspaceService,
        handoffResultReader: {
          readArtifactSet: async () => ({
            status: "read",
            artifactSet: blockedArtifactSet
          })
        }
      });

      const imported = await runArtifactCommand({
        command: "import-from-handoff",
        dependencies,
        projectId: project.projectId,
        taskId: "task-blocked-artifacts"
      });
      expect(imported).toMatchObject({
        ok: true,
        data: {
          status: "imported"
        }
      });

      await expect(
        runArtifactCommand({
          command: "readiness",
          dependencies,
          projectId: project.projectId
        })
      ).resolves.toMatchObject({
        ok: true,
        code: "artifact-readiness-read",
        data: {
          status: "blocked",
          unresolvedBlockingFlags: [
            {
              flagId: "flag-1"
            }
          ]
        }
      });
    } finally {
      await workspace.cleanup();
    }
  });

  it("marks configured downstream stages stale after accepted edits but not rejected edits", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-artifact-integration-stale",
        now: () => "2026-06-30T15:20:00.000Z",
        downstreamDependencies: {
          artifacts: ["approval"]
        }
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "Artifact integration stale project"
        }
      });
      const dependencies = createArtifactCommandDependencies({
        workspace: workspaceService
      });
      await runArtifactCommand({
        command: "import",
        dependencies,
        projectId: project.projectId,
        artifactSet: createArtifactSetFixture({
          projectId: project.projectId,
          version: undefined,
          versionHistory: []
        })
      });
      await workspaceService.updateStageStatus({
        projectId: project.projectId,
        stageId: "approval",
        status: "completed"
      });

      await expect(
        runArtifactCommand({
          command: "edit",
          dependencies,
          projectId: project.projectId,
          edit: {
            field: "script_section_text",
            artifactKind: "script",
            path: "missing-section",
            value: "Rejected edit must not stale approval."
          }
        })
      ).resolves.toMatchObject({
        ok: true,
        code: "artifact-set-edited",
        data: {
          status: "invalid"
        }
      });
      const afterRejected = await workspaceService.loadProject({
        projectId: project.projectId
      });
      expect(afterRejected.status).toBe("loaded");
      if (afterRejected.status !== "loaded") {
        throw new Error("expected project to load after rejected edit");
      }
      expect(afterRejected.snapshot.manifest.stages.approval.status).toBe("completed");

      await expect(
        runArtifactCommand({
          command: "edit",
          dependencies,
          projectId: project.projectId,
          edit: {
            field: "research_summary",
            artifactKind: "research_brief",
            path: "summary-1",
            value: "Accepted research edit stales approval."
          }
        })
      ).resolves.toMatchObject({
        ok: true,
        code: "artifact-set-edited",
        data: {
          status: "edited"
        }
      });
      const afterAccepted = await workspaceService.loadProject({
        projectId: project.projectId
      });
      expect(afterAccepted.status).toBe("loaded");
      if (afterAccepted.status !== "loaded") {
        throw new Error("expected project to load after accepted edit");
      }
      expect(afterAccepted.snapshot.manifest.stages.approval).toMatchObject({
        status: "stale",
        staleCauses: [
          {
            artifactId: "research-script-storyboard-artifacts",
            stageId: "artifacts",
            artifactVersion: 2
          }
        ]
      });
    } finally {
      await workspace.cleanup();
    }
  });
});
