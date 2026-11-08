import { describe, expect, it } from "vitest";
import { planScenePacing, hashSceneSpeechEdgeEvidence, sceneSpeechEdgeRuntime, serializeProductionTimeline, validateProductionTimeline, validateProductionTimelineCoverage } from "../../src/index.js";
import { createAcousticPacingFixture as fixture, acousticFixtureModel as model } from "./fixtures/acoustic-pacing-fixture.js";
import { createPacedTimelineFixture } from "./fixtures/paced-timeline.js";
import { createSpeechEdgeContexts } from "../../src/timeline/speech-edge-contexts.js";

describe("independently corroborated native scene cuts through the public planner", () => {
  it.each([
    { tailSeconds: .45, status: "planned" },
    { tailSeconds: .5, status: "planned" },
    { tailSeconds: .501, status: "blocked" },
  ])("keeps the one-second pause target with a $tailSeconds-second outgoing tail ($status)", async ({ tailSeconds, status }) => {
    const f = fixture();
    f.samples.fill(.2);
    f.samples.fill(0, 2500, 2560);
    f.changeEvidence(e => {
      for (const crop of e.boundaries[0].crops) {
        crop.outgoing.endSeconds = 2.5 - tailSeconds;
        crop.incoming.startSeconds = 2.58;
      }
    });
    const result = await planScenePacing(f);
    expect(result.status).toBe(status);
    if (result.status === "planned") {
      expect(result.plan.boundaries[0].existingSilenceSeconds).toBeCloseTo(.06);
      expect(result.plan.insertedSilences[0].frameCount).toBe(940);
      expect(result.plan.boundaries[0].productionNextSpeechSeconds - result.plan.boundaries[0].productionSpeechEndSeconds).toBeCloseTo(1);
    } else {
      expect(result.issues[0].code).toBe("unsafe-scene-boundary");
    }
  });

  it.each([undefined, "sha256:stale-context"])("rejects missing or stale persisted crop binding %s", async contextHash => {
    const f = fixture();
    f.changeEvidence(e => { e.boundaries[0].crops[0].contextHash = contextHash; });
    expect(await planScenePacing(f)).toMatchObject({ status: "blocked", issues: [{ code: "unsafe-scene-boundary" }] });
  });

  it("propagates caller cancellation to independent verification", async () => {
    const f = fixture();
    const controller = new AbortController();
    await planScenePacing({ ...f, signal: controller.signal } as any);
    expect(f.speechEdgeProvider.verify.mock.calls[0][0].signal).toBe(controller.signal);
  });
  it("reads and validates the versioned derived clock, retaining legacy history and rejecting tampering", async () => {
    const f = fixture();
    const result = await planScenePacing(f);
    if (result.status !== "planned") throw new Error(JSON.stringify(result));
    const legacy = createPacedTimelineFixture().timeline;
    expect(validateProductionTimeline(legacy).valid).toBe(true);
    const timeline: any = structuredClone(legacy);
    timeline.pacing = { ...result.plan, productionCaptions: legacy.pacing!.productionCaptions,
      captionMappings: legacy.pacing!.captionMappings.map((c, i) => ({ ...c, startSeconds: i ? c.startSeconds + .22 : 0, endSeconds: i ? 5.22 : 2 })) };
    const spoken = legacy.spans.filter(s => s.kind === "spoken");
    timeline.spans = [
      ...result.plan.sourceRanges.map((r, i) => ({ ...spoken[i], startSeconds: r.productionStartSeconds, endSeconds: r.productionEndSeconds })),
      ...result.plan.insertedSilences.map(s => ({ kind: "pause", spanId: s.silenceId, reason: "scene pacing", afterSceneId: "scene-3", beforeSceneId: "scene-4", startSeconds: s.startSeconds, endSeconds: s.endSeconds })),
    ].sort((a, b) => a.startSeconds - b.startSeconds);
    timeline.coverage = { ...legacy.coverage, nonSpeechDurationSeconds: .6, totalDurationSeconds: result.totalDurationSeconds };
    expect(validateProductionTimeline(timeline)).toMatchObject({ valid: true });
    expect(validateProductionTimelineCoverage(timeline, f.inputs, { pacingPolicy: result.plan.policy })).toMatchObject({ valid: true });
    expect(validateProductionTimelineCoverage(JSON.parse(serializeProductionTimeline(timeline)), f.inputs,
      { pacingPolicy: result.plan.policy })).toMatchObject({ valid: true });
    for (const change of [
      (t: any) => { t.pacing.acousticEvidence.bindingHash = "stale"; },
      (t: any) => { t.pacing.boundaries[0].derivedSourceSpeechEndSeconds = 2.2; },
      (t: any) => { t.pacing.boundaries[0].acousticDecision.quietStart.frame = 2130; },
      (t: any) => { t.pacing.boundaries[0].acousticDecision = { method: "aligned-quiet" }; },
    ]) {
      const altered = structuredClone(timeline); change(altered);
      expect(validateProductionTimelineCoverage(altered, f.inputs, { pacingPolicy: result.plan.policy }).valid).toBe(false);
    }
    const staleInputs = structuredClone(f.inputs);
    (staleInputs.speechTiming.segments[0].phrases![0].words![0] as any).confidence = .7;
    expect(validateProductionTimelineCoverage(timeline, staleInputs, { pacingPolicy: result.plan.policy }).valid).toBe(false);
  });
  it.each([false, true])("refines a noisy nominal gap; touching=%s", async touching => {
    const f = fixture(touching);
    const before = structuredClone(f.inputs);
    const result = await planScenePacing(f);
    expect(result.status).toBe("planned");
    if (result.status !== "planned") throw new Error(JSON.stringify(result));
    expect(f.speechEdgeProvider.verify).toHaveBeenCalledOnce();
    expect(result.plan.schemaVersion).toBe(3);
    expect(result.plan.policy.algorithmVersion).toBe(3);
    const b = result.plan.boundaries[0];
    expect(b.sourceSpeechEndSeconds).toBe(2);
    expect(b.sourceNextSpeechSeconds).toBe(touching ? 2 : 2.62);
    expect(b).toMatchObject({ derivedSourceSpeechEndSeconds: 2.12, derivedSourceNextSpeechSeconds: 2.52 });
    expect(b.existingSilenceSeconds).toBeCloseTo(.4);
    expect(result.plan.insertedSilences[0].frameCount).toBe(600);
    expect(b.quietEvidence.insertionFrame).toBeGreaterThanOrEqual(2140);
    expect(b.quietEvidence.insertionFrame).toBeLessThanOrEqual(2500);
    expect(b.productionNextSpeechSeconds - b.productionSpeechEndSeconds).toBeCloseTo(1);
    expect(b.visualSwitchSeconds - b.productionSpeechEndSeconds).toBeCloseTo(.6);
    expect((result.plan as any).acousticEvidence.boundaries).toHaveLength(1);
    const restored = Buffer.concat(result.plan.sourceRanges.map(r => f.pcm.subarray(r.sourceStartFrame * 2, r.sourceEndFrame * 2)));
    expect(restored.equals(f.pcm)).toBe(true);
    expect(f.inputs).toEqual(before);
  });

  it.each(["weak", "unstable", "stale", "wrong-model", "wrong-word", "missing-character", "invalid-time", "nonfinite-score", "missing-crop", "duplicate-boundary", "wrong-reference", "displaced"])("rejects %s independent evidence", async kind => {
    const f = fixture();
    f.changeEvidence(e => {
      const crop = e.boundaries[0].crops[0];
      if (kind === "weak") crop.outgoing.characterProbabilities[0] = .1;
      if (kind === "unstable") crop.incoming.startSeconds += .1;
      if (kind === "stale") e.bindingHash = "sha256:stale";
      if (kind === "wrong-model") e.model = { ...e.model, revision: "unreviewed" };
      if (kind === "wrong-word") crop.outgoing.wordId = "other-word";
      if (kind === "missing-character") crop.outgoing.characterProbabilities.pop();
      if (kind === "invalid-time") crop.outgoing.endSeconds = -1;
      if (kind === "nonfinite-score") crop.incoming.characterProbabilities[0] = NaN;
      if (kind === "missing-crop") e.boundaries[0].crops.pop();
      if (kind === "duplicate-boundary") e.boundaries.push(structuredClone(e.boundaries[0]));
      if (kind === "wrong-reference") crop.outgoing.referenceText = "OTHER";
      if (kind === "displaced") {
        for (const c of e.boundaries[0].crops) { c.outgoing.endSeconds = .9; c.incoming.startSeconds = 1.24; }
        f.samples.fill(.2); f.samples.fill(0, 1000, 1220);
      }
    });
    const result = await planScenePacing(f);
    expect(result.status).toBe("blocked");
    if (result.status !== "blocked") throw new Error("unsafe success");
    expect(result.issues[0]).toMatchObject({ code: "unsafe-scene-boundary", sceneId: kind === "unstable" ? "scene-4" : "scene-3", segmentId: "script-context" });
  });

  it("keeps a quiet phoneme inside recognized speech out of the insertion candidates", async () => {
    const f = fixture();
    f.samples.fill(0, 1900, 1980);
    const result = await planScenePacing(f);
    expect(result.status).toBe("planned");
    if (result.status !== "planned") throw new Error(JSON.stringify(result));
    expect(result.plan.boundaries[0].quietEvidence.insertionFrame).toBeGreaterThan(2120);
  });

  it("rejects two independently plausible quiet runs instead of ranking by length", async () => {
    const f = fixture();
    f.samples.fill(.2); f.samples.fill(0, 2440, 2490); f.samples.fill(0, 2500, 2550);
    f.changeEvidence(e => { for (const c of e.boundaries[0].crops) { c.outgoing.endSeconds = 2.3; c.incoming.startSeconds = 2.57; } });
    const result = await planScenePacing(f);
    expect(result.status).toBe("blocked");
  });

  it("requires provider evidence only when strict original-gap verification cannot prove a cut", async () => {
    const f = fixture();
    f.samples.fill(0, 2000, 2620);
    const result = await planScenePacing(f);
    expect(result.status).toBe("planned");
    expect(f.speechEdgeProvider.verify).not.toHaveBeenCalled();
  });

  it("preserves complete native coverage across two files with different sample rates", async () => {
    const f = fixture();
    const phrases = structuredClone(f.inputs.speechTiming.segments[0].phrases!);
    const kinds = ["context", "why_it_matters"] as const;
    const segments = kinds.map((scriptSectionId, i) => ({ ...f.inputs.narration.segments[0],
      segmentId: `source-${i}`, scriptSectionId, text: phrases[i].text, durationSeconds: 2.31, sampleRate: i ? 44100 : 1000 }));
    const inputs = { ...f.inputs,
      editorial: { ...f.inputs.editorial, scriptSections: kinds.map((kind, i) => ({ kind, text: phrases[i].text, claimIds: [] })),
        storyboardScenes: f.inputs.editorial.storyboardScenes.map((s, i) => ({ ...s, scriptSectionIds: [kinds[i]] })) },
      narration: { ...f.inputs.narration, segments },
      speechTiming: { ...f.inputs.speechTiming, segments: segments.map((s, i) => ({ segmentId: s.segmentId,
        durationSeconds: s.durationSeconds, inputAudioHash: s.inputAudioHash,
        phrases: [{ ...phrases[i], startSeconds: i ? .31 : 0, endSeconds: i ? 2.31 : 2,
          words: phrases[i].words!.map(w => ({ ...w, startSeconds: w.startSeconds - (i ? 2.31 : 0), endSeconds: w.endSeconds - (i ? 2.31 : 0) })) }] })) },
    };
    f.changeEvidence(e => { for (const c of e.boundaries[0].crops) { c.incoming.startSeconds = .23; c.incoming.endSeconds = .79; } });
    const result = await planScenePacing({ ...f, inputs, pcmReader: { async readFrames(r) {
      const offset = r.segmentId === "source-0" ? 0 : 2.31;
      return { status: "read", samples: Float32Array.from({ length: r.endFrame - r.startFrame }, (_, i) => {
        const t = offset + (r.startFrame + i) / r.sampleRate;
        return t >= 2.12 - 1e-9 && t < 2.52 - 1e-9 ? 0 : .2;
      }) };
    } } });
    expect(result.status).toBe("planned");
    if (result.status !== "planned") throw new Error(JSON.stringify(result));
    expect(result.plan.boundaries[0].existingSilenceSeconds).toBeCloseTo(.4);
    expect(result.plan.boundaries[0].derivedSourceNextSpeechSeconds).toBeCloseTo(.21);
    for (const source of segments) {
      const ranges = result.plan.sourceRanges.filter(r => r.segmentId === source.segmentId);
      expect(ranges[0].sourceStartFrame).toBe(0);
      expect(ranges.at(-1)!.sourceEndFrame).toBe(Math.round(source.durationSeconds * source.sampleRate));
      for (let i = 1; i < ranges.length; i++) expect(ranges[i].sourceStartFrame).toBe(ranges[i - 1].sourceEndFrame);
    }
    expect(result.totalDurationSeconds).toBeCloseTo(5.22);
  });

  it("rejects quiet in only one stereo channel", async () => {
    const f = fixture();
    (f.inputs.narration.segments[0] as any).channels = 2;
    const result = await planScenePacing({ ...f, pcmReader: { async readFrames(r) {
      const samples = new Float32Array((r.endFrame - r.startFrame) * 2);
      for (let i = 0; i < samples.length; i += 2) { samples[i] = f.samples[r.startFrame + i/2]; samples[i + 1] = .002; }
      return { status: "read", samples };
    } } });
    expect(result.status).toBe("blocked");
  });

  it("rejects a quiet run truncated by the search window", async () => {
    const f = fixture();
    f.samples.fill(0, 1600, 2520);
    f.changeEvidence(e => { for (const c of e.boundaries[0].crops) { c.outgoing.endSeconds = 1.6; c.outgoing.startSeconds = 1.3; } });
    expect((await planScenePacing(f)).status).toBe("blocked");
  });

  it("preserves actionable provider failure without producing a partial plan", async () => {
    const f = fixture();
    const result = await planScenePacing({ ...f, speechEdgeProvider: { async verify() {
      return { status: "blocked", issues: [{ code: "pacing-tool-unavailable", message: "Install the pinned acoustic model and retry." }] };
    } } });
    expect(result).toEqual({ status: "blocked", issues: [{ code: "pacing-tool-unavailable", message: "Install the pinned acoustic model and retry." }] });
  });

  it("rejects refinements that reuse one gap and reverse a shared scene word's derived duration", async () => {
    const f = fixture();
    const texts = ["Light ends.", "Stop.", "Particles begin."];
    const ranges = [[[0, .5], [.5, 1]], [[1.2, 1.8]], [[2, 2.5], [2.5, 3]]];
    const phrases = texts.map((text, i) => ({ phraseId: `p${i}`, text, startSeconds: ranges[i][0][0],
      endSeconds: ranges[i].at(-1)![1], confidence: 1, provenance: "forced-aligned" as const,
      words: text.split(" ").map((text, j) => ({ wordId: `w${i}-${j}`, text,
        startSeconds: ranges[i][j][0], endSeconds: ranges[i][j][1], confidence: 1, provenance: "forced-aligned" as const })) }));
    const text = texts.join(" ");
    const inputs = { ...f.inputs,
      editorial: { ...f.inputs.editorial, scriptSections: [{ kind: "context" as const, text, claimIds: [] }],
        storyboardScenes: texts.map((narration, i) => ({ ...f.inputs.editorial.storyboardScenes[0], sceneId: `scene-${i}`, order: i, narration, startSeconds: i, endSeconds: i + 1 })) },
      narration: { ...f.inputs.narration, segments: [{ ...f.inputs.narration.segments[0], text }] },
      speechTiming: { ...f.inputs.speechTiming, segments: [{ ...f.inputs.speechTiming.segments[0], phrases }] },
    };
    f.samples.fill(.2); f.samples.fill(0, 1300, 1700);
    const provider = { async verify(request: any) {
      const contexts = createSpeechEdgeContexts(request.inputs, request.boundaries);
      const evidence: any = { schemaVersion: 2, algorithmVersion: 3, referenceAuthority: contexts[0].referenceAuthority,
        model, runtime: sceneSpeechEdgeRuntime, bindingHash: request.bindingHash,
        boundaries: request.boundaries.map((b: any, i: number) => ({ outgoingSceneId: b.outgoingSceneId, incomingSceneId: b.incomingSceneId,
          crops: [.1, .18].map((paddingSeconds, j) => ({ paddingSeconds,
            contextHash: createSpeechEdgeContexts(request.inputs, request.boundaries)[i].crops[j].contextHash,
            outgoing: { wordId: b.outgoingWordId, referenceText: i ? "STOP" : "ENDS", startSeconds: i ? 1.2 : .6, endSeconds: i ? 1.25 : 1.1, characterProbabilities: Array(4).fill(.99) },
            incoming: { wordId: b.incomingWordId, referenceText: i ? "PARTICLES" : "STOP", startSeconds: 1.72, endSeconds: i ? 2.5 : 1.85, characterProbabilities: Array(i ? 9 : 4).fill(.99) },
          })) })),
      };
      return { status: "verified" as const, evidence: { ...evidence, evidenceHash: hashSceneSpeechEdgeEvidence(evidence) } };
    } };
    expect((await planScenePacing({ inputs, pcmReader: f.pcmReader, speechEdgeProvider: provider })).status).toBe("blocked");
  });
});
