/**
 * Verifies storyboard timeline validation through the renderer service public
 * interface. These tests avoid internal validators so refactors can keep the
 * behavior stable while changing implementation details.
 */
import { describe, expect, it } from "vitest";

import { createStoryboardRendererService } from "../../src/render/storyboard-renderer-service.js";
import {
  createFakeRenderProductionTimelineReader,
  createFakeRenderStoryboardReader,
  createReadRenderStoryboardResultFixture,
  createRenderStoryboardSceneFixture,
  createRenderStoryboardScenesFixture,
  createRenderProductionTimelineFixture,
  createStoryboardRendererDependenciesFixture,
  renderFixtureProjectId
} from "./fixtures/render-fixtures.js";

describe("renderer timeline validation", () => {
  it("accepts render-ready ordered non-overlapping storyboard timelines", async () => {
    const service = createStoryboardRendererService(createStoryboardRendererDependenciesFixture());

    await expect(service.validateTimeline({ projectId: renderFixtureProjectId })).resolves.toEqual({
      status: "valid",
      summary: {
        artifactRef: "artifacts/production-timeline/active.json",
        version: 1,
        hash: "sha256:timeline-v1",
        sceneCount: 2,
        scriptSectionCount: 1,
        narrationSegmentCount: 1,
        audioArtifactCount: 1,
        captionCueCount: 2,
        spokenDurationSeconds: 6.4,
        nonSpeechDurationSeconds: 0,
        durationSeconds: 6.4,
        toleranceSeconds: 0.001,
        requiredAssetIds: []
      },
      timeline: createRenderProductionTimelineFixture(),
      scenes: createRenderStoryboardScenesFixture()
    });
  });

  it("retains stale production-timeline input identities in blocking renderer diagnostics", async () => {
    const timeline = createRenderProductionTimelineFixture();
    const service = createStoryboardRendererService(
      createStoryboardRendererDependenciesFixture({
        timelineReader: createFakeRenderProductionTimelineReader({
          status: "stale",
          timeline,
          issues: [
            {
              code: "input-hash-mismatch",
              message: "Narration audio changed after timeline generation.",
              field: "inputs.narration.hash",
              segmentId: "hook",
              audioArtifactRef: "artifacts/narration/audio/hook.wav"
            }
          ]
        })
      })
    );

    await expect(service.validateTimeline({ projectId: renderFixtureProjectId })).resolves.toEqual({
      status: "invalid",
      issues: [
        expect.objectContaining({
          code: "stale-production-timeline",
          severity: "blocking",
          field: "inputs.narration.hash",
          segmentIds: ["hook"],
          audioArtifactRef: "artifacts/narration/audio/hook.wav",
          timelineArtifactRef: "artifacts/production-timeline/active.json",
          timelineVersion: 1,
          timelineHash: "sha256:timeline-v1"
        })
      ]
    });
  });

  it("rejects malformed scene identity without interpreting visual prose or references", async () => {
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
          expect.objectContaining({ code: "malformed-storyboard", severity: "blocking", field: "scenes[0].sceneId" })
        ])
      })
    );
    if (result.status === "invalid") {
      expect(result.issues.map((issue) => issue.code)).not.toContain("unsupported-visual");
      expect(result.issues.map((issue) => issue.code)).not.toContain("missing-media-reference");
    }
  });

  it("does not treat storyboard absolute seconds as renderer timing authority", async () => {
    const scenes = createRenderStoryboardScenesFixture().map((scene, index) => ({
      ...scene,
      startSeconds: index === 0 ? Number.NaN : -500,
      endSeconds: index === 0 ? Number.NaN : -600
    }));
    const service = createStoryboardRendererService(
      createStoryboardRendererDependenciesFixture({
        storyboardReader: createFakeRenderStoryboardReader(createReadRenderStoryboardResultFixture(scenes))
      })
    );

    await expect(service.validateTimeline({ projectId: renderFixtureProjectId })).resolves.toEqual(
      expect.objectContaining({ status: "valid" })
    );
  });

  it("does not treat visual prose or evidence-reference prefixes as timeline authority", async () => {
    const scenes = createRenderStoryboardScenesFixture().map((scene) => ({
      ...scene,
      visualDescription: "Use an unsupported remote visual provider.",
      sourceRefs: []
    }));
    const service = createStoryboardRendererService(
      createStoryboardRendererDependenciesFixture({
        storyboardReader: createFakeRenderStoryboardReader(createReadRenderStoryboardResultFixture(scenes))
      })
    );

    await expect(service.validateTimeline({ projectId: renderFixtureProjectId })).resolves.toEqual(
      expect.objectContaining({ status: "valid" })
    );
  });

  it("creates a deterministic composition plan with cards, media layers, labels, subtitles, generated visuals, and outro", async () => {
    const editorialScenes = createRenderStoryboardScenesFixture().map((scene, index) => ({
      ...scene,
      startSeconds: 100 + index * 100,
      endSeconds: 199 + index * 100
    }));
    const service = createStoryboardRendererService(
      createStoryboardRendererDependenciesFixture({
        storyboardReader: createFakeRenderStoryboardReader(createReadRenderStoryboardResultFixture(editorialScenes))
      })
    );

    const plan = await service.planComposition({ projectId: renderFixtureProjectId });

    expect(plan).toEqual({
      status: "planned",
      plan: {
        summary: {
          artifactRef: "artifacts/production-timeline/active.json",
          version: 1,
          hash: "sha256:timeline-v1",
          sceneCount: 2,
          scriptSectionCount: 1,
          narrationSegmentCount: 1,
          audioArtifactCount: 1,
          captionCueCount: 2,
          spokenDurationSeconds: 6.4,
          nonSpeechDurationSeconds: 0,
          durationSeconds: 6.4,
          toleranceSeconds: 0.001,
          requiredAssetIds: ["asset-bus-1"]
        },
        items: [
          expect.objectContaining({ kind: "intro", startSeconds: 0, endSeconds: 1, text: "Storyboard render" }),
          expect.objectContaining({ kind: "segment", sceneId: "scene-1", startSeconds: 0, endSeconds: 3.2 }),
          expect.objectContaining({
            kind: "media",
            sceneId: "scene-1",
            requirementId: "visual-scene-1",
            assetId: "asset-bus-1",
            contentHash: "sha256:asset-bus-v1",
            sourceLabels: ["source-1"],
            attributionRefs: ["source-1"]
          }),
          expect.objectContaining({
            kind: "subtitle",
            sceneId: "scene-1",
            startSeconds: 0,
            endSeconds: 3.2,
            cueIds: ["cue-1"],
            text: "A city budget vote could change how often buses arrive."
          }),
          expect.objectContaining({ kind: "segment", sceneId: "scene-2", startSeconds: 3.2, endSeconds: 6.4 }),
          expect.objectContaining({
            kind: "generated-visual",
            sceneId: "scene-2",
            requirementId: "visual-scene-2",
            declarationId: "timeline-1",
            declarationHash: "sha256:timeline-1",
            sourceLabels: ["source-2"],
            attributionRefs: ["source-2"]
          }),
          expect.objectContaining({
            kind: "subtitle",
            sceneId: "scene-2",
            startSeconds: 3.2,
            endSeconds: 6.4,
            cueIds: ["cue-2"],
            text: "The proposal would phase in the change over two budget cycles."
          }),
          expect.objectContaining({ kind: "outro", startSeconds: 6.4, endSeconds: 7.4, text: "Summary" })
        ]
      }
    });
  });
});
