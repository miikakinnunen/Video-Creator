/**
 * Verifies renderer output discovery through the public service boundary. These
 * tests protect stable output summaries and retry history without exposing
 * internal render attempt paths.
 */
import { describe, expect, it } from "vitest";

import { createStoryboardRendererService } from "../../src/render/storyboard-renderer-service.js";
import {
  createStoryboardRendererDependenciesFixture,
  drainRenderer,
  renderFixtureProjectId
} from "./fixtures/render-fixtures.js";

describe("renderer output discovery", () => {
  it("reports no outputs yet before a successful render", async () => {
    const service = createStoryboardRendererService(createStoryboardRendererDependenciesFixture());

    await expect(service.discoverOutputs({ projectId: renderFixtureProjectId })).resolves.toEqual({
      status: "no-outputs-yet",
      outputs: []
    });
  });

  it("discovers the current successful output after render promotion", async () => {
    const service = createStoryboardRendererService(createStoryboardRendererDependenciesFixture());

    await service.startRender({ projectId: renderFixtureProjectId });
    await drainRenderer(service.dependencies);

    await expect(service.discoverOutputs({ projectId: renderFixtureProjectId })).resolves.toEqual({
      status: "available",
      outputs: [
        expect.objectContaining({
          artifactId: "render-video-current",
          artifactRef: "artifacts/render/outputs/current.mp4",
          sourceStoryboardVersion: 3,
          sourceStoryboardHash: "sha256:storyboard-v3",
          subtitleArtifactRefs: ["render-package/captions/en.vtt"]
        })
      ]
    });
  });

  it("keeps the previous successful output discoverable after a failed retry", async () => {
    let runCount = 0;
    let nextId = 1;
    const service = createStoryboardRendererService(
      createStoryboardRendererDependenciesFixture({
        createId: () => `render-attempt-${nextId++}`,
        commandExecutor: {
          async run() {
            runCount += 1;
            return runCount === 1
              ? { exitCode: 0, stdout: "render ok", stderr: "" }
              : { exitCode: 1, stdout: "", stderr: "retry failed" };
          }
        }
      })
    );

    await service.startRender({ projectId: renderFixtureProjectId });
    await drainRenderer(service.dependencies);
    await service.startRender({ projectId: renderFixtureProjectId });
    await drainRenderer(service.dependencies);

    await expect(service.discoverOutputs({ projectId: renderFixtureProjectId })).resolves.toEqual({
      status: "available",
      outputs: [expect.objectContaining({ artifactId: "render-video-current" })],
      latestAttempt: expect.objectContaining({
        attemptId: "render-attempt-2",
        status: "failed",
        stage: "rendering"
      })
    });
  });

  it("returns stable status outputs package evidence and logs without internal attempt paths", async () => {
    const service = createStoryboardRendererService(createStoryboardRendererDependenciesFixture());

    await service.startRender({ projectId: renderFixtureProjectId });
    await drainRenderer(service.dependencies);
    const status = await service.readStatus({ projectId: renderFixtureProjectId });
    const logs = await service.readLogs({ projectId: renderFixtureProjectId });

    expect(status).toEqual(
      expect.objectContaining({
        status: "succeeded",
        warnings: [],
        attempt: expect.objectContaining({
          attemptId: "render-attempt-1",
          status: "succeeded",
          renderPackage: expect.objectContaining({ packageId: "render-package-main", approvalId: "render-package-approval-1" })
        }),
        outputs: [expect.objectContaining({ artifactRef: "artifacts/render/outputs/current.mp4" })]
      })
    );
    expect(JSON.stringify(status)).not.toContain("attempts/render-attempt-1");
    expect(logs.entries).toEqual(expect.arrayContaining([expect.objectContaining({ stage: "rendering" })]));
  });
});
