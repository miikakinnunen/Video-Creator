/**
 * Owns pure deterministic caption grouping and line layout from production
 * speech timing. It does not align audio, serialize subtitle formats, persist
 * artifacts, or choose operator-facing configuration.
 */
import type { FormattedCaptionCue, SpeechTimingSegment } from "./index.js";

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
  readonly cueId?: string;
  /** Available and required display seconds for the first unsatisfied cue group. */
  readonly measuredDurationSeconds?: number;
  readonly requiredDurationSeconds?: number;
  readonly remediation?: string;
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
  if (Object.values(options).some((value) => !Number.isFinite(value)) ||
      options.maxCharactersPerLine < 1 || options.maxLines < 1 || options.maxCharactersPerSecond <= 0 ||
      options.minimumCueDurationSeconds <= 0 || options.maximumCueDurationSeconds < options.minimumCueDurationSeconds || options.safeGapSeconds < 0) {
    return { status: "failed", issues: segments.map((segment) => ({ code: "timing-limits-unsatisfied", segmentId: segment.segmentId,
      message: "Caption options require finite positive line, speed and duration limits and a nonnegative safe gap." })) };
  }
  const cues: FormattedCaptionCue[] = [];
  const issues: CaptionFormattingIssue[] = [];
  for (const segment of segments) {
    if (segment.phrases.some((phrase) => !phrase.words?.length)) {
      issues.push({ code: "missing-word-timing", segmentId: segment.segmentId, message: "Caption formatting requires word timing for every production phrase." });
      continue;
    }
    const words = segment.phrases.flatMap((phrase) => phrase.words!.map((word) => ({ ...word, phraseId: phrase.phraseId })));
    const gap = Math.ceil(options.safeGapSeconds * 1000);
    const audioEnd = Math.floor(segment.durationSeconds * 1000);
    const candidates: AllocationCandidate[][] = words.map(() => []);
    // Backward feasibility retains alternate word boundaries when a preferred
    // punctuation split would consume the only slack needed by the next cue.
    const latest = Array<number>(words.length + 1).fill(Number.NEGATIVE_INFINITY);
    latest[words.length] = audioEnd + gap;
    for (let offset = words.length - 1; offset >= 0; offset -= 1) {
      for (let end = offset; end < words.length && words[end].phraseId === words[offset].phraseId; end += 1) {
        const selected = words.slice(offset, end + 1);
        const lines = layoutLines(selected.map((word) => word.text), options.maxCharactersPerLine);
        const text = selected.map((word) => word.text).join(" ");
        const required = Math.ceil(Math.max(options.minimumCueDurationSeconds, text.length / options.maxCharactersPerSecond) * 1000);
        if (selected.some((word) => word.text.length > options.maxCharactersPerLine) || lines.length > options.maxLines || required > options.maximumCueDurationSeconds * 1000) break;
        const speechEnd = Math.ceil(Math.max(...selected.map((word) => word.endSeconds)) * 1000);
        if (speechEnd - Math.floor(words[offset].startSeconds * 1000) > options.maximumCueDurationSeconds * 1000) break;
        const endLimit = Math.min(audioEnd, latest[end + 1] - gap);
        const latestStart = Math.min(Math.floor(words[offset].startSeconds * 1000), endLimit - required);
        if (speechEnd > endLimit || latestStart < 0 || !Number.isFinite(latestStart)) continue;
        const candidate = { end, text, lines, required, speechEnd, endLimit, latestStart };
        candidates[offset].push(candidate);
        latest[offset] = Math.max(latest[offset], latestStart);
      }
    }
    let offset = 0;
    let previousEnd = -gap;
    while (offset < words.length) {
      const ordered = candidates[offset].sort((a, b) => Number(/[.!?,;:]$/.test(b.text)) - Number(/[.!?,;:]$/.test(a.text)) || b.end - a.end);
      let allocated = false;
      for (const candidate of ordered) {
        let start = Math.max(previousEnd + gap, Math.min(Math.floor(words[offset].startSeconds * 1000), candidate.speechEnd - candidate.required));
        let end = Math.max(candidate.speechEnd, start + candidate.required);
        // The analyzer divides JS string length by floating-point seconds.
        // Protect even exact millisecond thresholds from subtraction rounding.
        if (candidate.text.length / (end / 1000 - start / 1000) > options.maxCharactersPerSecond) {
          if (end + 1 <= candidate.endLimit) end += 1;
          else if (start - 1 >= previousEnd + gap) start -= 1;
          else continue;
        }
        if (start > candidate.latestStart || end > candidate.endLimit || end - start > options.maximumCueDurationSeconds * 1000) continue;
        cues.push({ cueId: `cue-${segment.segmentId}-${cues.length + 1}`, segmentId: segment.segmentId,
          phraseIds: [words[offset].phraseId], index: cues.length + 1, startSeconds: start / 1000,
          endSeconds: end / 1000, lines: candidate.lines, text: candidate.text });
        previousEnd = end;
        offset = candidate.end + 1;
        allocated = true;
        break;
      }
      if (!allocated) {
        const remainingText = words.slice(offset).map((word) => word.text).join(" ");
        issues.push({ code: words[offset].text.length > options.maxCharactersPerLine ? "word-too-long" : "timing-limits-unsatisfied",
          segmentId: segment.segmentId, cueId: `cue-${segment.segmentId}-${cues.length + 1}`,
          measuredDurationSeconds: Math.max(0, audioEnd - Math.max(0, previousEnd + gap)) / 1000,
          requiredDurationSeconds: Math.max(options.minimumCueDurationSeconds, remainingText.length / options.maxCharactersPerSecond),
          remediation: "Regenerate speech timing or revise narration upstream to fit the unchanged audio and readability limits.",
          message: "Caption text cannot fit reading-speed, line, duration and safe-gap limits within measured audio. Regenerate timing or revise narration upstream." });
        break;
      }
    }
  }
  return issues.length > 0 ? { status: "failed", issues } : { status: "formatted", cues };
}

interface AllocationCandidate {
  readonly end: number;
  readonly text: string;
  readonly lines: readonly string[];
  readonly required: number;
  readonly speechEnd: number;
  readonly endLimit: number;
  readonly latestStart: number;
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
