import { describe, expect, it } from "vitest";
import { reconcileScriptSpeechTiming, resolveReconciledSpeechTiming } from "../../src/narration/script-word-reconciliation.js";
import { reconcileScriptSpeechTimingV2 } from "../../src/narration/script-word-reconciliation-v2.js";
import type { SpeechTimingFile } from "../../src/narration/index.js";
import { createProductionSpeechTimingService } from "../../src/narration/production-speech-timing-service.js";
import { createNarrationStateFixture } from "../09_narration-subtitle-pipeline/fixtures/narration-fixtures.js";

const approved = "These distinctions separate what the experiment actually measures from speculation.";
function fixture(text = approved.replace("what", "with")): SpeechTimingFile {
  const words = text.split(" ").map((text, i) => ({ wordId: `w${i}`, text,
    startSeconds: i * .5, endSeconds: i * .5 + .3, confidence: .9, provenance: "transcribed" as const }));
  return { schemaVersion: 1, projectId: "p", createdAt: "2026-10-24T00:00:00Z", updatedAt: "2026-10-24T00:00:00Z",
    provenance: { engine: "test", model: "test", modelRevision: "1", language: "en" },
    segments: [{ segmentId: "s", audioArtifactRef: "audio.wav", inputAudioHash: "sha256:audio", durationSeconds: words.length * .5,
      phrases: [{ phraseId: "p1", text, startSeconds: 0, endSeconds: words.length * .5, confidence: .9, provenance: "transcribed", words }] }] };
}
const scripts = (text = approved) => [{ segmentId: "s", text }];

describe("script-word reconciliation public contract", () => {
  it("accepts the reviewed Schrodinger transliteration at a sentence edge without changing measured evidence", () => {
    const text = "Schrödinger invented this story to expose a problem.";
    const timing = fixture(text.replace("Schrödinger", "Schrodinger"));
    const before = structuredClone(timing);
    const result = reconcileScriptSpeechTiming({ timing, approvedSegments: scripts(text) });
    expect(result.status).toBe("resolved");
    if (result.status !== "resolved") return;
    expect(result.timing.segments).toEqual(before.segments);
    expect(result.segments[0].phrases[0].text).toBe(text);
    expect(result.timing.reconciliation?.corrections).toMatchObject([{ observedText: "Schrodinger", approvedText: "Schrödinger", wordId: "w0", startSeconds: 0, endSeconds: .3 }]);
    expect(resolveReconciledSpeechTiming({ timing: result.timing, approvedSegments: scripts(text) }).status).toBe("resolved");
    // The generic bounded sentence-edge policy also accepts unlisted substitutes.
    expect(reconcileScriptSpeechTiming({ timing: fixture(text.replace("Schrödinger", "Heisenberg")), approvedSegments: scripts(text) }).status).toBe("resolved");
  });
  it("accepts the reviewed Geiger counter recognition only as a complete instrument name", () => {
    const text = "A detector called a Geiger counter. If an atom decays it triggers.";
    const timing = fixture(text.replace("Geiger", "jiger"));
    const result = reconcileScriptSpeechTiming({ timing, approvedSegments: scripts(text) });
    expect(result.status).toBe("resolved");
    if (result.status !== "resolved") return;
    expect(result.timing.segments).toEqual(timing.segments);
    expect(result.segments[0].phrases[0].text).toBe(text);
    expect(result.timing.reconciliation?.corrections).toMatchObject([{ observedText: "jiger", approvedText: "Geiger", wordId: "w4", startSeconds: 2, endSeconds: 2.3 }]);
    const reloaded = resolveReconciledSpeechTiming({ timing: JSON.parse(JSON.stringify(result.timing)), approvedSegments: scripts(text) });
    expect(reloaded.status).toBe("resolved");
    if (reloaded.status === "resolved") expect(reloaded.segments[0].phrases[0].text).toBe(text);
    const isolated = "Geiger measures particles.";
    expect(reconcileScriptSpeechTiming({ timing: fixture(isolated.replace("Geiger", "jiger")), approvedSegments: scripts(isolated) }).status).toBe("blocked");
    // With four original preceding anchors, this now qualifies independently
    // of the reviewed instrument-name equivalence.
    expect(reconcileScriptSpeechTiming({ timing: fixture(text.replace("counter", "tube")), approvedSegments: scripts(text) }).status).toBe("resolved");
  });
  it("refreshes cached raw timing without a model, reuses provenance after reload and blocks stale script/audio", async () => {
    let timing: SpeechTimingFile | undefined = fixture();
    const original = structuredClone(timing);
    let text = approved, audioHash = "sha256:audio", writes = 0;
    const base = createNarrationStateFixture();
    const service = createProductionSpeechTimingService({
      now: () => original.updatedAt,
      narrationReader: { readCurrent: async () => ({ ...base, projectId: "p", segments: [{ ...base.segments[0], segmentId: "s", text,
        media: { kind: "verified-audio", artifactRef: "audio.wav", durationSeconds: 5, container: "wav", codec: "pcm_s16le", sampleRate: 24000, channels: 1, byteSize: 240044 } }] }) },
      audioHasher: { hash: async () => audioHash },
      alignment: { align: async () => { throw new Error("cached refresh called model"); } },
      timingStore: { readCurrent: async () => timing, writeCurrent: async value => { writes++; timing = JSON.parse(JSON.stringify(value)); } },
      provenance: original.provenance
    });
    const refreshed = await service.generate({ projectId: "p", alignmentMode: "reuse-current" });
    expect(refreshed.status).toBe("generated");
    expect(writes).toBe(1); expect(timing!.segments).toEqual(original.segments);
    const ready = await service.readiness({ projectId: "p" });
    expect(ready.status).toBe("ready"); if (ready.status !== "ready") return;
    expect(ready.effectiveSegments![0].phrases[0].words![3].text).toBe("what");
    text = approved.replace("what", "why");
    expect((await service.readiness({ projectId: "p" })).status).toBe("stale");
    text = approved; audioHash = "sha256:changed";
    expect((await service.generate({ projectId: "p", alignmentMode: "reuse-current" })).status).toBe("blocked");
    expect(writes).toBe(1);
    timing = undefined; audioHash = "sha256:audio";
    expect((await service.generate({ projectId: "p", alignmentMode: "reuse-current" })).status).toBe("blocked");
  });
  it("corrects intended words without changing raw recognition, timing or confidence", () => {
    const timing = fixture(); const before = structuredClone(timing);
    const result = reconcileScriptSpeechTiming({ timing, approvedSegments: scripts() });
    expect(result.status).toBe("resolved"); if (result.status !== "resolved") return;
    expect(timing).toEqual(before);
    expect(result.timing.segments).toEqual(before.segments);
    expect(result.timing.reconciliation?.corrections).toMatchObject([{ wordId: "w3", observedText: "with", approvedText: "what", startSeconds: 1.5, endSeconds: 1.8 }]);
    const effective = resolveReconciledSpeechTiming({ timing: JSON.parse(JSON.stringify(result.timing)), approvedSegments: scripts() });
    expect(effective.status).toBe("resolved"); if (effective.status !== "resolved") return;
    expect(effective.segments[0].phrases[0].text).toBe(approved);
    expect(effective.segments[0].phrases[0].words![3]).toEqual({ ...before.segments[0].phrases[0].words![3], text: "what" });
  });

  it.each([
    ["missing word", approved.replace("what ", "")],
    ["extra word", approved.replace("what", "what else")],
    ["adjacent substitutions", approved.replace("what the", "with a")],
  ])("repairs bounded %s under v3 while preserving frozen v2 rejection", (_, text) => {
    const timing = fixture(text), before = structuredClone(timing);
    expect(reconcileScriptSpeechTimingV2({ timing, approvedSegments: scripts() }).status).toBe("blocked");
    const result = reconcileScriptSpeechTiming({ timing, approvedSegments: scripts() });
    expect(result.status).toBe("resolved"); if (result.status !== "resolved") return;
    expect(result.timing.segments).toEqual(before.segments);
    expect(result.timing.reconciliation).toMatchObject({ algorithmVersion: 3, replacements: [expect.any(Object)] });
    expect(result.effectiveSegments![0].units.map(unit => unit.text).join(" ")).toBe(approved);
    expect(resolveReconciledSpeechTiming({ timing: JSON.parse(JSON.stringify(result.timing)), approvedSegments: scripts() }).status).toBe("resolved");
  });

  it.each([
    ["negation", approved.replace("what", "not")],
    ["numeric value", approved.replace("what", "12")],
  ])("blocks %s with original word recovery", (_, text) => {
    const result = reconcileScriptSpeechTiming({ timing: fixture(text), approvedSegments: scripts() });
    expect(result.status).toBe("blocked"); if (result.status !== "blocked") return;
    expect(result.issues[0]).toMatchObject({ segmentId: "s" });
    expect(result.issues[0].message).toMatch(/review|regenerate/i);
  });

  it("rejects repeated surrounding context", () => {
    const text = `${approved} ${approved}`;
    const result = reconcileScriptSpeechTiming({ timing: fixture(text.replace("what", "with")), approvedSegments: scripts(text) });
    expect(result.status).toBe("blocked");
  });

  it("rejects phrase-only, three-word bundled, overlapping and duplicate measurements", () => {
    for (const kind of ["phrase-only", "three-word bundle", "overlap", "duplicate"]) {
      const timing = structuredClone(fixture());
      const phrase = timing.segments[0].phrases[0] as any;
      if (kind === "phrase-only") delete phrase.words;
      if (kind === "three-word bundle") {
        phrase.words[3] = { ...phrase.words[3], text: "with the experiment", endSeconds: phrase.words[5].endSeconds };
        phrase.words.splice(4, 2);
      }
      if (kind === "duplicate") phrase.words[4].wordId = phrase.words[3].wordId;
      if (kind === "overlap") phrase.words[3].startSeconds = .1;
      expect(reconcileScriptSpeechTiming({ timing, approvedSegments: scripts() }).status).toBe("blocked");
    }
  });

  it("blocks tampered envelope/raw/script bindings after reload", () => {
    const result = reconcileScriptSpeechTiming({ timing: fixture(), approvedSegments: scripts() });
    expect(result.status).toBe("resolved"); if (result.status !== "resolved") return;
    for (const mutation of ["raw", "correction", "script", "hash"]) {
      const timing = JSON.parse(JSON.stringify(result.timing));
      if (mutation === "raw") timing.segments[0].phrases[0].words[3].endSeconds += .01;
      if (mutation === "correction") timing.reconciliation.corrections[0].approvedText = "invented";
      if (mutation === "hash") timing.reconciliation.rawTimingHash = "bad";
      expect(resolveReconciledSpeechTiming({ timing, approvedSegments: scripts(mutation === "script" ? approved.replace("what", "why") : approved) }).status).toBe("blocked");
    }
  });

  it("leaves exact and supported numeric/compound recognition intact", () => {
    const text = "In nineteen twenty seven the photoelectric effect was studied carefully.";
    const observed = text.replace("nineteen twenty seven", "1927").replace("photoelectric", "photo electric");
    const timing = fixture(observed);
    const result = reconcileScriptSpeechTiming({ timing, approvedSegments: scripts(text) });
    expect(result.status).toBe("resolved"); if (result.status !== "resolved") return;
    expect(result.timing.segments).toEqual(timing.segments);
    expect(result.timing.reconciliation?.corrections ?? []).toEqual([]);
  });
});
