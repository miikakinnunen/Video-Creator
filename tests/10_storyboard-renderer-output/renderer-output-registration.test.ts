/**
 * Verifies successful render output registration through the renderer service
 * public boundary. These tests observe workspace manifest calls without
 * depending on internal render attempt directories.
 */
import { describe, expect, it } from "vitest";

import { createStoryboardRendererService } from "../../src/render/storyboard-renderer-service.js";
import type { ProjectManifest } from "../../src/schemas/manifest.js";
import type { RegisterArtifactInput, UpdateStageStatusInput } from "../../src/workspace/workspace-service.js";
import { createStoryboardRendererDependenciesFixture, renderFixtureNow, renderFixtureProjectId } from "./fixtures/render-fixtures.js";

describe("renderer output registration", () => {
  it("registers video SRT and VTT artifacts with render metadata and marks render completed after success", async () => {
    const registeredArtifacts: RegisterArtifactInput[] = [];
    const stageUpdates: UpdateStageStatusInput[] = [];
    const service = createStoryboardRendererService(
      createStoryboardRendererDependenciesFixture({
        workspace: {
          capability: "project-workspace-manifest",
          async registerArtifact(input) {
            registeredArtifacts.push(input);
            return {
              status: "registered",
              artifact: {
                artifactId: input.artifactId,
                stageId: input.stageId,
                path: input.path,
                type: input.type,
                version: 1,
                hash: `sha256:${input.artifactId}`,
                createdAt: renderFixtureNow,
                updatedAt: renderFixtureNow
              },
              manifest: createManifestSnapshot()
            };
          },
          async updateStageStatus(input) {
            stageUpdates.push(input);
            return {
              status: "updated",
              manifest: createManifestSnapshot()
            };
          }
        }
      })
    );

    const started = await service.startRender({ projectId: renderFixtureProjectId });
    const status = await service.readStatus({ projectId: renderFixtureProjectId });

    expect(started).toEqual(expect.objectContaining({ attempt: expect.objectContaining({ status: "succeeded" }) }));
    expect(registeredArtifacts).toEqual([
      {
        projectId: renderFixtureProjectId,
        stageId: "outputs",
        artifactId: "render-video-current",
        path: "artifacts/render/outputs/current.mp4",
        type: "render-video"
      },
      {
        projectId: renderFixtureProjectId,
        stageId: "outputs",
        artifactId: "render-subtitles-srt",
        path: "artifacts/narration/subtitles.srt",
        type: "subtitle-srt"
      },
      {
        projectId: renderFixtureProjectId,
        stageId: "outputs",
        artifactId: "render-subtitles-vtt",
        path: "artifacts/narration/subtitles.vtt",
        type: "subtitle-vtt"
      }
    ]);
    expect(stageUpdates).toEqual([
      expect.objectContaining({ projectId: renderFixtureProjectId, stageId: "render", status: "in-progress" }),
      expect.objectContaining({ projectId: renderFixtureProjectId, stageId: "render", status: "completed" })
    ]);
    expect(status.outputs[0]).toEqual(
      expect.objectContaining({
        renderedAt: renderFixtureNow,
        sourceStoryboardVersion: 3,
        sourceStoryboardHash: "sha256:storyboard-v3",
        subtitleArtifactRefs: ["artifacts/narration/subtitles.srt", "artifacts/narration/subtitles.vtt"]
      })
    );
  });
});

function createManifestSnapshot(): ProjectManifest {
  return {
    schemaVersion: 1,
    projectId: renderFixtureProjectId,
    title: "Render output registration",
    source: { kind: "topic" as const, value: "Render output registration" },
    manifestVersion: 1,
    createdAt: renderFixtureNow,
    updatedAt: renderFixtureNow,
    stages: {},
    artifacts: {},
    approvals: {}
  };
}
