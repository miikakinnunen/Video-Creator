import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { reconcileScriptSpeechTiming } from "../../src/narration/script-word-reconciliation.js";
import type { ScriptSpeechTimingInput } from "../../src/narration/script-word-reconciliation.js";
import { measuredTiming } from "../31_reconcile-anchored-caption-spans/fixtures.js";
import { composeNumericSpeechPlan } from "../../src/narration/numeric-speech-plan.js";
import { prepareTimelineAcousticReferenceInputs, resolveTimelineAcousticReferenceGroups } from "../../src/timeline/timeline-acoustic-reference-groups.js";
import { resolveAcousticReferenceGroups } from "../../src/timeline/numeric-acoustic-references.js";

/** Captured real recognition splits an intact phrase's percentage into three
 * measured pieces. No synthetic confidence, repaired tokens or new timings. */
const capture = JSON.parse(readFileSync(new URL("./fixtures/split-percent-capture.json", import.meta.url), "utf8"));
const request = (): ScriptSpeechTimingInput => ({
  timing: structuredClone(capture.rawTiming),
  approvedSegments: [{ segmentId: "script-hook", text: capture.displayText }],
  numericSpeech: { audioPlans: { "script-hook": structuredClone(capture.speechPlan) } }
});
function synthetic(displayText: string, pieces: string[], phraseText = displayText): ScriptSpeechTimingInput {
  const raw = measuredTiming(pieces.join(" "));
  const timing = { ...raw, segments: raw.segments.map(s => ({ ...s, segmentId: "script-hook",
    inputAudioHash: capture.speechPlan.inputAudioHash, phrases: s.phrases.map(p => ({ ...p, text: phraseText })) })) };
  const plan = composeNumericSpeechPlan({ segmentId: "script-hook", displayText,
    scriptApproval: capture.speechPlan.plan.scriptApproval, documentRevision: 0 });
  if (plan.status !== "resolved") throw new Error(JSON.stringify(plan));
  return { timing, approvedSegments: [{ segmentId: "script-hook", text: displayText }],
    numericSpeech: { audioPlans: { "script-hook": { ...capture.speechPlan, plan: plan.plan, providerRequestText: plan.plan.spokenText } } } };
}
function referenceInput(input: ScriptSpeechTimingInput, result: ReturnType<typeof reconcileScriptSpeechTiming>) {
  if (result.status !== "resolved") throw new Error(JSON.stringify(result));
  return { narration: { segments: input.timing.segments.map(s => ({ segmentId: s.segmentId,
    text: input.approvedSegments.find(a => a.segmentId === s.segmentId)!.text,
    inputAudioHash: s.inputAudioHash, durationSeconds: s.durationSeconds, speechPlan: input.numericSpeech?.audioPlans?.[s.segmentId] })) },
    speechTiming: { segments: input.timing.segments, reconciliation: result.timing.reconciliation, effectiveCaptionSegments: result.effectiveSegments } };
}

describe("complete numeric expressions across measured token pieces", () => {
  it("publishes the captured percentage with every original piece and unchanged outer support", () => {
    const input = request(), before = structuredClone(input);
    const result = reconcileScriptSpeechTiming(input);
    expect(result.status, JSON.stringify(result)).toBe("resolved");
    if (result.status !== "resolved") throw new Error("Expected complete numeric correspondence");
    const group = result.effectiveSegments![0].units.find(u => u.text === "12.5%");
    const pieces = input.timing.segments[0].phrases[0].words!.slice(5, 8);
    expect(pieces.map(w => w.text)).toEqual(["12", ".5", "%"]);
    expect(group).toMatchObject({ sourceWordIds: pieces.map(w => w.wordId),
      startSeconds: pieces[0].startSeconds, endSeconds: pieces[2].endSeconds });
    expect(result.timing.segments).toEqual(input.timing.segments);
    expect(input).toEqual(before);
    const references = resolveTimelineAcousticReferenceGroups(referenceInput(input, result));
    expect(references.status).toBe("resolved");
    if (references.status !== "resolved") throw new Error(JSON.stringify(references));
    expect(references.groups.find(g => g.displayText === "12.5%")).toMatchObject({
      referenceText: "TWELVE POINT FIVE PERCENT", sourceWordIds: pieces.map(w => w.wordId),
      startSeconds: 2.1, endSeconds: 3.58 });
  });

  it.each(["changed-fraction", "missing-percent"])("rejects %s despite the saved synthesis plan", change => {
    const input = request(), segment = input.timing.segments[0], phrase = segment.phrases[0];
    const words = change === "changed-fraction"
      ? phrase.words!.map(w => w.text === ".5" ? { ...w, text: ".6" } : w)
      : phrase.words!.filter(w => w.text !== "%");
    const timing = { ...input.timing, segments: [{ ...segment, phrases: [{ ...phrase, words,
      text: phrase.text.replace("12.5%", change === "changed-fraction" ? "12.6%" : "12.5") }] }] };
    expect(reconcileScriptSpeechTiming({ ...input, timing }).status).toBe("blocked");
  });

  it.each([
    ["Value -12.50 today.", ["Value", "-", "12", ".50", "today."]],
    ["Value £12.50 today.", ["Value", "£", "12", ".50", "today."]],
    ["The 21st item arrived.", ["The", "21", "st", "item", "arrived."]],
    ["On 1989-06-04 today.", ["On", "1989", "-", "06", "-", "04", "today."]],
  ] as const)("keeps full expression pieces and reference ownership for %s", (text, pieces) => {
    const input = synthetic(text, [...pieces]), before = structuredClone(input);
    const result = reconcileScriptSpeechTiming(input);
    expect(result.status, JSON.stringify(result)).toBe("resolved");
    expect(resolveTimelineAcousticReferenceGroups(referenceInput(input, result)).status).toBe("resolved");
    expect(input).toEqual(before);
  });

  it("keeps repeated piece bundles distinct", () => {
    const input = synthetic("We saw 12.5% then 12.5% today.", ["We", "saw", "12", ".5", "%", "then", "12", ".5", "%", "today."]);
    const result = reconcileScriptSpeechTiming(input);
    expect(result.status, JSON.stringify(result)).toBe("resolved");
    if (result.status !== "resolved") throw new Error(JSON.stringify(result));
    const groups = result.effectiveSegments![0].units.filter(u => u.text === "12.5%");
    expect(groups).toHaveLength(2);
    expect(groups.map(g => g.sourceWordIds)).toEqual([["w2", "w3", "w4"], ["w6", "w7", "w8"]]);
  });

  it.each(["source-disagrees", "source-spaced", "missing-symbol"])("rejects unproven source joins: %s", mode => {
    const pieces = ["Value", "12", ".5", ...(mode === "missing-symbol" ? [] : ["%"]), "today."];
    const phrase = mode === "source-disagrees" ? "Value 13.5% today." : mode === "source-spaced" ? "Value 12 .5 % today." : "Value 12.5% today.";
    expect(reconcileScriptSpeechTiming(synthetic("Value 12.5% today.", pieces, phrase)).status).toBe("blocked");
  });

  it("rejects tampered or missing phrase proof at the public reference boundary", () => {
    const input = request(), result = reconcileScriptSpeechTiming(input);
    expect(result.status, JSON.stringify(result)).toBe("resolved");
    const source = prepareTimelineAcousticReferenceInputs(referenceInput(input, result)).sources[0];
    const proof = (source as any).measuredPhrases;
    expect(proof).toHaveLength(1);
    expect(resolveAcousticReferenceGroups(source).status).toBe("resolved");
    expect(resolveAcousticReferenceGroups({ ...source, measuredPhrases: undefined } as any).status).toBe("blocked");
    for (const changed of [
      { ...proof[0], text: proof[0].text.replace("12.5%", "13.5%") },
      { ...proof[0], sourceWordIds: proof[0].sourceWordIds.slice(1) }
    ]) expect(resolveAcousticReferenceGroups({ ...source, measuredPhrases: [changed] } as any).status).toBe("blocked");
  });
});
