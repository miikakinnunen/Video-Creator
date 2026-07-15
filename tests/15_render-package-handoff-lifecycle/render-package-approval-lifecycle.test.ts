import { describe, expect, it } from "vitest";

import {
  createApprovalWorkflowService,
  renderPackageArtifactId,
  type ApprovalWorkflowServiceDependencies,
  type ReadRenderPackageApprovalMetadataResult,
  type RenderPackageApprovalMetadata
} from "../../src/index.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";

const now = "2026-07-15T11:00:00.000Z";

function packageMetadata(overrides: Partial<RenderPackageApprovalMetadata> = {}): RenderPackageApprovalMetadata {
  return {
    projectId: "project-render-package-approval",
    packageId: "package-approval",
    packageVersion: 1,
    packageHash: `sha256:${"1".repeat(64)}`,
    artifactId: renderPackageArtifactId,
    previews: [],
    warnings: [],
    ...overrides
  };
}

describe("render-package approval lifecycle", () => {
  it("approves and reads only the ready active package identity", async () => {
    const fixture = await createFixture({ status: "ready", metadata: packageMetadata() });
    try {
      const approved = await fixture.service.approve({
        projectId: fixture.projectId,
        stage: "render_package",
        artifactVersion: 1,
        artifactHash: packageMetadata().packageHash,
        approver: "operator@example.com"
      });

      expect(approved.status).toBe("approved");
      if (approved.status !== "approved") throw new Error("expected package approval");
      expect(approved.approval).toEqual(expect.objectContaining({
        stage: "render_package",
        artifactId: renderPackageArtifactId,
        artifactVersion: 1,
        artifactHash: packageMetadata().packageHash
      }));
      await expect(
        fixture.service.readApproval({ projectId: fixture.projectId, stage: "render_package" })
      ).resolves.toEqual({ status: "current", approval: approved.approval });
    } finally {
      await fixture.cleanup();
    }
  });

  it.each([
    { code: "changed-member-hash", memberPath: "render-package/src/main.ts" },
    { code: "stale-upstream-input", upstream: "productionTimeline" }
  ] as const)("rejects approval and stales an existing approval for $code", async (issue) => {
    const current = { status: "ready" as const, metadata: packageMetadata() };
    const fixture = await createFixture(current);
    try {
      const approved = await fixture.service.approve({
        projectId: fixture.projectId,
        stage: "render_package",
        artifactVersion: 1,
        artifactHash: current.metadata.packageHash,
        approver: "operator@example.com"
      });
      expect(approved.status).toBe("approved");

      fixture.setPackageResult({
        status: "blocked",
        issues: [{
          ...issue,
          message: `render package blocked by ${issue.code}`,
          recovery: issue.code === "changed-member-hash" ? "restore-package-member" : "regenerate-render-package"
        }]
      });

      const rejected = await fixture.service.approve({
        projectId: fixture.projectId,
        stage: "render_package",
        artifactVersion: 1,
        artifactHash: current.metadata.packageHash,
        approver: "operator@example.com"
      });
      expect(rejected).toEqual({
        status: "invalid",
        issues: [expect.objectContaining({ code: "metadata-unavailable", stage: "render_package" })]
      });
      await expect(
        fixture.service.readApproval({ projectId: fixture.projectId, stage: "render_package" })
      ).resolves.toEqual(expect.objectContaining({ status: "stale", stage: "render_package" }));
    } finally {
      await fixture.cleanup();
    }
  });

  it("stales approval when a successor package becomes active", async () => {
    const initial = { status: "ready" as const, metadata: packageMetadata() };
    const fixture = await createFixture(initial);
    try {
      const approved = await fixture.service.approve({
        projectId: fixture.projectId,
        stage: "render_package",
        artifactVersion: 1,
        artifactHash: initial.metadata.packageHash,
        approver: "operator@example.com"
      });
      expect(approved.status).toBe("approved");

      const successor = packageMetadata({ packageVersion: 2, packageHash: `sha256:${"2".repeat(64)}` });
      fixture.setPackageResult({ status: "ready", metadata: successor });
      const read = await fixture.service.readApproval({ projectId: fixture.projectId, stage: "render_package" });

      expect(read).toEqual(expect.objectContaining({
        status: "stale",
        stage: "render_package",
        warning: expect.objectContaining({
          current: expect.objectContaining({ artifactVersion: 2, artifactHash: successor.packageHash })
        })
      }));
    } finally {
      await fixture.cleanup();
    }
  });

  it("reads explicit package invalidation and supersession lifecycle states", async () => {
    for (const lifecycle of ["invalidated", "superseded"] as const) {
      const metadata = packageMetadata();
      const fixture = await createFixture({ status: "ready", metadata });
      try {
        const approved = await fixture.service.approve({
          projectId: fixture.projectId,
          stage: "render_package",
          artifactVersion: metadata.packageVersion,
          artifactHash: metadata.packageHash,
          approver: "operator@example.com"
        });
        expect(approved.status).toBe("approved");

        const transition = lifecycle === "invalidated"
          ? await fixture.service.invalidateApproval({
              projectId: fixture.projectId,
              stage: "render_package",
              reason: "artifact-edited",
              invalidatedBy: "render-package-service",
              invalidatedAt: "2026-07-15T11:10:00.000Z"
            })
          : await fixture.service.requestRegenerate({
              projectId: fixture.projectId,
              stage: "render_package",
              reason: "regenerate-requested",
              requestedBy: "operator@example.com",
              requestedAt: "2026-07-15T11:10:00.000Z"
            });
        expect(transition.status).toBe(lifecycle);
        await expect(
          fixture.service.readApproval({ projectId: fixture.projectId, stage: "render_package" })
        ).resolves.toEqual(expect.objectContaining({ status: lifecycle, stage: "render_package" }));
      } finally {
        await fixture.cleanup();
      }
    }
  });
});

async function createFixture(initialResult: ReadRenderPackageApprovalMetadataResult) {
  const temporary = await createTempWorkspace();
  const workspace = createWorkspaceService({
    workspaceRoot: temporary.rootPath,
    idGenerator: () => "project-render-package-approval",
    now: () => now
  });
  const project = await workspace.createProject({
    source: { kind: "topic", value: "Render-package approval lifecycle" }
  });
  let packageResult = initialResult;
  const dependencies: ApprovalWorkflowServiceDependencies = {
    createId: () => "approval-render-package-1",
    now: () => now,
    workspace,
    artifactMetadataReader: {
      readApprovalMetadata: async () => {
        throw new Error("editorial metadata reader must not handle render_package");
      }
    },
    artifactReadinessReader: {
      readReadiness: async () => ({ status: "ready", issues: [], unresolvedBlockingFlags: [] })
    },
    renderPackageMetadataReader: {
      readApprovalMetadata: async () => packageResult
    }
  };
  return {
    projectId: project.projectId,
    service: createApprovalWorkflowService(dependencies),
    setPackageResult: (result: ReadRenderPackageApprovalMetadataResult) => {
      packageResult = result;
    },
    cleanup: temporary.cleanup
  };
}
