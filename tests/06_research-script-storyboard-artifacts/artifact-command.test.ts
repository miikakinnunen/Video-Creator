/**
 * Verifies the scriptable artifact command entrypoint. These tests exercise
 * caller-visible command results and do not inspect project-local artifact file
 * layout directly.
 */
import { describe, expect, it } from "vitest";

import { runArtifactCommand } from "../../src/entrypoint/artifact-command.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";
import { createArtifactSetFixture, createReviewFlagFixture } from "./fixtures/artifact-fixtures.js";
import { createArtifactCommandDependencies } from "./helpers/artifact-command-dependencies.js";

describe("research script storyboard artifact command", () => {
  it("imports and loads an artifact set through the scriptable command entrypoint", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-artifact-command",
        now: () => "2026-06-30T14:00:00.000Z"
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "Artifact command project"
        }
      });
      const dependencies = createArtifactCommandDependencies({
        workspace: workspaceService
      });
      const artifactSet = createArtifactSetFixture({
        projectId: project.projectId,
        version: undefined,
        versionHistory: []
      });

      const imported = await runArtifactCommand({
        command: "import",
        dependencies,
        projectId: project.projectId,
        artifactSet
      });

      expect(imported).toMatchObject({
        ok: true,
        code: "artifact-set-imported",
        data: {
          status: "imported",
          artifactSet: {
            projectId: project.projectId
          }
        }
      });

      await expect(
        runArtifactCommand({
          command: "load",
          dependencies,
          projectId: project.projectId
        })
      ).resolves.toMatchObject({
        ok: true,
        code: "artifact-set-loaded",
        data: {
          status: "loaded",
          artifactSet: {
            projectId: project.projectId
          }
        }
      });
    } finally {
      await workspace.cleanup();
    }
  });

  it("covers command result codes, validation failures, edits, lookups, readiness, and review flag updates", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-artifact-command-coverage",
        now: () => "2026-06-30T14:10:00.000Z"
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "Artifact command coverage project"
        }
      });
      const artifactSet = createArtifactSetFixture({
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
            artifactSet
          })
        }
      });

      await expect(runArtifactCommand()).resolves.toEqual({
        ok: false,
        code: "command-not-provided"
      });
      await expect(runArtifactCommand({ command: "missing-command" } as never)).resolves.toMatchObject({
        ok: false,
        code: "command-not-recognized",
        data: {
          command: "missing-command"
        }
      });
      const invalidValidation = await runArtifactCommand({
        command: "validate",
        artifactSet: {
          schemaVersion: 1
        }
      });
      expect(invalidValidation).toMatchObject({
        ok: true,
        code: "artifact-set-validated",
        data: {
          valid: false
        }
      });
      expect(
        (invalidValidation.data as { readonly issues: readonly { readonly code: string }[] }).issues.map((issue) => issue.code)
      ).toContain("missing-artifact");

      await expect(
        runArtifactCommand({
          command: "import-from-handoff",
          dependencies,
          projectId: project.projectId,
          taskId: "task-artifacts"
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
          command: "edit",
          dependencies,
          projectId: project.projectId,
          edit: {
            field: "research_summary",
            artifactKind: "research_brief",
            path: "summary-1",
            value: "Updated command research summary."
          }
        })
      ).resolves.toMatchObject({
        ok: true,
        code: "artifact-set-edited",
        data: {
          status: "edited"
        }
      });
      await expect(
        runArtifactCommand({
          command: "lookup-claim-sources",
          dependencies,
          projectId: project.projectId,
          claimId: "claim-1"
        })
      ).resolves.toMatchObject({
        ok: true,
        code: "artifact-claim-sources-looked-up",
        data: {
          status: "resolved",
          result: {
            claimId: "claim-1"
          }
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
          status: "blocked"
        }
      });
      await expect(
        runArtifactCommand({
          command: "resolve-review-flag",
          dependencies,
          projectId: project.projectId,
          flagId: "flag-1",
          artifactKind: "script",
          notes: "Reviewed and resolved from command test."
        })
      ).resolves.toMatchObject({
        ok: true,
        code: "artifact-review-flag-resolved",
        data: {
          status: "edited",
          artifactSet: {
            reviewFlags: [
              {
                flagId: "flag-1",
                resolution: {
                  status: "resolved",
                  notes: "Reviewed and resolved from command test."
                }
              }
            ]
          }
        }
      });
    } finally {
      await workspace.cleanup();
    }
  });
});
