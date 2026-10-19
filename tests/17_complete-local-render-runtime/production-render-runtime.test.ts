import { describe, expect, it } from "vitest";

import * as VideoCreator from "../../src/index.js";
import {
  createDrainableRenderAttemptScheduler,
  createFixtureRenderAttemptRepository,
  createReadRenderStoryboardResultFixture,
  createReadStoryboardApprovalResultFixture,
  createReadyRenderMaterializationFixture,
  createRenderAssetUsageResultFixture,
  createRenderAssetWarningsResultFixture,
  createRendererPackageApprovalFixture,
  createRendererPackageManifestFixture,
  createRenderProductionTimelineFixture,
  renderFixtureProjectId,
  renderFixtureNow
} from "../10_storyboard-renderer-output/fixtures/render-fixtures.js";

describe("production render runtime", () => {
  it("composes a package-aware renderer that launches the repository-resolved HyperFrames runtime", async () => {
    const createProductionRenderRuntime = (VideoCreator as unknown as {
      createProductionRenderRuntime(input: unknown): {
        renderer: {
          startRender(input: { projectId: string }): Promise<{ status: string }>;
          readStatus(input: { projectId: string }): Promise<unknown>;
        };
      };
    }).createProductionRenderRuntime;
    expect(createProductionRenderRuntime).toBeTypeOf("function");

    const manifest = createRendererPackageManifestFixture();
    const packageApproval = createRendererPackageApprovalFixture();
    const rendererApproval = createReadStoryboardApprovalResultFixture();
    const storyboard = createReadRenderStoryboardResultFixture();
    if (storyboard.status !== "read") throw new Error("Expected ready storyboard fixture.");
    const scheduler = createDrainableRenderAttemptScheduler();
    const commands: Array<{ command: string; args: readonly string[]; cwd: string }> = [];
    const runtime = createProductionRenderRuntime({
      repositoryRoot: "/repo",
      now: () => renderFixtureNow,
      createId: () => "runtime-attempt-1",
      workspace: {
        capability: "project-workspace-manifest",
        loadProject: async () => ({ status: "loaded", snapshot: { projectPath: "/workspace/project", manifest: { artifacts: {} } } }),
        registerArtifact: async () => ({ status: "registered", manifest: { artifacts: {} } }),
        unregisterArtifacts: async () => ({ status: "unregistered", manifest: { artifacts: {} } }),
        updateStageStatus: async () => ({ status: "updated", manifest: { artifacts: {} } })
      },
      artifacts: {
        loadActiveArtifactSet: async () => ({
          status: "loaded",
          artifactSet: {
            storyboard: storyboard.storyboard
          }
        }),
        readApprovalMetadata: async () => ({
          status: "available",
          metadata: rendererApproval.status === "current" ? {
            stage: "storyboard",
            artifactId: rendererApproval.approval.artifactId,
            artifactVersion: rendererApproval.approval.artifactVersion,
            artifactHash: rendererApproval.approval.artifactHash
          } : undefined
        })
      },
      approvals: {
        readApproval: async (input: { stage: string }) => input.stage === "render_package"
          ? { status: "current", approval: packageApproval }
          : rendererApproval
      },
      timeline: {
        readiness: async () => ({
          status: "ready",
          timeline: createRenderProductionTimelineFixture(),
          artifactRef: "artifacts/production-timeline/active.json",
          summary: createRenderProductionTimelineFixture().coverage,
          issues: []
        })
      },
      materialization: { readState: async () => createReadyRenderMaterializationFixture() },
      assets: {
        ensureAssetRegistry: async () => ({ status: "ready", registry: {}, manifest: {} }),
        checkUsage: async () => createRenderAssetUsageResultFixture(),
        readWarnings: async () => createRenderAssetWarningsResultFixture()
      },
      referenceInspector: { inspectReferences: async () => ({ sourcePath: "composition/index.html", localReferences: [], remoteReferences: [] }) },
      overrides: {
        // This factory test uses virtual filesystem paths. Real byte-copy and
        // production wiring proof lives in the image lifecycle acceptance suite.
        packageExecution: { prepare: async ({ package: input }: { package: { packageRoot: string; entrypoint: string } }) => ({ cwd: input.packageRoot, entrypoint: input.entrypoint,
          diagnosticsPath: "/virtual/package-execution.json", cleanup: async () => undefined }) },
        packages: {
          checkReadiness: async () => ({
            status: "ready",
            identity: manifest,
            manifest,
            members: manifest.members.map((member) => ({ ...member, resolvedProjectPath: `/workspace/project/${member.path}` })),
            warnings: [],
            issues: []
          }),
          resolveExecutionInput: async () => ({
            status: "ready",
            input: {
              projectId: manifest.projectId,
              packageId: manifest.packageId,
              packageVersion: manifest.packageVersion,
              packageHash: manifest.packageHash,
              packageRoot: manifest.packageRoot,
              entrypoint: manifest.renderSettings.entrypoint,
              renderSettings: manifest.renderSettings,
              members: manifest.members.map((member) => ({ ...member, resolvedProjectPath: `/workspace/project/${member.path}` })),
              timelineIdentity: manifest.upstream.productionTimeline,
              storyboardIdentity: manifest.upstream.storyboardApproval,
              approvalId: packageApproval.approvalId
            }
          })
        },
        attemptRepository: createFixtureRenderAttemptRepository(),
        attemptScheduler: scheduler,
        toolAdapters: {
          hyperframes: { check: async () => ({ status: "available", availability: { tool: "hyperframes", status: "available", resolvedPath: "/repo/node_modules/hyperframes/dist/cli.js" } }) },
          browser: { check: async () => ({ status: "available", availability: { tool: "hyperframes-browser", status: "available" } }) },
          ffmpeg: { check: async () => ({ status: "available", availability: { tool: "ffmpeg", status: "available", resolvedPath: "ffmpeg" } }) },
          ffprobe: { check: async () => ({ status: "available", availability: { tool: "ffprobe", status: "available", resolvedPath: "ffprobe" } }) },
          disk: { check: async () => ({ status: "available", availability: { tool: "disk", status: "available", availableBytes: 20_000, requiredBytes: 10_000 } }) }
        },
        executionAdapters: {
          runtimeOwner: { ownerId: "runtime-test", processId: 123, claimedAt: renderFixtureNow, leaseUpdatedAt: renderFixtureNow },
          attemptWorkspace: { createAttemptWorkspace: async () => ({ attemptDirectory: "/workspace/project/artifacts/render/attempts/runtime-attempt-1", compositionDirectory: "/workspace/project/artifacts/render/attempts/runtime-attempt-1/workspace", temporaryVideoPath: "/workspace/project/artifacts/render/attempts/runtime-attempt-1/temporary/render.mp4" }) },
          commandExecutor: { run: async (command: { command: string; args: readonly string[]; cwd: string }) => { commands.push(command); return { exitCode: 0, stdout: "rendered", stderr: "" }; } },
          shutdown: async () => undefined
        },
        outputInspector: { inspect: async () => ({ status: "passed", sizeBytes: 4096, durationSeconds: 6.4 }) },
        outputPromoter: { promote: async (input: { completedAt: string; subtitleArtifactRefs: readonly string[] }) => ({ artifactId: "render-video-current", artifactRef: "artifacts/render/outputs/runtime-attempt-1.mp4", renderedAt: input.completedAt, sourceStoryboardVersion: 3, sourceStoryboardHash: "sha256:storyboard-v3", subtitleArtifactRefs: input.subtitleArtifactRefs }) },
        compositionWorkspace: { writeCompositionWorkspace: async () => { throw new Error("Frozen-package execution must not write a composition workspace."); } }
      }
    });

    await expect(runtime.renderer.startRender({ projectId: renderFixtureProjectId })).resolves.toMatchObject({
      status: "started",
      attempt: { status: "queued" }
    });
    await scheduler.drain();
    await expect(runtime.renderer.readStatus({ projectId: renderFixtureProjectId })).resolves.toMatchObject({
      status: "succeeded",
      attempt: { status: "succeeded" }
    });
    expect(commands).toEqual([expect.objectContaining({
      command: "/repo/node_modules/hyperframes/dist/cli.js",
      cwd: "/workspace/project/render-package",
      args: expect.arrayContaining(["render", "composition/index.html", "--output"])
    })]);
  });
});
