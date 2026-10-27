import { describe, expect, it } from "vitest";
import { matchSceneSpeechBoundaries } from "../../src/index.js";
import { spanTimelineFixture } from "./span-timeline-fixtures.js";

describe("semantic scene correspondence with effective spans", () => {
  it.each([
    ["Two people pass him by, but a Samaritan stops.", "Two people pass him by to Samaritan stops."],
    ["We carefully watched the sunlight through these precise instruments today.", "We carefully watched the sun light through these precise instruments today."],
    ["We carefully watched the bright stars through these instruments today.", "We carefully watched the stars through these instruments today."],
    ["We carefully watched the stars through these instruments today.", "We carefully watched the extra stars through these instruments today."],
  ])("maps %s and retains the later original boundary", (approved, observed) => {
    const f = spanTimelineFixture(approved, observed);
    const before = structuredClone(f.inputs);
    const count = observed.split(" ").length;
    const words = f.raw.segments[0].phrases[0].words!;
    expect(matchSceneSpeechBoundaries(f.inputs)).toEqual({ status: "matched", boundaries: [expect.objectContaining({
      outgoingWordId: words[count - 1].wordId, incomingWordId: words[count].wordId,
      sourceSpeechEndSeconds: words[count - 1].endSeconds, sourceNextSpeechSeconds: words[count].startSeconds,
    })] });
    expect(f.inputs).toEqual(before);
  });

  it.each(["missing", "text", "range", "support", "identity", "order"])("rejects %s effective coverage without trusting a parallel field", kind => {
    const { inputs } = spanTimelineFixture();
    const mutable = inputs as any;
    const units = mutable.speechTiming.effectiveCaptionSegments[0].units;
    const span = units.find((u: any) => u.kind === "replacement-span");
    if (kind === "missing") delete mutable.speechTiming.effectiveCaptionSegments;
    if (kind === "text") span.text = "anything";
    if (kind === "range") span.approvedRange.tokenEnd++;
    if (kind === "support") span.endSeconds += .1;
    if (kind === "identity") span.sourceWordIds = ["invented"];
    if (kind === "order") units.reverse();
    expect(matchSceneSpeechBoundaries(inputs).status).toBe("blocked");
  });
});
