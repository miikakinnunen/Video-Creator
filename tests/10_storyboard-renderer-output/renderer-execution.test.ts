/**
 * Verifies local render execution through injected HyperFrames workspace and
 * command boundaries. These tests do not run the real CLI or inspect internal
 * filesystem layout beyond dependency calls made through the public service.
 */
import { describe, expect, it } from "vitest";

import { createStoryboardRendererService } from "../../src/render/storyboard-renderer-service.js";
import type { RenderCommandExecution } from "../../src/render/storyboard-renderer-service.js";
import { createStoryboardRendererDependenciesFixture, drainRenderer, renderFixtureNow, renderFixtureProjectId } from "./fixtures/render-fixtures.js";

describe("renderer execution", () => {
  it("invokes the frozen package entrypoint without materializing a composition workspace", async () => {
    let workspaceWrites = 0;
    const executions: RenderCommandExecution[] = [];
    const service = createStoryboardRendererService(
      createStoryboardRendererDependenciesFixture({
        compositionWorkspace: {
          async writeCompositionWorkspace(input) {
            workspaceWrites += 1;
            throw new Error(`legacy composition authoring must be unreachable for ${input.attemptId}`);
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
        attempt: expect.objectContaining({ status: "queued" })
      })
    );
    await drainRenderer(service.dependencies);

    expect(workspaceWrites).toBe(0);
    expect(executions).toEqual([
      {
        command: "hyperframes",
        args: [
          "render",
          "render-package/composition/index.html",
          "--output",
          "artifacts/render/attempts/render-attempt-1/output.tmp.mp4",
          "--width",
          "1920",
          "--height",
          "1080",
          "--fps",
          "30",
          "--duration-ms",
          "6400"
        ],
        cwd: "render-package"
      }
    ]);
  });

  it("checks the temporary video output and preserves HyperFrames and FFmpeg logs", async () => {
    const checkedOutputs: Array<{ readonly path: string; readonly toleranceSeconds: number; readonly fps?: number }> = [];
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
            checkedOutputs.push({ path: input.temporaryVideoPath, toleranceSeconds: input.toleranceSeconds, fps: input.fps });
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
    await drainRenderer(service.dependencies);
    const status = await service.readStatus({ projectId: renderFixtureProjectId });
    const logs = await service.readLogs({ projectId: renderFixtureProjectId });

    expect(started).toEqual(
      expect.objectContaining({
        status: "started",
        attempt: expect.objectContaining({ status: "queued" })
      })
    );
    expect(status).toEqual(expect.objectContaining({ status: "succeeded" }));
    expect(checkedOutputs).toEqual([{
      path: "artifacts/render/attempts/render-attempt-1/output.tmp.mp4",
      fps: 30,
      toleranceSeconds: 1 / 30
    }]);
    expect(logs).toEqual({
      status: "available",
      attemptId: "render-attempt-1",
      entries: expect.arrayContaining([
        expect.objectContaining({ stage: "rendering", level: "info", message: "HyperFrames rendered 192 frames." }),
        expect.objectContaining({
          stage: "rendering",
          level: "warning",
          message: "HyperFrames warning: using default browser profile."
        }),
        expect.objectContaining({ stage: "inspecting", level: "info", message: expect.stringContaining("4096 bytes") })
      ])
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
    await drainRenderer(service.dependencies);
    const status = await service.readStatus({ projectId: renderFixtureProjectId });

    expect(promotedTemporaryPaths).toEqual(["artifacts/render/attempts/render-attempt-1/output.tmp.mp4"]);
    expect(started).toEqual(
      expect.objectContaining({
        status: "started",
        attempt: expect.objectContaining({ status: "queued" })
      })
    );
    expect(status.outputs).toEqual([
      {
        artifactId: "render-video-current",
        artifactRef: "artifacts/render/outputs/current.mp4",
        renderedAt: renderFixtureNow,
        sourceStoryboardVersion: 3,
        sourceStoryboardHash: "sha256:storyboard-v3",
        subtitleArtifactRefs: ["render-package/captions/en.vtt"]
      }
    ]);
  });
});
