/**
 * Verifies local render execution through injected HyperFrames workspace and
 * command boundaries. These tests do not run the real CLI or inspect internal
 * filesystem layout beyond dependency calls made through the public service.
 */
import { describe, expect, it } from "vitest";

import { createStoryboardRendererService } from "../../src/render/storyboard-renderer-service.js";
import type {
  RenderCommandExecution,
  RenderCompositionWorkspaceWrite
} from "../../src/render/storyboard-renderer-service.js";
import { createStoryboardRendererDependenciesFixture, renderFixtureNow, renderFixtureProjectId } from "./fixtures/render-fixtures.js";

describe("renderer execution", () => {
  it("materializes a deterministic HyperFrames workspace and invokes render with a temporary output", async () => {
    const workspaceWrites: RenderCompositionWorkspaceWrite[] = [];
    const executions: RenderCommandExecution[] = [];
    const service = createStoryboardRendererService(
      createStoryboardRendererDependenciesFixture({
        compositionWorkspace: {
          async writeCompositionWorkspace(input) {
            workspaceWrites.push(input);
            return {
              entrypointPath: `${input.workspace.compositionDirectory}/index.html`,
              files: [
                `${input.workspace.compositionDirectory}/meta.json`,
                `${input.workspace.compositionDirectory}/index.html`
              ]
            };
          }
        },
        commandExecutor: {
          async run(input) {
            executions.push(input);
            return {
              exitCode: 0,
              stdout: "render ok",
              stderr: ""
            };
          }
        }
      })
    );

    await expect(service.startRender({ projectId: renderFixtureProjectId })).resolves.toEqual(
      expect.objectContaining({
        status: "started",
        attempt: expect.objectContaining({ status: "succeeded" })
      })
    );

    expect(workspaceWrites).toHaveLength(1);
    expect(workspaceWrites[0]).toEqual(
      expect.objectContaining({
        projectId: renderFixtureProjectId,
        attemptId: "render-attempt-1",
        workspace: expect.objectContaining({
          compositionDirectory: "artifacts/render/attempts/render-attempt-1/composition",
          temporaryVideoPath: "artifacts/render/attempts/render-attempt-1/output.tmp.mp4"
        }),
        plan: expect.objectContaining({
          items: expect.arrayContaining([
            expect.objectContaining({ kind: "intro" }),
            expect.objectContaining({ kind: "segment", sceneId: "scene-1" }),
            expect.objectContaining({ kind: "media", sceneId: "scene-1", assetId: "asset-bus-1" }),
            expect.objectContaining({
              kind: "generated-visual",
              sceneId: "scene-2",
              requirementId: "visual-scene-2",
              declarationId: "timeline-1",
              declarationHash: "sha256:timeline-1"
            }),
            expect.objectContaining({ kind: "subtitle", sceneId: "scene-2" }),
            expect.objectContaining({ kind: "outro" })
          ])
        })
      })
    );
    expect(executions).toEqual([
      {
        command: "hyperframes",
        args: ["render", "--output", "artifacts/render/attempts/render-attempt-1/output.tmp.mp4"],
        cwd: "artifacts/render/attempts/render-attempt-1/composition"
      }
    ]);
  });

  it("checks the temporary video output and preserves composition HyperFrames and FFmpeg logs", async () => {
    const checkedOutputs: string[] = [];
    const service = createStoryboardRendererService(
      createStoryboardRendererDependenciesFixture({
        commandExecutor: {
          async run() {
            return {
              exitCode: 0,
              stdout: "HyperFrames rendered 192 frames.",
              stderr: "HyperFrames warning: using default browser profile."
            };
          }
        },
        outputInspector: {
          async inspect(input) {
            checkedOutputs.push(input.temporaryVideoPath);
            return {
              status: "passed",
              sizeBytes: 4096,
              durationSeconds: 6.4
            };
          }
        }
      })
    );

    const started = await service.startRender({ projectId: renderFixtureProjectId });
    const logs = await service.readLogs({ projectId: renderFixtureProjectId });

    expect(started).toEqual(
      expect.objectContaining({
        status: "started",
        attempt: expect.objectContaining({ status: "succeeded", stage: "promotion" })
      })
    );
    expect(checkedOutputs).toEqual(["artifacts/render/attempts/render-attempt-1/output.tmp.mp4"]);
    expect(logs).toEqual({
      status: "available",
      attemptId: "render-attempt-1",
      entries: [
        expect.objectContaining({ stage: "composition", level: "info", message: expect.stringContaining("Wrote HyperFrames") }),
        expect.objectContaining({ stage: "hyperframes", level: "info", message: "HyperFrames rendered 192 frames." }),
        expect.objectContaining({
          stage: "hyperframes",
          level: "warning",
          message: "HyperFrames warning: using default browser profile."
        }),
        expect.objectContaining({ stage: "ffmpeg", level: "info", message: expect.stringContaining("4096 bytes") })
      ]
    });
  });

  it("promotes a successful render only after a non-empty temporary output passes integrity checks", async () => {
    const promotedTemporaryPaths: string[] = [];
    const service = createStoryboardRendererService(
      createStoryboardRendererDependenciesFixture({
        outputInspector: {
          async inspect(input) {
            return {
              status: "passed",
              sizeBytes: 8192,
              durationSeconds: 6.4
            };
          }
        },
        outputPromoter: {
          async promote(input) {
            promotedTemporaryPaths.push(input.workspace.temporaryVideoPath);
            return {
              artifactId: "render-video-current",
              artifactRef: "artifacts/render/outputs/current.mp4",
              renderedAt: input.completedAt,
              sourceStoryboardVersion: 3,
              sourceStoryboardHash: "sha256:storyboard-v3",
              subtitleArtifactRefs: input.subtitleArtifactRefs
            };
          }
        }
      })
    );

    const started = await service.startRender({ projectId: renderFixtureProjectId });
    const status = await service.readStatus({ projectId: renderFixtureProjectId });

    expect(promotedTemporaryPaths).toEqual(["artifacts/render/attempts/render-attempt-1/output.tmp.mp4"]);
    expect(started).toEqual(
      expect.objectContaining({
        status: "started",
        attempt: expect.objectContaining({ status: "succeeded", stage: "promotion" })
      })
    );
    expect(status.outputs).toEqual([
      {
        artifactId: "render-video-current",
        artifactRef: "artifacts/render/outputs/current.mp4",
        renderedAt: renderFixtureNow,
        sourceStoryboardVersion: 3,
        sourceStoryboardHash: "sha256:storyboard-v3",
        subtitleArtifactRefs: ["artifacts/narration/subtitles.srt", "artifacts/narration/subtitles.vtt"]
      }
    ]);
  });
});
