import { describe, expect, it } from "vitest";
import { spanTimelineFixture } from "../31_reconcile-anchored-caption-spans/span-timeline-fixtures.js";
import { createSpeechEdgeContexts } from "../../src/timeline/speech-edge-contexts.js";
import { sceneSpeechEdgeReference } from "../../src/timeline/scene-acoustic-boundaries.js";
import { matchSceneSpeechBoundaries } from "../../src/timeline/scene-speech-boundaries.js";

/** Diagnostic baseline only. Replace failure expectations with resolved/review
 * assertions in tasks 2.2–2.3 after observing their public acceptance RED. */
describe("current numeric reference gap (not enhancement acceptance)", () => {
  it.each([
    { approved: "twelve", measured: "12", desired: "TWELVE" },
    { approved: "12", measured: "12", desired: "TWELVE" },
    { approved: "1989", measured: "1989", desired: "source-bound reading or pronunciation review" },
  ])("characterizes $approved/$measured while preserving all source identities", ({ approved, measured, desired }) => {
    const f = spanTimelineFixture(`We carefully counted exactly ${approved}.`, `We carefully counted exactly ${measured}.`);
    const before = structuredClone(f);
    const matched = matchSceneSpeechBoundaries(f.inputs);
    expect(matched.status).toBe("matched");
    if (matched.status !== "matched") throw new Error(JSON.stringify(matched));
    const boundary = matched.boundaries[0];
    expect(f.inputs.speechTiming.reconciliation).toMatchObject({ schemaVersion: 2, algorithmVersion: 3 });
    expect(f.inputs.speechTiming.effectiveCaptionSegments![0].units.map(u => u.text).join(" ")).toContain(measured);
    expect(() => createSpeechEdgeContexts(f.inputs, matched.boundaries)).toThrow(`unsupported reference “${measured}” in segment s`);
    // The expected-evidence path also exposes display digits: fixing requests
    // alone would leave incompatible expected references behind.
    expect(sceneSpeechEdgeReference(f.inputs, boundary.outgoingSegmentId, boundary.outgoingWordId!)).toBe(measured);
    expect(sceneSpeechEdgeReference(f.inputs, boundary.outgoingSegmentId, boundary.outgoingWordId!)).not.toBe(desired);
    expect(f).toEqual(before);
    expect(f.inputs.narration.segments[0].inputAudioHash).toBe(f.raw.segments[0].inputAudioHash);
  });
});
