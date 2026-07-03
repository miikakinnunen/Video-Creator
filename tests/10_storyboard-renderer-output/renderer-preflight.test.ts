/**
 * Verifies render preflight aggregation through the renderer service public
 * interface. These tests keep storyboard, approval, asset, narration, and
 * local tool details behind injected boundaries.
 */
import { describe, expect, it } from "vitest";

import { createStoryboardRendererService } from "../../src/render/storyboard-renderer-service.js";
import {
  createFakeRenderAssetWarningReader,
  createFakeRenderAssetUsageReader,
  createFakeRenderNarrationReader,
  createFakeRenderToolChecker,
  createRenderAssetWarningFixture,
  createRenderAssetUsageResultFixture,
  createRenderAssetWarningsResultFixture,
  createRenderNarrationReadinessResultFixture,
  createRenderToolCheckResultFixture,
  createUnavailableRenderToolCheckResultFixture,
  createStoryboardRendererDependenciesFixture,
  renderFixtureProjectId
} from "./fixtures/render-fixtures.js";

describe("renderer preflight", () => {
  it("reports ready state with timeline summary, required assets, subtitle refs, and tool availability", async () => {
    const service = createStoryboardRendererService(
      createStoryboardRendererDependenciesFixture({
        hyperframes: createFakeRenderToolChecker(createRenderToolCheckResultFixture("hyperframes", { version: "0.7.26" })),
        browser: createFakeRenderToolChecker(createRenderToolCheckResultFixture("hyperframes-browser", { version: "chrome-test" })),
        ffmpeg: createFakeRenderToolChecker(createRenderToolCheckResultFixture("ffmpeg", { version: "6.1" })),
        ffprobe: createFakeRenderToolChecker(createRenderToolCheckResultFixture("ffprobe", { version: "6.1" })),
        disk: createFakeRenderToolChecker(createRenderToolCheckResultFixture("disk", { message: "10 GB available." }))
      })
    );

    await expect(service.readPreflight({ projectId: renderFixtureProjectId })).resolves.toEqual({
      status: "ready",
      timeline: {
        sceneCount: 2,
        durationSeconds: 6.4,
        requiredAssetIds: ["asset-bus-1"]
      },
      requiredAssetIds: ["asset-bus-1"],
      subtitleArtifactRefs: ["artifacts/narration/subtitles.srt", "artifacts/narration/subtitles.vtt"],
      blockingIssues: [],
      warnings: [],
      tools: [
        expect.objectContaining({ tool: "hyperframes", status: "available", version: "0.7.26" }),
        expect.objectContaining({ tool: "hyperframes-browser", status: "available", version: "chrome-test" }),
        expect.objectContaining({ tool: "ffmpeg", status: "available", version: "6.1" }),
        expect.objectContaining({ tool: "ffprobe", status: "available", version: "6.1" }),
        expect.objectContaining({ tool: "disk", status: "available", message: "10 GB available." })
      ]
    });
  });

  it("reports missing and invalid required assets as scene-linked blocking issues", async () => {
    const service = createStoryboardRendererService(
      createStoryboardRendererDependenciesFixture({
        assetUsageReader: createFakeRenderAssetUsageReader(
          createRenderAssetUsageResultFixture({
            blockingIssues: [
              {
                code: "missing-asset",
                assetId: "asset-bus-1",
                message: "Required asset asset-bus-1 is missing."
              }
            ]
          })
        )
      })
    );

    const preflight = await service.readPreflight({ projectId: renderFixtureProjectId });

    expect(preflight.status).toBe("blocked");
    expect(preflight.blockingIssues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          code: "missing-asset",
          severity: "blocking",
          sceneId: "scene-1",
          assetId: "asset-bus-1"
        })
      ])
    );
  });

  it("reports rights-unclear, rights-sensitive, and unapproved assets as non-blocking warnings", async () => {
    const service = createStoryboardRendererService(
      createStoryboardRendererDependenciesFixture({
        assetWarningReader: createFakeRenderAssetWarningReader(
          createRenderAssetWarningsResultFixture([
            createRenderAssetWarningFixture({
              code: "rights-unclear",
              assetId: "asset-bus-1",
              message: "Asset rights are unclear; review before publishing."
            }),
            createRenderAssetWarningFixture({
              code: "rights-sensitive",
              assetId: "asset-sensitive",
              message: "Asset may need careful review before publishing."
            }),
            createRenderAssetWarningFixture({
              code: "unapproved",
              assetId: "asset-unapproved",
              message: "Asset has not been approved by an operator."
            })
          ])
        )
      })
    );

    const preflight = await service.readPreflight({ projectId: renderFixtureProjectId });

    expect(preflight.status).toBe("ready");
    expect(preflight.blockingIssues).toEqual([]);
    expect(preflight.warnings).toEqual([
      expect.objectContaining({ code: "rights-warning", severity: "warning", assetId: "asset-bus-1" }),
      expect.objectContaining({ code: "rights-warning", severity: "warning", assetId: "asset-sensitive" }),
      expect.objectContaining({ code: "rights-warning", severity: "warning", assetId: "asset-unapproved" })
    ]);
    expect(JSON.stringify(preflight.warnings).toLowerCase()).not.toContain("illegal");
    expect(JSON.stringify(preflight.warnings).toLowerCase()).not.toContain("copyright infringement");
  });

  it("blocks when narration audio or subtitle exports are missing stale or failed", async () => {
    const service = createStoryboardRendererService(
      createStoryboardRendererDependenciesFixture({
        narrationReader: createFakeRenderNarrationReader(
          createRenderNarrationReadinessResultFixture({
            status: "blocked",
            issues: [
              {
                code: "missing-audio",
                segmentIds: ["script-hook"],
                message: "Narration audio is missing for required script segments."
              },
              {
                code: "missing-export",
                message: "Subtitle SRT and VTT exports are required before rendering."
              }
            ],
            subtitleExportRefs: []
          })
        )
      })
    );

    const preflight = await service.readPreflight({ projectId: renderFixtureProjectId });

    expect(preflight.status).toBe("blocked");
    expect(preflight.subtitleArtifactRefs).toEqual([]);
    expect(preflight.blockingIssues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ code: "missing-narration", severity: "blocking" }),
        expect.objectContaining({ code: "missing-subtitle", severity: "blocking" })
      ])
    );
  });

  it.each([
    ["hyperframes", "hyperframes", "tool-unavailable"],
    ["hyperframes doctor", "hyperframes", "tool-unavailable"],
    ["browser", "browser", "browser-unavailable"],
    ["ffmpeg", "ffmpeg", "ffmpeg-unavailable"],
    ["ffprobe", "ffprobe", "ffprobe-unavailable"],
    ["disk", "disk", "insufficient-disk-space"]
  ] as const)("blocks when %s environment check fails", async (_label, dependencyName, expectedCode) => {
    const service = createStoryboardRendererService(
      createStoryboardRendererDependenciesFixture({
        [dependencyName]: createFakeRenderToolChecker(
          createUnavailableRenderToolCheckResultFixture(
            dependencyName === "browser" ? "hyperframes-browser" : dependencyName,
            {
              code: expectedCode,
              message: `${dependencyName} failed preflight.`
            }
          )
        )
      })
    );

    const preflight = await service.readPreflight({ projectId: renderFixtureProjectId });

    expect(preflight.status).toBe("blocked");
    expect(preflight.blockingIssues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          code: expectedCode,
          severity: "blocking"
        })
      ])
    );
    expect(preflight.tools).toEqual(expect.arrayContaining([expect.objectContaining({ status: "unavailable" })]));
  });
});
