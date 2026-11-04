import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

import { describe, expect, it } from "vitest";

import { createLocalShellServerDependencies } from "../../src/backend/start.js";
import { createLocalShellServer } from "../../src/backend/server.js";
import type { RenderToolCheckResult } from "../../src/index.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";
import {
  createDrainableRenderAttemptScheduler,
  createFakeRenderApprovalReader,
  createFakeRenderAssetUsageReader,
  createFakeRenderAssetWarningReader,
  createFakeRenderMaterializationReader,
  createFakeRenderProductionTimelineReader,
  createFakeRenderStoryboardReader,
  createRenderToolCheckResultFixture,
  createRendererPackageApprovalFixture,
  createRendererPackageManifestFixture,
  createUnavailableRenderToolCheckResultFixture,
  renderFixtureNow,
  renderFixtureProjectId
} from "../10_storyboard-renderer-output/fixtures/render-fixtures.js";

describe("default backend render runtime", () => {
  it("serves real preflight, asynchronous durable state/logs, and actionable missing-tool state", async () => {
    const workspaceRoot = await createTempWorkspace();
    try {
      const manifest = createRendererPackageManifestFixture();
      const approval = createRendererPackageApprovalFixture();
      const scheduler = createDrainableRenderAttemptScheduler();
      let projectPath = "";
      let hyperframes: RenderToolCheckResult = createRenderToolCheckResultFixture("hyperframes", {
        resolvedPath: "/repo/node_modules/hyperframes/dist/cli.js"
      });
      const packageMembers = manifest.members.map((member) => ({
        ...member,
        resolvedProjectPath: `/workspace/project/${member.path}`
      }));
      const packageAdapters = {
        packageReadinessReader: {
          checkReadiness: async () => ({
            status: "ready" as const,
            identity: {
              projectId: manifest.projectId,
              packageId: manifest.packageId,
              packageVersion: manifest.packageVersion,
              packageHash: manifest.packageHash
            },
            manifest,
            members: packageMembers,
            warnings: manifest.warnings,
            issues: [] as const
          })
        },
        packageApprovalReader: {
          readApproval: async () => ({ status: "current" as const, approval })
        },
        executionInputReader: {
          resolveExecutionInput: async () => ({
            status: "ready" as const,
            input: {
              projectId: manifest.projectId,
              packageId: manifest.packageId,
              packageVersion: manifest.packageVersion,
              packageHash: manifest.packageHash,
              packageRoot: `${projectPath}/render-package`,
              entrypoint: "composition/index.html",
              renderSettings: manifest.renderSettings,
              members: packageMembers,
              timelineIdentity: manifest.upstream.productionTimeline,
              storyboardIdentity: manifest.upstream.storyboardApproval,
              approvalId: approval.approvalId
            }
          })
        }
      };
      const idSequence = [renderFixtureProjectId, "backend-render-attempt-1"];
      const dependencies = createLocalShellServerDependencies({
        workspaceRoot: workspaceRoot.rootPath,
        repositoryRoot: "/repo",
        environment: {},
        now: () => renderFixtureNow,
        createId: () => idSequence.shift() ?? "backend-render-id",
        renderRuntimeOverrides: {
          // These virtual package/domain readers intentionally run in process.
          inspectionExecutor: null,
          // Package readers below expose virtual source paths; the real adapter
          // is covered by the filesystem and production browser acceptance tests.
          packageExecution: { prepare: async ({ package: input }) => ({ cwd: input.packageRoot, entrypoint: input.entrypoint,
            diagnosticsPath: "/virtual/package-execution.json", cleanup: async () => undefined }) },
          packages: {
            readApprovalMetadata: async () => ({
              status: "ready",
              metadata: {
                artifactId: "render-package-manifest",
                packageVersion: manifest.packageVersion,
                packageHash: manifest.packageHash
              }
            })
          } as never,
          packageAdapters,
          attemptScheduler: scheduler,
          storyboardReader: createFakeRenderStoryboardReader(),
          timelineReader: createFakeRenderProductionTimelineReader(),
          approvalReader: createFakeRenderApprovalReader(),
          materializationReader: createFakeRenderMaterializationReader(),
          assetUsageReader: createFakeRenderAssetUsageReader(),
          assetWarningReader: createFakeRenderAssetWarningReader(),
          toolAdapters: {
            hyperframes: { check: async () => hyperframes },
            browser: { check: async () => createRenderToolCheckResultFixture("hyperframes-browser") },
            ffmpeg: { check: async () => createRenderToolCheckResultFixture("ffmpeg", { resolvedPath: "ffmpeg" }) },
            ffprobe: { check: async () => createRenderToolCheckResultFixture("ffprobe", { resolvedPath: "ffprobe" }) },
            disk: { check: async () => createRenderToolCheckResultFixture("disk", { availableBytes: 20_000, requiredBytes: 10_000 }) }
          },
          executionAdapters: {
            runtimeOwner: { ownerId: "backend-render-runtime", processId: 123, claimedAt: renderFixtureNow, leaseUpdatedAt: renderFixtureNow },
            attemptWorkspace: {
              async createAttemptWorkspace(input) {
                const attemptDirectory = `${projectPath}/artifacts/render/attempts/${input.attemptId}`;
                await mkdir(`${attemptDirectory}/temporary`, { recursive: true });
                return {
                  attemptDirectory,
                  compositionDirectory: `${attemptDirectory}/workspace`,
                  temporaryVideoPath: `${attemptDirectory}/temporary/render.mp4`
                };
              }
            },
            commandExecutor: { run: async () => ({ exitCode: 0, stdout: "render complete", stderr: "" }) },
            shutdown: async () => undefined
          },
          outputInspector: { inspect: async () => ({ status: "passed", sizeBytes: 4096, durationSeconds: 6.4 }) },
          outputPromoter: {
            async promote(input) {
              const artifactRef = `artifacts/render/outputs/${input.attemptId}.mp4`;
              await mkdir(dirname(join(projectPath, artifactRef)), { recursive: true });
              await writeFile(join(projectPath, artifactRef), "verified-render-output");
              return {
                artifactId: "render-video-current",
                artifactRef,
                renderedAt: input.completedAt,
                sourceStoryboardVersion: 3,
                sourceStoryboardHash: "sha256:storyboard-v3",
                subtitleArtifactRefs: input.subtitleArtifactRefs
              };
            }
          },
          compositionWorkspace: { writeCompositionWorkspace: async () => { throw new Error("Package execution cannot author a composition."); } }
        }
      });
      const project = await dependencies.workspace.createProject?.({ source: { kind: "topic", value: "runtime integration" } });
      if (project === undefined) throw new Error("Expected production workspace project creation.");
      projectPath = project.projectPath;
      await mkdir(join(projectPath, "render-package/captions"), { recursive: true });
      await writeFile(join(projectPath, "render-package/captions/en.vtt"), "WEBVTT\n");
      const server = createLocalShellServer(dependencies);

      const preflight = await server.inject({ method: "GET", url: `/api/projects/${project.projectId}/render/preflight` });
      expect(preflight.statusCode).toBe(200);
      expect(preflight.json()).toMatchObject({ status: "ready", renderPackage: { packageHash: manifest.packageHash } });

      const started = await server.inject({ method: "POST", url: `/api/projects/${project.projectId}/render/start` });
      expect(started.statusCode).toBe(200);
      expect(started.json()).toMatchObject({ status: "started", attempt: { status: "queued" } });
      await scheduler.drain();

      const status = await server.inject({ method: "GET", url: `/api/projects/${project.projectId}/render/status` });
      const logs = await server.inject({ method: "GET", url: `/api/projects/${project.projectId}/render/logs` });
      const statusPayload = status.json();
      if (statusPayload.status !== "succeeded") throw new Error(JSON.stringify(statusPayload));
      expect(statusPayload).toMatchObject({ status: "succeeded", attempt: { status: "succeeded" } });
      expect(logs.json()).toMatchObject({
        status: "available",
        entries: expect.arrayContaining([{ stage: "rendering", message: "render complete", level: "info", timestamp: renderFixtureNow }])
      });

      hyperframes = createUnavailableRenderToolCheckResultFixture("hyperframes", {
        message: "Repository HyperFrames is unavailable. Run npm install in the Video Creator repository and retry."
      });
      const blocked = await server.inject({ method: "GET", url: `/api/projects/${project.projectId}/render/preflight` });
      expect(blocked.statusCode).toBe(200);
      expect(blocked.json()).toMatchObject({
        status: "blocked",
        blockingIssues: [expect.objectContaining({ code: "tool-unavailable", message: expect.stringContaining("npm install") })]
      });
    } finally {
      await workspaceRoot.cleanup();
    }
  });
});
