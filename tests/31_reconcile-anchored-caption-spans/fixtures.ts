import { readFileSync } from "node:fs";
import type { SpeechTimingFile } from "../../src/narration/index.js";

export const approvedSegments = (text: string) => [{ segmentId: "s", text }];

/** Synthetic measured inputs are explicitly separate from captured model evidence. */
export function measuredTiming(text: string, wordDuration = .3, step = .5): SpeechTimingFile {
  const words = text.split(" ").map((text, index) => ({ wordId: `w${index}`, text,
    startSeconds: index * step, endSeconds: index * step + wordDuration,
    confidence: .9, provenance: "transcribed" as const }));
  return { schemaVersion: 1, projectId: "p", createdAt: "2026-10-26T00:00:00Z", updatedAt: "2026-10-26T00:00:00Z",
    provenance: { engine: "synthetic-fixture", model: "none", modelRevision: "1", language: "en" },
    segments: [{ segmentId: "s", audioArtifactRef: "audio.wav", inputAudioHash: "sha256:fixture-audio",
      durationSeconds: Math.max(words.length * step, words.at(-1)!.endSeconds),
      phrases: [{ phraseId: "p", text, startSeconds: 0,
        endSeconds: Math.max(words.length * step, words.at(-1)!.endSeconds), confidence: .9, provenance: "transcribed", words }] }] };
}

export function capturedStoryOfJesus(): { approved: string; timing: SpeechTimingFile } {
  const source = JSON.parse(readFileSync(new URL("./fixtures/story-of-jesus-timeline.json", import.meta.url), "utf8"));
  return { approved: source.approvedText, timing: { schemaVersion: 1, projectId: "story-of-jesus-regression",
    createdAt: "2026-10-26T00:00:00Z", updatedAt: "2026-10-26T00:00:00Z",
    // Capture does not contain the original model revision; do not invent one.
    provenance: { engine: "faster-whisper", model: "tiny.en", modelRevision: "diagnostic-revision-unrecorded", language: "en" },
    segments: [{ segmentId: "script-timeline", audioArtifactRef: "artifacts/narration/audio/script-timeline.wav",
      inputAudioHash: source.capture.audioHash, durationSeconds: source.capture.durationSeconds,
      phrases: source.alignment.phrases.map((phrase: any, phraseIndex: number) => ({ ...phrase,
        phraseId: `phrase-script-timeline-${phraseIndex + 1}`, provenance: "transcribed",
        words: phrase.words.map((word: any, wordIndex: number) => ({ ...word,
          wordId: `word-script-timeline-${phraseIndex + 1}-${wordIndex + 1}`, provenance: "transcribed" })) })) }] } };
}

export interface SpanAcceptanceCase {
  readonly name: string;
  readonly approved: string;
  readonly observed: string;
  readonly expected: "span" | "removal" | "blocked";
  readonly reason: string;
  readonly wordDuration?: number;
  readonly step?: number;
}

/** Acceptance corpus; tasks 2.1/2.2 turn these into public v3 behavior proofs. */
export const spanAcceptanceCases: readonly SpanAcceptanceCase[] = [
  { name: "one-to-many and punctuation", approved: "Two people pass him by, but a Samaritan stops.",
    observed: "Two people pass him by to Samaritan stops.", expected: "span", reason: "one measured token supplies indivisible support for two approved tokens" },
  { name: "many-to-one", approved: "We carefully watched the sunlight through these precise instruments today.",
    observed: "We carefully watched the sun light through these precise instruments today.", expected: "span", reason: "two measured words supply one approved word" },
  { name: "adjacent errors", approved: "We carefully measured these particles using precise instruments today with confidence.",
    observed: "We carefully measured these particles with accurate instruments today with confidence.", expected: "span", reason: "one outer proof, no corrected anchor chaining" },
  { name: "omission with support", approved: "We carefully watched the bright stars through these instruments today.",
    observed: "We carefully watched the stars through these instruments today.", expected: "span", reason: "positive anchor gap supplies outer support" },
  { name: "omission without support", approved: "We carefully watched the bright stars through these instruments today.",
    observed: "We carefully watched the stars through these instruments today.", expected: "blocked", reason: "touching anchors cannot supply invented missing time", wordDuration: .5 },
  { name: "recognition insertion", approved: "We carefully watched the stars through these instruments today.",
    observed: "We carefully watched the extra stars through these instruments today.", expected: "removal", reason: "empty effective replacement retains raw support in audit only" },
  { name: "repeated anchors", approved: "We carefully watched the bright stars through these instruments. We carefully watched the bright stars through these instruments.",
    observed: "We carefully watched the dim stars through these instruments. We carefully watched the bright stars through these instruments.", expected: "blocked", reason: "context must be unique in both complete sequences" },
  { name: "sentence start", approved: "Bright stars guide these careful observers home tonight.",
    observed: "Luminous guide these careful observers home tonight.", expected: "span", reason: "requires four following anchors and original measured sentence envelope" },
  { name: "sentence end", approved: "These careful observers followed the bright stars.",
    observed: "These careful observers followed the luminous.", expected: "span", reason: "requires four preceding anchors and original measured sentence envelope" },
  { name: "insufficient anchors", approved: "The bright stars shine.", observed: "The luminous shine.", expected: "blocked", reason: "fewer than four exact original anchors" },
  { name: "cross-sentence anchors", approved: "The bright stars shine. These observers watch very carefully.",
    observed: "The luminous shine. These observers watch very carefully.", expected: "blocked", reason: "anchors cannot cross approved sentence boundary" },
  { name: "four-token limit", approved: "We carefully watched the bright distant northern evening stars through these instruments today.",
    observed: "We carefully watched the luminous through these instruments today.", expected: "blocked", reason: "five approved conflict tokens exceed four-token bound" },
  { name: "exactly four tokens", approved: "We carefully watched the bright distant northern stars through these instruments today.",
    observed: "We carefully watched the luminous through these instruments today.", expected: "span", reason: "four approved conflict tokens meet inclusive bound" },
  { name: "observed token limit", approved: "We carefully watched the stars through these instruments today.",
    observed: "We carefully watched the glowing distant bright northern evening objects through these instruments today.", expected: "blocked", reason: "six observed conflict tokens exceed bound" },
  { name: "three-second support", approved: "We carefully watched the bright stars through these instruments today.",
    observed: "We carefully watched the luminous through these instruments today.", expected: "span", reason: "inclusive three-second measured support", wordDuration: 3, step: 3.1 },
  { name: "over three-second support", approved: "We carefully watched the bright stars through these instruments today.",
    observed: "We carefully watched the luminous through these instruments today.", expected: "blocked", reason: "3.001 seconds exceeds measured support bound", wordDuration: 3.001, step: 3.1 },
  { name: "numeric value", approved: "We carefully measured twelve bright stars through these instruments today.",
    observed: "We carefully measured thirteen stars through these instruments today.", expected: "blocked", reason: "numeric meaning protected" },
  { name: "negation", approved: "We carefully did not watch these bright stars through these instruments today.",
    observed: "We carefully did watch these bright stars through these instruments today.", expected: "blocked", reason: "missing negation protected" },
  { name: "original-region diagnostic", approved: "Two people pass him by, but a Samaritan stops. We remember someone who cannot repay it in that moment.",
    observed: "Two people pass him by to Samaritan stops. We remember someone who cannot repay it in that moment.", expected: "span", reason: "later who/cannot exact passage cannot become root conflict" },
];
