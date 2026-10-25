import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";
import { createProductionCaptionQualityInputReader } from "../../src/quality/production-quality-runtime.js";
import { createPacedTimelineFixture } from "./fixtures/paced-timeline.js";
import { createRefinedTimelineFixture } from "./fixtures/refined-timeline.js";
import { registeredCaptionRuntimeFixture } from "../26_align-caption-quality-contracts/fixtures/caption-runtime-fixture.js";
import { createCurrentQualityPackageEvidenceFixture } from "../18_surface-production-workflow-and-quality/fixtures/quality-fixtures.js";
import type { QualityAssessment, QualityPackageEvidence } from "../../src/quality/index.js";
import { createStoryboardRendererService } from "../../src/render/storyboard-renderer-service.js";
import { createReadyRenderMaterializationFixture, createFakeRenderMaterializationReader, createStoryboardRendererDependenciesFixture, createFakeRenderProductionTimelineReader, createFakeRenderStoryboardReader, createReadRenderStoryboardResultFixture, createRenderStoryboardSceneFixture, renderFixtureProjectId } from "../10_storyboard-renderer-output/fixtures/render-fixtures.js";

it.each([false, true].flatMap(refined => ["current", "shifted", "wrong-scene"].map(mutation => ({ refined, mutation }))))("quality consumes mapped production caption identities: $mutation refined=$refined", async ({ mutation, refined }) => {
  const root = await mkdtemp(join(tmpdir(), "paced-quality-"));
  try {
    const f = refined ? await createRefinedTimelineFixture() : createPacedTimelineFixture();
    const cues = f.timeline.pacing!.captionMappings.map((m, index) => ({
      ...m, phraseIds: m.sourcePhraseIds, index: index + 1,
      text: f.phrases[index].text, lines: [f.phrases[index].text]
    }));
    if (mutation === "shifted") cues[0] = { ...cues[0], startSeconds: 0.05 };
    if (mutation === "wrong-scene") cues[0] = { ...cues[0], sceneId: "scene-4" };
    const { dependencies, outputHash } = await registeredCaptionRuntimeFixture(root, { timeline: f.timeline, cues });
    const evidence = createCurrentQualityPackageEvidenceFixture() as unknown as QualityPackageEvidence;
    const assessment: QualityAssessment = { schemaVersion: 1, projectId: f.timeline.projectId, assessmentId: "paced-quality", status: "running",
      input: { ...evidence, output: { ...evidence.output, outputHash } }, policyId: "publish-candidate-quality-policy.v1", queuedAt: dependencies.now(), issues: [] };
    const result = await createProductionCaptionQualityInputReader(dependencies).read({ assessment });
    expect(result.status).toBe(mutation === "current" ? "available" : "blocked");
  } finally { await rm(root, { recursive: true, force: true }); }
});

it.each([false, true])("uses canonical visibility rather than spoken ranges for scene and image layers; refined=%s", async refined => {
  const { timeline } = refined ? await createRefinedTimelineFixture() : createPacedTimelineFixture();
  const scenes = timeline.pacing!.sceneVisibility.map((s, i) => createRenderStoryboardSceneFixture({ sceneId: s.sceneId, order: i + 1 }));
  const materialization = createReadyRenderMaterializationFixture();
  const service = createStoryboardRendererService(createStoryboardRendererDependenciesFixture({
    materializationReader: createFakeRenderMaterializationReader({ ...materialization, materialization: { ...materialization.materialization, entries: materialization.materialization.entries.map((e, i) => ({ ...e, sceneId: scenes[i].sceneId })) } }),
    timelineReader: createFakeRenderProductionTimelineReader({ status: "ready", timeline, artifactRef: "artifacts/production-timeline/active.json", summary: timeline.coverage, issues: [] }),
    storyboardReader: createFakeRenderStoryboardReader(createReadRenderStoryboardResultFixture(scenes))
  }));
  const result = await service.planComposition({ projectId: renderFixtureProjectId });
  expect(result.status).toBe("planned");
  if (result.status !== "planned") throw new Error(JSON.stringify(result));
  expect(result.plan.items.filter(i => i.kind === "media" || i.kind === "generated-visual")).toEqual(timeline.pacing!.sceneVisibility.map(s => expect.objectContaining(s)));
  expect(result.plan.items.filter(i => i.kind === "subtitle")).toEqual(timeline.pacing!.captionMappings.map(c => expect.objectContaining({ sceneId: c.sceneId, startSeconds: c.startSeconds, endSeconds: c.endSeconds, cueIds: [c.cueId] })));
  expect(result.plan.items.filter(i => i.kind === "segment")).toEqual(timeline.pacing!.sceneVisibility.map(s => expect.objectContaining(s)));
});
