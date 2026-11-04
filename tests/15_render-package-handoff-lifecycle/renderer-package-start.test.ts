import { describe, expect, it } from "vitest";

import {
  createStoryboardRendererService,
  hashRenderPackageManifest,
  renderPackageArtifactId,
  type ApprovalRecord,
  type RenderPackageManifest,
  type ResolveRenderPackageExecutionInputResult
} from "../../src/index.js";
import {
  createStoryboardRendererDependenciesFixture,
  drainRenderer,
  renderFixtureProjectId
} from "../10_storyboard-renderer-output/fixtures/render-fixtures.js";
import { createValidRenderPackageManifestFixture } from "./fixtures/render-package-fixtures.js";

describe("renderer frozen package start", () => {
  it("blocks without package boundaries and never falls back to composition authoring", async () => {
    let compositionWrites = 0;
    const service = createStoryboardRendererService(createStoryboardRendererDependenciesFixture({
      packageReadinessReader: undefined,
      packageApprovalReader: undefined,
      executionInputReader: undefined,
      compositionWorkspace: {
        writeCompositionWorkspace: async () => {
          compositionWrites += 1;
          throw new Error("legacy composition authoring must be unreachable");
        }
      }
    }));

    const preflight = await service.readPreflight({ projectId: renderFixtureProjectId });
    const result = await service.startRender({ projectId: renderFixtureProjectId });

    expect(preflight).toEqual(expect.objectContaining({
      status: "blocked",
      blockingIssues: [expect.objectContaining({
        code: "missing-render-package",
        message: expect.stringContaining("package")
      })]
    }));
    expect(result).toEqual({
      status: "blocked",
      issues: [expect.objectContaining({ code: "missing-render-package" })],
      warnings: []
    });
    expect(compositionWrites).toBe(0);
  });

  it("revalidates and executes the frozen package entrypoint while recording package evidence", async () => {
    const fixture = createFixture();
    const result = await fixture.service.startRender({ projectId: renderFixtureProjectId });
    await drainRenderer(fixture.service.dependencies);
    const status = await fixture.service.readStatus({ projectId: renderFixtureProjectId });

    expect(fixture.executionReads()).toBe(5); // Two inspection passes, enqueue, worker preparation and final launch.
    expect(fixture.compositionWrites()).toBe(0);
    expect(fixture.commands).toEqual([{
      command: "hyperframes",
      args: [
        "render",
        fixture.manifest.renderSettings.entrypoint,
        "--output",
        "artifacts/render/attempts/render-attempt-1/output.tmp.mp4",
        "--width",
        String(fixture.manifest.renderSettings.width),
        "--height",
        String(fixture.manifest.renderSettings.height),
        "--fps",
        String(fixture.manifest.renderSettings.fps),
        "--duration-ms",
        String(fixture.manifest.renderSettings.durationMs)
      ],
      cwd: fixture.manifest.packageRoot
    }]);
    expect(result).toEqual(expect.objectContaining({
      status: "started",
      attempt: expect.objectContaining({
        status: "queued",
        renderPackage: expect.objectContaining({
          packageId: fixture.manifest.packageId,
          packageVersion: fixture.manifest.packageVersion,
          packageHash: fixture.manifest.packageHash,
          approvalId: "approval-render-package-start",
          entrypoint: fixture.manifest.renderSettings.entrypoint,
          memberValidation: expect.objectContaining({
            status: "valid",
            members: expect.arrayContaining([
              expect.objectContaining({ path: fixture.manifest.renderSettings.entrypoint })
            ])
          })
        })
      })
    }));
    expect(status).toEqual(expect.objectContaining({ status: "succeeded" }));
  });

  it("blocks before command execution when package member identity changes after preflight", async () => {
    const fixture = createFixture({
      launchExecution: {
        status: "blocked",
        issues: [{
          code: "changed-member-hash",
          message: "Composition changed between preflight and command invocation",
          recovery: "restore-package-member",
          memberPath: "render-package/composition/index.html",
          expectedIdentity: "sha256:expected",
          actualIdentity: "sha256:changed"
        }]
      }
    });

    const result = await fixture.service.startRender({ projectId: renderFixtureProjectId });
    await drainRenderer(fixture.service.dependencies);
    const status = await fixture.service.readStatus({ projectId: renderFixtureProjectId });

    expect(fixture.executionReads()).toBe(4); // Worker validation rejects before final launch.
    expect(fixture.commands).toEqual([]);
    expect(fixture.compositionWrites()).toBe(0);
    expect(result).toEqual(expect.objectContaining({
      status: "started",
      attempt: expect.objectContaining({ status: "queued" })
    }));
    expect(status).toEqual(expect.objectContaining({
      status: "failed",
      blockingIssues: [expect.objectContaining({
        code: "changed-render-package-member",
        memberPath: "render-package/composition/index.html",
        expectedIdentity: "sha256:expected",
        actualIdentity: "sha256:changed"
      })],
      attempt: expect.objectContaining({
        status: "failed",
        renderPackage: expect.objectContaining({ packageHash: fixture.manifest.packageHash })
      })
    }));
  });
});

function createFixture(options: { readonly launchExecution?: ResolveRenderPackageExecutionInputResult } = {}) {
  const base = createValidRenderPackageManifestFixture() as unknown as RenderPackageManifest;
  const source = {
    ...base,
    projectId: renderFixtureProjectId,
    upstream: {
      ...base.upstream,
      productionTimeline: {
        ...base.upstream.productionTimeline,
        artifactVersion: 1,
        artifactHash: "sha256:timeline-v1",
        durationMs: 6400
      }
    }
  };
  const manifest = { ...source, packageHash: hashRenderPackageManifest(source) };
  const members = manifest.members.map((member) => ({
    path: member.path,
    resolvedProjectPath: `/project/${member.path}`,
    byteSize: member.byteSize,
    contentHash: member.contentHash
  }));
  const approval: ApprovalRecord = {
    approvalId: "approval-render-package-start",
    stage: "render_package",
    artifactId: renderPackageArtifactId,
    artifactVersion: manifest.packageVersion,
    artifactHash: manifest.packageHash,
    approver: "operator@example.com",
    approvedAt: "2026-07-15T15:00:00.000Z"
  };
  const readyExecution = {
    status: "ready" as const,
    input: {
      projectId: renderFixtureProjectId,
      packageId: manifest.packageId,
      packageVersion: manifest.packageVersion,
      packageHash: manifest.packageHash,
      packageRoot: manifest.packageRoot,
      entrypoint: manifest.renderSettings.entrypoint,
      renderSettings: manifest.renderSettings,
      members,
      timelineIdentity: manifest.upstream.productionTimeline,
      approvalId: approval.approvalId
    }
  };
  let executionReads = 0;
  let preparing = false;
  let compositionWrites = 0;
  const commands: Array<{ readonly command: string; readonly args: readonly string[]; readonly cwd: string }> = [];
  const defaults = createStoryboardRendererDependenciesFixture();
  const dependencies = createStoryboardRendererDependenciesFixture({
    attemptWorkspace: {
      async createAttemptWorkspace(input) {
        preparing = true;
        return defaults.attemptWorkspace.createAttemptWorkspace(input);
      }
    },
    packageReadinessReader: {
      checkReadiness: async () => ({
        status: "ready",
        identity: {
          projectId: renderFixtureProjectId,
          packageId: manifest.packageId,
          packageVersion: manifest.packageVersion,
          packageHash: manifest.packageHash
        },
        manifest,
        members,
        warnings: manifest.warnings,
        issues: []
      })
    },
    packageApprovalReader: { readApproval: async () => ({ status: "current", approval }) },
    executionInputReader: {
      resolveExecutionInput: async () => {
        executionReads += 1;
        return preparing ? (options.launchExecution ?? readyExecution) : readyExecution;
      }
    },
    compositionWorkspace: {
      writeCompositionWorkspace: async () => {
        compositionWrites += 1;
        throw new Error("composition writer must not run for an approved package");
      }
    },
    commandExecutor: {
      run: async (input) => {
        commands.push(input);
        return { exitCode: 0, stdout: "render ok", stderr: "" };
      }
    }
  });
  return {
    manifest,
    service: createStoryboardRendererService(dependencies),
    commands,
    executionReads: () => executionReads,
    compositionWrites: () => compositionWrites
  };
}
