import { describe, expect, it } from "vitest";
import { reconcileScriptSpeechTiming, resolveReconciledSpeechTiming, serializeSpeechTiming } from "../../src/index.js";
import { matchSceneSpeechBoundaries } from "../../src/timeline/scene-speech-boundaries.js";
import { approvedSegments, measuredTiming } from "./fixtures.js";
import { spanTimelineFixture } from "./span-timeline-fixtures.js";

const context = "the faithful overcome through their testimony.";

function bundleTiming(text: string, firstIndex = 0) {
  const timing = measuredTiming(text);
  const [segment] = timing.segments;
  const [phrase] = segment.phrases;
  const words = [...phrase.words!];
  const [first, last] = words.slice(firstIndex, firstIndex + 2);
  words.splice(firstIndex, 2, { ...first, text: `${first.text} ${last.text}`, endSeconds: last.endSeconds });
  return { ...timing, segments: [{ ...segment, phrases: [{ ...phrase, words }] }] };
}

describe("whole measured support for a two-word recognition substitution", () => {
  it.each([
    { observed: "Revelations says", numericSpeech: undefined },
    { observed: "Revelation said", numericSpeech: {} },
    { observed: "Revelations says", numericSpeech: {} }
  ])("corrects $observed using one unchanged measurement", ({ observed, numericSpeech }) => {
    const timing = bundleTiming(`${observed} ${context}`);
    const input = { timing, approvedSegments: approvedSegments(`Revelation says ${context}`), numericSpeech };
    const result = reconcileScriptSpeechTiming(input);
    if (result.status !== "resolved") throw new Error(JSON.stringify(result.issues));
    expect(result.timing.segments).toEqual(timing.segments);
    expect(result.effectiveSegments![0].units.filter(unit => unit.sourceWordIds.includes("w0"))).toEqual([
      expect.objectContaining({ text: "Revelation says", kind: "replacement-span", sourceWordIds: ["w0"],
        startSeconds: 0, endSeconds: .8 })
    ]);
    expect(result.timing.reconciliation).toMatchObject({
      policy: { bundledSubstitutionSupport: "whole-measured-word-v1" },
      replacements: [{ observedText: observed, approvedText: "Revelation says", startSeconds: 0, endSeconds: .8,
        afterAnchors: ["w2", "w3", "w4", "w5"].map(wordId => expect.objectContaining({ wordId })) }]
    });
    const persisted = JSON.parse(serializeSpeechTiming(result.timing));
    expect(resolveReconciledSpeechTiming({ ...input, timing: persisted })).toEqual(result);
    delete persisted.reconciliation.policy.bundledSubstitutionSupport;
    expect(resolveReconciledSpeechTiming({ ...input, timing: persisted }).status).toBe("blocked");
  });

  it.each([
    ["short context", "Revelations says so.", "Revelation says so."],
    ["repeated context", `Revelations says ${context} Revelation says ${context}`, `Revelation says ${context} Revelation says ${context}`],
    ["negation", `Revelations never ${context}`, `Revelation never ${context}`],
    ["number", "Revelations twelve people counted the nearby stars.", "Revelation twelve people counted the nearby stars."],
    ["approved sentence break", `Revelations says ${context}`, `Revelation. Says ${context}`],
    ["measured sentence break", `Revelations. Says ${context}`, `Revelation says ${context}`]
  ])("keeps %s blocked", (_reason, observed, approved) => {
    expect(reconcileScriptSpeechTiming({
      timing: bundleTiming(observed), approvedSegments: approvedSegments(approved), numericSpeech: {}
    }).status).toBe("blocked");
  });

  it("blocks a scene cut inside the indivisible corrected span when there is no complete-thought cut", () => {
    const text = `Revelation says ${context}`;
    const timing = bundleTiming(`Revelations says ${context}`);
    const resolved = reconcileScriptSpeechTiming({ timing, approvedSegments: approvedSegments(text) });
    if (resolved.status !== "resolved") throw new Error(JSON.stringify(resolved.issues));
    const { inputs } = spanTimelineFixture();
    const source = timing.segments[0];
    expect(matchSceneSpeechBoundaries({
      ...inputs,
      editorial: {
        ...inputs.editorial,
        scriptSections: [{ kind: "context", text, claimIds: [] }],
        storyboardScenes: inputs.editorial.storyboardScenes.map((scene, index) => ({
          ...scene, narration: index === 0 ? "Revelation" : `says ${context}`
        }))
      },
      narration: { ...inputs.narration, segments: [{ ...source, text, scriptSectionId: "context", sampleRate: 1000, channels: 1 }] },
      speechTiming: { ...inputs.speechTiming, segments: timing.segments, reconciliation: resolved.timing.reconciliation,
        effectiveCaptionSegments: resolved.effectiveSegments }
    })).toMatchObject({ status: "blocked", issues: [{ code: "unsafe-scene-boundary",
      message: expect.stringContaining("inside indivisible replacement") }] });
  });
});
