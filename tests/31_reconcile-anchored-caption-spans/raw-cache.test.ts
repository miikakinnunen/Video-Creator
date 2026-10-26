import { describe, expect, it } from "vitest";
import { createProductionSpeechTimingService } from "../../src/narration/production-speech-timing-service.js";
import { createSpeechAlignmentProcessAdapter } from "../../src/narration/speech-alignment-adapter.js";
import type { SpeechTimingFile } from "../../src/narration/index.js";
import { createNarrationStateFixture } from "../09_narration-subtitle-pipeline/fixtures/narration-fixtures.js";
import { measuredTiming } from "./fixtures.js";

import { rawCacheFixture as fixture } from "./raw-cache-fixtures.js";

describe("source-bound raw recognition and caption readiness", () => {
  it("retains valid unresolved recognition across service restart and retries without inference", async () => {
    const f = fixture("We carefully did not watch these stars through instruments today.", "We carefully did watch these stars through instruments today.");
    expect((await f.service().generate({ projectId: "p" })).status).toBe("blocked");
    expect(f.rawCache()).toEqual(f.raw);
    expect(f.current()).toBeUndefined();
    expect((await f.service().readiness({ projectId: "p" })).status).toBe("blocked");
    expect((await f.service().generate({ projectId: "p", alignmentMode: "reuse-current" })).status).toBe("blocked");
    expect(f.calls()).toBe(1);
    expect(f.rawCache()).toEqual(f.raw);
  });

  it("uses one version-3 resolver for generate and cached successor with explicit units", async () => {
    const f = fixture("Two people pass him by, but a Samaritan stops.", "Two people pass him by to Samaritan stops.");
    const generated = await f.service().generate({ projectId: "p" });
    expect(generated).toMatchObject({ status: "generated", timing: { reconciliation: { algorithmVersion: 3 } }, effectiveCaptionSegments: [{ segmentId: "s" }] });
    const refreshed = await f.service().generate({ projectId: "p", alignmentMode: "reuse-current" });
    expect(refreshed).toEqual(generated);
    expect(f.calls()).toBe(1);
    expect(f.rawCache()?.reconciliation).toBeUndefined();
    expect((await f.service().readiness({ projectId: "p" })).status).toBe("ready");
  });

  it.each(["overlap", "duplicate", "hash", "project", "duration"])("does not reuse unsafe or mismatched %s raw cache", async mutation => {
    const f = fixture("Two people pass him by, but a Samaritan stops.", "Two people pass him by to Samaritan stops.");
    const changed = structuredClone(f.raw) as any;
    if (mutation === "overlap") changed.segments[0].phrases[0].words[1].startSeconds = 0;
    if (mutation === "duplicate") changed.segments[0].phrases[0].words[1].wordId = "w0";
    if (mutation === "hash") changed.segments[0].inputAudioHash = "changed";
    if (mutation === "project") changed.projectId = "other";
    if (mutation === "duration") changed.segments[0].durationSeconds++;
    await f.store.writeRaw(changed);
    expect((await f.service().generate({ projectId: "p", alignmentMode: "reuse-current" })).status).toBe("blocked");
    expect(f.current()).toBeUndefined(); expect(f.calls()).toBe(0);
  });

  it("does not cache structurally invalid recognition", async () => {
    const f = fixture("We watch stars.", "We watch stars.");
    (f.raw.segments[0].phrases[0].words![1] as any).startSeconds = 0;
    expect((await f.service().generate({ projectId: "p" })).status).toBe("blocked");
    expect(f.rawCache()).toBeUndefined(); expect(f.current()).toBeUndefined();
  });

  it("does not retain an empty measured recognition response as reusable alignment", async () => {
    const f = fixture("We watch stars.", "We watch stars.");
    (f.raw.segments[0] as any).phrases = [];
    expect((await f.service().generate({ projectId: "p" })).status).toBe("blocked");
    expect(f.rawCache()).toBeUndefined();
  });

  it("lets high-confidence bounded differences pass the adapter's coarse lexical screen", async () => {
    const raw = measuredTiming("We carefully watched the luminous through these instruments today.");
    const adapter = createSpeechAlignmentProcessAdapter({ executable: "python", workerPath: "worker.py", temporaryRoot: "/tmp", timeoutMs: 1000,
      modelPath: "/models", modelIdentity: "fixture", language: "en", minimumConfidence: .5, createRequestId: () => "r",
      executor: { execute: async input => ({ status: "exited", exitCode: 0, stderr: "", stdout: JSON.stringify({ schemaVersion: 1,
        requestId: JSON.parse(input.stdin).requestId, status: "completed", outputFile: "alignment.json",
        data: { normalizedText: raw.segments[0].phrases[0].text, confidence: .9, phrases: raw.segments[0].phrases } }) }) } });
    expect((await adapter.align({ segmentId: "s", audioFile: "audio.wav", audioArtifactRef: "audio.wav", inputAudioHash: "h",
      durationSeconds: 5, approvedText: "We carefully watched the bright distant northern stars through these instruments today." })).status).toBe("aligned");
  });
});
