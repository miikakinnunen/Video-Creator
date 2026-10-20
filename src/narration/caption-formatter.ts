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
  /**
   * Allowed display-edge displacement into adjacent speech, in seconds.
   * Defaults to 0.3. Actual neighboring silence remains available beyond this
   * tolerance; displays must intersect their own speech and stay in the audio.
   */
  readonly synchronizationToleranceSeconds?: number;
}

/** Structured reason caption timing cannot satisfy configured limits. */
export interface CaptionFormattingIssue {
  /** Stable issue category for caller recovery. */
  readonly code: "missing-word-timing" | "word-too-long" | "timing-limits-unsatisfied";
  /** Segment whose timing cannot be formatted safely. */
  readonly segmentId: string;
  readonly cueId?: string;
  /** Optional display-window upper bound and required seconds for the named constrained content. */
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
 * Solves on the concatenated global millisecond clock, constraining each cue
 * to its own segment and phrase, then returns segment-relative intervals.
 * Relative intervals can be fractional milliseconds when segment offsets are;
 * add the original cumulative offset once before serialization.
 *
 * @param segments - Ordered current production speech timing segments.
 * @param options - Explicit readability, duration, and safe-gap constraints.
 * @returns Formatted cues or structured unsatisfied-constraint issues.
 */
export function formatCaptionCues(segments: readonly SpeechTimingSegment[], options: CaptionFormatterOptions): CaptionFormattingResult {
  const tolerance = options.synchronizationToleranceSeconds ?? 0.3;
  if (Object.entries(options).some(([key, value]) => key !== "synchronizationToleranceSeconds" && !Number.isFinite(value)) ||
      !Number.isFinite(tolerance) || tolerance < 0 ||
      options.maxCharactersPerLine < 1 || options.maxLines < 1 || options.maxCharactersPerSecond <= 0 ||
      options.minimumCueDurationSeconds <= 0 || options.maximumCueDurationSeconds < options.minimumCueDurationSeconds || options.safeGapSeconds < 0) {
    return { status: "failed", issues: segments.map((segment) => ({ code: "timing-limits-unsatisfied", segmentId: segment.segmentId,
      message: "Caption options require finite positive line, speed and duration limits and nonnegative safe-gap and synchronization tolerance values." })) };
  }
  const cues: FormattedCaptionCue[] = [];
  const issues: CaptionFormattingIssue[] = [];
  let segmentOffset = 0;
  const words = segments.flatMap((segment) => {
    const offset = segmentOffset;
    segmentOffset += segment.durationSeconds;
    const missingWords = segment.phrases.find((phrase) => !phrase.words?.length);
    if (missingWords !== undefined) {
      issues.push({ code: "missing-word-timing", segmentId: segment.segmentId,
        message: `Caption formatting requires word timing for phrase ${JSON.stringify(missingWords.phraseId)}; no display allocation was attempted.`,
        remediation: "Generate word-level speech alignment for the affected phrase before formatting captions." });
      return [];
    }
    return segment.phrases.flatMap((phrase) => phrase.words!.map((word) => ({
      ...word, phraseId: phrase.phraseId, segment, offset,
      startMs: offset * 1000 + word.startSeconds * 1000,
      endMs: offset * 1000 + word.endSeconds * 1000
    })));
  });
  if (issues.length > 0) return { status: "failed", issues };
  const gap = Math.ceil(options.safeGapSeconds * 1000);
  const maximumDuration = Math.floor(options.maximumCueDurationSeconds * 1000);
  const toleranceMs = tolerance * 1000;
  const completion = Array<number>(words.length + 1).fill(Number.POSITIVE_INFINITY);
  const paths = Array<Allocation | undefined>(words.length + 1).fill(undefined);
  const firstCandidates: (AllocationCandidate | undefined)[] = [];
  completion[0] = -gap;
  let reached = 0;
  // Earlier completion dominates every later completion at a word boundary:
  // its successor can wait. Keep the actual predecessor schedule, so selection
  // cannot discard the only feasible continuation. Prune only by line capacity.
  for (let offset = 0; offset < words.length; offset += 1) {
    if (!Number.isFinite(completion[offset])) continue;
    const { segment, offset: sourceOffset } = words[offset];
    const audioStart = Math.ceil(sourceOffset * 1000);
    const audioEnd = Math.floor((sourceOffset + segment.durationSeconds) * 1000);
    let text = "";
    const lines: string[] = [];
    let speechEnd = Number.NEGATIVE_INFINITY;
    const speechStart = words[offset].startMs;
    for (let last = offset; last < words.length && words[last].segment === segment && words[last].phraseId === words[offset].phraseId; last += 1) {
      const word = words[last];
      if (word.text.length > options.maxCharactersPerLine) break;
      text = text === "" ? word.text : `${text} ${word.text}`;
      const line = lines[lines.length - 1];
      if (line === undefined || `${line} ${word.text}`.length > options.maxCharactersPerLine) lines.push(word.text);
      else lines[lines.length - 1] = `${line} ${word.text}`;
      if (lines.length > options.maxLines) break;
      // Start at the lower integer bound, then check the analyzer's actual
      // division. Ceil of an intermediate float can falsely add a whole ms.
      const required = Math.max(Math.ceil(options.minimumCueDurationSeconds * 1000),
        Math.floor(text.length / options.maxCharactersPerSecond * 1000));
      speechEnd = Math.max(speechEnd, word.endMs);
      const candidate: AllocationCandidate = {
        text, lines: [...lines], required, phraseId: words[offset].phraseId, segmentId: segment.segmentId, sourceOffset,
        speechStart, speechEnd,
        startLower: Math.max(audioStart, Math.ceil(Math.min(speechStart - toleranceMs,
          offset === 0 || words[offset - 1].segment !== segment ? sourceOffset * 1000 : words[offset - 1].endMs))),
        startUpper: Math.min(audioEnd, Math.floor(speechStart + toleranceMs), Math.ceil(speechEnd) - 1),
        endLower: Math.max(audioStart, Math.ceil(speechEnd - toleranceMs), Math.floor(speechStart) + 1),
        endUpper: Math.min(audioEnd, Math.floor(Math.max(speechEnd + toleranceMs,
          last + 1 === words.length || words[last + 1].segment !== segment ? (sourceOffset + segment.durationSeconds) * 1000 : words[last + 1].startMs)))
      };
      if (last === offset) firstCandidates[offset] = candidate;
      if (required > maximumDuration) break;
      const interval = earliestInterval(candidate, completion[offset], gap, maximumDuration, options.maxCharactersPerSecond);
      if (interval === undefined) continue;
      const previous = paths[offset];
      const punctuation = (previous?.punctuation ?? 0) + Number(/[.!?,;:]$/.test(text));
      const count = (previous?.count ?? 0) + 1;
      const existing = paths[last + 1];
      if (interval.end < completion[last + 1] || (interval.end === completion[last + 1] &&
          (punctuation > (existing?.punctuation ?? 0) ||
           (punctuation === existing?.punctuation && count < existing.count)))) {
        completion[last + 1] = interval.end;
        paths[last + 1] = { ...interval, candidate, previous, punctuation, count };
        reached = Math.max(reached, last + 1);
      }
    }
  }
  if (words.length > 0 && paths[words.length] === undefined) {
    const word = words[reached];
    const candidate = firstCandidates[reached];
    const identity = { segmentId: word.segment.segmentId,
      cueId: `cue-${word.segment.segmentId}-${(paths[reached]?.count ?? 0) + 1}` };
    const remediation = "Review the word alignment and caption constraints; revise narration upstream if needed. Correct alignment only when its evidence is wrong. An unchanged timing retry may repeat this failure.";
    if (candidate === undefined) {
      issues.push({ ...identity, code: "word-too-long",
        message: `Word ${JSON.stringify(word.text)} exceeds the configured ${options.maxCharactersPerLine}-character line layout limit.`,
        remediation: "Revise the unbreakable word upstream to fit the caption line layout; timing retries cannot shorten its text." });
    } else {
      const start = Math.max(completion[reached] + gap, candidate.startLower);
      // This is an upper bound for this candidate only, never remaining text
      // across phrases/segments. Report a duration deficit only when it proves
      // a concrete constraint; window/gap/rounding conflicts need no numbers.
      const available = Math.max(0, Math.min(maximumDuration, candidate.endUpper - start)) / 1000;
      const required = Math.max(options.minimumCueDurationSeconds, candidate.text.length / options.maxCharactersPerSecond);
      const durationDeficit = start <= candidate.startUpper && candidate.endLower <= candidate.endUpper && required > available;
      issues.push({ ...identity, code: "timing-limits-unsatisfied",
        ...(durationDeficit ? { measuredDurationSeconds: available, requiredDurationSeconds: required } : {}),
        message: durationDeficit
          ? `No complete caption allocation exists. Candidate ${JSON.stringify(candidate.text)} has at most ${available} seconds within its synchronization window, safe gap and maximum duration, but requires ${required} seconds for reading speed and minimum duration.`
          : `No complete caption allocation exists. Candidate ${JSON.stringify(candidate.text)} cannot satisfy its synchronization window, positive speech intersection, safe gap and duration limits on the final millisecond clock.`,
        remediation });
    }
    return { status: "failed", issues };
  }
  const schedule: Allocation[] = [];
  for (let node = paths[words.length]; node !== undefined; node = node.previous) schedule.push(node);
  schedule.reverse();
  let previousEnd = -gap;
  for (const [index, node] of schedule.entries()) {
    // Preferences are applied only after a complete witness exists. Reserve
    // the next witness's start, so moving closer to speech cannot lose suffixes.
    const candidate = { ...node.candidate, endUpper: Math.min(node.candidate.endUpper,
      schedule[index + 1] === undefined ? node.candidate.endUpper : schedule[index + 1].start - gap) };
    const preferredStart = Math.max(candidate.startLower, Math.min(Math.floor(candidate.speechStart),
      candidate.startUpper, candidate.endUpper - candidate.required));
    const preferred = earliestInterval({ ...candidate, startLower: preferredStart }, previousEnd,
      gap, maximumDuration, options.maxCharactersPerSecond);
    const start = preferred?.start ?? node.start;
    const end = preferred === undefined ? node.end : Math.max(preferred.end,
      Math.min(Math.ceil(candidate.speechEnd), candidate.endUpper, start + maximumDuration));
    cues.push({ cueId: `cue-${candidate.segmentId}-${cues.length + 1}`, segmentId: candidate.segmentId,
      phraseIds: [candidate.phraseId], index: cues.length + 1,
      startSeconds: start / 1000 - candidate.sourceOffset, endSeconds: end / 1000 - candidate.sourceOffset, lines: candidate.lines, text: candidate.text });
    previousEnd = end;
  }
  return issues.length > 0 ? { status: "failed", issues } : { status: "formatted", cues };
}

interface AllocationCandidate {
  readonly segmentId: string;
  readonly sourceOffset: number;
  readonly text: string;
  readonly lines: readonly string[];
  readonly phraseId: string;
  readonly required: number;
  readonly speechStart: number;
  readonly speechEnd: number;
  readonly startLower: number;
  readonly startUpper: number;
  readonly endLower: number;
  readonly endUpper: number;
}

interface Allocation {
  readonly start: number;
  readonly end: number;
  readonly candidate: AllocationCandidate;
  readonly previous: Allocation | undefined;
  readonly punctuation: number;
  readonly count: number;
}

function earliestInterval(
  candidate: AllocationCandidate, previousEnd: number, gap: number,
  maximumDuration: number, speed: number
): { readonly start: number; readonly end: number } | undefined {
  const firstStart = Math.max(previousEnd + gap, candidate.startLower, candidate.endLower - maximumDuration);
  const lastStart = Math.min(candidate.startUpper, candidate.endUpper - candidate.required);
  for (let start = firstStart; start <= lastStart; start += 1) {
    let end = Math.max(candidate.endLower, start + candidate.required);
    const limit = Math.min(candidate.endUpper, start + maximumDuration);
    while (end <= limit && candidate.text.length / (end / 1000 - start / 1000) > speed) end += 1;
    if (end <= limit) return { start, end };
    // With a fixed upper end, a later start can only reduce readable time.
    if (end > candidate.endUpper) return undefined;
    // At an exact maximum-duration threshold, subtraction can round differently
    // at the next start. Search the actual window, never a heuristic budget.
  }
  return undefined;
}
