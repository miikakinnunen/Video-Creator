/**
 * Verifies approval reference registration through the public workspace
 * service. These tests assert approvals stay tied to artifact version/hash
 * metadata without implementing full approval workflow decisions.
 */
import { writeFile } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "./helpers/temp-workspace.js";

describe("approval registration", () => {
  it("registers an approval reference for an artifact version and hash", async () => {
    const workspace = await createTempWorkspace();
    try {
      const service = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-approval",
        now: () => "2026-06-25T19:00:00.000Z"
      });
      const project = await service.createProject({
        source: {
          kind: "topic",
          value: "Approval project"
        }
      });
      await writeFile(join(project.projectPath, "research.json"), "approved", "utf8");
      const artifact = await service.registerArtifact({
        projectId: "project-approval",
        stageId: "source",
        artifactId: "research",
        path: "research.json",
        type: "research"
      });
      if (artifact.status !== "registered") {
        throw new Error("expected artifact registration");
      }

      const approval = await service.registerApproval({
        projectId: "project-approval",
        approvalId: "approval-research",
        stageId: "source",
        artifactId: "research",
        artifactHash: artifact.artifact.hash,
        approver: "Miika",
        notes: "Looks good"
      });

      expect(approval.status).toBe("registered");
      if (approval.status !== "registered") {
        throw new Error("expected approval registration");
      }
      expect(approval.approval).toEqual({
        approvalId: "approval-research",
        stageId: "source",
        artifactId: "research",
        artifactVersion: 1,
        artifactHash: artifact.artifact.hash,
        approver: "Miika",
        approvedAt: "2026-06-25T19:00:00.000Z",
        notes: "Looks good"
      });
    } finally {
      await workspace.cleanup();
    }
  });

  it("registers an explicit external identity when its semantic hash differs from the artifact file hash", async () => {
    const workspace = await createTempWorkspace();
    try {
      const service = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-approval-external",
        now: () => "2026-06-25T19:30:00.000Z"
      });
      const project = await service.createProject({
        source: { kind: "topic", value: "External approval identity project" }
      });
      await writeFile(join(project.projectPath, "manifest.json"), "file bytes", "utf8");
      const artifact = await service.registerArtifact({
        projectId: project.projectId,
        stageId: "render",
        artifactId: "render-package-manifest",
        path: "manifest.json",
        type: "video-render-package-manifest"
      });
      expect(artifact.status).toBe("registered");

      const semanticHash = `sha256:${"a".repeat(64)}`;
      const approval = await service.registerApproval({
        projectId: project.projectId,
        approvalId: "approval-external",
        stageId: "render_package",
        artifactId: "render-package-manifest",
        artifactVersion: 3,
        artifactHash: semanticHash,
        approver: "Miika"
      });

      expect(approval).toMatchObject({
        status: "registered",
        approval: { artifactVersion: 3, artifactHash: semanticHash }
      });
    } finally {
      await workspace.cleanup();
    }
  });

  it("rejects approvals for missing artifacts or mismatched hashes without changing approvals", async () => {
    const workspace = await createTempWorkspace();
    try {
      const service = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-approval-invalid",
        now: () => "2026-06-25T20:00:00.000Z"
      });
      const project = await service.createProject({
        source: {
          kind: "topic",
          value: "Approval invalid project"
        }
      });
      await writeFile(join(project.projectPath, "research.json"), "approved", "utf8");
      const artifact = await service.registerArtifact({
        projectId: "project-approval-invalid",
        stageId: "source",
        artifactId: "research",
        path: "research.json",
        type: "research"
      });
      if (artifact.status !== "registered") {
        throw new Error("expected artifact registration");
      }
      const valid = await service.registerApproval({
        projectId: "project-approval-invalid",
        approvalId: "approval-valid",
        stageId: "source",
        artifactId: "research",
        artifactHash: artifact.artifact.hash,
        approver: "Miika"
      });

      const missing = await service.registerApproval({
        projectId: "project-approval-invalid",
        approvalId: "approval-missing",
        stageId: "source",
        artifactId: "missing",
        artifactHash: artifact.artifact.hash,
        approver: "Miika"
      });
      const mismatch = await service.registerApproval({
        projectId: "project-approval-invalid",
        approvalId: "approval-mismatch",
        stageId: "source",
        artifactId: "research",
        artifactHash: "sha256:not-the-hash",
        approver: "Miika"
      });
      const loaded = await service.loadProject({ projectId: "project-approval-invalid" });

      expect(valid.status).toBe("registered");
      expect(missing.status).toBe("invalid");
      expect(mismatch.status).toBe("invalid");
      expect(loaded.status).toBe("loaded");
      if (valid.status !== "registered" || loaded.status !== "loaded") {
        throw new Error("expected valid approval and loaded project");
      }
      expect(loaded.snapshot.manifest.approvals).toEqual({
        "approval-valid": valid.approval
      });
    } finally {
      await workspace.cleanup();
    }
  });
});
