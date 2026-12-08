import { expect, it } from "vitest";
import { createProductionRenderPackageUpstreamReader, matchSceneSpeechBoundaries, planScenePacing } from "../../src/index.js";
import type { NumericAudioSpeechPlan } from "../../src/narration/numeric-speech-current.js";
import { composeNumericSpeechPlan } from "../../src/narration/numeric-speech-plan.js";
import { reconcileScriptSpeechTiming } from "../../src/narration/script-word-reconciliation.js";
import { NUMERIC_SPEECH_POLICY, parseNumericSpeech } from "../../src/shared/numeric-speech.js";
import {
  hashSceneSpeechEdgeEvidence, sceneSpeechEdgeBindingHash, sceneSpeechEdgeModel, sceneSpeechEdgeRuntime,
  validateSceneSpeechEdgeEvidence,
} from "../../src/timeline/scene-acoustic-boundaries.js";
import { createSpeechEdgeContexts } from "../../src/timeline/speech-edge-contexts.js";
import type { ProductionTimelineCurrentInputs } from "../../src/timeline/timeline-input-reader.js";
import { createPacingFixture } from "../29_add-natural-scene-pauses/fixtures/pacing-fixtures.js";
import { pacingShellFixture } from "../29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.js";
import { measuredTiming } from "../31_reconcile-anchored-caption-spans/fixtures.js";
import { reviewedPhrases } from "./fixtures.js";

const phrase = reviewedPhrases.missionNumbers.phrase;
const approved = `They tracked all the missions ${phrase}.`;
const tail = "Particles reveal the pattern.";
const measured = ["They", "tracked", "all", "the", "missions", "16", "and", "17."];

function referenceFixture() {
  const f = createPacingFixture();
  const source = f.inputs.narration.segments[0];
  const text = `${approved} ${tail}`;
  const expression = parseNumericSpeech(text, { policy: NUMERIC_SPEECH_POLICY, sourceId: source.segmentId }).expressions[0];
  const composed = composeNumericSpeechPlan({ segmentId: source.segmentId, displayText: text,
    scriptApproval: f.inputs.editorial.scriptApproval, documentRevision: 1,
    choices: [{ choiceId: "review", revision: 1, expressionId: expression.expressionId, reviewedWording: { kind: "as-written" } }],
  });
  if (composed.status !== "resolved") throw new Error(JSON.stringify(composed));
  const speechPlan: NumericAudioSpeechPlan = { schemaVersion: 2, plan: composed.plan,
    providerRequestText: composed.plan.spokenText, inputAudioHash: source.inputAudioHash,
    providerMetadata: { schemaVersion: 1, id: "kokoro-local", model: "fixture", voice: "fixture" } };
  const first = f.phrases[0];
  const words = measured.map((word, i) => ({ ...first.words![0], text: word, wordId: `reviewed-${i}`,
    startSeconds: i / 4, endSeconds: (i + 1) / 4 }));
  const timingSegment = { segmentId: source.segmentId, durationSeconds: source.durationSeconds,
    inputAudioHash: source.inputAudioHash, audioArtifactRef: source.audioArtifactRef,
    phrases: [{ ...first, text: measured.join(" "), words }, f.phrases[1]] };
  const result = reconcileScriptSpeechTiming({ timing: { ...measuredTiming(text), segments: [timingSegment] },
    approvedSegments: [{ segmentId: source.segmentId, text }], numericSpeech: { audioPlans: { [source.segmentId]: speechPlan } } });
  if (result.status !== "resolved") throw new Error(JSON.stringify(result));
  const inputs: ProductionTimelineCurrentInputs = {
    ...f.inputs,
    editorial: { ...f.inputs.editorial,
      scriptSections: f.inputs.editorial.scriptSections.map(section => ({ ...section, text })),
      storyboardScenes: f.inputs.editorial.storyboardScenes.map((scene, i) => ({ ...scene, narration: i === 0 ? approved : tail })),
    },
    narration: { ...f.inputs.narration, segments: [{ ...source, text, sampleRate: f.sampleRate, channels: f.channels, speechPlan }] },
    speechTiming: { ...f.inputs.speechTiming, segments: [timingSegment],
      reconciliation: result.timing.reconciliation, effectiveCaptionSegments: result.effectiveSegments },
  };
  return { inputs, timingSegment, words };
}

it("uses the reviewed group at a scene edge and rejects changed original recognition despite current-looking caption coverage", async () => {
  const { inputs, timingSegment, words } = referenceFixture();
  const matched = matchSceneSpeechBoundaries(inputs);
  expect(matched).toMatchObject({ status: "matched", boundaries: [{ outgoingWordId: words[7].wordId, sourceSpeechEndSeconds: 2 }] });
  if (matched.status !== "matched") throw new Error(JSON.stringify(matched));
  const [context] = createSpeechEdgeContexts(inputs, matched.boundaries);
  expect(context.referenceAuthority.groups).toContainEqual(expect.objectContaining({
    referenceText: "SIXTEEN AND SEVENTEEN", sourceWordIds: words.slice(5).map(word => word.wordId),
    startSeconds: 1.25, endSeconds: 2,
  }));
  const [boundary] = matched.boundaries;
  const edgeWord = (wordId: string, referenceText: string, startSeconds: number, endSeconds: number) => ({
    wordId, referenceText, startSeconds, endSeconds,
    characterProbabilities: Array(referenceText.replaceAll(" ", "").length).fill(.99),
  });
  const legacyEnvelope = {
    schemaVersion: 1 as const, algorithmVersion: 2 as const, bindingHash: sceneSpeechEdgeBindingHash(inputs, matched.boundaries),
    model: sceneSpeechEdgeModel, runtime: sceneSpeechEdgeRuntime,
    boundaries: [{ outgoingSceneId: boundary.outgoingSceneId, incomingSceneId: boundary.incomingSceneId,
      crops: context.crops.map(crop => ({ paddingSeconds: crop.paddingSeconds, contextHash: crop.contextHash,
        outgoing: edgeWord(boundary.outgoingWordId!, "SIXTEEN AND SEVENTEEN", 1.25, 2),
        incoming: edgeWord(boundary.incomingWordId!, "PARTICLES", boundary.sourceNextSpeechSeconds, boundary.sourceNextSpeechSeconds + .4),
      })) }],
  };
  const envelope = { ...legacyEnvelope, schemaVersion: 2 as const, algorithmVersion: 3 as const, referenceAuthority: context.referenceAuthority };
  const evidence = { ...envelope, evidenceHash: hashSceneSpeechEdgeEvidence(envelope) };
  expect(validateSceneSpeechEdgeEvidence(evidence, inputs, matched.boundaries)).toBe(true);
  expect(await planScenePacing({ inputs, pcmReader: { async readFrames({ startFrame, endFrame, channels }) {
    return { status: "read", samples: new Float32Array((endFrame - startFrame) * channels).fill(.25) };
  } } })).toMatchObject({ status: "blocked", issues: expect.arrayContaining([expect.objectContaining({ code: "unsafe-scene-boundary" })]) });
  const changed: ProductionTimelineCurrentInputs = { ...inputs, speechTiming: { ...inputs.speechTiming,
    segments: [{ ...timingSegment, phrases: [{ ...timingSegment.phrases[0], text: measured.join(" ").replace("17.", "19."),
      words: words.map((word, i) => i === 7 ? { ...word, text: "19." } : word) }, timingSegment.phrases[1]] }],
  } };
  expect(matchSceneSpeechBoundaries(changed)).toMatchObject({ status: "blocked",
    issues: [expect.objectContaining({ code: "numeric-semantic-conflict" })] });
  expect(validateSceneSpeechEdgeEvidence(evidence, changed, matched.boundaries)).toBe(false);
  expect(validateSceneSpeechEdgeEvidence({ ...legacyEnvelope, evidenceHash: hashSceneSpeechEdgeEvidence(legacyEnvelope) },
    inputs, matched.boundaries)).toBe(false);
});

it("stales production readiness and prevents package preparation after a reviewed choice changes", async () => {
  const f = await pacingShellFixture({
    scriptText: { hook: `They tracked both missions ${phrase}. ${tail}` },
    measuredFirstPhrase: { "script-hook": ["They", "tracked", "both", "missions", "16", "and", "17."] },
  });
  try {
    const { client, projectId, dependencies } = f;
    const state = await client.readNumericSpeech(projectId);
    if (state.status !== "ready") throw new Error(JSON.stringify(state));
    const entry = state.expressions.find(row => row.expression.text === phrase)!;
    const request = { actor: "operator", expressionId: entry.expression.expressionId,
      binding: entry.bindings["new-synthesis"], mode: "new-synthesis" as const };
    expect(await client.setNumericPronunciation(projectId, { ...request, expectedRevision: state.revision,
      reviewedWording: { kind: "as-written" } })).toMatchObject({ status: "saved" });
    expect(await client.generateNarration(projectId)).toMatchObject({ status: "succeeded" });
    expect(await client.generateSubtitleTiming(projectId)).toMatchObject({ status: "succeeded" });
    await client.exportSubtitles(projectId);
    expect(await client.generateProductionTimeline(projectId)).toMatchObject({ status: "succeeded" });
    expect(await dependencies.timeline!.readiness({ projectId })).toMatchObject({ status: "ready" });
    const next = await client.readNumericSpeech(projectId);
    if (next.status !== "ready") throw new Error(JSON.stringify(next));
    expect(await client.setNumericPronunciation(projectId, { ...request, expectedRevision: next.revision,
      reviewedWording: { kind: "spoken", text: "Sixteen and seventeen" } })).toMatchObject({ status: "saved" });
    expect(await dependencies.timeline!.readiness({ projectId })).toMatchObject({ status: "stale",
      issues: expect.arrayContaining([expect.objectContaining({ code: "numeric-choice-stale", segmentId: "script-hook" })]) });
    const packages = createProductionRenderPackageUpstreamReader({ timeline: dependencies.timeline!,
      workspace: { loadProject: input => dependencies.workspace.loadProject!(input) },
      materialization: { readState: async () => ({ status: "blocked", issues: [], warnings: [] }) },
      assets: { ensureAssetRegistry: input => dependencies.assets!.ensureAssetRegistry!(input) },
    });
    expect(await packages.readCurrent(projectId)).toMatchObject({ status: "blocked", issues: expect.arrayContaining([
      expect.objectContaining({ code: "missing-upstream-input", field: "productionTimeline" }),
    ]) });
  } finally { await f.cleanup(); }
}, 30_000);
