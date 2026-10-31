import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { reconcileScriptSpeechTiming } from "../../src/narration/script-word-reconciliation.js";
import { matchSceneSpeechBoundaries } from "../../src/timeline/scene-speech-boundaries.js";
import { createPacingFixture } from "../29_add-natural-scene-pauses/fixtures/pacing-fixtures.js";
import type { ProductionTimelineCurrentInputs } from "../../src/timeline/timeline-input-reader.js";
import { composeNumericSpeechPlan } from "../../src/narration/numeric-speech-plan.js";

const capture = JSON.parse(readFileSync(new URL("./fixtures/split-percent-capture.json", import.meta.url), "utf8"));
function input(text = capture.displayText, pieces?: string[]): ProductionTimelineCurrentInputs {
  const timing = structuredClone(capture.rawTiming), speechPlan = structuredClone(capture.speechPlan);
  if (pieces) {
    const phrase = timing.segments[0].phrases[0];
    phrase.text = text;
    phrase.words = pieces.map((text, i) => ({ wordId: `piece-${i}`, text, startSeconds: i * .2, endSeconds: (i + 1) * .2, confidence: 1, provenance: "transcribed" }));
    phrase.endSeconds = pieces.length * .2;
    const plan = composeNumericSpeechPlan({ segmentId: "script-hook", displayText: text,
      scriptApproval: speechPlan.plan.scriptApproval, documentRevision: 0 });
    if (plan.status !== "resolved") throw new Error(JSON.stringify(plan));
    speechPlan.plan = plan.plan; speechPlan.providerRequestText = plan.plan.spokenText;
  }
  const reconciled = reconcileScriptSpeechTiming({ timing,
    approvedSegments: [{ segmentId: "script-hook", text }],
    numericSpeech: { audioPlans: { "script-hook": speechPlan } } });
  if (reconciled.status !== "resolved") throw new Error(JSON.stringify(reconciled));
  const base = createPacingFixture().inputs, source = timing.segments[0];
  return { ...base, editorial: { ...base.editorial,
    scriptSections: [{ kind: "hook", text, claimIds: [] }],
    storyboardScenes: [{ ...base.editorial.storyboardScenes[0], sceneId: "numeric-scene", order: 1,
      scriptSectionIds: ["hook"], narration: text, startSeconds: 0, endSeconds: source.durationSeconds }] },
    narration: { ...base.narration, segments: [{ ...base.narration.segments[0], segmentId: "script-hook",
      scriptSectionId: "hook", text, durationSeconds: source.durationSeconds,
      inputAudioHash: source.inputAudioHash, audioArtifactRef: source.audioArtifactRef, speechPlan }] },
    speechTiming: { ...base.speechTiming, segments: timing.segments, reconciliation: reconciled.timing.reconciliation,
      effectiveCaptionSegments: reconciled.effectiveSegments } };
}
describe("original numeric pieces in semantic scene matching", () => {
  it("accepts the captured complete percentage group without inventing a cut or changing original support", () => {
    const current = input(), before = structuredClone(current);
    expect(matchSceneSpeechBoundaries(current)).toEqual({ status: "matched", boundaries: [] });
    expect(current).toEqual(before);
  });
  it.each(["missing-symbol", "phrase-disagrees", "overlap", "nonfinite", "unproved", "non-numeric-symbol"])("blocks %s despite copied effective group claims", change => {
    const current = input(), phrase = current.speechTiming.segments[0].phrases![0];
    if (change === "missing-symbol") (phrase as any).words = phrase.words!.filter(w => w.text !== "%");
    if (change === "phrase-disagrees") (phrase as any).text = phrase.text.replace("12.5%", "12.6%");
    if (change === "overlap") (phrase.words!.find(w => w.text === "%") as any).startSeconds = 2;
    if (change === "nonfinite") (phrase.words!.find(w => w.text === "%") as any).endSeconds = NaN;
    if (change === "unproved") (current.speechTiming as any).reconciliation = undefined;
    if (change === "non-numeric-symbol") (phrase.words!.find(w => w.text === "%") as any).text = "@";
    expect(matchSceneSpeechBoundaries(current).status).toBe("blocked");
  });
  it.each([
    ["Value -12.50 today.", ["Value", "-", "12", ".50", "today."]],
    ["Value £12.50 today.", ["Value", "£", "12", ".50", "today."]],
    ["The 21st item arrived.", ["The", "21", "st", "item", "arrived."]],
    ["On 1989-06-04 today.", ["On", "1989", "-", "06", "-", "04", "today."]],
    ["We saw 12.5% then 12.5% today.", ["We", "saw", "12", ".5", "%", "then", "12", ".5", "%", "today."]],
  ] as const)("matches complete original pieces for %s", (text, pieces) => {
    const current = input(text, [...pieces]), before = structuredClone(current);
    expect(matchSceneSpeechBoundaries(current)).toEqual({ status: "matched", boundaries: [] });
    expect(current).toEqual(before);
  });
  it.each(["missing-group-piece", "changed-group-support", "nonfinite-group-support"])("rejects copied group claims with %s", change => {
    const current = input();
    const proof = current.speechTiming.reconciliation;
    if (proof?.schemaVersion !== 3) throw new Error("Expected current numeric proof");
    for (const segments of [current.speechTiming.effectiveCaptionSegments!, proof.effectiveSegments]) {
      const group = segments[0].units.find(u => u.text === "12.5%")!;
      if (change === "missing-group-piece") (group as any).sourceWordIds = group.sourceWordIds.slice(0, -1);
      else (group as any).endSeconds = change === "nonfinite-group-support" ? NaN : 3.14;
    }
    expect(matchSceneSpeechBoundaries(current).status).toBe("blocked");
  });
  it("does not invent an internal scene endpoint in the complete numeric group", () => {
    const current = input("Rate was 12.5%.", ["Rate", "was", "12", ".5", "%."]);
    const scene = current.editorial.storyboardScenes[0];
    (current.editorial as any).storyboardScenes = [
      { ...scene, narration: "Rate was 12.", endSeconds: .6 },
      { ...scene, sceneId: "inside-percent", order: 2, narration: ".5%.", startSeconds: .6 }
    ];
    expect(matchSceneSpeechBoundaries(current).status).toBe("blocked");
  });
  it("keeps legacy symbol validation unchanged", () => {
    const current = input();
    (current.speechTiming as any).reconciliation = { ...current.speechTiming.reconciliation, schemaVersion: 2, algorithmVersion: 3 };
    expect(matchSceneSpeechBoundaries(current).status).toBe("blocked");
  });
});
