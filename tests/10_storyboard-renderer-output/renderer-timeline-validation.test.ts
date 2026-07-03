/**
 * Verifies storyboard timeline validation through the renderer service public
 * interface. These tests avoid internal validators so refactors can keep the
 * behavior stable while changing implementation details.
 */
import { describe, expect, it } from "vitest";

import { createStoryboardRendererService } from "../../src/render/storyboard-renderer-service.js";
import {
  createFakeRenderStoryboardReader,
  createReadRenderStoryboardResultFixture,
  createRenderStoryboardSceneFixture,
  createRenderStoryboardScenesFixture,
  createStoryboardRendererDependenciesFixture,
  renderFixtureProjectId
} from "./fixtures/render-fixtures.js";

describe("renderer timeline validation", () => {
  it("accepts render-ready ordered non-overlapping storyboard timelines", async () => {
    const service = createStoryboardRendererService(createStoryboardRendererDependenciesFixture());

    await expect(service.validateTimeline({ projectId: renderFixtureProjectId })).resolves.toEqual({
      status: "valid",
      summary: {
        sceneCount: 2,
        durationSeconds: 6.4,
        requiredAssetIds: ["asset-bus-1"]
      },
      scenes: createRenderStoryboardScenesFixture()
    });
  });

  it("rejects malformed scenes, missing timing, overlapping timing, unsupported visuals, and missing media references", async () => {
    const scenes = [
      createRenderStoryboardSceneFixture({
        sceneId: "",
        startSeconds: 0,
        endSeconds: 2
      }),
      createRenderStoryboardSceneFixture({
        sceneId: "scene-missing-timing",
        order: 2,
        startSeconds: Number.NaN,
        endSeconds: 3
      }),
      createRenderStoryboardSceneFixture({
        sceneId: "scene-overlap",
        order: 3,
        startSeconds: 1,
        endSeconds: 4
      }),
      createRenderStoryboardSceneFixture({
        sceneId: "scene-unsupported",
        order: 4,
        startSeconds: 4,
        endSeconds: 5,
        visualDescription: "Use an unsupported external AI video generation provider.",
        sourceRefs: [
          {
            sourceId: "source-unsupported",
            evidenceRef: "asset-unsupported"
          }
        ]
      }),
      createRenderStoryboardSceneFixture({
        sceneId: "scene-missing-media",
        order: 5,
        startSeconds: 5,
        endSeconds: 6,
        visualDescription: "Show the specific approved report image.",
        sourceRefs: [],
        notes: undefined
      })
    ];
    const service = createStoryboardRendererService(
      createStoryboardRendererDependenciesFixture({
        storyboardReader: createFakeRenderStoryboardReader(createReadRenderStoryboardResultFixture(scenes))
      })
    );

    const result = await service.validateTimeline({ projectId: renderFixtureProjectId });

    expect(result.status).toBe("invalid");
    expect(result).toEqual(
      expect.objectContaining({
        issues: expect.arrayContaining([
          expect.objectContaining({ code: "malformed-storyboard", severity: "blocking", field: "scenes[0].sceneId" }),
          expect.objectContaining({ code: "missing-timing", severity: "blocking", sceneId: "scene-missing-timing" }),
          expect.objectContaining({ code: "overlapping-timing", severity: "blocking", sceneId: "scene-overlap" }),
          expect.objectContaining({ code: "unsupported-visual", severity: "blocking", sceneId: "scene-unsupported" }),
          expect.objectContaining({ code: "missing-media-reference", severity: "blocking", sceneId: "scene-missing-media" })
        ])
      })
    );
  });

  it("creates a deterministic composition plan with cards, media layers, labels, subtitles, generated visuals, and outro", async () => {
    const service = createStoryboardRendererService(createStoryboardRendererDependenciesFixture());

    const plan = await service.planComposition({ projectId: renderFixtureProjectId });

    expect(plan).toEqual({
      status: "planned",
      plan: {
        summary: {
          sceneCount: 2,
          durationSeconds: 6.4,
          requiredAssetIds: ["asset-bus-1"]
        },
        items: [
          expect.objectContaining({ kind: "intro", startSeconds: 0, endSeconds: 1, text: "Storyboard render" }),
          expect.objectContaining({ kind: "segment", sceneId: "scene-1", startSeconds: 0, endSeconds: 3.2 }),
          expect.objectContaining({
            kind: "media",
            sceneId: "scene-1",
            assetId: "asset-bus-1",
            sourceLabel: "source-1"
          }),
          expect.objectContaining({
            kind: "subtitle",
            sceneId: "scene-1",
            text: "A city budget vote could change how often buses arrive."
          }),
          expect.objectContaining({ kind: "segment", sceneId: "scene-2", startSeconds: 3.2, endSeconds: 6.4 }),
          expect.objectContaining({
            kind: "generated-visual",
            sceneId: "scene-2",
            generatedVisualId: "timeline-1",
            sourceLabel: "source-2"
          }),
          expect.objectContaining({
            kind: "subtitle",
            sceneId: "scene-2",
            text: "The proposal would phase in the change over two budget cycles."
          }),
          expect.objectContaining({ kind: "outro", startSeconds: 6.4, endSeconds: 7.4, text: "Summary" })
        ]
      }
    });
  });
});
