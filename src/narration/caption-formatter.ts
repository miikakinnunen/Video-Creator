/**
 * Owns pure deterministic caption grouping and line layout from production
 * speech timing. It does not align audio, serialize subtitle formats, persist
 * artifacts, or choose operator-facing configuration.
 */
import type { FormattedCaptionCue, SpeechTimingSegment, SpeechTimingWord } from "./index.js";

/** Readability and timing limits applied to formatted caption cues. */
export interface CaptionFormatterOptions {
  /** Maximum Unicode string length allowed on one display line. */
  readonly maxCharactersPerLine: number;
  /** Maximum display lines allowed in one cue. */
  readonly maxLines: number;
  /** Maximum text characters displayed per second. */
  readonly maxCharactersPerSecond: number;
  /** Shortest positive cue duration accepted by the formatter. */
  readonly minimumCueDurationSeconds: number;
  /** Longest cue duration accepted by the formatter. */
  readonly maximumCueDurationSeconds: number;
  /** Minimum silent separation preserved between adjacent cues. */
  readonly safeGapSeconds: number;
}

/** Structured reason caption timing cannot satisfy configured limits. */
export interface CaptionFormattingIssue {
  /** Stable issue category for caller recovery. */
  readonly code: "missing-word-timing" | "word-too-long" | "timing-limits-unsatisfied";
  /** Segment whose timing cannot be formatted safely. */
  readonly segmentId: string;
  /** Safe explanation of the unsatisfied formatting constraint. */
  readonly message: string;
}

/** Result of deterministic production caption formatting. */
export type CaptionFormattingResult =
  | { readonly status: "formatted"; readonly cues: readonly FormattedCaptionCue[] }
  | { readonly status: "failed"; readonly issues: readonly CaptionFormattingIssue[] };

/**
 * Formats ordered speech timing into readable non-overlapping caption cues.
 *
 * @param segments - Ordered current production speech timing segments.
 * @param options - Explicit readability, duration, and safe-gap constraints.
 * @returns Formatted cues or structured unsatisfied-constraint issues.
 */
export function formatCaptionCues(segments: readonly SpeechTimingSegment[], options: CaptionFormatterOptions): CaptionFormattingResult {
  const cues: FormattedCaptionCue[] = [];
  const issues: CaptionFormattingIssue[] = [];
  for (const segment of segments) {
    let previousCueEnd = 0;
    for (const phrase of segment.phrases) {
      if (phrase.words === undefined || phrase.words.length === 0) {
        issues.push({ code: "missing-word-timing", segmentId: segment.segmentId, message: "Caption formatting requires word timing for every production phrase." });
        continue;
      }
      let offset = 0;
      while (offset < phrase.words.length) {
        const selection = selectChunk(phrase.words, offset, options);
        if (selection === undefined) {
          const word = phrase.words[offset];
          issues.push({
            code: word.text.length > options.maxCharactersPerLine ? "word-too-long" : "timing-limits-unsatisfied",
            segmentId: segment.segmentId,
            message: "Caption text cannot satisfy the configured line, reading-speed, and duration limits."
          });
          break;
        }
        const words = phrase.words.slice(offset, selection.endIndex + 1);
        const lines = layoutLines(words.map((word) => word.text), options.maxCharactersPerLine);
        const text = words.map((word) => word.text).join(" ");
        const startSeconds = Math.max(words[0].startSeconds, previousCueEnd + options.safeGapSeconds);
        const rawEnd = Math.max(
          words[words.length - 1].endSeconds,
          startSeconds + options.minimumCueDurationSeconds,
          startSeconds + text.length / options.maxCharactersPerSecond
        );
        const nextWord = phrase.words[selection.endIndex + 1];
        const endSeconds = Math.min(rawEnd, segment.durationSeconds, nextWord === undefined ? segment.durationSeconds : nextWord.startSeconds - options.safeGapSeconds);
        if (endSeconds <= startSeconds || endSeconds - startSeconds > options.maximumCueDurationSeconds) {
          issues.push({ code: "timing-limits-unsatisfied", segmentId: segment.segmentId, message: "Caption timing cannot preserve positive duration and the configured safe gap." });
          break;
        }
        cues.push({
          cueId: `cue-${segment.segmentId}-${cues.length + 1}`,
          segmentId: segment.segmentId,
          phraseIds: [phrase.phraseId],
          index: cues.length + 1,
          startSeconds,
          endSeconds,
          lines,
          text
        });
        previousCueEnd = endSeconds;
        offset = selection.endIndex + 1;
      }
    }
  }
  return issues.length > 0 ? { status: "failed", issues } : { status: "formatted", cues };
}

function selectChunk(words: readonly SpeechTimingWord[], offset: number, options: CaptionFormatterOptions): { readonly endIndex: number } | undefined {
  const candidates: number[] = [];
  for (let endIndex = offset; endIndex < words.length; endIndex += 1) {
    const chunk = words.slice(offset, endIndex + 1);
    const text = chunk.map((word) => word.text).join(" ");
    const lines = layoutLines(chunk.map((word) => word.text), options.maxCharactersPerLine);
    const duration = Math.max(
      chunk[chunk.length - 1].endSeconds - chunk[0].startSeconds,
      options.minimumCueDurationSeconds,
      text.length / options.maxCharactersPerSecond
    );
    if (lines.length > options.maxLines || duration > options.maximumCueDurationSeconds) break;
    candidates.push(endIndex);
  }
  if (candidates.length === 0) return undefined;
  const punctuationCandidate = [...candidates].reverse().find((index) => /[.!?,;:]$/.test(words[index].text));
  return { endIndex: punctuationCandidate ?? candidates[candidates.length - 1] };
}

function layoutLines(words: readonly string[], maxCharactersPerLine: number): readonly string[] {
  const lines: string[] = [];
  for (const word of words) {
    const current = lines[lines.length - 1];
    if (current === undefined || `${current} ${word}`.length > maxCharactersPerLine) lines.push(word);
    else lines[lines.length - 1] = `${current} ${word}`;
  }
  return lines;
}
