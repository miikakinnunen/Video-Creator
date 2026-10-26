import type { SpeechTimingFile } from "../../src/narration/index.js";

export const script = (text: string) => [{ segmentId: "s", text }];

export function timingFixture(text: string): SpeechTimingFile {
  const words = text.split(" ").map((text, i) => ({ wordId: `w${i}`, text,
    startSeconds: i * .5, endSeconds: i * .5 + .3, confidence: .9, provenance: "transcribed" as const }));
  return { schemaVersion: 1, projectId: "p", createdAt: "2026-10-26T00:00:00Z", updatedAt: "2026-10-26T00:00:00Z",
    provenance: { engine: "test", model: "test", modelRevision: "1", language: "en" },
    segments: [{ segmentId: "s", audioArtifactRef: "audio.wav", inputAudioHash: "sha256:audio", durationSeconds: words.length * .5,
      phrases: [{ phraseId: "p", text, startSeconds: 0, endSeconds: words.length * .5, confidence: .9, provenance: "transcribed", words }] }] };
}
