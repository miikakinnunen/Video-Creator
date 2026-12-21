import { expect, it } from "vitest";
import { createProductionRenderPackageUpstreamReader, matchSceneSpeechBoundaries, planScenePacing } from "../../src/index.js";
import type { NumericAudioSpeechPlan } from "../../src/narration/numeric-speech-current.js";
import { composeNumericSpeechPlan } from "../../src/narration/numeric-speech-plan.js";
import { reconcileScriptSpeechTiming, resolveReconciledSpeechTiming } from "../../src/narration/script-word-reconciliation.js";
import { NUMERIC_SPEECH_POLICY, parseNumericSpeech, reviewRejectedNumericPhrase } from "../../src/shared/numeric-speech.js";
import {
  hashSceneSpeechEdgeEvidence, sceneSpeechEdgeBindingHash, sceneSpeechEdgeModel, sceneSpeechEdgeRuntime,
  validateSceneSpeechEdgeEvidence,
} from "../../src/timeline/scene-acoustic-boundaries.js";
import { createSpeechEdgeContexts } from "../../src/timeline/speech-edge-contexts.js";
import type { ProductionTimelineCurrentInputs } from "../../src/timeline/timeline-input-reader.js";
import { createPacingFixture } from "../29_add-natural-scene-pauses/fixtures/pacing-fixtures.js";
import { pacingShellFixture } from "../29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.js";
import { measuredTiming } from "../31_reconcile-anchored-caption-spans/fixtures.js";

const tail = "Particles reveal the pattern.";
const measured = ["They", "counted", "52", "7-day", "weeks."];
const referenceText = "FIFTY TWO SEVEN DAY WEEKS";

function referenceFixture(phrase: string, wordTexts = measured, phraseText = wordTexts.join(" ")) {
  const f = createPacingFixture();
  const source = f.inputs.narration.segments[0];
  const approved = `They counted ${phrase}.`;
  const text = `${approved} ${tail}`;
  const options = { policy: NUMERIC_SPEECH_POLICY, sourceId: source.segmentId } as const;
  const expression = parseNumericSpeech(text, options).expressions[0];
  const review = reviewRejectedNumericPhrase({ text, options, expressionId: expression.expressionId });
  if (review.status !== "ready" || !review.suggestion) throw new Error("Missing fixture grouping");
  const composed = composeNumericSpeechPlan({ segmentId: source.segmentId, displayText: text,
    scriptApproval: f.inputs.editorial.scriptApproval, documentRevision: 1,
    choices: [{ choiceId: "review", revision: 1, expressionId: expression.expressionId,
      groupedPhrase: review.suggestion, effectiveBinding: `sha256:${"f".repeat(64)}` }],
  });
  if (composed.status !== "resolved") throw new Error(JSON.stringify(composed));
  const speechPlan: NumericAudioSpeechPlan = { schemaVersion: 3, plan: composed.plan,
    providerRequestText: composed.plan.spokenText, inputAudioHash: source.inputAudioHash,
    providerMetadata: { schemaVersion: 1, id: "kokoro-local", model: "fixture" } };
  const first = f.phrases[0];
  const words = wordTexts.map((word, i) => ({ ...first.words![0], text: word, wordId: `grouped-${i}`,
    startSeconds: i * .4, endSeconds: (i + 1) * .4 }));
  const timingSegment = { segmentId: source.segmentId, durationSeconds: source.durationSeconds,
    inputAudioHash: source.inputAudioHash, audioArtifactRef: source.audioArtifactRef,
    phrases: [{ ...first, endSeconds: words.at(-1)!.endSeconds, text: phraseText, words }, f.phrases[1]] };
  const reconciliationInput = { timing: { ...measuredTiming(text), segments: [timingSegment] },
    approvedSegments: [{ segmentId: source.segmentId, text }], numericSpeech: { audioPlans: { [source.segmentId]: speechPlan } } };
  const result = reconcileScriptSpeechTiming(reconciliationInput);
  return { f, source, speechPlan, text, approved, words, timingSegment, result, reconciliationInput };
}

it.each([
  { words: ["They", "counted", "52", "seven", "-day", "weeks."], phrase: "They counted 52 seven-day weeks.", accepted: true },
  { words: ["They", "counted", "52", "seven-", "day", "weeks."], phrase: "They counted 52 seven-day weeks.", accepted: true },
  { words: ["They", "counted", "52", "seven", "-day", "weeks."], phrase: "They counted 52 seven -day weeks.", accepted: false },
  { words: ["They", "counted", "53", "seven", "-day", "weeks."], phrase: "They counted 53 seven-day weeks.", accepted: false },
  { words: ["They", "counted", "52", "seven", "-hour", "weeks."], phrase: "They counted 52 seven-hour weeks.", accepted: false },
])("checks measured grouped phrase $phrase with pieces $words", ({ words: observed, phrase, accepted }) => {
  const { words, result, reconciliationInput } = referenceFixture("fifty-two seven-day weeks", observed, phrase);
  if (!accepted) {
    expect(result).toMatchObject({ status: "blocked", issues: [{ code: "numeric-semantic-conflict" }] });
    return;
  }
  expect(result.status, JSON.stringify(result)).toBe("resolved");
  if (result.status !== "resolved") throw new Error("Expected grouped measured support");
  expect(result.timing.segments).toEqual(reconciliationInput.timing.segments);
  expect(result.timing.reconciliation).toMatchObject({
    policy: { groupedHyphenSupport: "original-phrase-v1" },
    numericAuthority: { groups: expect.arrayContaining([expect.objectContaining({
      referenceText, sourceWordIds: words.slice(2).map(word => word.wordId),
      startSeconds: words[2].startSeconds, endSeconds: words.at(-1)!.endSeconds,
    })]) },
  });
  expect(resolveReconciledSpeechTiming({ ...reconciliationInput, timing: result.timing })).toEqual(result);
});

function productionFixture(phrase: string) {
  const { f, source, speechPlan, text, approved, words, timingSegment, result } = referenceFixture(phrase);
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

it.each(["fifty-two seven-day weeks", "52 7-day weeks"])("validates the same complete measured boundary reference for %s", async phrase => {
  const { inputs, timingSegment, words } = productionFixture(phrase);
  const matched = matchSceneSpeechBoundaries(inputs);
  expect(matched).toMatchObject({ status: "matched", boundaries: [{ outgoingWordId: words[4].wordId, sourceSpeechEndSeconds: 2 }] });
  if (matched.status !== "matched") throw new Error(JSON.stringify(matched));
  const [context] = createSpeechEdgeContexts(inputs, matched.boundaries);
  expect(context.referenceAuthority.groups).toContainEqual(expect.objectContaining({
    referenceText, sourceWordIds: words.slice(2).map(word => word.wordId), startSeconds: .8, endSeconds: 2,
  }));
  for (const crop of context.crops) expect(crop.groups).toContainEqual({
    referenceText, wordIds: words.slice(2).map(word => word.wordId), segmentId: inputs.narration.segments[0].segmentId,
  });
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
        outgoing: edgeWord(boundary.outgoingWordId!, referenceText, .8, 2),
        incoming: edgeWord(boundary.incomingWordId!, "PARTICLES", boundary.sourceNextSpeechSeconds, boundary.sourceNextSpeechSeconds + .4),
      })) }],
  };
  const envelope = { ...legacyEnvelope, schemaVersion: 2 as const, algorithmVersion: 3 as const, referenceAuthority: context.referenceAuthority };
  const evidence = { ...envelope, evidenceHash: hashSceneSpeechEdgeEvidence(envelope) };
  expect(validateSceneSpeechEdgeEvidence(evidence, inputs, matched.boundaries)).toBe(true);
  expect(validateSceneSpeechEdgeEvidence({ ...legacyEnvelope, evidenceHash: hashSceneSpeechEdgeEvidence(legacyEnvelope) },
    inputs, matched.boundaries)).toBe(false);
  const wrong = { ...envelope, boundaries: envelope.boundaries.map(row => ({ ...row, crops: row.crops.map(crop =>
    ({ ...crop, outgoing: edgeWord(crop.outgoing.wordId, "FIFTY THREE SEVEN DAY WEEKS", .8, 2) })) })) };
  expect(validateSceneSpeechEdgeEvidence({ ...wrong, evidenceHash: hashSceneSpeechEdgeEvidence(wrong) }, inputs, matched.boundaries)).toBe(false);
  expect(await planScenePacing({ inputs, pcmReader: { async readFrames({ startFrame, endFrame, channels }) {
    return { status: "read", samples: new Float32Array((endFrame - startFrame) * channels).fill(.25) };
  } } })).toMatchObject({ status: "blocked", issues: expect.arrayContaining([expect.objectContaining({ code: "unsafe-scene-boundary" })]) });
  const partial: ProductionTimelineCurrentInputs = { ...inputs, speechTiming: { ...inputs.speechTiming,
    segments: [{ ...timingSegment, phrases: [{ ...timingSegment.phrases[0], text: measured.slice(0, -1).join(" "),
      words: words.slice(0, -1) }, timingSegment.phrases[1]] }],
  } };
  expect(matchSceneSpeechBoundaries(partial)).toMatchObject({ status: "blocked",
    issues: expect.arrayContaining([expect.objectContaining({ code: "numeric-choice-stale" })]) });
  expect(validateSceneSpeechEdgeEvidence(evidence, partial, matched.boundaries)).toBe(false);
});

it("stales the timeline and package prerequisite after grouped authority is revoked", async () => {
  const f = await pacingShellFixture({
    scriptText: { hook: `They tracked all the first seven weeks. ${tail}` },
    measuredFirstPhrase: { "script-hook": ["They", "tracked", "all", "the", "1st", "seven", "weeks."] },
  });
  try {
    const { client, projectId, dependencies } = f;
    const state = await client.readNumericSpeechPreparation(projectId);
    if (state.status !== "ready") throw new Error(JSON.stringify(state));
    const { segmentId, expression } = state.unresolved[0];
    const suggestion = state.reviewOptions[expression.expressionId].grouping?.suggestion;
    if (!suggestion) throw new Error("Missing fixture grouping");
    const saved = await client.saveNumericSpeechReviewBatch(projectId, {
      actor: "operator", expectedRevision: state.revision, snapshotToken: state.snapshot.snapshotToken, mutationId: "production-grouping",
      items: [{ segmentId, expressionId: expression.expressionId, choice: {
        kind: "grouped", range: suggestion.range, grouping: suggestion.grouping,
      } }],
    });
    if (saved.status !== "saved") throw new Error(JSON.stringify(saved));
    expect(await client.generateNarration(projectId)).toMatchObject({ status: "succeeded" });
    expect(await client.generateSubtitleTiming(projectId)).toMatchObject({ status: "succeeded" });
    await client.exportSubtitles(projectId);
    expect(await client.generateProductionTimeline(projectId)).toMatchObject({ status: "succeeded" });
    expect(await dependencies.timeline!.readiness({ projectId })).toMatchObject({ status: "ready" });
    expect(await client.revokeNumericSpeechReview(projectId, {
      actor: "operator", reason: "Reopen production grouping", expectedRevision: saved.state.revision,
      snapshotToken: saved.state.snapshot.snapshotToken, expressionId: expression.expressionId, decisionId: saved.decisions[0].decisionId,
    })).toMatchObject({ status: "revoked" });
    expect(await dependencies.timeline!.readiness({ projectId })).toMatchObject({ status: "stale",
      issues: expect.arrayContaining([expect.objectContaining({ code: "numeric-choice-stale", segmentId })]) });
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
