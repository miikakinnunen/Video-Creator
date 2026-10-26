/** Diagnostic snapshot for task 1.1; results intentionally change with the new policy. */
import { reconcileScriptSpeechTiming } from "../../../../../src/narration/script-word-reconciliation.js";
import type { SpeechTimingFile } from "../../../../../src/narration/index.js";

for (const [name, approved, observed] of [
  ["unlisted sentence start", "Meitner explained how these particles move.", "Mightner explained how these particles move."],
  ["unlisted sentence end", "These particles were carefully studied by Meitner.", "These particles were carefully studied by Mightner."],
  ["reviewed spelling", "Schrödinger invented this story to expose a problem.", "Schrodinger invented this story to expose a problem."],
] as const) {
  const words = observed.split(" ").map((text, index) => ({ wordId: `w${index}`, text,
    startSeconds: index * .5, endSeconds: index * .5 + .3, confidence: .9, provenance: "transcribed" as const }));
  const timing: SpeechTimingFile = { schemaVersion: 1, projectId: "probe", createdAt: "2026-10-26T00:00:00Z", updatedAt: "2026-10-26T00:00:00Z",
    provenance: { engine: "test", model: "test", modelRevision: "1", language: "en" },
    segments: [{ segmentId: "s", audioArtifactRef: "audio.wav", inputAudioHash: "sha256:audio", durationSeconds: words.length * .5,
      phrases: [{ phraseId: "p", text: observed, startSeconds: 0, endSeconds: words.length * .5, confidence: .9, provenance: "transcribed", words }] }] };
  const before = JSON.stringify(timing);
  const result = reconcileScriptSpeechTiming({ timing, approvedSegments: [{ segmentId: "s", text: approved }] });
  console.log(JSON.stringify({ name, approved, observed, status: result.status, immutable: before === JSON.stringify(timing),
    ...(result.status === "resolved" ? { effective: result.segments[0].phrases[0].text, corrections: result.timing.reconciliation?.corrections } : { issues: result.issues }) }));
}
