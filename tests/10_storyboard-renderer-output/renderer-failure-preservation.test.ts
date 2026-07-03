/**
 * Verifies failed render-attempt preservation through the public renderer
 * service. These tests keep failure evidence behind logs and stable status
 * results without exposing internal attempt file paths to callers.
 */
import { describe, expect, it } from "vitest";

import { createStoryboardRendererService } from "../../src/render/storyboard-renderer-service.js";
import { createStoryboardRendererDependenciesFixture, renderFixtureProjectId } from "./fixtures/render-fixtures.js";

describe("renderer failure preservation", () => {
  it("records composition generation failures as failed attempts with preserved logs", async () => {
    const service = createStoryboardRendererService(
      createStoryboardRendererDependenciesFixture({
        compositionWorkspace: {
          async writeCompositionWorkspace() {
            throw new Error("composition template write failed");
          }
        }
      })
    );

    const started = await service.startRender({ projectId: renderFixtureProjectId });
    const status = await service.readStatus({ projectId: renderFixtureProjectId });
    const logs = await service.readLogs({ projectId: renderFixtureProjectId });

    expect(started).toEqual(
      expect.objectContaining({
        status: "started",
        attempt: expect.objectContaining({ status: "failed", stage: "composition" })
      })
    );
    expect(status).toEqual(
      expect.objectContaining({
        status: "failed",
        blockingIssues: [expect.objectContaining({ code: "composition-failed" })],
        outputs: []
      })
    );
    expect(logs).toEqual(
      expect.objectContaining({
        status: "available",
        entries: [expect.objectContaining({ stage: "composition", level: "error", message: "composition template write failed" })]
      })
    );
  });

  it("preserves the previous successful output and failed retry logs when HyperFrames render fails", async () => {
    let runCount = 0;
    let nextId = 1;
    const service = createStoryboardRendererService(
      createStoryboardRendererDependenciesFixture({
        createId: () => `render-attempt-${nextId++}`,
        commandExecutor: {
          async run() {
            runCount += 1;
            return runCount === 1
              ? {
                  exitCode: 0,
                  stdout: "first render ok",
                  stderr: ""
                }
              : {
                  exitCode: 1,
                  stdout: "",
                  stderr: "HyperFrames render failed"
                };
          }
        }
      })
    );

    const success = await service.startRender({ projectId: renderFixtureProjectId });
    const failedRetry = await service.startRender({ projectId: renderFixtureProjectId });
    const status = await service.readStatus({ projectId: renderFixtureProjectId });
    const logs = await service.readLogs({ projectId: renderFixtureProjectId });

    expect(success).toEqual(expect.objectContaining({ attempt: expect.objectContaining({ status: "succeeded" }) }));
    expect(failedRetry).toEqual(
      expect.objectContaining({
        status: "started",
        attempt: expect.objectContaining({ attemptId: "render-attempt-2", status: "failed", stage: "hyperframes" })
      })
    );
    expect(status.outputs).toEqual([
      expect.objectContaining({
        artifactId: "render-video-current",
        artifactRef: "artifacts/render/outputs/current.mp4"
      })
    ]);
    expect(status.blockingIssues).toEqual([expect.objectContaining({ code: "hyperframes-render-failed" })]);
    expect(logs).toEqual(
      expect.objectContaining({
        attemptId: "render-attempt-2",
        entries: expect.arrayContaining([
          expect.objectContaining({ stage: "hyperframes", level: "error", message: "HyperFrames render failed" })
        ])
      })
    );
  });

  it("fails integrity checks without promoting empty or rejected temporary outputs", async () => {
    const service = createStoryboardRendererService(
      createStoryboardRendererDependenciesFixture({
        outputInspector: {
          async inspect() {
            return {
              status: "passed",
              sizeBytes: 0
            };
          }
        },
        outputPromoter: {
          async promote() {
            throw new Error("empty outputs must not be promoted");
          }
        }
      })
    );

    const started = await service.startRender({ projectId: renderFixtureProjectId });
    const status = await service.readStatus({ projectId: renderFixtureProjectId });

    expect(started).toEqual(
      expect.objectContaining({
        attempt: expect.objectContaining({ status: "failed", stage: "ffmpeg" })
      })
    );
    expect(status).toEqual(
      expect.objectContaining({
        status: "failed",
        blockingIssues: [expect.objectContaining({ code: "output-integrity-failed" })],
        outputs: []
      })
    );
  });
});
