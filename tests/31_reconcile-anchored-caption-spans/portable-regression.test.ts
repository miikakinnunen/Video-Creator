import { describe, expect, it } from "vitest";
import { reconcileScriptSpeechTimingV2 } from "../../src/narration/script-word-reconciliation-v2.js";
import { serializeSpeechTiming, validateSpeechTiming } from "../../src/narration/speech-timing.js";
import { approvedSegments, capturedStoryOfJesus, measuredTiming, spanAcceptanceCases } from "./fixtures.js";

describe("portable original recognition regression", () => {
  it("retains the measured original mismatch and later unchanged protected word", () => {
    const { approved, timing } = capturedStoryOfJesus();
    expect(validateSpeechTiming(timing)).toMatchObject({ valid: true });
    const words = timing.segments[0].phrases.flatMap(p => p.words!);
    expect(words.find(w => w.startSeconds === 78.58)).toMatchObject({ text: "to", endSeconds: 78.76, confidence: .2986477315425873 });
    expect(approved).toContain("pass him by, but a Samaritan stops.");
    expect(words.find(w => w.startSeconds === 92.94)?.text).toBe("cannot");
    expect(approved).toContain("who cannot repay it in that moment.");
    expect(JSON.parse(serializeSpeechTiming(timing))).toEqual(timing);
  });

  it("reproduces the legacy false cannot/who diagnostic without inference or input mutation", () => {
    const { approved, timing } = capturedStoryOfJesus(), before = structuredClone(timing);
    const result = reconcileScriptSpeechTimingV2({ timing, approvedSegments: [{ segmentId: "script-timeline", text: approved }] });
    expect(result.status).toBe("blocked");
    if (result.status === "blocked") expect(result.issues[0].message).toMatch(/92\.94.*observed “cannot”.*“who”/);
    expect(timing).toEqual(before);
  });

  it("captures valid measured inputs for every bounded/adversarial acceptance case", () => {
    for (const c of spanAcceptanceCases) {
      const timing = measuredTiming(c.observed, c.wordDuration, c.step);
      expect(validateSpeechTiming(timing).valid, c.name).toBe(true);
      expect(approvedSegments(c.approved)[0].text, c.name).toBe(c.approved);
    }
    expect(new Set(spanAcceptanceCases.map(c => c.name)).size).toBe(spanAcceptanceCases.length);
  });
});
