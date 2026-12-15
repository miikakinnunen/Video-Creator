import { describe, expect, it } from "vitest";
import { matchAnchoredCaptionCorrespondence } from "../../src/narration/anchored-caption-correspondence.js";
import { NUMERIC_SPEECH_POLICY, parseNumericSpeech, reviewRejectedNumericPhrase } from "../../src/shared/numeric-speech.js";
import { measuredTiming } from "../31_reconcile-anchored-caption-spans/fixtures.js";
import { longSection } from "./fixtures.js";

const windowed = { windowed: true } as const;

describe("bounded original-evidence matching", () => {
  it("matches the complete long section within per-window and aggregate limits", () => {
    const result = matchAnchoredCaptionCorrespondence({ ...longSection(), ...windowed });
    expect(result).toMatchObject({ status: "matched" });
    if (result.status !== "matched") return;
    expect(result.windowProof?.seams.length).toBeGreaterThan(0);
    expect(result.windowProof?.largestGrid).toBeLessThanOrEqual(2_000_000);
    expect(result.windowProof?.totalGrid).toBeLessThan(2_253_001);
    expect(result.groups.map(group => [group.approvedStart, group.observedStart])).toEqual(
      Array.from({ length: 1_500 }, (_, index) => [index, index]));
  });

  it("keeps under-budget output equivalent to the original path", () => {
    const segment = measuredTiming("Two people pass him by to Samaritan stops.").segments[0];
    const input = { approvedText: "Two people pass him by, but a Samaritan stops.", segment };
    expect(matchAnchoredCaptionCorrespondence({ ...input, ...windowed })).toEqual(matchAnchoredCaptionCorrespondence(input));
  });

  it("blocks repeated boundary evidence with a bounded region", () => {
    const input = { ...longSection(true), ...windowed };
    const result = matchAnchoredCaptionCorrespondence(input);
    expect(result).toMatchObject({ status: "blocked", partitionFailure: "unsupported-boundary" });
    expect(result).toEqual(matchAnchoredCaptionCorrespondence(input));
    if (result.status === "blocked") {
      expect(result.approvedEnd! - result.approvedIndex).toBeLessThanOrEqual(24);
      expect(result.observedEnd! - result.observedIndex).toBeLessThanOrEqual(24);
    }
  });

  it("blocks exact original contexts that appear in conflicting order", () => {
    const { words, approvedText } = longSection();
    const observed = [...words.slice(0, 400), ...words.slice(500, 600), ...words.slice(400, 500), ...words.slice(600)];
    const segment = measuredTiming(observed.join(" ")).segments[0];
    expect(matchAnchoredCaptionCorrespondence({ approvedText, segment, ...windowed })).toMatchObject({
      status: "blocked", partitionFailure: "conflicting-order",
    });
  });

  it("preserves a correction and a numeric group near the preferred boundary", () => {
    const { words } = longSection();
    const approved = [...words];
    const observed = [...words];
    approved[596] = "bright";
    observed[596] = "faint";
    approved.splice(600, 2, "twelve", "stars");
    observed.splice(600, 2, "12", "stars");
    const segment = measuredTiming(observed.join(" ")).segments[0];
    expect(matchAnchoredCaptionCorrespondence({ approvedText: approved.join(" "), segment, numericPolicy: NUMERIC_SPEECH_POLICY, ...windowed }))
      .toMatchObject({ status: "matched", groups: expect.arrayContaining([
        expect.objectContaining({ kind: "replacement", approvedStart: 596, observedStart: 596 }),
        expect.objectContaining({ kind: "reviewed-equivalence", approvedStart: 600, observedStart: 600 }),
      ]) });
  });

  it("requires original word measurements", () => {
    const { approvedText, segment } = longSection();
    const phrases = segment.phrases.map(phrase => ({ ...phrase, words: undefined }));
    expect(matchAnchoredCaptionCorrespondence({ approvedText, segment: { ...segment, phrases }, ...windowed })).toMatchObject({
      status: "blocked", reason: "Individual original word measurements are required.",
    });
  });

  it("rejects local correction anchors duplicated elsewhere in the original section", () => {
    const { words } = longSection();
    words.splice(1_200, 20, ...words.slice(200, 220));
    const observed = [...words];
    observed[210] = "different";
    const result = matchAnchoredCaptionCorrespondence({ approvedText: words.join(" "),
      segment: measuredTiming(observed.join(" ")).segments[0], ...windowed });
    expect(result).toMatchObject({ status: "blocked", approvedIndex: 210, observedIndex: 210,
      reason: "Original contextual anchors repeat in a complete section sequence." });
    expect(result).not.toHaveProperty("partitionFailure");
  });

  it("keeps an entire reviewed group in original coordinates", () => {
    const { words } = longSection();
    const observed = [...words];
    words.splice(593, 5, "They", "counted", "fifty-two", "seven-day", "weeks.");
    observed.splice(593, 5, "They", "counted", "52", "7-day", "weeks.");
    const approvedText = words.join(" ");
    const segment = measuredTiming(observed.join(" ")).segments[0];
    const options = { policy: NUMERIC_SPEECH_POLICY, sourceId: segment.segmentId } as const;
    const [expression] = parseNumericSpeech(approvedText, options).expressions;
    const review = reviewRejectedNumericPhrase({ text: approvedText, options, expressionId: expression.expressionId });
    if (review.status !== "ready" || !review.suggestion) throw new Error("Missing fixture grouping");
    const { suggestion } = review;
    expect(matchAnchoredCaptionCorrespondence({ approvedText, segment, numericPolicy: NUMERIC_SPEECH_POLICY, ...windowed,
      reviewedMappings: [{ selectionReason: "grouped", expressionId: expression.expressionId,
        displayRange: suggestion.range, spokenRange: suggestion.range, spokenText: "fifty two seven day weeks",
        groupedPhrase: suggestion, effectiveBinding: `sha256:${"f".repeat(64)}`, choice: { choiceId: "fixture-review", revision: 1 },
      }],
    })).toMatchObject({ status: "matched", groups: expect.arrayContaining([expect.objectContaining({
      kind: "reviewed-equivalence", approvedStart: 595, approvedEnd: 600, observedStart: 595, observedEnd: 599,
    })]) });
  });

  it("enforces the aggregate grid limit with individually safe windows", () => {
    const { words } = longSection(false, 7_800);
    const text = words.map((word, index) => index % 1_300 < 32 ? word : "echo").join(" ");
    const segment = measuredTiming(text).segments[0];
    expect(matchAnchoredCaptionCorrespondence({ approvedText: text, segment, ...windowed })).toMatchObject({
      status: "blocked", partitionFailure: "work-limit",
    });
  });

  it("limits candidate work on exceptionally long input", () => {
    const text = "echo ".repeat(12_001).trimEnd();
    const segment = measuredTiming(text).segments[0];
    expect(matchAnchoredCaptionCorrespondence({ approvedText: text, segment, ...windowed })).toMatchObject({
      status: "blocked", partitionFailure: "work-limit",
    });
  });
});
