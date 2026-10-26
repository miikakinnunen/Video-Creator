import { createProductionSpeechTimingService } from "../../src/narration/production-speech-timing-service.js";
import type { SpeechTimingFile } from "../../src/narration/index.js";
import { createNarrationStateFixture } from "../09_narration-subtitle-pipeline/fixtures/narration-fixtures.js";
import { measuredTiming } from "./fixtures.js";

export function rawCacheFixture(approved: string, observed: string) {
  const raw = measuredTiming(observed), base = createNarrationStateFixture();
  let calls = 0, rawCache: SpeechTimingFile | undefined, current: SpeechTimingFile | undefined;
  const state = { ...base, projectId: "p", segments: [{ ...base.segments[0], segmentId: "s", text: approved,
    media: { kind: "verified-audio" as const, artifactRef: "audio.wav", durationSeconds: raw.segments[0].durationSeconds,
      container: "wav", codec: "pcm_s16le", sampleRate: 24000, channels: 1, byteSize: 192044 } }] };
  const store = { readCurrent: async () => current, writeCurrent: async (v: SpeechTimingFile) => { current = structuredClone(v); },
    readRaw: async () => rawCache, writeRaw: async (v: SpeechTimingFile) => { rawCache = structuredClone(v); } };
  const dependencies = { now: () => raw.createdAt, narrationReader: { readCurrent: async () => state },
    audioHasher: { hash: async () => "sha256:fixture-audio" }, provenance: raw.provenance,
    alignment: { align: async () => { calls++; return { status: "aligned" as const, segment: raw.segments[0] }; } }, timingStore: store };
  return { raw, state, store, service: () => createProductionSpeechTimingService(dependencies), dependencies,
    calls: () => calls, rawCache: () => rawCache, current: () => current };
}

