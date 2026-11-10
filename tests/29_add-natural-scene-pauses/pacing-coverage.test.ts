import { describe, expect, it } from "vitest";
import { createProductionTimelineService, validateProductionTimeline, validateProductionTimelineCoverage, resolveScenePacingPolicy } from "../../src/index.js";
import type { ProductionTimelineCurrentInputs } from "../../src/timeline/timeline-input-reader.js";
import type { ScenePacingPolicy } from "../../src/timeline/scene-pacing-policy.js";
import type { ProductionTimelineFile, ProductionTimelineValidationResult } from "../../src/index.js";
import { createPacedTimelineFixture } from "./fixtures/paced-timeline.js";

// Third argument is the planned public policy-aware validation contract.
const validate = validateProductionTimelineCoverage as (timeline: ProductionTimelineFile, inputs: ProductionTimelineCurrentInputs, options?: { pacingPolicy?: ScenePacingPolicy }) => ProductionTimelineValidationResult;

type LegacyTimeline = ProductionTimelineFile & { pacing: import("../../src/timeline/scene-pacing-plan.js").LegacyScenePacingPlan };

type Mutable<T> = T extends string | number | boolean ? T : { -readonly [K in keyof T]: Mutable<T[K]> };

describe("canonical paced clock validation", () => {
  it("accepts exact source coverage plus only inserted silence and mapped production cues", () => {
    const { timeline, inputs, policy } = createPacedTimelineFixture();
    expect(validate(timeline, inputs, { pacingPolicy: policy })).toMatchObject({ valid: true });
  });

  it.each([
    ["duplicated source samples", (t: Mutable<LegacyTimeline>) => { t.pacing!.sourceRanges[1] = { ...t.pacing!.sourceRanges[1], sourceStartFrame: 2309 }; }],
    ["missing source samples", (t: Mutable<LegacyTimeline>) => { t.pacing!.sourceRanges[1] = { ...t.pacing!.sourceRanges[1], sourceStartFrame: 2311 }; }],
    ["wrong source hash", (t: Mutable<LegacyTimeline>) => { t.pacing!.sourceRanges[0] = { ...t.pacing!.sourceRanges[0], sourceAudioHash: "changed" }; }],
    ["false silence count", (t: Mutable<LegacyTimeline>) => { t.pacing!.insertedSilences[0] = { ...t.pacing!.insertedSilences[0], frameCount: 1000 }; }],
    ["visual gap", (t: Mutable<LegacyTimeline>) => { t.pacing!.sceneVisibility[1] = { ...t.pacing!.sceneVisibility[1], startSeconds: 2.7 }; }],
    ["wrong switch", (t: Mutable<LegacyTimeline>) => { t.pacing!.boundaries[0] = { ...t.pacing!.boundaries[0], visualSwitchSeconds: 2.5 }; }],
    ["invented boundary phrase", (t: Mutable<LegacyTimeline>) => { t.pacing!.boundaries[0].outgoingPhraseId = "unknown"; }],
    ["insertion inside speech", (t: Mutable<LegacyTimeline>) => { t.pacing!.boundaries[0].quietEvidence.insertionFrame = 0; }],
    ["word with unrelated phrase provenance", (t: Mutable<LegacyTimeline>) => { t.pacing!.captionMappings[0].sourcePhraseIds = ["phrase-2"]; }],
    ["lost aligned word", (t: Mutable<LegacyTimeline>) => { t.pacing!.captionMappings[0] = { ...t.pacing!.captionMappings[0], sourceWordIds: [] }; }],
    ["caption across switch", (t: Mutable<LegacyTimeline>) => { t.pacing!.captionMappings[0] = { ...t.pacing!.captionMappings[0], endSeconds: 2.8 }; }],
    ["mismatched production export", (t: Mutable<LegacyTimeline>) => { t.inputs.captions = { ...t.inputs.captions, cueSetHash: "wrong" }; }]
  ] as const)("rejects %s", (_name, mutate) => {
    const { timeline, inputs, policy } = createPacedTimelineFixture();
    expect(validate(timeline, inputs, { pacingPolicy: policy }).valid).toBe(true);
    mutate(timeline as Mutable<LegacyTimeline>);
    expect(validate(timeline, inputs, { pacingPolicy: policy }).valid).toBe(false);
  });

  it("rejects malformed persisted pacing instead of silently ignoring it", () => {
    const { timeline } = createPacedTimelineFixture();
    for (const pacing of [null, {}, { ...timeline.pacing, schemaVersion: 7 }, { ...timeline.pacing, sourceRanges: null },
      { ...timeline.pacing, policy: { algorithmVersion: 1 } }]) {
      expect(validateProductionTimeline({ ...timeline, pacing }).valid).toBe(false);
    }
  });

  it("does not advertise a plan without materialized media as ready", async () => {
    const { timeline, inputs, policy } = createPacedTimelineFixture();
    const service = createProductionTimelineService({
      now: () => timeline.updatedAt, precision: 3, toleranceSeconds: 0.001, pacingPolicy: policy,
      inputReader: { read: async () => ({ status: "ready", value: inputs }) },
      persistence: { read: async () => ({ status: "current", timeline }),
        save: async () => ({ status: "saved", timeline }), invalidate: async () => ({ status: "missing" }) }
    });
    expect(await service.readiness({ projectId: timeline.projectId })).toMatchObject({ status: "blocked", issues: expect.arrayContaining([
      expect.objectContaining({ code: "invalid-pacing-plan" })
    ]) });
  });

  it("accepts two section sources inside one scene without a section pause", () => {
    const fixture = createPacedTimelineFixture();
    const inputs = structuredClone(fixture.inputs) as Mutable<ProductionTimelineCurrentInputs>;
    const timeline = structuredClone(fixture.timeline) as Mutable<LegacyTimeline>;
    inputs.editorial.scriptSections = [
      { kind: "hook", text: fixture.phrases[0].text, claimIds: [] },
      { kind: "context", text: fixture.phrases[1].text, claimIds: [] }
    ];
    inputs.editorial.storyboardScenes = [{ ...inputs.editorial.storyboardScenes[0], scriptSectionIds: ["hook", "context"], narration: fixture.phrases.map((p) => p.text).join(" ") }];
    const segment = inputs.narration.segments[0];
    inputs.narration.segments = [
      { ...segment, segmentId: "hook", scriptSectionId: "hook", audioArtifactRef: "hook.wav", durationSeconds: 2 },
      { ...segment, segmentId: "context", audioArtifactRef: "context.wav", durationSeconds: 2.62 }
    ];
    const secondPhrase = { ...fixture.phrases[1], startSeconds: 0.62, endSeconds: 2.62,
      words: fixture.phrases[1].words!.map((word) => ({ ...word, startSeconds: word.startSeconds - 2, endSeconds: word.endSeconds - 2 })) };
    inputs.speechTiming.segments = [
      { segmentId: "hook", durationSeconds: 2, inputAudioHash: segment.inputAudioHash, phrases: [fixture.phrases[0]] },
      { segmentId: "context", durationSeconds: 2.62, inputAudioHash: segment.inputAudioHash, phrases: [secondPhrase] }
    ] as Mutable<ProductionTimelineCurrentInputs>["speechTiming"]["segments"];
    const plan = timeline.pacing!;
    plan.boundaries = []; plan.insertedSilences = [];
    plan.sceneVisibility = [{ sceneId: "scene-3", startSeconds: 0, endSeconds: 4.62 }];
    plan.sourceRanges = inputs.narration.segments.map((s, i) => ({ rangeId: `range-${i + 1}`, segmentId: s.segmentId,
      sourceAudioArtifactRef: s.audioArtifactRef, sourceAudioHash: s.inputAudioHash, sampleRate: 1000, channels: 1,
      sourceStartFrame: 0, sourceEndFrame: i === 0 ? 2000 : 2620, productionStartSeconds: i === 0 ? 0 : 2, productionEndSeconds: i === 0 ? 2 : 4.62 }));
    plan.captionMappings = plan.captionMappings.map((cue, i) => ({ ...cue, sceneId: "scene-3", segmentId: i === 0 ? "hook" : "context", startSeconds: i === 0 ? 0 : 2.62, endSeconds: i === 0 ? 2 : 4.62 }));
    timeline.spans = plan.sourceRanges.map((range, i) => ({ kind: "spoken", spanId: `spoken-${i + 1}`, sceneId: "scene-3",
      scriptSectionId: i === 0 ? "hook" : "context", segmentId: range.segmentId, audioArtifactRef: range.sourceAudioArtifactRef,
      inputAudioHash: range.sourceAudioHash, startSeconds: range.productionStartSeconds, endSeconds: range.productionEndSeconds, cueIds: [plan.captionMappings[i].cueId] }));
    timeline.coverage = { ...timeline.coverage, sceneCount: 1, scriptSectionCount: 2, narrationSegmentCount: 2, audioArtifactCount: 2,
      nonSpeechDurationSeconds: 0, totalDurationSeconds: 4.62 };
    expect(validate(timeline, inputs, { pacingPolicy: fixture.policy })).toMatchObject({ valid: true });
  });

  it("rejects inserted silence when the natural gap already exceeds the target", () => {
    const { timeline, inputs, policy } = createPacedTimelineFixture();
    const lowerPolicy = { ...policy, scenePauseSeconds: 0.5 };
    const resolved = resolveScenePacingPolicy(lowerPolicy);
    if (resolved.status !== "resolved") throw new Error("Policy should resolve");
    const candidate = { ...timeline, pacing: { ...timeline.pacing!, policy: lowerPolicy, policyHash: resolved.hash } };
    expect(validate(candidate, inputs, { pacingPolicy: lowerPolicy }).valid).toBe(false);
  });

  it("rejects lost phrase-only provenance without requiring invented word timings", () => {
    const { timeline, inputs, policy } = createPacedTimelineFixture();
    const phraseOnlyInputs = { ...inputs, speechTiming: { ...inputs.speechTiming, segments: inputs.speechTiming.segments.map((segment) => ({
      ...segment, phrases: segment.phrases!.map(({ words: _words, ...phrase }) => phrase)
    })) } };
    const candidate = structuredClone(timeline) as Mutable<LegacyTimeline>;
    candidate.pacing!.captionMappings.forEach((cue) => { cue.sourceWordIds = []; });
    candidate.pacing!.boundaries.forEach((boundary) => { delete boundary.outgoingWordId; delete boundary.incomingWordId; });
    expect(validate(candidate, phraseOnlyInputs, { pacingPolicy: policy }).valid).toBe(true);
    candidate.pacing!.captionMappings[1].sourcePhraseIds = ["phrase-1"];
    expect(validate(candidate, phraseOnlyInputs, { pacingPolicy: policy }).valid).toBe(false);
  });

  it("keeps legacy history readable but requires explicit pacing regeneration under a selected policy", () => {
    const { timeline, inputs, policy } = createPacedTimelineFixture();
    const { pacing: _pacing, ...legacy } = timeline;
    expect(validateProductionTimeline(legacy).valid).toBe(true);
    expect(validate(legacy, inputs, { pacingPolicy: policy })).toMatchObject({ valid: false, issues: expect.arrayContaining([
      expect.objectContaining({ code: "pacing-regeneration-required" })
    ]) });
  });

  it("detects a runtime policy change and source export regeneration", () => {
    const { timeline, inputs, policy } = createPacedTimelineFixture();
    expect(validate(timeline, inputs, { pacingPolicy: { ...policy, scenePauseSeconds: 0.9 } })).toMatchObject({
      valid: false, issues: expect.arrayContaining([expect.objectContaining({ code: "stale-pacing-policy" })])
    });
    const changed = { ...inputs, captions: { ...inputs.captions, identity: { ...inputs.captions.identity, cueSetHash: "new-source" } } };
    expect(validate(timeline, changed).valid).toBe(false);
  });

  it("reports changed selected policy through the public service readiness boundary", async () => {
    const { timeline, inputs, policy } = createPacedTimelineFixture();
    const service = createProductionTimelineService({
      now: () => timeline.updatedAt, precision: 3, toleranceSeconds: 0.001,
      pacingPolicy: { ...policy, scenePauseSeconds: 1.2 },
      inputReader: { read: async () => ({ status: "ready", value: inputs }) },
      persistence: { read: async () => ({ status: "current", timeline }),
        save: async () => ({ status: "saved", timeline }), invalidate: async () => ({ status: "missing" }) }
    } as Parameters<typeof createProductionTimelineService>[0]);
    expect(await service.readiness({ projectId: timeline.projectId })).toMatchObject({ status: "stale", issues: expect.arrayContaining([
      expect.objectContaining({ code: "stale-pacing-policy" })
    ]) });
    const resolved = resolveScenePacingPolicy();
    expect(resolved.status).toBe("resolved");
  });
});
