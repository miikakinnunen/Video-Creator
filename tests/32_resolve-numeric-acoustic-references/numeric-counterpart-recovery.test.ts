import { describe, expect, it } from "vitest";
import { matchPacingLexicalUnits } from "../../src/shared/speech-lexical-equivalence.js";
import { NUMERIC_SPEECH_POLICY } from "../../src/shared/numeric-speech.js";
import { reconcileScriptSpeechTiming, resolveReconciledSpeechTiming } from "../../src/narration/script-word-reconciliation.js";
import { createProductionSpeechTimingService } from "../../src/narration/production-speech-timing-service.js";
import { composeNumericSpeechPlan } from "../../src/narration/numeric-speech-plan.js";
import { resolveTimelineAcousticReferenceGroups } from "../../src/timeline/timeline-acoustic-reference-groups.js";
import { measuredTiming, approvedSegments } from "../31_reconcile-anchored-caption-spans/fixtures.js";
import { rawCacheFixture } from "../31_reconcile-anchored-caption-spans/raw-cache-fixtures.js";

const years = [
  ["1000", "ten hundred"], ["1905", "nineteen oh five"], ["1989", "nineteen eighty nine"],
  ["2000", "two thousand"], ["2010", "twenty ten"], ["2099", "twenty ninety nine"],
] as const;
const counterparts = years.flatMap(([digits, words]) => [[digits, words], [words, digits]].map(([approved, observed]) => ({
  approved: `We recorded ${approved} today.`, observed: `We recorded ${observed} today.`,
})));

describe("established year counterparts without saved pronunciation authority", () => {
  it.each(counterparts)("shares complete lexical correspondence for $approved / $observed", ({ approved, observed }) => {
    const result = matchPacingLexicalUnits({ approvedText: approved, measuredTexts: observed.split(" "),
      protectedEdges: new Set<number>(), numericPolicy: NUMERIC_SPEECH_POLICY });
    expect(result.status).toBe("matched");
  });

  it.each(counterparts)("reconciles and replays $approved / $observed with immutable support", ({ approved, observed }) => {
    const timing = measuredTiming(observed), before = structuredClone(timing);
    const request = { timing, approvedSegments: approvedSegments(approved), numericSpeech: {} };
    const result = reconcileScriptSpeechTiming(request);
    expect(result.status, JSON.stringify(result)).toBe("resolved");
    if (result.status !== "resolved") return;
    expect(result.effectiveSegments![0].units.map(u => u.text).join(" ")).toBe(approved);
    const numeric = result.effectiveSegments![0].units[2];
    const rawWords = timing.segments[0].phrases[0].words!.slice(2, -1);
    expect(numeric.sourceWordIds).toEqual(rawWords.map(w => w.wordId));
    expect(numeric.startSeconds).toBe(rawWords[0].startSeconds);
    expect(numeric.endSeconds).toBe(rawWords.at(-1)!.endSeconds);
    expect(result.timing.segments).toEqual(before.segments);
    expect(resolveReconciledSpeechTiming({ ...request, timing: JSON.parse(JSON.stringify(result.timing)) })).toEqual(result);
    expect(timing).toEqual(before);
  });

  it.each([
    ["1989 then 1989", "nineteen eighty nine then nineteen eighty nine"],
    ["We carefully recorded 1989 through the bright instruments today.", "We carefully recorded nineteen eighty nine through the luminous instruments today."],
  ])("preserves complete counterpart groups beside repeats or repairs: %s", (approved, observed) => {
    const result = reconcileScriptSpeechTiming({ timing: measuredTiming(observed), approvedSegments: approvedSegments(approved), numericSpeech: {} });
    expect(result.status, JSON.stringify(result)).toBe("resolved");
    if (result.status !== "resolved") return;
    const groups = result.effectiveSegments![0].units.filter(u => u.text === "1989");
    expect(groups).toHaveLength(approved === "1989 then 1989" ? 2 : 1);
    expect(groups.every(g => g.sourceWordIds.length === 3)).toBe(true);
    expect(new Set(groups.flatMap(g => g.sourceWordIds)).size).toBe(groups.length * 3);
  });

  const negatives = [
    ["We recorded 1989 today.", "We recorded nineteen ninety today."],
    ["We recorded 1989 items.", "We recorded nineteen eighty nine items."],
    ["We recorded 1,989 today.", "We recorded nineteen eighty nine today."],
    ["We recorded -1989 today.", "We recorded nineteen eighty nine today."],
    ["We recorded 1989% today.", "We recorded nineteen eighty nine today."],
    ["1989 then 1990", "nineteen ninety then nineteen eighty nine"],
  ].flatMap(([a, b]) => [[a, b], [b, a]]);
  it.each(negatives)("preserves protected value/sign/unit/quantity/occurrence context: %s / %s", (approved, observed) => {
    expect(matchPacingLexicalUnits({ approvedText: approved, measuredTexts: observed.split(" "),
      protectedEdges: new Set<number>(), numericPolicy: NUMERIC_SPEECH_POLICY }).status).toBe("blocked");
    expect(reconcileScriptSpeechTiming({ timing: measuredTiming(observed), approvedSegments: approvedSegments(approved), numericSpeech: {} }).status).toBe("blocked");
  });

  it("refreshes legacy raw year speech after restart without a choice, TTS or recognition", async () => {
    const f = rawCacheFixture("We recorded 1989 today.", "We recorded nineteen eighty nine today.");
    await f.store.writeRaw(f.raw);
    const before = structuredClone(f.raw);
    const result = await f.service().generate({ projectId: "p", alignmentMode: "reuse-current" });
    expect(result.status, JSON.stringify(result)).toBe("generated");
    expect(await f.service().readiness({ projectId: "p" })).toMatchObject({ status: "ready" });
    expect(f.rawCache()).toEqual(before); expect(f.raw).toEqual(before); expect(f.calls()).toBe(0);
    if (result.status !== "generated") return;
    const groups = resolveTimelineAcousticReferenceGroups({ narration: { segments: [{ segmentId: "s", text: f.state.segments[0].text,
      inputAudioHash: f.raw.segments[0].inputAudioHash, durationSeconds: f.raw.segments[0].durationSeconds }] },
      speechTiming: { segments: f.raw.segments, reconciliation: result.timing.reconciliation, effectiveCaptionSegments: result.effectiveCaptionSegments } });
    expect(groups.status).toBe("resolved");
    if (groups.status === "resolved") expect(groups.groups).toContainEqual(expect.objectContaining({ referenceText: "NINETEEN EIGHTY NINE",
      sourceWordIds: ["w2", "w3", "w4"], selections: [expect.objectContaining({ provenance: "counterpart", authorities: [] })] }));
  });

  it("keeps digit-only legacy audio unresolved without a spoken counterpart", async () => {
    const f = rawCacheFixture("We recorded 1989 today.", "We recorded 1989 today.");
    await f.store.writeRaw(f.raw);
    expect(await f.service().generate({ projectId: "p", alignmentMode: "reuse-current" })).toMatchObject({ status: "blocked" });
    expect(f.calls()).toBe(0);
  });

  it("does not let counterpart inference override an incompatible audio-bound cardinal plan", async () => {
    const f = rawCacheFixture("We recorded 1989 today.", "We recorded nineteen eighty nine today.");
    const hash = `sha256:${"a".repeat(64)}`;
    (f.raw.segments[0] as any).inputAudioHash = hash;
    const plan = composeNumericSpeechPlan({ segmentId: "s", displayText: f.state.segments[0].text,
      scriptApproval: f.state.scriptApproval, documentRevision: 0 });
    if (plan.status !== "resolved") throw new Error(JSON.stringify(plan));
    const providerMetadata = { schemaVersion: 1 as const, id: "kokoro-local", model: "pinned", voice: "af_heart" };
    Object.assign(f.state.segments[0], { providerId: "kokoro-local", providerMetadata,
      speechPlan: { schemaVersion: 1, plan: plan.plan, providerRequestText: plan.plan.spokenText, inputAudioHash: hash, providerMetadata } });
    await f.store.writeRaw(f.raw);
    const service = createProductionSpeechTimingService({ ...f.dependencies, audioHasher: { hash: async () => hash } });
    expect(await service.generate({ projectId: "p", alignmentMode: "reuse-current" })).toMatchObject({ status: "blocked" });
    expect(f.calls()).toBe(0);
  });
});
