import { describe, expect, it } from "vitest";
import { hashSpeechTiming, resolveReconciledSpeechTiming, serializeSpeechTiming } from "../../src/index.js";
import { reconcileScriptSpeechTimingV3 } from "../../src/narration/script-word-reconciliation-v3.js";
import { approvedSegments, capturedStoryOfJesus, measuredTiming, spanAcceptanceCases } from "./fixtures.js";

describe("algorithm-3 indivisible approved effective units", () => {
  it.each(["😀 Careful words stay clear.", "Careful words stay clear. 😀", "😀"])("keeps disjoint approved surface ranges for %s", text => {
    const result = reconcileScriptSpeechTimingV3({ timing: measuredTiming(text), approvedSegments: approvedSegments(text) });
    expect(result.status).toBe("resolved"); if (result.status !== "resolved") return;
    const units = result.effectiveSegments![0].units;
    expect(units.map(unit => unit.text).join(" ")).toBe(text);
    for (const [index, unit] of units.entries()) {
      expect(unit.text).toBe(text.slice(unit.approvedRange.characterStart, unit.approvedRange.characterEnd));
      if (index) expect(unit.approvedRange.characterStart).toBeGreaterThanOrEqual(units[index - 1].approvedRange.characterEnd);
    }
  });

  it("preserves separately measured nonlexical text and its original support", () => {
    const text = "Careful punctuation, keeps every 😀 sentence clear and readable.";
    const timing = measuredTiming(text);
    const result = reconcileScriptSpeechTimingV3({ timing, approvedSegments: approvedSegments(text) });
    expect(result.status).toBe("resolved"); if (result.status !== "resolved") return;
    expect(result.timing.segments).toEqual(timing.segments);
    expect(result.effectiveSegments![0].units.map(unit => unit.text).join(" ")).toBe(text);
    const symbol = result.effectiveSegments![0].units.find(unit => unit.text === "😀")!;
    expect(symbol).toMatchObject({ kind: "measured-word", sourceWordIds: ["w4"], startSeconds: 2, endSeconds: 2.3,
      approvedRange: { tokenStart: 4, tokenEnd: 4, characterStart: text.indexOf("😀"), characterEnd: text.indexOf("😀") + 2 } });
    expect(resolveReconciledSpeechTiming({ timing: JSON.parse(serializeSpeechTiming(result.timing)), approvedSegments: approvedSegments(text) })).toEqual(result);
  });

  it.each(spanAcceptanceCases)("$name retains original support", c => {
    const timing = measuredTiming(c.observed, c.wordDuration, c.step), before = serializeSpeechTiming(timing);
    const input = { timing, approvedSegments: approvedSegments(c.approved) };
    const result = reconcileScriptSpeechTimingV3(input);
    expect(result.status).toBe(c.expected === "blocked" ? "blocked" : "resolved");
    expect(serializeSpeechTiming(timing)).toBe(before);
    if (result.status !== "resolved") return;
    expect(result.timing.segments).toEqual(timing.segments);
    expect(result.timing.reconciliation).toMatchObject({ schemaVersion: 2, algorithmVersion: 3 });
    const units = result.effectiveSegments![0].units;
    expect(units.map(u => u.text).join(" ")).toBe(c.approved);
    const proof = result.timing.reconciliation!;
    if (proof.schemaVersion !== 2) throw new Error("expected v3");
    for (const replacement of proof.replacements) {
      const unit = units.find(u => u.kind === "replacement-span" && u.spanId === replacement.spanId);
      if (!replacement.approvedText) expect(unit).toBeUndefined();
      else {
        expect(unit).toMatchObject({ text: replacement.approvedText, startSeconds: replacement.startSeconds, endSeconds: replacement.endSeconds });
        expect(unit).not.toHaveProperty("confidence");
        expect(unit).not.toHaveProperty("words");
        expect(unit!.text).toBe(c.approved.slice(unit!.approvedRange.characterStart, unit!.approvedRange.characterEnd));
      }
    }
    const read = resolveReconciledSpeechTiming({ ...input, timing: JSON.parse(serializeSpeechTiming(result.timing)) });
    expect(read).toEqual(result);
  });

  it("preserves the original by/Samaritan endpoints and owns the comma once", () => {
    const { approved, timing } = capturedStoryOfJesus();
    const result = reconcileScriptSpeechTimingV3({ timing, approvedSegments: [{ segmentId: "script-timeline", text: approved }] });
    expect(result.status).toBe("resolved");
    if (result.status !== "resolved") return;
    const span = result.effectiveSegments![0].units.find(u => u.kind === "replacement-span" && u.text === "but a")!;
    expect(span).toMatchObject({ startSeconds: 78.58, endSeconds: 78.76, sourceWordIds: ["word-script-timeline-34-6"] });
    const index = result.effectiveSegments![0].units.indexOf(span), units = result.effectiveSegments![0].units;
    expect(units[index - 1]).toMatchObject({ text: "by,", kind: "measured-word" });
    expect(units[index + 1]).toMatchObject({ text: "Samaritan", kind: "measured-word" });
    expect(result.timing.segments).toEqual(timing.segments);
  });

  it.each(["policy", "range", "text", "support", "anchor", "coverage", "order", "raw", "approved", "removal"])("rejects recomputed-identity %s tampering", mutation => {
    const approved = "We carefully watched the bright stars through these instruments today.";
    const timing = measuredTiming("We carefully watched the luminous through these instruments today.");
    const result = reconcileScriptSpeechTimingV3({ timing, approvedSegments: approvedSegments(approved) });
    expect(result.status).toBe("resolved");
    if (result.status !== "resolved") return;
    const changed = JSON.parse(serializeSpeechTiming(result.timing)), proof = changed.reconciliation, span = proof.replacements[0];
    if (mutation === "policy") proof.policy.maxSupportSeconds = 4;
    if (mutation === "range") span.approvedRange.characterEnd++;
    if (mutation === "text") span.approvedText = "invented text";
    if (mutation === "support") span.endSeconds += .001;
    if (mutation === "anchor") span.beforeAnchors.reverse();
    if (mutation === "coverage") proof.effectiveSegments[0].units.splice(0, 1);
    if (mutation === "order") proof.effectiveSegments[0].units.reverse();
    if (mutation === "raw") changed.segments[0].inputAudioHash = "changed";
    if (mutation === "approved") proof.approvedTextHash = "changed";
    if (mutation === "removal") proof.replacements = [];
    expect(hashSpeechTiming(changed)).not.toBe(hashSpeechTiming(result.timing));
    expect(resolveReconciledSpeechTiming({ timing: changed, approvedSegments: approvedSegments(approved) }).status).toBe("blocked");
  });

  it.each(["duplicate word", "overlap", "outside audio", "zero duration"])("rejects unsafe %s before exposing effective units", mutation => {
    const timing = JSON.parse(serializeSpeechTiming(measuredTiming("We carefully watched the luminous through these instruments today.")));
    if (mutation === "duplicate word") timing.segments[0].phrases[0].words[4].wordId = "w0";
    if (mutation === "overlap") timing.segments[0].phrases[0].words[4].startSeconds = 0;
    if (mutation === "outside audio") timing.segments[0].phrases[0].words[4].endSeconds = 200;
    if (mutation === "zero duration") timing.segments[0].durationSeconds = 0;
    expect(reconcileScriptSpeechTimingV3({ timing, approvedSegments: approvedSegments("We carefully watched the bright stars through these instruments today.") }).status).toBe("blocked");
  });

  it("keeps a multi-token measured word indivisible without duplicated support", () => {
    const result = reconcileScriptSpeechTimingV3({ timing: measuredTiming("We describe self-giving love today."), approvedSegments: approvedSegments("We describe self-giving love today.") });
    expect(result.status).toBe("resolved");
    if (result.status !== "resolved") return;
    const units = result.effectiveSegments![0].units;
    expect(units.filter(u => u.sourceWordIds.includes("w2"))).toHaveLength(1);
    expect(units.find(u => u.sourceWordIds.includes("w2"))).toMatchObject({ text: "self-giving", approvedRange: { tokenStart: 2, tokenEnd: 4 } });
  });

  it("retains reviewed numeric presentation and records reviewed spelling correction", () => {
    const numeric = reconcileScriptSpeechTimingV3({ timing: measuredTiming("We counted 12 stars."), approvedSegments: approvedSegments("We counted twelve stars.") });
    expect(numeric.status).toBe("resolved");
    if (numeric.status === "resolved") expect(numeric.effectiveSegments![0].units.map(u => u.text).join(" ")).toBe("We counted 12 stars.");
    const name = reconcileScriptSpeechTimingV3({ timing: measuredTiming("Schrodinger described this effect."), approvedSegments: approvedSegments("Schrödinger described this effect.") });
    expect(name.status).toBe("resolved");
    if (name.status === "resolved") expect(name.timing.reconciliation!.corrections).toContainEqual(expect.objectContaining({ observedText: "Schrodinger", approvedText: "Schrödinger", basis: "reviewed-spelling" }));
  });

  it("records the complete independently measured sentence envelope", () => {
    const result = reconcileScriptSpeechTimingV3({ timing: measuredTiming("Luminous guide these careful observers home tonight."), approvedSegments: approvedSegments("Bright stars guide these careful observers home tonight.") });
    expect(result.status).toBe("resolved");
    if (result.status !== "resolved" || result.timing.reconciliation?.schemaVersion !== 2) return;
    expect(result.timing.reconciliation.replacements[0].sentenceEnvelope).toEqual({ sourcePhraseIds: ["p"], startSeconds: 0, endSeconds: 3.3 });
  });

  it("binds an omission to the original anchor phrases without inventing a word", () => {
    const result = reconcileScriptSpeechTimingV3({ timing: measuredTiming("We carefully watched the stars through these instruments today."), approvedSegments: approvedSegments("We carefully watched the bright stars through these instruments today.") });
    expect(result.status).toBe("resolved");
    if (result.status !== "resolved" || result.timing.reconciliation?.schemaVersion !== 2) return;
    expect(result.timing.reconciliation.replacements[0]).toMatchObject({ supportBasis: "anchor-gap", sourceWordIds: [], sourcePhraseIds: ["p"], startSeconds: 1.8, endSeconds: 2 });
  });

  it("preserves the complete reviewed instrument equivalence with individually supported spelling", () => {
    const result = reconcileScriptSpeechTimingV3({ timing: measuredTiming("A jiger counter clicks."), approvedSegments: approvedSegments("A Geiger counter clicks.") });
    expect(result.status).toBe("resolved");
    if (result.status !== "resolved") return;
    expect(result.effectiveSegments![0].units.map(u => u.text).join(" ")).toBe("A Geiger counter clicks.");
    expect(result.timing.reconciliation!.corrections).toContainEqual(expect.objectContaining({ wordId: "w1", basis: "reviewed-spelling" }));
  });
});
