/** Exercises every render-package lifecycle operation through the root command export. */
import { describe, expect, it } from "vitest";

import {
  createNodeRenderPackageFileInspector,
  createRenderPackageInputReader,
  createRenderPackageMemberValidator,
  createRenderPackagePersistence,
  hashRenderPackageManifest,
  renderPackageArtifactId,
  runRenderPackageCommand,
  type RenderPackageManifest,
  type RenderPackageServiceDependencies
} from "../../src/index.js";

import {
  createValidRenderPackageManifestFixture,
  renderPackageFixtureNow
} from "./fixtures/render-package-fixtures.js";
import { createTempRenderPackageProject } from "./helpers/temp-render-package-project.js";

describe("render-package command", () => {
  it("exposes the complete lifecycle without revealing private persistence paths", async () => {
    const project = await createTempRenderPackageProject();
    try {
      const manifest = currentManifest();
      const dependencies = createDependencies(project.projectPath, manifest);
      const candidate = {
        dependencies,
        projectId: project.projectId,
        projectPath: project.projectPath,
        manifest
      } as const;

      await expect(runRenderPackageCommand({ command: "validate-candidate", ...candidate })).resolves.toMatchObject({
        ok: true,
        code: "render-package-candidate-validated",
        data: { status: "ready" }
      });
      await expect(runRenderPackageCommand({ command: "import-candidate", ...candidate })).resolves.toMatchObject({
        ok: true,
        code: "render-package-candidate-imported",
        data: { status: "activated", identity: { packageVersion: 1, packageHash: manifest.packageHash } }
      });
      await expect(runRenderPackageCommand({ command: "read-state", dependencies, projectId: project.projectId })).resolves.toMatchObject({
        ok: true,
        code: "render-package-state-read",
        data: { status: "active", identity: { packageVersion: 1 } }
      });
      await expect(
        runRenderPackageCommand({ command: "read-version", dependencies, projectId: project.projectId, packageVersion: 1 })
      ).resolves.toMatchObject({
        ok: true,
        code: "render-package-version-read",
        data: { status: "found", manifest: { packageHash: manifest.packageHash } }
      });
      await expect(runRenderPackageCommand({ command: "check-readiness", dependencies, projectId: project.projectId })).resolves.toMatchObject({
        ok: true,
        code: "render-package-readiness-checked",
        data: { status: "ready" }
      });
      await expect(
        runRenderPackageCommand({ command: "read-approval-metadata", dependencies, projectId: project.projectId })
      ).resolves.toMatchObject({
        ok: true,
        code: "render-package-approval-metadata-read",
        data: { status: "ready", metadata: { artifactId: renderPackageArtifactId } }
      });
      await expect(
        runRenderPackageCommand({ command: "resolve-execution-input", dependencies, projectId: project.projectId })
      ).resolves.toMatchObject({
        ok: true,
        code: "render-package-execution-input-resolved",
        data: { status: "ready", input: { packageHash: manifest.packageHash, approvalId: "approval-package-1" } }
      });

      const serializedState = JSON.stringify(
        await runRenderPackageCommand({ command: "read-state", dependencies, projectId: project.projectId })
      );
      expect(serializedState).not.toContain("active.json");
      expect(serializedState).not.toContain("versions/");
    } finally {
      await project.cleanup();
    }
  });

  it("returns stable errors for missing and unrecognized commands", async () => {
    await expect(runRenderPackageCommand()).resolves.toEqual({ ok: false, code: "command-not-provided" });
    await expect(runRenderPackageCommand({ command: "unknown" } as never)).resolves.toEqual({
      ok: false,
      code: "command-not-recognized",
      data: { command: "unknown" }
    });
  });
});

function currentManifest(): RenderPackageManifest {
  const fixture = createValidRenderPackageManifestFixture() as unknown as RenderPackageManifest;
  return { ...fixture, packageHash: hashRenderPackageManifest(fixture) };
}

function createDependencies(projectPath: string, manifest: RenderPackageManifest): RenderPackageServiceDependencies {
  const projectLocator = { resolve: async () => ({ status: "ready" as const, projectPath }) };
  const memberValidator = createRenderPackageMemberValidator({
    fileInspector: createNodeRenderPackageFileInspector(),
    referenceInspector: {
      inspectReferences: async (member) => ({ sourcePath: member.path, localReferences: [], remoteReferences: [] })
    }
  });
  const persistence = createRenderPackagePersistence({
    now: () => renderPackageFixtureNow,
    createAttemptId: () => "command-attempt-1",
    projectLocator,
    memberValidator,
    registry: { registerActive: async () => undefined, restoreActive: async () => undefined }
  });
  return {
    projectLocator,
    persistence,
    inputReader: createRenderPackageInputReader({
      upstreamReader: { readCurrent: async () => ({ status: "current", identities: manifest.upstream }) },
      memberValidator
    }),
    approvalReader: {
      readCurrent: async ({ packageHash, packageVersion }) => ({
        status: "current",
        approvalId: "approval-package-1",
        packageHash,
        packageVersion
      })
    }
  };
}
