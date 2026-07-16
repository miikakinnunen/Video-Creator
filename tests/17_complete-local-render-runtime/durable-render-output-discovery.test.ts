/** Exercises restart-safe output discovery through the package root. */
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import {
  createDurableRenderOutputDiscovery,
  createProjectLocalRenderAttemptRepository,
  renderSrtSubtitleArtifactId,
  renderVideoArtifactId,
  renderVttSubtitleArtifactId,
  type ArtifactReference,
  type ProjectManifest,
  type RenderAttemptSummary,
  type RenderOutputSummary
} from "../../src/index.js";
import {
  createDurableRenderAttemptFixture,
  createPreviousSuccessfulRenderOutputFixture,
  renderRuntimeFixtureProjectId
} from "./fixtures/render-runtime-fixtures.js";

describe("durable successful-output discovery", () => {
  it("reconstructs registered output after restart and preserves it across a failed retry", async () => {
    const projectPath = await mkdtemp(join(tmpdir(), "video-creator-render-output-"));
    try {
      const repository = createRepository(projectPath);
      const output = createPreviousSuccessfulRenderOutputFixture() as unknown as RenderOutputSummary;
      const succeeded = createDurableRenderAttemptFixture("succeeded", {
        attemptId: "attempt-success",
        successfulOutputs: [output]
      }) as unknown as RenderAttemptSummary;
      const failed = createDurableRenderAttemptFixture("failed", {
        attemptId: "attempt-failed-retry"
      }) as unknown as RenderAttemptSummary;
      await repository.createAttempt({ projectId: renderRuntimeFixtureProjectId, attempt: succeeded });
      await repository.createAttempt({ projectId: renderRuntimeFixtureProjectId, attempt: failed });

      const restartedRepository = createRepository(projectPath);
      const discovery = createDurableRenderOutputDiscovery({
        attemptRepository: restartedRepository,
        workspace: workspaceReader(manifestWithOutput(output))
      });

      await expect(discovery.discoverOutputs({ projectId: renderRuntimeFixtureProjectId })).resolves.toMatchObject({
        status: "available",
        outputs: [{
          ...output,
          attemptId: "attempt-success",
          candidateClassification: "technical-render",
          qualityAssessment: { currency: "not-assessed", candidateClassification: "technical-render" }
        }],
        latestAttempt: failed
      });
    } finally {
      await rm(projectPath, { recursive: true, force: true });
    }
  });

  it("does not advertise unregistered attempt output evidence", async () => {
    const projectPath = await mkdtemp(join(tmpdir(), "video-creator-render-output-"));
    try {
      const repository = createRepository(projectPath);
      const output = createPreviousSuccessfulRenderOutputFixture() as unknown as RenderOutputSummary;
      const succeeded = createDurableRenderAttemptFixture("succeeded", {
        attemptId: "attempt-unregistered",
        successfulOutputs: [output]
      }) as unknown as RenderAttemptSummary;
      await repository.createAttempt({ projectId: renderRuntimeFixtureProjectId, attempt: succeeded });
      const discovery = createDurableRenderOutputDiscovery({
        attemptRepository: repository,
        workspace: workspaceReader(manifestWithOutput())
      });

      await expect(discovery.discoverOutputs({ projectId: renderRuntimeFixtureProjectId })).resolves.toEqual({
        status: "no-outputs-yet",
        outputs: [],
        latestAttempt: succeeded
      });
    } finally {
      await rm(projectPath, { recursive: true, force: true });
    }
  });
});

function createRepository(projectPath: string) {
  return createProjectLocalRenderAttemptRepository({
    projectLocator: { resolveProjectPath: async () => projectPath }
  });
}

function workspaceReader(manifest: ProjectManifest) {
  return {
    async loadProject() {
      return {
        status: "loaded" as const,
        snapshot: {
          projectPath: "/private/project/path",
          manifest,
          loadedVersion: { schemaVersion: 1, manifestVersion: manifest.manifestVersion, manifestHash: "sha256:manifest" },
          lastValidManifest: manifest
        }
      };
    }
  };
}

function manifestWithOutput(output?: RenderOutputSummary): ProjectManifest {
  const artifacts: Record<string, ArtifactReference> = {};
  if (output !== undefined) {
    artifacts[renderVideoArtifactId] = artifact(renderVideoArtifactId, output.artifactRef, "render-video");
    artifacts[renderSrtSubtitleArtifactId] = artifact(renderSrtSubtitleArtifactId, output.subtitleArtifactRefs[0]!, "subtitle-srt");
    artifacts[renderVttSubtitleArtifactId] = artifact(renderVttSubtitleArtifactId, output.subtitleArtifactRefs[1]!, "subtitle-vtt");
  }
  return {
    schemaVersion: 1,
    projectId: renderRuntimeFixtureProjectId,
    title: "Render runtime fixture",
    source: { kind: "topic", value: "fixture" },
    manifestVersion: 1,
    createdAt: "2026-07-16T08:00:00.000Z",
    updatedAt: "2026-07-16T09:00:00.000Z",
    stages: {},
    artifacts,
    approvals: {}
  };
}

function artifact(artifactId: string, path: string, type: string): ArtifactReference {
  return {
    artifactId,
    stageId: "outputs",
    path,
    type,
    version: 1,
    hash: "sha256:artifact",
    createdAt: "2026-07-16T08:45:00.000Z",
    updatedAt: "2026-07-16T08:45:00.000Z"
  };
}
