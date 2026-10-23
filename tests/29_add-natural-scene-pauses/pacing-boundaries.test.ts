import { describe, expect, it } from "vitest";
import { matchSceneSpeechBoundaries } from "../../src/index.js";
import { createPacingFixture } from "./fixtures/pacing-fixtures.js";
import type { ProductionTimelineCurrentInputs } from "../../src/timeline/timeline-input-reader.js";

function fixture(): ProductionTimelineCurrentInputs {
  const f = createPacingFixture();
  return { ...f.inputs, speechTiming: { ...f.inputs.speechTiming, segments: [{ ...f.inputs.speechTiming.segments[0], phrases: f.phrases }] } };
}
function matched(inputs = fixture()) {
  const result = matchSceneSpeechBoundaries(inputs);
  expect(result.status).toBe("matched");
  if (result.status !== "matched") throw new Error(JSON.stringify(result));
  return result;
}
function blocked(inputs: ProductionTimelineCurrentInputs) {
  const result = matchSceneSpeechBoundaries(inputs);
  expect(result.status).toBe("blocked");
  if (result.status !== "blocked") throw new Error("expected recovery");
  expect(result.issues[0]).toMatchObject({ code: "unsafe-scene-boundary", sceneId: "scene-3", scriptSectionId: "context", segmentId: "script-context" });
  expect(result.issues[0].message).toMatch(/review|regenerate/i);
}

describe("approved narration to complete-thought boundaries", () => {
  it.each([0.06, 0.14])("uses measured words despite %ss of phrase-container drift", drift => {
    const input = structuredClone(fixture());
    const phrases = input.speechTiming.segments[0].phrases! as any;
    phrases[0].startSeconds += drift;
    phrases[0].endSeconds -= drift;
    phrases[1].startSeconds += drift;
    expect(matched(input).boundaries[0]).toMatchObject({ sourceSpeechEndSeconds: 2, sourceNextSpeechSeconds: 2.62 });
  });
  it.each(["cross-phrase-overlap", "negative", "outside-media"])("still rejects %s word timing independently of phrase containers", kind => {
    const input = structuredClone(fixture());
    const phrases = input.speechTiming.segments[0].phrases! as any;
    if (kind === "cross-phrase-overlap") phrases[1].words[0].startSeconds = 1.99;
    if (kind === "negative") phrases[0].words[0].startSeconds = -0.01;
    if (kind === "outside-media") phrases[1].words.at(-1).endSeconds += 0.01;
    blocked(input);
  });
  it("keeps scene 3 → 4 after the entire sentence even when the weight cuts inside fringes", () => {
    expect(matched().boundaries).toEqual([expect.objectContaining({ outgoingSceneId: "scene-3", incomingSceneId: "scene-4", outgoingSegmentId: "script-context", incomingSegmentId: "script-context", outgoingPhraseId: "phrase-1", outgoingWordId: "word-1-7", incomingWordId: "word-2-1", sourceSpeechEndSeconds: 2, sourceNextSpeechSeconds: 2.62 })]);
  });
  it("uses only documented case, Unicode, whitespace, quotation and punctuation normalization", () => {
    const input = fixture();
    const scenes = input.editorial.storyboardScenes.map(s => ({ ...s, narration: ` “${s.narration.toUpperCase()}” ` }));
    expect(matched({ ...input, editorial: { ...input.editorial, storyboardScenes: scenes } }).boundaries).toHaveLength(1);
  });
  it("moves a split sentence to its compatible completion while retaining words for both scenes", () => {
    const input = fixture();
    const scenes = input.editorial.storyboardScenes.map((s, i) => ({ ...s, narration: i === 0 ? "Light creates the bright" : "and dark fringes. Particles reveal the pattern." }));
    expect(matched({ ...input, editorial: { ...input.editorial, storyboardScenes: scenes } }).boundaries[0].sourceSpeechEndSeconds).toBe(2);
  });
  it("uses approved sentence punctuation when aligned words omit it", () => {
    const input = structuredClone(fixture()) as any;
    input.speechTiming.segments[0].phrases.forEach((p: any) => { p.text = p.text.replaceAll(".", ""); p.words.forEach((w: any) => w.text = w.text.replaceAll(".", "")); });
    expect(matched(input).boundaries[0].sourceSpeechEndSeconds).toBe(2);
  });
  it("does not invent sentence completion from conflicting alignment punctuation", () => {
    const input = structuredClone(fixture()) as any;
    input.editorial.scriptSections[0].text = input.editorial.scriptSections[0].text.replaceAll(".", "");
    input.narration.segments[0].text = input.narration.segments[0].text.replaceAll(".", "");
    input.editorial.storyboardScenes.forEach((s: any) => s.narration = s.narration.replaceAll(".", ""));
    blocked(input);
  });
  it("does not treat an honorific period as a completed thought", () => {
    const input = fixture();
    const text = "Dr. Smith explains light. Particles reveal patterns.";
    const phrases = ["Dr.", "Smith explains light.", "Particles reveal patterns."].map((text, i) => ({ phraseId: `honorific-${i}`, text, startSeconds: i, endSeconds: i + 0.5, confidence: 1, provenance: "forced-aligned" as const }));
    const scenes = input.editorial.storyboardScenes.map((s, i) => ({ ...s, narration: i === 0 ? "Dr." : "Smith explains light. Particles reveal patterns." }));
    const result = matched({ ...input, editorial: { ...input.editorial, scriptSections: [{ kind: "context", text, claimIds: [] }], storyboardScenes: scenes },
      narration: { ...input.narration, segments: [{ ...input.narration.segments[0], text }] },
      speechTiming: { ...input.speechTiming, segments: [{ ...input.speechTiming.segments[0], phrases }] } });
    expect(result.boundaries[0].outgoingPhraseId).toBe("honorific-1");
  });
  it("matches repeated sentences by monotonic full coverage instead of first text occurrence", () => {
    const input = fixture();
    const text = "Light creates the bright and dark fringes.";
    const scenes = input.editorial.storyboardScenes.map(s => ({ ...s, narration: text }));
    const phrases = input.speechTiming.segments[0].phrases!;
    const second = { ...phrases[0], phraseId: "repeat", startSeconds: 2.62, endSeconds: 4.62, words: undefined };
    const result = matched({ ...input, editorial: { ...input.editorial, storyboardScenes: scenes, scriptSections: [{ ...input.editorial.scriptSections[0], text: `${text} ${text}` }] }, narration: { ...input.narration, segments: [{ ...input.narration.segments[0], text: `${text} ${text}` }] }, speechTiming: { ...input.speechTiming, segments: [{ ...input.speechTiming.segments[0], phrases: [phrases[0], second] }] } });
    expect(result.boundaries[0].incomingPhraseId).toBe("repeat");
  });
  it("accepts unambiguous complete phrase-only timing", () => {
    const input = fixture();
    const phrases = input.speechTiming.segments[0].phrases!.map(p => ({ ...p, words: undefined }));
    expect(matched({ ...input, speechTiming: { ...input.speechTiming, segments: [{ ...input.speechTiming.segments[0], phrases }] } }).boundaries[0]).toMatchObject({ sourceSpeechEndSeconds: 2, sourceNextSpeechSeconds: 2.62 });
  });
  it("handles cross-section scene changes and a scene spanning sections without an internal boundary", () => {
    const input = fixture();
    const f = input.speechTiming.segments[0].phrases!;
    const sections = ["context", "why_it_matters"] as const;
    const narration = sections.map((kind, i) => ({ ...input.narration.segments[0], segmentId: `script-${kind}`, scriptSectionId: kind, text: f[i].text, durationSeconds: 2.31 }));
    const timing = narration.map((s, i) => ({ segmentId: s.segmentId, inputAudioHash: s.inputAudioHash, durationSeconds: s.durationSeconds, phrases: [{ ...f[i], startSeconds: i === 0 ? 0 : 0.31, endSeconds: i === 0 ? 2 : 2.31, words: undefined }] }));
    const editorial = { ...input.editorial, scriptSections: sections.map((kind, i) => ({ kind, text: f[i].text, claimIds: [] })), storyboardScenes: input.editorial.storyboardScenes.map((s, i) => ({ ...s, scriptSectionIds: [sections[i]] })) };
    const split = { ...input, editorial, narration: { ...input.narration, segments: narration }, speechTiming: { ...input.speechTiming, segments: timing } };
    expect(matched(split).boundaries[0]).toMatchObject({ outgoingSegmentId: "script-context", incomingSegmentId: "script-why_it_matters", sourceSpeechEndSeconds: 2, sourceNextSpeechSeconds: 0.31 });
    expect(matched({ ...split, editorial: { ...editorial, storyboardScenes: [{ ...editorial.storyboardScenes[0], narration: narration.map(s => s.text).join(" "), scriptSectionIds: [...sections] }] } }).boundaries).toEqual([]);
  });
  it("plans all scenes together when a locally nearest cut would consume the next boundary", () => {
    const input = fixture();
    const text = "A B. C D. E F G H.";
    const phrases = ["A B.", "C D.", "E F G H."].map((text, i) => ({ phraseId: `p-${i}`, text, startSeconds: i * 2, endSeconds: i * 2 + 1, confidence: 1, provenance: "forced-aligned" as const }));
    const scenes = ["A B. C", "D. E F", "G H."].map((narration, i) => ({ ...input.editorial.storyboardScenes[0], sceneId: `scene-${i + 3}`, order: i, narration, startSeconds: i, endSeconds: i + 1 }));
    const result = matched({ ...input,
      editorial: { ...input.editorial, scriptSections: [{ kind: "context", text, claimIds: [] }], storyboardScenes: scenes },
      narration: { ...input.narration, segments: [{ ...input.narration.segments[0], text, durationSeconds: 6 }] },
      speechTiming: { ...input.speechTiming, segments: [{ ...input.speechTiming.segments[0], durationSeconds: 6, phrases }] }
    });
    expect(result.boundaries.map(b => b.outgoingPhraseId)).toEqual(["p-0", "p-1"]);
  });
  it("blocks equally ranked complete-thought assignments instead of inventing confidence", () => {
    const input = fixture();
    const text = "A B. C D. E F G H.";
    const phrases = ["A B.", "C D.", "E F G H."].map((text, i) => ({ phraseId: `p-${i}`, text, startSeconds: i * 2, endSeconds: i * 2 + 1, confidence: 1, provenance: "forced-aligned" as const }));
    const scenes = ["A B. C", "D. E F G H."].map((narration, i) => ({ ...input.editorial.storyboardScenes[i], narration, startSeconds: 0, endSeconds: i === 0 ? 1 : 2 }));
    blocked({ ...input, editorial: { ...input.editorial, scriptSections: [{ kind: "context", text, claimIds: [] }], storyboardScenes: scenes },
      narration: { ...input.narration, segments: [{ ...input.narration.segments[0], text, durationSeconds: 6 }] },
      speechTiming: { ...input.speechTiming, segments: [{ ...input.speechTiming.segments[0], durationSeconds: 6, phrases }] } });
  });
  it.each(["missing", "overlap", "text", "phrase-only-split", "insufficient", "linkage", "stale", "estimated", "duplicate-word", "nonfinite"])("blocks %s evidence with scoped recovery", kind => {
    const input = structuredClone(fixture());
    const mutable = input as any;
    if (kind === "missing") mutable.speechTiming.segments[0].phrases = undefined;
    if (kind === "overlap") mutable.speechTiming.segments[0].phrases[1].startSeconds = 1;
    if (kind === "text") mutable.editorial.storyboardScenes[0].narration = "Unrelated narration.";
    if (kind === "phrase-only-split") mutable.speechTiming.segments[0].phrases = [{ phraseId: "whole", text: input.narration.segments[0].text, startSeconds: 0, endSeconds: 4.62, confidence: 1, provenance: "forced-aligned" }];
    if (kind === "insufficient") {
      mutable.editorial.storyboardScenes[0].narration = "Light";
      mutable.editorial.storyboardScenes[1].narration = "creates the bright and dark fringes. Particles reveal the pattern.";
      mutable.editorial.scriptSections[0].text = mutable.editorial.scriptSections[0].text.replaceAll(".", "");
      mutable.speechTiming.segments[0].phrases.forEach((p: any) => { p.text = p.text.replaceAll(".", ""); p.words?.forEach((w: any) => w.text = w.text.replaceAll(".", "")); });
    }
    if (kind === "linkage") mutable.editorial.storyboardScenes[0].scriptSectionIds = ["hook"];
    if (kind === "stale") mutable.speechTiming.segments[0].inputAudioHash = "changed";
    if (kind === "estimated") mutable.speechTiming.segments[0].phrases[0].words[0].provenance = "estimated";
    if (kind === "duplicate-word") mutable.speechTiming.segments[0].phrases[0].words[1].wordId = "word-1-1";
    if (kind === "nonfinite") mutable.speechTiming.segments[0].phrases[0].words[0].endSeconds = NaN;
    blocked(input);
  });
});
