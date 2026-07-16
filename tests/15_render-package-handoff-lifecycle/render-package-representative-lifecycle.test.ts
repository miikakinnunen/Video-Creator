/** Proves the representative package composes across the public lifecycle boundaries. */
import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

import { describe, expect, it } from "vitest";

import {
  createNodeRenderPackageFileInspector,
  createApprovalWorkflowService,
  createRenderPackageInputReader,
  createRenderPackageMemberValidator,
  createRenderPackagePersistence,
  createRenderPackageService,
  createStoryboardRendererService,
  hashRenderPackageManifest,
  renderPackageArtifactId,
  runAgentHandoffCommand,
  serializeAgentHandoffArtifact,
  type AgentHandoffRequest,
  type AgentSkillHandoffDependencies,
  type ApprovalWorkflowService,
  type ApprovalWorkflowServiceDependencies,
  type RenderPackageApprovalReader,
  type RenderPackageManifest,
  type RenderPackageService,
  type RenderPackageUpstreamIdentities
} from "../../src/index.js";
import { hashManifest } from "../../src/schemas/manifest-serialization.js";
import { createValidManifestFixture } from "../01_project-workspace-manifest/fixtures/manifest-fixtures.js";
import {
  createAgentHandoffResultFixture,
  createAgentHandoffStatusFixture
} from "../05_agent-skill-handoff/fixtures/agent-handoff-fixtures.js";
import {
  createRenderProductionTimelineFixture,
  createStoryboardRendererDependenciesFixture,
  drainRenderer
} from "../10_storyboard-renderer-output/fixtures/render-fixtures.js";
import {
  createValidRenderPackageManifestFixture,
  representativePackageFiles,
  renderPackageFixtureNow,
  renderPackageReferenceInspectionFixtures
} from "./fixtures/render-package-fixtures.js";
import { createTempRenderPackageProject } from "./helpers/temp-render-package-project.js";

describe("representative render-package lifecycle", () => {
  it("preserves one approved identity through handoff, staleness, execution, retry, and failed-successor recovery", async () => {
    const project = await createTempRenderPackageProject();
    try {
      const manifest = currentManifest();
      const request = renderPackageRequest();
      await writeArtifact(project.projectPath, "render-package/manifest.json", `${JSON.stringify(manifest, null, 2)}\n`);
      await writeArtifact(project.projectPath, "agent-handoff/tasks/task-1/request.json", serializeAgentHandoffArtifact(request));
      await writeArtifact(
        project.projectPath,
        "agent-handoff/tasks/task-1/status.json",
        serializeAgentHandoffArtifact(createAgentHandoffStatusFixture({ taskKind: "render-package" }))
      );
      await writeArtifact(
        project.projectPath,
        "agent-handoff/tasks/task-1/result.json",
        serializeAgentHandoffArtifact(createAgentHandoffResultFixture({ taskKind: "render-package" }))
      );

      let currentUpstream = manifest.upstream;
      let approvalService: ApprovalWorkflowService | undefined;
      const packageService = createPackageService(
        project.projectPath,
        () => currentUpstream,
        approvalReader(() => approvalService)
      );
      approvalService = createApprovalService(project.projectPath, packageService);
      const imported = await runAgentHandoffCommand({
        command: "import-output",
        dependencies: createHandoffDependencies(project.projectPath, packageService),
        projectId: project.projectId,
        taskId: "task-1",
        outputRefs: ["render-package/manifest.json"]
      });

      expect(imported).toMatchObject({
        ok: true,
        data: {
          status: "imported",
          result: {
            renderPackage: {
              identity: { packageVersion: 1, packageHash: manifest.packageHash }
            }
          }
        }
      });
      await expect(packageService.readState({ projectId: project.projectId })).resolves.toMatchObject({
        status: "active",
        identity: { packageVersion: 1, packageHash: manifest.packageHash }
      });

      const approved = await approvalService.approve({
        projectId: project.projectId,
        stage: "render_package",
        artifactVersion: 1,
        artifactHash: manifest.packageHash,
        approver: "operator@example.com"
      });
      expect(approved).toMatchObject({
        status: "approved",
        approval: { artifactId: renderPackageArtifactId, artifactHash: manifest.packageHash }
      });

      const sourceBeforeRender = await readFile(
        join(project.projectPath, manifest.renderSettings.entrypoint),
        "utf8"
      );
      let attemptNumber = 0;
      const commands: unknown[] = [];
      const renderer = createStoryboardRendererService(createStoryboardRendererDependenciesFixture({
        createId: () => `representative-render-${++attemptNumber}`,
        timelineReader: { readTimeline: async () => currentTimeline(manifest) },
        packageReadinessReader: { checkReadiness: (input) => packageService.checkReadiness(input) },
        packageApprovalReader: { readApproval: (input) => approvalService!.readApproval(input) },
        executionInputReader: { resolveExecutionInput: (input) => packageService.resolveExecutionInput(input) },
        compositionWorkspace: {
          writeCompositionWorkspace: async () => {
            throw new Error("approved package execution must not author composition files");
          }
        },
        commandExecutor: {
          run: async (input) => {
            commands.push(input);
            return { exitCode: 0, stdout: "render ok", stderr: "" };
          }
        }
      }));

      await expect(renderer.readPreflight({ projectId: project.projectId })).resolves.toMatchObject({
        status: "ready",
        renderPackage: { packageHash: manifest.packageHash, approvalId: "approval-render-package-1" }
      });
      await expect(renderer.startRender({ projectId: project.projectId })).resolves.toMatchObject({
        status: "started",
        attempt: { status: "queued", attemptId: "representative-render-1", renderPackage: { packageHash: manifest.packageHash } }
      });
      await drainRenderer(renderer.dependencies);
      await expect(renderer.startRender({ projectId: project.projectId })).resolves.toMatchObject({
        status: "started",
        attempt: { status: "queued", attemptId: "representative-render-2", renderPackage: { packageHash: manifest.packageHash } }
      });
      await drainRenderer(renderer.dependencies);
      expect(commands).toHaveLength(2);
      await expect(readFile(join(project.projectPath, manifest.renderSettings.entrypoint), "utf8")).resolves.toBe(sourceBeforeRender);

      currentUpstream = {
        ...currentUpstream,
        productionTimeline: {
          ...currentUpstream.productionTimeline,
          artifactHash: `sha256:${"9".repeat(64)}`
        }
      };
      await expect(packageService.checkReadiness({ projectId: project.projectId })).resolves.toMatchObject({
        status: "stale",
        issues: [{ code: "stale-upstream-input", upstream: "productionTimeline" }]
      });
      await expect(approvalService.readApproval({ projectId: project.projectId, stage: "render_package" })).resolves.toMatchObject({
        status: "stale"
      });
      await expect(renderer.readPreflight({ projectId: project.projectId })).resolves.toMatchObject({
        status: "blocked",
        blockingIssues: expect.arrayContaining([
          expect.objectContaining({ code: "stale-render-package-upstream", upstream: "productionTimeline" })
        ])
      });
      currentUpstream = manifest.upstream;

      await writeFile(join(project.projectPath, manifest.renderSettings.entrypoint), "externally changed composition\n", "utf8");
      await expect(packageService.checkReadiness({ projectId: project.projectId })).resolves.toMatchObject({
        status: "blocked",
        issues: expect.arrayContaining([expect.objectContaining({ code: "changed-member-hash", memberPath: manifest.renderSettings.entrypoint })])
      });

      const successorDraft: RenderPackageManifest = {
        ...manifest,
        packageVersion: 2,
        warnings: [...manifest.warnings, { code: "successor", severity: "info", message: "Candidate successor" }]
      };
      const successor = { ...successorDraft, packageHash: hashRenderPackageManifest(successorDraft) };
      await writeFile(join(project.projectPath, "render-package/manifest.json"), `${JSON.stringify(successor, null, 2)}\n`, "utf8");
      const rejectedSuccessor = await runAgentHandoffCommand({
        command: "import-output",
        dependencies: createHandoffDependencies(project.projectPath, packageService),
        projectId: project.projectId,
        taskId: "task-1",
        outputRefs: ["render-package/manifest.json"]
      });
      expect(rejectedSuccessor).toMatchObject({
        ok: true,
        data: { status: "invalid", issues: expect.arrayContaining([expect.objectContaining({ code: "changed-member-hash" })]) }
      });
      await expect(packageService.readState({ projectId: project.projectId })).resolves.toMatchObject({
        status: "active",
        identity: { packageVersion: 1, packageHash: manifest.packageHash }
      });
      const handoffResult = await runAgentHandoffCommand({
        command: "read-result",
        dependencies: createHandoffDependencies(project.projectPath, packageService),
        projectId: project.projectId,
        taskId: "task-1"
      });
      expect(handoffResult).toMatchObject({
        data: { status: "read", result: { renderPackage: { identity: { packageVersion: 1, packageHash: manifest.packageHash } } } }
      });

      await writeFile(
        join(project.projectPath, manifest.renderSettings.entrypoint),
        representativePackageFiles[manifest.renderSettings.entrypoint as keyof typeof representativePackageFiles],
        "utf8"
      );
      await writeFile(join(project.projectPath, "render-package/manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
      await expect(packageService.checkReadiness({ projectId: project.projectId })).resolves.toMatchObject({ status: "ready" });
      await expect(approvalService.readApproval({ projectId: project.projectId, stage: "render_package" })).resolves.toMatchObject({ status: "current" });
    } finally {
      await project.cleanup();
    }
  });
});

function currentManifest(): RenderPackageManifest {
  const fixture = createValidRenderPackageManifestFixture() as unknown as RenderPackageManifest;
  return { ...fixture, packageHash: hashRenderPackageManifest(fixture) };
}

function createPackageService(
  projectPath: string,
  currentUpstream: () => RenderPackageUpstreamIdentities,
  packageApprovalReader: RenderPackageApprovalReader
) {
  const projectLocator = { resolve: async () => ({ status: "ready" as const, projectPath }) };
  const memberValidator = createRenderPackageMemberValidator({
    fileInspector: createNodeRenderPackageFileInspector(),
    referenceInspector: {
      inspectReferences: async (member) => ({ ...renderPackageReferenceInspectionFixtures.contained, sourcePath: member.path })
    }
  });
  const persistence = createRenderPackagePersistence({
    now: () => renderPackageFixtureNow,
    createAttemptId: () => "representative-import-1",
    projectLocator,
    memberValidator,
    registry: { registerActive: async () => undefined, restoreActive: async () => undefined }
  });
  return createRenderPackageService({
    projectLocator,
    persistence,
    inputReader: createRenderPackageInputReader({
      upstreamReader: { readCurrent: async () => ({ status: "current", identities: currentUpstream() }) },
      memberValidator
    }),
    approvalReader: packageApprovalReader
  });
}

function approvalReader(readService: () => ApprovalWorkflowService | undefined): RenderPackageApprovalReader {
  return {
    readCurrent: async ({ projectId }) => {
      const service = readService();
      if (service === undefined) return { status: "missing" };
      const result = await service.readApproval({ projectId, stage: "render_package" });
      if (result.status !== "current") {
        return {
          status: result.status === "dependency-failed" || result.status === "dependency-missing" || result.status === "not-found"
            ? "missing"
            : result.status
        };
      }
      return {
        status: "current",
        approvalId: result.approval.approvalId,
        packageVersion: result.approval.artifactVersion,
        packageHash: result.approval.artifactHash
      };
    }
  };
}

function createApprovalService(projectPath: string, packageService: RenderPackageService): ApprovalWorkflowService {
  const workspaceManifest = createValidManifestFixture({ projectId: "project-render-package-test" });
  const dependencies: ApprovalWorkflowServiceDependencies = {
    createId: () => "approval-render-package-1",
    now: () => renderPackageFixtureNow,
    workspace: {
      capability: "project-workspace-manifest",
      loadProject: async () => ({
        status: "loaded",
        snapshot: {
          projectPath,
          manifest: workspaceManifest,
          loadedVersion: { schemaVersion: 1, manifestHash: hashManifest(workspaceManifest) },
          lastValidManifest: workspaceManifest
        }
      }),
      registerApproval: async (input) => ({
        status: "registered",
        approval: {
          approvalId: input.approvalId,
          stageId: input.stageId,
          artifactId: input.artifactId,
          artifactVersion: input.artifactVersion!,
          artifactHash: input.artifactHash,
          approver: input.approver,
          approvedAt: renderPackageFixtureNow
        },
        manifest: workspaceManifest
      })
    },
    artifactMetadataReader: {
      readApprovalMetadata: async () => ({ status: "unavailable", stage: "storyboard", reason: "not-found" })
    },
    artifactReadinessReader: {
      readReadiness: async () => ({ status: "ready", issues: [], unresolvedBlockingFlags: [] })
    },
    renderPackageMetadataReader: { readApprovalMetadata: (input) => packageService.readApprovalMetadata(input) }
  };
  return createApprovalWorkflowService(dependencies);
}

function currentTimeline(manifest: RenderPackageManifest) {
  const timeline = createRenderProductionTimelineFixture();
  return {
    status: "ready" as const,
    timeline: {
      ...timeline,
      projectId: manifest.projectId,
      spans: [{ ...timeline.spans[0], endSeconds: manifest.renderSettings.durationMs / 1000 }],
      coverage: {
        ...timeline.coverage,
        sceneCount: 1,
        spokenDurationSeconds: manifest.renderSettings.durationMs / 1000,
        totalDurationSeconds: manifest.renderSettings.durationMs / 1000
      },
      version: {
        ...timeline.version!,
        version: manifest.upstream.productionTimeline.artifactVersion,
        hash: manifest.upstream.productionTimeline.artifactHash
      }
    },
    artifactRef: "artifacts/production-timeline/active.json" as const,
    summary: {
      ...timeline.coverage,
      sceneCount: 1,
      spokenDurationSeconds: manifest.renderSettings.durationMs / 1000,
      totalDurationSeconds: manifest.renderSettings.durationMs / 1000
    },
    issues: [] as const
  };
}

function createHandoffDependencies(
  projectPath: string,
  renderPackageService: ReturnType<typeof createPackageService>
): AgentSkillHandoffDependencies {
  const workspaceManifest = createValidManifestFixture();
  return {
    createId: () => "unused",
    now: () => renderPackageFixtureNow,
    workspace: {
      capability: "project-workspace-manifest",
      loadProject: async () => ({
        status: "loaded",
        snapshot: {
          projectPath,
          manifest: workspaceManifest,
          loadedVersion: {
            schemaVersion: workspaceManifest.schemaVersion,
            manifestHash: hashManifest(workspaceManifest)
          },
          lastValidManifest: workspaceManifest
        }
      })
    },
    fileReferences: {
      exists: async ({ path }) => access(join(projectPath, path)).then(() => true, () => false)
    },
    renderPackageService
  };
}

function renderPackageRequest(): AgentHandoffRequest {
  return {
    schemaVersion: 1,
    taskId: "task-1",
    taskKind: "render-package",
    targetSkill: "codex",
    expectedInputs: [],
    expectedOutputs: [{
      outputId: "render-package-manifest",
      type: "structured-json",
      path: "render-package/manifest.json",
      schemaId: "video-render-package.v1"
    }],
    projectArtifacts: [],
    createdAt: renderPackageFixtureNow,
    updatedAt: renderPackageFixtureNow,
    statusRef: "agent-handoff/tasks/task-1/status.json"
  };
}

async function writeArtifact(projectPath: string, path: string, content: string): Promise<void> {
  const destination = join(projectPath, path);
  await mkdir(dirname(destination), { recursive: true });
  await writeFile(destination, content, "utf8");
}
