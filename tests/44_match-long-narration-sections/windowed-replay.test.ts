import { describe, expect, it } from "vitest";
import type { SpeechTimingFile } from "../../src/narration/index.js";
import { reconcileScriptSpeechTiming, resolveReconciledSpeechTiming } from "../../src/narration/script-word-reconciliation.js";
import { hashSpeechTiming } from "../../src/narration/speech-timing.js";
import { measuredTiming } from "../31_reconcile-anchored-caption-spans/fixtures.js";
import { longSection } from "./fixtures.js";

const options = { windowed: true } as const;

function timedSection() {
  const { approvedText, segment } = longSection();
  const timing = { ...measuredTiming(approvedText), segments: [segment] };
  return { timing, approvedSegments: [{ segmentId: segment.segmentId, text: approvedText }] };
}

describe("windowed caption proof", () => {
  it.each([undefined, {}])("reassembles one original segment and replays its persisted proof with numeric authority %s", numericSpeech => {
    const input = { ...timedSection(), numericSpeech };
    const result = reconcileScriptSpeechTiming(input, options);
    expect(result).toMatchObject({ status: "resolved", timing: { reconciliation: { windowedCorrespondence: { schemaVersion: 1,
      sections: [{ segmentId: "s", policy: "unique-original-context-v1", seams: [{ approved: 600, observed: 600 }, { approved: 1200, observed: 1200 }] }],
    } } } });
    if (result.status !== "resolved") return;
    expect(result.segments).toEqual(input.timing.segments);
    const [effective] = result.effectiveSegments!;
    const [original] = input.timing.segments;
    expect(result.effectiveSegments).toHaveLength(1);
    expect(effective.units.map(unit => [unit.sourceWordIds[0], unit.sourcePhraseIds[0], unit.startSeconds, unit.endSeconds]))
      .toEqual(original.phrases[0].words!.map(word => [word.wordId, "p", word.startSeconds, word.endSeconds]));
    expect(effective.units[599].approvedRange).toMatchObject({ tokenStart: 599, tokenEnd: 600 });
    const reloaded: SpeechTimingFile = JSON.parse(JSON.stringify(result.timing));
    expect(resolveReconciledSpeechTiming({ ...input, timing: reloaded })).toEqual(result);
  });

  it.each(["move seam", "overlap windows", "unknown policy", "omit seam", "omit measurement", "duplicate measurement", "stale audio", "stale text"])(
    "rejects invalid windowed proof after a %s change", change => {
      const input = timedSection();
      const published = reconcileScriptSpeechTiming(input, options);
      expect(published.status).toBe("resolved");
      if (published.status !== "resolved") return;
      const timing = JSON.parse(JSON.stringify(published.timing));
      const section = timing.reconciliation.windowedCorrespondence.sections[0];
      let approvedSegments = input.approvedSegments;
      switch (change) {
        case "move seam": section.seams[0].observed++; break;
        case "overlap windows": section.seams[1] = section.seams[0]; break;
        case "unknown policy": section.policy = "tampered"; break;
        case "omit seam": section.seams.pop(); break;
        case "omit measurement": timing.reconciliation.effectiveSegments[0].units.splice(600, 1); break;
        case "duplicate measurement": timing.reconciliation.effectiveSegments[0].units[601] = timing.reconciliation.effectiveSegments[0].units[600]; break;
        case "stale audio": timing.segments[0].inputAudioHash = "sha256:new-audio"; break;
        case "stale text": approvedSegments = [{ ...approvedSegments[0], text: approvedSegments[0].text.replace("markerabc", "different") }]; break;
      }
      expect(resolveReconciledSpeechTiming({ timing, approvedSegments })).toMatchObject({ status: "blocked" });
    },
  );

  it("keeps under-budget proof bytes and historical replay equivalent", () => {
    const approvedText = "Two people pass him by, but a Samaritan stops.";
    const timing = measuredTiming("Two people pass him by to Samaritan stops.");
    const input = { timing, approvedSegments: [{ segmentId: "s", text: approvedText }] };
    const historical = reconcileScriptSpeechTiming(input);
    expect(historical.status).toBe("resolved");
    expect(reconcileScriptSpeechTiming(input, options)).toEqual(historical);
    if (historical.status === "resolved") expect(resolveReconciledSpeechTiming({ ...input, timing: historical.timing })).toEqual(historical);
  });

  it("replays a genuine localized wording review and rejects its withdrawal", () => {
    const { words } = longSection();
    words.splice(589, 3, `${words[589]}.`, "Bright", "stars.");
    const approvedText = words.join(" ");
    words[590] = "Distant";
    const timing = measuredTiming(words.join(" "));
    const input = { timing, approvedSegments: [{ segmentId: "s", text: approvedText }] };
    const blocked = reconcileScriptSpeechTiming(input, options);
    expect(blocked).toMatchObject({ status: "blocked", issues: [{ conflict: {
      approvedText: "Bright", observedText: "Distant", sourceWordIds: ["w590"], approvedRange: { tokenStart: 590, tokenEnd: 591 },
    } }] });
    if (blocked.status !== "blocked" || !blocked.issues[0].conflict) return;
    expect(blocked.issues[0]).not.toHaveProperty("partitionFailure");
    const wordingAcceptances = [{ acceptanceId: `sha256:${"f".repeat(64)}`, projectId: timing.projectId, scriptApprovalId: "script-v1",
      segmentId: "s", rawTimingHash: hashSpeechTiming(timing), acceptedAt: timing.createdAt, conflict: blocked.issues[0].conflict }];
    const reviewed = reconcileScriptSpeechTiming({ ...input, wordingAcceptances }, options);
    expect(reviewed).toMatchObject({ status: "resolved" });
    if (reviewed.status !== "resolved") return;
    expect(resolveReconciledSpeechTiming({ ...input, timing: reviewed.timing, wordingAcceptances })).toEqual(reviewed);
    expect(resolveReconciledSpeechTiming({ ...input, timing: reviewed.timing })).toMatchObject({ status: "blocked" });
    expect(resolveReconciledSpeechTiming({ ...input, timing: reviewed.timing,
      wordingAcceptances: [{ ...wordingAcceptances[0], scriptApprovalId: "script-v2" }],
    })).toMatchObject({ status: "blocked" });
    expect(resolveReconciledSpeechTiming({ ...input, timing: reviewed.timing,
      wordingAcceptances: [{ ...wordingAcceptances[0], rawTimingHash: `sha256:${"a".repeat(64)}` }],
    })).toMatchObject({ status: "blocked" });
  });

  it("retains measured removal support without displaying the removed word", () => {
    const { words, approvedText } = longSection();
    words.splice(605, 0, "extra");
    const timing = measuredTiming(words.join(" "));
    const input = { timing, approvedSegments: [{ segmentId: "s", text: approvedText }] };
    const result = reconcileScriptSpeechTiming(input, options);
    expect(result).toMatchObject({ status: "resolved", timing: { reconciliation: { replacements: expect.arrayContaining([
      expect.objectContaining({ approvedText: "", observedText: "extra", sourceWordIds: ["w605"], startSeconds: 302.5, endSeconds: 302.8 }),
    ]) } } });
    if (result.status !== "resolved") return;
    expect(result.effectiveSegments![0].units.flatMap(unit => unit.sourceWordIds)).not.toContain("w605");
    expect(resolveReconciledSpeechTiming({ ...input, timing: result.timing })).toEqual(result);
  });
});
