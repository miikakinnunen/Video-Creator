import { describe, expect, it } from "vitest";

import {
  approvalStages,
  createApprovalWorkflowService,
  unlockTargets
} from "../../src/index.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";

describe("render-package approval contract", () => {
  it("exports the package stage and preparation target through the public entrypoint", () => {
    expect(approvalStages).toEqual(["research_brief", "script", "storyboard", "render_package"]);
    expect(unlockTargets).toEqual([
      "script_generation",
      "storyboard_planning",
      "storyboard_review",
      "narration_generation",
      "subtitle_generation",
      "render_package_preparation",
      "render_preparation"
    ]);
  });

  it("accepts an injected package metadata reader while legacy state reads package approval as missing", async () => {
    const temporary = await createTempWorkspace();
    try {
      const workspace = createWorkspaceService({
        workspaceRoot: temporary.rootPath,
        idGenerator: () => "project-render-package-approval-contract",
        now: () => "2026-07-15T10:00:00.000Z"
      });
      const project = await workspace.createProject({
        source: { kind: "topic", value: "Render-package approval contract" }
      });
      const renderPackageMetadataReader = {
        readApprovalMetadata: async () => ({
          status: "blocked" as const,
          issues: []
        })
      };
      const service = createApprovalWorkflowService({
        createId: () => "approval-render-package-1",
        now: () => "2026-07-15T10:00:00.000Z",
        workspace,
        artifactMetadataReader: {
          readApprovalMetadata: async (input) => ({
            status: "unavailable" as const,
            stage: input.stage,
            reason: "not-found" as const
          })
        },
        artifactReadinessReader: {
          readReadiness: async () => ({
            status: "ready" as const,
            issues: [],
            unresolvedBlockingFlags: []
          })
        },
        renderPackageMetadataReader
      });

      expect(service.dependencies.renderPackageMetadataReader).toBe(renderPackageMetadataReader);
      await expect(
        service.readApproval({ projectId: project.projectId, stage: "render_package" })
      ).resolves.toEqual({ status: "missing", stage: "render_package" });
    } finally {
      await temporary.cleanup();
    }
  });
});
