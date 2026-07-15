/** Exercises package lifecycle orchestration through its root public service. */
import { describe, expect, it } from "vitest";

import {
  createRenderPackageInputReader,
  createRenderPackagePersistence,
  createRenderPackageService,
  hashRenderPackageManifest,
  renderPackageArtifactId,
  type RenderPackageApprovalReader,
  type RenderPackageManifest,
  type RenderPackageMemberValidationResult,
  type RenderPackageUpstreamIdentities
} from "../../src/index.js";

import {
  createValidRenderPackageManifestFixture,
  renderPackageFixtureNow
} from "./fixtures/render-package-fixtures.js";
import { createTempRenderPackageProject } from "./helpers/temp-render-package-project.js";

function manifest(): RenderPackageManifest {
  const value = createValidRenderPackageManifestFixture() as unknown as RenderPackageManifest;
  return { ...value, packageHash: hashRenderPackageManifest(value) };
}

function verified(value: RenderPackageManifest): RenderPackageMemberValidationResult {
  return {
    valid: true,
    members: value.members.map((member) => ({
      path: member.path,
      resolvedProjectPath: `/project/${member.path}`,
      byteSize: member.byteSize,
      contentHash: member.contentHash
    })),
    issues: []
  };
}

describe("render-package service", () => {
  it("validates, imports, and reads a ready package without exposing persistence paths", async () => {
    const project = await createTempRenderPackageProject();
    try {
      const value = manifest();
      const service = createService(project.projectPath, value.upstream, {
        readCurrent: async () => ({ status: "missing" })
      });

      await expect(
        service.validateCandidate({ projectId: project.projectId, projectPath: project.projectPath, manifest: value })
      ).resolves.toEqual(expect.objectContaining({ status: "ready", identity: expect.objectContaining({ packageHash: value.packageHash }) }));
      await expect(
        service.importCandidate({ projectId: project.projectId, projectPath: project.projectPath, manifest: value })
      ).resolves.toEqual(expect.objectContaining({ status: "activated" }));
      await expect(service.readState({ projectId: project.projectId })).resolves.toEqual(
        expect.objectContaining({ status: "active", identity: expect.objectContaining({ packageVersion: 1 }) })
      );
      await expect(service.readVersion({ projectId: project.projectId, packageVersion: 1 })).resolves.toEqual(
        expect.objectContaining({ status: "found", manifest: value })
      );
      await expect(service.checkReadiness({ projectId: project.projectId })).resolves.toEqual(
        expect.objectContaining({ status: "ready", warnings: value.warnings })
      );
      await expect(service.readApprovalMetadata({ projectId: project.projectId })).resolves.toEqual({
        status: "ready",
        metadata: expect.objectContaining({
          artifactId: renderPackageArtifactId,
          packageVersion: 1,
          packageHash: value.packageHash,
          previews: value.previews,
          warnings: value.warnings
        })
      });
    } finally {
      await project.cleanup();
    }
  });

  it("rejects a stale candidate before persistence activation", async () => {
    const project = await createTempRenderPackageProject();
    try {
      const value = manifest();
      const current: RenderPackageUpstreamIdentities = {
        ...value.upstream,
        productionTimeline: {
          ...value.upstream.productionTimeline,
          artifactHash: `sha256:${"a".repeat(64)}`
        }
      };
      const service = createService(project.projectPath, current, {
        readCurrent: async () => ({ status: "missing" })
      });

      await expect(
        service.importCandidate({ projectId: project.projectId, projectPath: project.projectPath, manifest: value })
      ).resolves.toEqual(
        expect.objectContaining({
          status: "rejected",
          issues: [expect.objectContaining({ code: "stale-upstream-input", upstream: "productionTimeline" })]
        })
      );
      await expect(service.readState({ projectId: project.projectId })).resolves.toEqual(
        expect.objectContaining({ status: "missing" })
      );
    } finally {
      await project.cleanup();
    }
  });

  it("resolves the exact frozen execution input only for the current package approval", async () => {
    const project = await createTempRenderPackageProject();
    let approvedHash: string | undefined;
    try {
      const value = manifest();
      const approvalReader: RenderPackageApprovalReader = {
        readCurrent: async ({ packageHash, packageVersion }) =>
          approvedHash === packageHash
            ? { status: "current", approvalId: "approval-package-1", packageHash, packageVersion }
            : { status: "stale", approvalId: "approval-package-old" }
      };
      const service = createService(project.projectPath, value.upstream, approvalReader);
      await service.importCandidate({ projectId: project.projectId, projectPath: project.projectPath, manifest: value });

      await expect(service.resolveExecutionInput({ projectId: project.projectId })).resolves.toEqual(
        expect.objectContaining({
          status: "blocked",
          issues: [expect.objectContaining({ code: "package-approval-stale" })]
        })
      );
      approvedHash = value.packageHash;
      await expect(service.resolveExecutionInput({ projectId: project.projectId })).resolves.toEqual({
        status: "ready",
        input: expect.objectContaining({
          packageId: value.packageId,
          packageVersion: value.packageVersion,
          packageHash: value.packageHash,
          packageRoot: value.packageRoot,
          entrypoint: value.renderSettings.entrypoint,
          renderSettings: value.renderSettings,
          timelineIdentity: value.upstream.productionTimeline,
          approvalId: "approval-package-1",
          members: expect.arrayContaining([expect.objectContaining({ path: value.renderSettings.entrypoint })])
        })
      });
    } finally {
      await project.cleanup();
    }
  });
});

function createService(
  projectPath: string,
  currentUpstream: RenderPackageUpstreamIdentities,
  approvalReader: RenderPackageApprovalReader
) {
  const memberValidator = { validate: async ({ manifest: value }: { readonly manifest: RenderPackageManifest }) => verified(value) };
  const projectLocator = { resolve: async () => ({ status: "ready" as const, projectPath }) };
  const persistence = createRenderPackagePersistence({
    now: () => renderPackageFixtureNow,
    createAttemptId: (() => {
      let id = 0;
      return () => `service-attempt-${++id}`;
    })(),
    projectLocator,
    memberValidator,
    registry: { registerActive: async () => undefined, restoreActive: async () => undefined }
  });
  return createRenderPackageService({
    projectLocator,
    persistence,
    inputReader: createRenderPackageInputReader({
      upstreamReader: { readCurrent: async () => ({ status: "current", identities: currentUpstream }) },
      memberValidator
    }),
    approvalReader
  });
}
