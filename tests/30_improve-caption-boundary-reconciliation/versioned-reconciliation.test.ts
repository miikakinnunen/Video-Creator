import { describe, expect, it } from "vitest";
import { reconcileScriptSpeechTiming, resolveReconciledSpeechTiming } from "../../src/narration/script-word-reconciliation.js";
import { hashSpeechTiming, serializeSpeechTiming, validateSpeechTiming } from "../../src/narration/speech-timing.js";
import { hashText } from "../../src/schemas/manifest-serialization.js";
import { createProductionSpeechTimingService } from "../../src/narration/production-speech-timing-service.js";
import { createNarrationStateFixture } from "../09_narration-subtitle-pipeline/fixtures/narration-fixtures.js";
import { script, timingFixture } from "./fixtures.js";

const approved = "These distinctions separate what the experiment actually measures.";

// Persisted v1 contract, constructed independently of the current producer.
function legacyTiming() {
  const raw = timingFixture("these distinctions separate with the experiment actually measures.");
  return { ...raw, reconciliation: { schemaVersion: 1 as const, algorithmVersion: 1 as const,
    rawTimingHash: hashSpeechTiming(raw), approvedTextHash: hashText(JSON.stringify(script(approved))),
    corrections: [{ segmentId: "s", phraseId: "p", wordId: "w3", observedText: "with", approvedText: "what",
      startSeconds: 1.5, endSeconds: 1.8, contextWordIds: ["w1", "w2", "w4", "w5"] }] } };
}

describe("versioned correction provenance", () => {
  it.each([
    ["Meitner explained how these particles move.", "Mightner explained how these particles move.", "sentence-start", 0],
    ["These particles were carefully studied by Meitner.", "These particles were carefully studied by Mightner.", "sentence-end", 6],
    [approved, approved.replace("what", "with"), "interior", 3],
    ["Schrödinger explained these particles.", "Schrodinger explained these particles.", "reviewed-spelling", 0],
    ["Meitner explained these particles.", "MEITNER explained these particles.", "exact-spelling", 0],
  ])("records current algorithm and decision basis for %s", (text, observed, basis, approvedTokenIndex) => {
    const timing = timingFixture(observed);
    const result = reconcileScriptSpeechTiming({ timing, approvedSegments: script(text) });
    expect(result.status).toBe("resolved");
    if (result.status !== "resolved") return;
    expect(result.timing.reconciliation).toMatchObject({ schemaVersion: 2, algorithmVersion: 3,
      rawTimingHash: hashSpeechTiming(timing), approvedTextHash: hashText(JSON.stringify(script(text))),
      corrections: [{ basis, approvedTokenIndex }] });
    const parsed = JSON.parse(serializeSpeechTiming(result.timing));
    expect(validateSpeechTiming(parsed).valid).toBe(true);
    const before = JSON.stringify(parsed);
    const read = resolveReconciledSpeechTiming({ timing: parsed, approvedSegments: script(text) });
    expect(read).toEqual(result);
    expect(JSON.stringify(parsed)).toBe(before);
  });

  it("reads old proof using its original semantics without adding case correction or rewriting it", () => {
    const timing = JSON.parse(serializeSpeechTiming(legacyTiming())), before = structuredClone(timing);
    const read = resolveReconciledSpeechTiming({ timing, approvedSegments: script(approved) });
    expect(read.status).toBe("resolved");
    if (read.status !== "resolved") return;
    expect(read.timing).toEqual(before);
    expect(read.segments[0].phrases[0].words![0].text).toBe("these");
    expect(read.segments[0].phrases[0].words![3].text).toBe("what");
    expect(timing).toEqual(before);
  });

  it.each(["version", "schema", "basis", "approved index", "anchor", "replacement", "range", "raw hash", "audio hash", "approved text"])("blocks %s tampering with explicit refresh guidance", mutation => {
    const text = "Meitner explained how these particles move.";
    const result = reconcileScriptSpeechTiming({ timing: timingFixture(text.replace("Meitner", "Mightner")), approvedSegments: script(text) });
    expect(result.status).toBe("resolved");
    if (result.status !== "resolved") return;
    const timing = JSON.parse(JSON.stringify(result.timing)), c = timing.reconciliation.corrections[0];
    if (mutation === "version") timing.reconciliation.algorithmVersion = 999;
    if (mutation === "schema") timing.reconciliation.schemaVersion = 99;
    if (mutation === "basis") c.basis = "reviewed-spelling";
    if (mutation === "approved index") c.approvedTokenIndex = 99;
    if (mutation === "anchor") c.contextWordIds[0] = "w0";
    if (mutation === "replacement") c.approvedText = "invented";
    if (mutation === "range") c.endSeconds += .01;
    if (mutation === "raw hash") timing.reconciliation.rawTimingHash = "bad";
    if (mutation === "audio hash") timing.segments[0].inputAudioHash = "changed";
    const read = resolveReconciledSpeechTiming({ timing, approvedSegments: script(mutation === "approved text" ? text.replace("Meitner", "Curie") : text) });
    expect(read.status).toBe("blocked");
    if (read.status === "blocked") expect(read.issues[0].message).toMatch(/refresh.*source captions/i);
  });

  it("retains old rejection semantics for tampered v1 anchors", () => {
    const timing = legacyTiming();
    timing.reconciliation.corrections[0].contextWordIds[0] = "w0";
    expect(resolveReconciledSpeechTiming({ timing, approvedSegments: script(approved) }).status).toBe("blocked");
  });

  it("classifies interior provenance by sentence position when a reviewed spelling is not an original anchor", () => {
    const text = "Schrödinger described Meitner using these precise instruments.";
    const result = reconcileScriptSpeechTiming({ timing: timingFixture(text.replace("Schrödinger", "Schrodinger").replace("Meitner", "Mightner")), approvedSegments: script(text) });
    expect(result.status).toBe("resolved");
    if (result.status !== "resolved") return;
    expect(result.timing.reconciliation!.corrections.find(c => c.wordId === "w2")).toMatchObject({ basis: "interior", approvedTokenIndex: 2 });
    expect(result.timing.reconciliation!.corrections.find(c => c.wordId === "w2")!.contextWordIds).not.toContain("w0");
  });

  it("rejects duplicate segment identities before publishing ambiguous correction proof", () => {
    const text = "Meitner explained how these particles move.";
    const timing = timingFixture(text.replace("Meitner", "Mightner"));
    const result = reconcileScriptSpeechTiming({ timing: { ...timing, segments: [...timing.segments, ...timing.segments] },
      approvedSegments: [...script(text), { segmentId: "other", text }] });
    expect(result.status).toBe("blocked");
  });

  it("only upgrades v1 on explicit provider-free refresh and never writes during reads", async () => {
    let timing = JSON.parse(JSON.stringify(legacyTiming()));
    const before = structuredClone(timing), base = createNarrationStateFixture();
    let writes = 0, alignments = 0;
    const service = createProductionSpeechTimingService({ now: () => before.updatedAt,
      narrationReader: { readCurrent: async () => ({ ...base, projectId: "p", segments: [{ ...base.segments[0], segmentId: "s", text: approved,
        media: { kind: "verified-audio", artifactRef: "audio.wav", durationSeconds: 4, container: "wav", codec: "pcm_s16le", sampleRate: 24000, channels: 1, byteSize: 192044 } }] }) },
      audioHasher: { hash: async () => "sha256:audio" },
      alignment: { align: async () => { alignments++; throw new Error("refresh requested model"); } },
      timingStore: { readCurrent: async () => timing, writeCurrent: async value => { writes++; timing = JSON.parse(JSON.stringify(value)); } },
      provenance: before.provenance });
    expect((await service.readiness({ projectId: "p" })).status).toBe("ready");
    expect(timing).toEqual(before); expect(writes).toBe(0);
    expect((await service.generate({ projectId: "p", alignmentMode: "reuse-current" })).status).toBe("generated");
    expect(timing.reconciliation.algorithmVersion).toBe(3);
    expect(timing.segments).toEqual(before.segments);
    expect(writes).toBe(1); expect(alignments).toBe(0);
    expect((await service.readiness({ projectId: "p" })).status).toBe("ready");
    expect(writes).toBe(1);
  });
});
