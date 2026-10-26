import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  hashSpeechTiming, serializeSpeechTiming, resolveReconciledSpeechTiming,
  type AnchoredSpeechTimingReconciliation, type SpeechTimingFile,
} from "../../src/index.js";
import { reconcileScriptSpeechTimingV2 } from "../../src/narration/script-word-reconciliation-v2.js";
import { approvedSegments, measuredTiming } from "./fixtures.js";

function legacyFixture(): { approved: string; timing: SpeechTimingFile } {
  return JSON.parse(readFileSync(new URL("./fixtures/legacy-v2.json", import.meta.url), "utf8"));
}

/** Wire-shape example only. Semantic acceptance is intentionally not asserted:
 * the v3 reader/producer is implemented in tasks 2.1/2.2, not this contract task.
 */
function v3WireDocument(): SpeechTimingFile {
  const timing = measuredTiming("We carefully watched the luminous through these instruments today.");
  const reconciliation: AnchoredSpeechTimingReconciliation = {
    schemaVersion: 2, algorithmVersion: 3,
    rawTimingHash: hashSpeechTiming(timing), approvedTextHash: "sha256:approved-fixture",
    policy: { maxConflictTokens: 4, maxSupportSeconds: 3, minimumOriginalAnchors: 4, anchorWindowTokens: 8 },
    corrections: [],
    replacements: [{ spanId: "span-1", segmentId: "s",
      approvedRange: { tokenStart: 4, tokenEnd: 6, characterStart: 25, characterEnd: 37 },
      approvedText: "bright stars", observedText: "luminous", sourceWordIds: ["w4"], sourcePhraseIds: ["p"],
      beforeAnchors: [{ wordId: "w2", phraseId: "p", approvedTokenIndex: 2, observedTokenIndex: 2 },
        { wordId: "w3", phraseId: "p", approvedTokenIndex: 3, observedTokenIndex: 3 }],
      afterAnchors: [{ wordId: "w5", phraseId: "p", approvedTokenIndex: 6, observedTokenIndex: 5 },
        { wordId: "w6", phraseId: "p", approvedTokenIndex: 7, observedTokenIndex: 6 }],
      startSeconds: 2, endSeconds: 2.3, supportBasis: "measured-words", position: "interior" }],
    effectiveSegments: [{ segmentId: "s", durationSeconds: 4.5, units: [{
      kind: "replacement-span", unitId: "unit-span-1", spanId: "span-1", segmentId: "s", text: "bright stars",
      approvedRange: { tokenStart: 4, tokenEnd: 6, characterStart: 25, characterEnd: 37 },
      sourceWordIds: ["w4"], sourcePhraseIds: ["p"], startSeconds: 2, endSeconds: 2.3,
    }] }],
  };
  return { ...timing, reconciliation };
}

describe("frozen readers and additive v3 wire contract", () => {
  it("reads captured v2 bytes using the original producer without rewriting", () => {
    const { approved, timing } = legacyFixture(), before = serializeSpeechTiming(timing);
    const result = resolveReconciledSpeechTiming({ timing, approvedSegments: approvedSegments(approved) });
    expect(result.status).toBe("resolved");
    if (result.status !== "resolved") return;
    expect(result.timing).toEqual(timing);
    expect(result.segments[0].phrases[0].words![3]).toMatchObject({ text: "what", wordId: "w3", startSeconds: 1.5, endSeconds: 1.8 });
    expect(serializeSpeechTiming(timing)).toBe(before);
    const frozen = reconcileScriptSpeechTimingV2({ timing, approvedSegments: approvedSegments(approved) });
    expect(frozen).toEqual(result);
  });

  it("dispatches independently constructed v1 proof under v1 semantics", () => {
    const { approved, timing } = legacyFixture();
    const proof = timing.reconciliation!;
    if (proof.schemaVersion !== 1) throw new Error("wrong legacy fixture");
    const v1: SpeechTimingFile = { ...timing, reconciliation: { ...proof, algorithmVersion: 1,
      corrections: proof.corrections.map(({ basis: _basis, approvedTokenIndex: _index, ...correction }) => correction) } };
    const before = serializeSpeechTiming(v1);
    const read = resolveReconciledSpeechTiming({ timing: v1, approvedSegments: approvedSegments(approved) });
    expect(read.status).toBe("resolved");
    if (read.status === "resolved") expect(read.timing).toEqual(v1);
    expect(serializeSpeechTiming(v1)).toBe(before);
  });

  it.each(["schema", "algorithm", "raw hash", "approved hash", "anchor order", "replacement order", "replacement text", "range", "word order", "word coverage", "segment coverage", "duplicate segment", "audio binding"])(
    "rejects legacy %s tampering before exposing effective words", mutation => {
      const { approved, timing } = legacyFixture();
      const changed = JSON.parse(serializeSpeechTiming(timing)), proof = changed.reconciliation;
      if (mutation === "schema") proof.schemaVersion = 2;
      if (mutation === "algorithm") proof.algorithmVersion = 3;
      if (mutation === "raw hash") proof.rawTimingHash = "sha256:changed";
      if (mutation === "approved hash") proof.approvedTextHash = "sha256:changed";
      if (mutation === "anchor order") proof.corrections[0].contextWordIds.reverse();
      if (mutation === "replacement order") proof.corrections.push(proof.corrections[0]);
      if (mutation === "replacement text") proof.corrections[0].approvedText = "invented";
      if (mutation === "range") proof.corrections[0].endSeconds += .001;
      if (mutation === "word order") changed.segments[0].phrases[0].words.reverse();
      if (mutation === "word coverage") changed.segments[0].phrases[0].words.splice(3, 1);
      if (mutation === "segment coverage") changed.segments = [];
      if (mutation === "duplicate segment") changed.segments.push(changed.segments[0]);
      if (mutation === "audio binding") changed.segments[0].inputAudioHash = "sha256:changed";
      const result = resolveReconciledSpeechTiming({ timing: changed, approvedSegments: approvedSegments(approved) });
      expect(result.status).toBe("blocked");
      if (result.status === "blocked") expect(result.issues[0].message).toMatch(/refresh source captions/);
    });

  it("serializes v3 fields deterministically while preserving array order and raw timing", () => {
    const timing = v3WireDocument(), serialized = serializeSpeechTiming(timing);
    expect(JSON.parse(serialized)).toEqual(timing);
    const reversedKeys = Object.fromEntries(Object.entries(timing).reverse()) as unknown as SpeechTimingFile;
    expect(serializeSpeechTiming(reversedKeys)).toBe(serialized);
    expect(hashSpeechTiming(reversedKeys)).toBe(hashSpeechTiming(timing));
    expect(hashSpeechTiming({ ...timing, updatedAt: "2026-10-27T00:00:00Z" })).toBe(hashSpeechTiming(timing));
    expect(timing.segments).toEqual(measuredTiming("We carefully watched the luminous through these instruments today.").segments);
  });

  it.each(["policy", "support", "approved range", "anchor order", "word support", "unit coverage", "raw binding"])(
    "binds v3 %s to its serialized identity before any envelope is produced", mutation => {
      const original = v3WireDocument(), changed = JSON.parse(serializeSpeechTiming(original));
      const proof = changed.reconciliation, span = proof.replacements[0];
      if (mutation === "policy") proof.policy.maxConflictTokens = 5;
      if (mutation === "support") span.endSeconds += .001;
      if (mutation === "approved range") span.approvedRange.characterEnd++;
      if (mutation === "anchor order") span.beforeAnchors.reverse();
      if (mutation === "word support") span.sourceWordIds.push("w5");
      if (mutation === "unit coverage") proof.effectiveSegments[0].units = [];
      if (mutation === "raw binding") changed.segments[0].inputAudioHash = "sha256:changed";
      expect(hashSpeechTiming(changed)).not.toBe(hashSpeechTiming(original));
    });

  it("refuses v3 at the read boundary until its semantic resolver is implemented", () => {
    const result = resolveReconciledSpeechTiming({ timing: v3WireDocument(), approvedSegments: approvedSegments("unvalidated wire example") });
    expect(result.status).toBe("blocked");
    if (result.status === "blocked") expect(result.issues[0].message).toMatch(/Unsupported.*refresh source captions/);
  });
});
