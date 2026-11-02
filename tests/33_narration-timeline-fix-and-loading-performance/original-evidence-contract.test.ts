import { describe, expect, it } from "vitest";
import { prepareOriginalSpeechEvidence } from "../../src/timeline/original-speech-evidence.js";
import { spanTimelineFixture } from "../31_reconcile-anchored-caption-spans/span-timeline-fixtures.js";
import { reconcileScriptSpeechTiming } from "../../src/narration/script-word-reconciliation.js";

function fixture() {
  const f = spanTimelineFixture();
  const raw = structuredClone(f.raw);
  (raw.segments[0] as { durationSeconds: number }).durationSeconds = 23.722667;
  const text = f.inputs.narration.segments[0].text;
  const result = reconcileScriptSpeechTiming({ timing: raw, approvedSegments: [{ segmentId: "s", text }] });
  if (result.status !== "resolved") throw new Error(JSON.stringify(result));
  return { projectId: raw.projectId, timing: result.timing,
    segments: [{ segmentId: "s", text, inputAudioHash: raw.segments[0].inputAudioHash, durationSeconds: raw.segments[0].durationSeconds }] };
}

describe("original measured evidence contract", () => {
  it("retains raw phrases and the exact binding duration separately from native playback", () => {
    const input = fixture(), before = structuredClone(input);
    const result = prepareOriginalSpeechEvidence(input);
    expect(result.status).toBe("ready");
    if (result.status !== "ready") throw new Error(result.message);
    expect(result.evidence.segments[0]).toMatchObject({ bindingDurationSeconds: 23.722667,
      phrases: input.timing.segments[0].phrases });
    expect(result.evidence.rawTimingHash).toBe(input.timing.reconciliation!.rawTimingHash);
    expect(result.evidence.approvedTextHash).toBe(input.timing.reconciliation!.approvedTextHash);
    expect(Math.abs(result.evidence.segments[0].bindingDurationSeconds - 23.722666666666665)).toBeGreaterThan(1e-7);
    expect(input).toEqual(before);
    // Caller changes cannot mutate the recorded handoff.
    (input.timing.segments[0].phrases[0] as { text: string }).text = "changed";
    expect(result.evidence.segments[0].phrases).toEqual(before.timing.segments[0].phrases);
  });
  it.each(["project", "audio", "raw", "script", "segment", "duration", "group-id", "group-time", "group-text"])("rejects inconsistent %s ownership", change => {
    const input = fixture();
    if (change === "project") input.projectId = "other";
    if (change === "audio") input.segments[0].inputAudioHash = "sha256:changed";
    if (change === "script") input.segments[0].text += " Changed.";
    if (change === "segment") input.segments[0].segmentId = "other";
    if (change === "duration") input.segments[0].durationSeconds = 23.722666666666665;
    if (change === "raw") (input.timing.segments[0].phrases[0].words![0] as { text: string }).text = "changed";
    const proof = input.timing.reconciliation;
    if (proof?.schemaVersion !== 2) throw new Error("Expected anchored proof");
    const unit = proof.effectiveSegments[0].units[0] as any;
    if (change === "group-id") unit.sourceWordIds = ["missing-word"];
    if (change === "group-time") unit.endSeconds += .01;
    if (change === "group-text") unit.text = "unapproved";
    expect(prepareOriginalSpeechEvidence(input)).toMatchObject({ status: "blocked", message: expect.stringMatching(/original|source|script|support/i) });
  });
});
