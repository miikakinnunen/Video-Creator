/** Verifies the package-bound renderer preflight while retaining timeline and tool checks. */
import { describe, expect, it } from "vitest";

import { createStoryboardRendererService } from "../../src/render/storyboard-renderer-service.js";
import {
  createFakeRenderProductionTimelineReader,
  createFakeRenderToolChecker,
  createRenderProductionTimelineFixture,
  createStoryboardRendererDependenciesFixture,
  createUnavailableRenderToolCheckResultFixture,
  renderFixtureProjectId
} from "./fixtures/render-fixtures.js";

describe("renderer preflight", () => {
  it("reports the current approved package, canonical timeline, captions, and tools", async () => {
    const preflight = await createStoryboardRendererService(
      createStoryboardRendererDependenciesFixture()
    ).readPreflight({ projectId: renderFixtureProjectId });

    expect(preflight).toEqual(expect.objectContaining({
      status: "ready",
      renderPackage: expect.objectContaining({
        packageId: "render-package-main",
        approvalId: "render-package-approval-1",
        entrypoint: "render-package/composition/index.html"
      }),
      timeline: expect.objectContaining({ hash: "sha256:timeline-v1", durationSeconds: 6.4 }),
      subtitleArtifactRefs: ["render-package/captions/en.vtt"],
      blockingIssues: [],
      tools: expect.arrayContaining([
        expect.objectContaining({ tool: "hyperframes", status: "available" }),
        expect.objectContaining({ tool: "disk", status: "available" })
      ])
    }));
  });

  it("blocks when the canonical timeline is stale even if the package boundary is injected", async () => {
    const timeline = createRenderProductionTimelineFixture();
    const service = createStoryboardRendererService(createStoryboardRendererDependenciesFixture({
      timelineReader: createFakeRenderProductionTimelineReader({
        status: "stale",
        timeline,
        issues: [{ code: "input-hash-mismatch", message: "Timeline input changed." }]
      })
    }));

    const preflight = await service.readPreflight({ projectId: renderFixtureProjectId });
    expect(preflight.status).toBe("blocked");
    expect(preflight.blockingIssues).toEqual(expect.arrayContaining([
      expect.objectContaining({ code: "stale-production-timeline", severity: "blocking" })
    ]));
  });

  it.each([
    ["hyperframes", "tool-unavailable"],
    ["hyperframes-browser", "browser-unavailable"],
    ["ffmpeg", "ffmpeg-unavailable"],
    ["ffprobe", "ffprobe-unavailable"],
    ["disk", "insufficient-disk-space"]
  ] as const)("retains %s environment diagnostics", async (tool, code) => {
    const key = tool === "hyperframes-browser" ? "browser" : tool;
    const service = createStoryboardRendererService({
      ...createStoryboardRendererDependenciesFixture(),
      [key]: createFakeRenderToolChecker(createUnavailableRenderToolCheckResultFixture(tool))
    });
    const preflight = await service.readPreflight({ projectId: renderFixtureProjectId });
    expect(preflight.blockingIssues).toEqual(expect.arrayContaining([
      expect.objectContaining({ code, tool, severity: "blocking" })
    ]));
  });
});
