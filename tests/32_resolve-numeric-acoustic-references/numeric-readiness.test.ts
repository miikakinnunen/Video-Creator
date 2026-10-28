import { describe, expect, it } from "vitest";
import { createPacedTimelineFixture } from "../29_add-natural-scene-pauses/fixtures/paced-timeline.js";
import { createProductionTimelineService } from "../../src/timeline/production-timeline-service.js";
import { planScenePacing } from "../../src/timeline/scene-pacing-planner.js";
import { resolveTimelineAcousticReferenceGroups } from "../../src/timeline/timeline-acoustic-reference-groups.js";
import { NUMERIC_SPEECH_POLICY } from "../../src/shared/numeric-speech.js";
import type { ProductionTimelineCurrentInputs } from "../../src/timeline/timeline-input-reader.js";
import { createProductionTimelineInputReader } from "../../src/timeline/timeline-input-reader.js";
import type { ProductionTimelineFile } from "../../src/timeline/index.js";
import { createProductionRenderPackageUpstreamReader } from "../../src/render-package/production-upstream-reader.js";
import { formatPacedCaptions } from "../../src/timeline/pacing-captions.js";
import { createAcousticPacingFixture } from "../29_add-natural-scene-pauses/fixtures/acoustic-pacing-fixture.js";

function numericFixture() {
  const f = createPacedTimelineFixture();
  const inputs: any = structuredClone(f.inputs);
  const replace = (s: string) => s.replace("fringes", "1989");
  inputs.editorial.scriptSections.forEach((s: any) => { s.text = replace(s.text); });
  inputs.editorial.storyboardScenes.forEach((s: any) => { s.narration = replace(s.narration); });
  inputs.narration.segments.forEach((s: any) => { s.text = replace(s.text); });
  inputs.speechTiming.segments[0].phrases.forEach((p: any) => {
    p.text = replace(p.text); p.words.forEach((w: any) => { w.text = replace(w.text); });
  });
  const result = resolveTimelineAcousticReferenceGroups(inputs);
  if (result.status !== "blocked") throw new Error("Expected unresolved pronunciation");
  const issue = result.issues.find(i => i.expression === "1989")!;
  const authority = { kind: "existing-audio-choice" as const, schemaVersion: 1 as const, policy: NUMERIC_SPEECH_POLICY,
    expressionId: issue.expressionId!, bindingHash: issue.bindingHash, authorityId: "choice", revision: 1,
    spokenText: "nineteen eighty nine", interpretation: { numberMode: "year" as const }, listeningConfirmed: true as const };
  inputs.numericSpeechAuthorities = { "script-context": [authority] };
  return { ...f, inputs: inputs as ProductionTimelineCurrentInputs, authority };
}

function service(timeline: ProductionTimelineFile, inputs: ProductionTimelineCurrentInputs, policy = timeline.pacing!.policy) {
  return createProductionTimelineService({ now: () => timeline.updatedAt, precision: 3, toleranceSeconds: .001, pacingPolicy: policy,
    inputReader: { read: async () => ({ status: "ready", value: inputs }) },
    persistence: { read: async () => ({ status: "current", timeline }), save: async () => ({ status: "saved", timeline }),
      invalidate: async () => ({ status: "missing" }) } });
}

describe("numeric production freshness before already-ready shortcuts", () => {
  it("refuses legacy evidence as current algorithm-3 cut authority", async () => {
    const f = createAcousticPacingFixture();
    f.changeEvidence(e => { e.schemaVersion = 1; e.algorithmVersion = 2; delete e.referenceAuthority; });
    expect(await planScenePacing(f)).toMatchObject({ status: "blocked", issues: [expect.objectContaining({ code: "unsafe-scene-boundary" })] });
  });
  it("composes current numeric authority from its injected source reader", async () => {
    const f = numericFixture();
    const reader = createProductionTimelineInputReader({
      editorial: { readCurrent: async () => ({ status: "current", value: f.inputs.editorial }) },
      narration: { readCurrent: async () => ({ status: "current", value: f.inputs.narration }) },
      speechTiming: { readCurrent: async () => ({ status: "current", value: f.inputs.speechTiming }) },
      captions: { readCurrent: async () => ({ status: "current", value: f.inputs.captions }) },
      numericSpeechReader: { readCurrent: async () => ({ status: "ready", snapshot: { policy: NUMERIC_SPEECH_POLICY,
        documentRevision: 1, authorities: f.inputs.numericSpeechAuthorities } }) },
    } as any);
    expect(await reader.read({ projectId: f.timeline.projectId })).toMatchObject({ status: "ready", value: {
      numericSpeechAuthorities: f.inputs.numericSpeechAuthorities } });
  });
  it("stales a formerly ready legacy plan when a retrospective choice is introduced", async () => {
    const f = numericFixture();
    const timeline = { ...f.timeline, pacing: { ...f.timeline.pacing!, sourceRanges: f.timeline.pacing!.sourceRanges.map(r => ({ ...r,
      derivedMedia: { artifactRef: "history.wav", hash: "sha256:history", frameCount: r.sourceEndFrame - r.sourceStartFrame } })) } };
    const before = JSON.stringify(timeline);
    const readiness = await service(timeline, f.inputs).readiness({ projectId: timeline.projectId });
    expect(readiness.status).toBe("stale");
    expect(readiness.issues.some(i => /numeric|pronunciation/i.test(i.message))).toBe(true);
    expect(JSON.stringify(timeline)).toBe(before);
  });

  it("binds current pacing to numeric authority and survives restart without rebinding a saved package", async () => {
    const f = numericFixture();
    const result = await planScenePacing({ inputs: f.inputs, pcmReader: { async readFrames(r) {
      const samples = new Float32Array((r.endFrame - r.startFrame) * r.channels);
      for (let i = 0; i < samples.length; i++) samples[i] = f.pcm.readInt16LE((r.startFrame * r.channels + i) * 2) / 32768;
      return { status: "read", samples };
    } } });
    expect(result.status).toBe("planned");
    if (result.status !== "planned") throw new Error(JSON.stringify(result));
    expect(result.plan).toMatchObject({ schemaVersion: 3, policy: { algorithmVersion: 3 }, numericAuthorityHash: expect.stringMatching(/^sha256:/) });
    const timeline: ProductionTimelineFile = { ...f.timeline,
      spans: f.timeline.spans.map(s => s.kind === "pause" ? { ...s, spanId: result.plan.insertedSilences[0].silenceId } : s),
      pacing: { ...result.plan,
      productionCaptions: f.timeline.pacing!.productionCaptions, captionMappings: f.timeline.pacing!.captionMappings,
      sourceRanges: result.plan.sourceRanges.map(r => ({ ...r, derivedMedia: { artifactRef: "saved.wav", hash: "sha256:saved",
        frameCount: r.sourceEndFrame - r.sourceStartFrame } })) } };
    const frozenPackage = JSON.stringify(timeline);
    const ready = await service(timeline, f.inputs).readiness({ projectId: timeline.projectId });
    expect(ready.status, JSON.stringify(ready.issues)).toBe("ready");
    const changed = { ...f.inputs, numericSpeechAuthorities: { "script-context": [{ ...f.authority, revision: 2 }] } };
    expect(formatPacedCaptions({ inputs: changed, plan: result.plan })).toMatchObject({ status: "blocked" });
    const restarted = service(JSON.parse(frozenPackage), structuredClone(changed));
    expect(await restarted.readiness({ projectId: timeline.projectId })).toMatchObject({ status: "stale" });
    const packages = createProductionRenderPackageUpstreamReader({ timeline: restarted,
      workspace: { loadProject: async () => ({ status: "loaded", snapshot: { projectPath: "/tmp", manifest: { artifacts: {} } } }) },
      materialization: { readState: async () => ({ status: "ready" }) }, assets: { ensureAssetRegistry: async () => ({ status: "ready" }) },
    } as any);
    expect(await packages.readCurrent(timeline.projectId)).toMatchObject({ status: "blocked", issues: expect.arrayContaining([
      expect.objectContaining({ code: "missing-upstream-input", field: "productionTimeline" }),
    ]) });
    expect(JSON.stringify(timeline)).toBe(frozenPackage);
    expect(await service(timeline, f.inputs, { ...result.plan.policy, scenePauseSeconds: 1.2 }).readiness({ projectId: timeline.projectId }))
      .toMatchObject({ status: "stale", issues: expect.arrayContaining([expect.objectContaining({ code: "stale-pacing-policy" })]) });
  });
});
