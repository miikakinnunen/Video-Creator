/**
 * Owns pure deterministic caption grouping and line layout from production
 * speech timing. It does not align audio, serialize subtitle formats, persist
 * artifacts, or choose operator-facing configuration.
 */
import type { EffectiveCaptionSegment, EffectiveCaptionUnit, FormattedCaptionCue, SpeechTimingSegment } from "./index.js";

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
  /** Soft minimum whitespace-delimited word count; defaults to five, never a validity threshold. */
  readonly preferredMinimumWords?: number;
  /** Soft display dwell in seconds; defaults to one, and may exceed the hard maximum. */
  readonly preferredMinimumCueDurationSeconds?: number;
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
  /** Original indivisible replacement support when that unit cannot be allocated. */
  readonly replacementSpanId?: string;
  readonly sourceStartSeconds?: number;
  readonly sourceEndSeconds?: number;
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
 * to its own segment, then returns segment-relative intervals. Artificial phrase
 * boundaries may be crossed; every contributing phrase ID is retained.
 * Relative intervals can be fractional milliseconds when segment offsets are;
 * add the original cumulative offset once before serialization.
 * Complete schedules minimize, in order: sentence/pause crossings, short-word
 * deficit, short-dwell milliseconds, cue count, negative clause breaks, then
 * absolute display-edge displacement. Sentence punctuation allows closing
 * quotes/brackets; a pause is at least 500 ms between adjacent aligned words.
 * Exact ties use stable word-boundary and integer-endpoint enumeration.
 *
 * @param segments - Ordered current production speech timing segments.
 * @param options - Explicit readability, duration, and safe-gap constraints.
 * @returns Formatted cues or structured unsatisfied-constraint issues.
 */
export function formatCaptionCues(segments: readonly (SpeechTimingSegment | EffectiveCaptionSegment)[], options: CaptionFormatterOptions): CaptionFormattingResult {
  const tolerance = options.synchronizationToleranceSeconds ?? 0.3;
  const preferredWords = options.preferredMinimumWords ?? 5;
  const preferredDwell = (options.preferredMinimumCueDurationSeconds ?? 1) * 1000;
  if (Object.values(options).some((value) => value !== undefined && !Number.isFinite(value)) ||
      !Number.isInteger(preferredWords) || preferredWords <= 0 || !Number.isFinite(preferredDwell) || preferredDwell <= 0 ||
      !Number.isFinite(tolerance) || tolerance < 0 ||
      options.maxCharactersPerLine < 1 || options.maxLines < 1 || options.maxCharactersPerSecond <= 0 ||
      options.minimumCueDurationSeconds <= 0 || options.maximumCueDurationSeconds < options.minimumCueDurationSeconds || options.safeGapSeconds < 0) {
    return { status: "failed", issues: segments.map((segment) => ({ code: "timing-limits-unsatisfied", segmentId: segment.segmentId,
      message: "Caption options require finite positive line, speed, duration and soft preference limits, an integer preferred word count, and nonnegative safe-gap and synchronization tolerance values." })) };
  }
  const cues: FormattedCaptionCue[] = [];
  const issues: CaptionFormattingIssue[] = [];
  let segmentOffset = 0;
  const words = segments.flatMap((segment): {
    text: string; phraseIds: readonly string[]; unit?: EffectiveCaptionUnit;
    segment: SpeechTimingSegment | EffectiveCaptionSegment; offset: number; startMs: number; endMs: number;
  }[] => {
    const offset = segmentOffset;
    segmentOffset += segment.durationSeconds;
    if ("units" in segment) return segment.units.map(unit => ({ text: unit.text, phraseIds: unit.sourcePhraseIds,
      unit, segment, offset, startMs: offset * 1000 + unit.startSeconds * 1000, endMs: offset * 1000 + unit.endSeconds * 1000 }));
    const missingWords = segment.phrases.find((phrase) => !phrase.words?.length);
    if (missingWords !== undefined) {
      issues.push({ code: "missing-word-timing", segmentId: segment.segmentId,
        message: `Caption formatting requires word timing for phrase ${JSON.stringify(missingWords.phraseId)}; no display allocation was attempted.`,
        remediation: "Generate word-level speech alignment for the affected phrase before formatting captions." });
      return [];
    }
    return segment.phrases.flatMap((phrase) => phrase.words!.map((word) => ({
      text: word.text, phraseIds: [phrase.phraseId], segment, offset,
      startMs: offset * 1000 + word.startSeconds * 1000,
      endMs: offset * 1000 + word.endSeconds * 1000
    })));
  });
  if (issues.length > 0) return { status: "failed", issues };
  const gap = Math.ceil(options.safeGapSeconds * 1000);
  const maximumDuration = Math.floor(options.maximumCueDurationSeconds * 1000);
  const toleranceMs = tolerance * 1000;
  const candidates = words.map(() => [] as AllocationCandidate[]);
  const firstCandidates: (AllocationCandidate | undefined)[] = [];
  for (let offset = 0; offset < words.length; offset++) {
    const { segment, offset: sourceOffset } = words[offset];
    const audioStart = Math.ceil(sourceOffset * 1000);
    const audioEnd = Math.floor((sourceOffset + segment.durationSeconds) * 1000);
    const speechStart = words[offset].startMs;
    let text = "";
    const lines: string[] = [];
    const phraseIds: string[] = [];
    let speechEnd = Number.NEGATIVE_INFINITY;
    let crossings = 0;
    for (let last = offset; last < words.length && words[last].segment === segment; last++) {
      const word = words[last];
      const displayWords = word.text.split(/\s+/u).filter(Boolean);
      if (displayWords.some(text => text.length > options.maxCharactersPerLine)) break;
      text = text === "" ? word.text : `${text} ${word.text}`;
      for (const displayWord of displayWords) {
        const line = lines[lines.length - 1];
        if (line === undefined || `${line} ${displayWord}`.length > options.maxCharactersPerLine) lines.push(displayWord);
        else lines[lines.length - 1] = `${line} ${displayWord}`;
      }
      if (lines.length > options.maxLines) break;
      for (const id of word.phraseIds) if (!phraseIds.includes(id)) phraseIds.push(id);
      if (last > offset && (sentenceEnd(words[last - 1].text) || word.startMs - words[last - 1].endMs >= 500)) crossings++;
      const required = Math.max(Math.ceil(options.minimumCueDurationSeconds * 1000),
        Math.floor(text.length / options.maxCharactersPerSecond * 1000));
      speechEnd = Math.max(speechEnd, word.endMs);
      const candidate: AllocationCandidate = {
        text, lines: [...lines], required, phraseIds: [...phraseIds], segmentId: segment.segmentId, sourceOffset,
        units: words.slice(offset, last + 1).flatMap(w => w.unit ? [w.unit] : []),
        next: last + 1, crossings, wordDeficit: Math.max(0, preferredWords - text.split(/\s+/u).filter(Boolean).length),
        clause: -Number(/[,;:]["'”’\])}]*$/u.test(word.text)),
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
      candidates[offset].push(candidate);
    }
  }
  // A timing-free suffix optimum is an admissible lower bound, never a
  // feasibility decision. Try scheduling its grouping to obtain a real upper
  // bound. If that witness fails, perform the same exact search unbounded.
  // This cuts provably inferior sentence-crossing/fragment paths on long input.
  const suffix: (readonly number[] | undefined)[] = Array(words.length + 1);
  const suffixGroup: (AllocationCandidate | undefined)[] = Array(words.length);
  suffix[words.length] = [0, 0, 0];
  for (let offset = words.length - 1; offset >= 0; offset--) {
    for (const candidate of candidates[offset]) {
      const tail = suffix[candidate.next];
      if (!tail) continue;
      const cost = [candidate.crossings + tail[0], candidate.wordDeficit + tail[1], 1 + tail[2]];
      if (!suffix[offset] || compareCost(cost, suffix[offset]!) < 0) {
        suffix[offset] = cost;
        suffixGroup[offset] = candidate;
      }
    }
  }
  let bound: readonly number[] | undefined;
  let witnessEnd = -gap;
  for (let offset = 0; offset < words.length;) {
    const candidate = suffixGroup[offset];
    if (!candidate) break;
    const interval = earliestInterval(candidate, witnessEnd, gap, maximumDuration, options.maxCharactersPerSecond);
    if (!interval) break;
    witnessEnd = interval.end;
    offset = candidate.next;
    if (offset === words.length) bound = suffix[0];
  }
  const withinBound = (natural: number, deficit: number, offset: number): boolean => {
    const tail = suffix[offset];
    return !bound || !!tail && (natural + tail[0] < bound[0] ||
      natural + tail[0] === bound[0] && deficit + tail[1] <= bound[1]);
  };
  const completion = Array<number>(words.length + 1).fill(Number.POSITIVE_INFINITY);
  const paths = Array<Allocation | undefined>(words.length + 1).fill(undefined);
  const pending = Array.from({ length: words.length + 1 }, () => new Map<number, Allocation>());
  const root: Prefix = { end: -gap, cost: [0, 0, 0, 0, 0, 0] };
  completion[0] = -gap;
  let reached = 0;
  // At a consumed-word boundary the only future resource is the previous end.
  // Keep the lexicographic lower envelope by end, not just the earliest path.
  // Additive costs make an earlier, no-worse prefix losslessly dominant.
  for (let offset = 0; offset <= words.length; offset++) {
    let frontier: Prefix[];
    if (offset === 0) frontier = [root];
    else {
      frontier = [];
      for (const node of [...pending[offset].values()].sort((a, b) => a.end - b.end)) {
        if (frontier.length && compareCost(frontier[frontier.length - 1].cost, node.cost) <= 0) continue;
        frontier.push({ end: node.end, cost: node.cost, node });
      }
      pending[offset].clear();
      if (!frontier.length) continue;
      completion[offset] = frontier[0].end;
      paths[offset] = frontier[frontier.length - 1].node;
      reached = offset;
    }
    if (offset === words.length || !candidates[offset].length) continue;
    const first = candidates[offset][0];
    const starts = new StartChoices(frontier,
      Math.max(first.startLower, Math.floor(first.speechStart) + 1 - maximumDuration),
      Math.min(Math.floor((first.sourceOffset + words[offset].segment.durationSeconds) * 1000),
        Math.floor(first.speechStart + toleranceMs)), gap, first.speechStart);
    const bestPrefix = frontier[frontier.length - 1].cost;
    for (const candidate of candidates[offset]) {
      const { text, required, speechStart, speechEnd, startLower, next } = candidate;
      if (!withinBound(bestPrefix[0] + candidate.crossings, bestPrefix[1] + candidate.wordDeficit, next)) continue;
      const firstEnd = Math.max(candidate.endLower, startLower + required);
      const lastEnd = Math.min(candidate.endUpper, candidate.startUpper + maximumDuration);
      for (let end = firstEnd; end <= lastEnd; end++) {
        const low = Math.max(startLower, end - maximumDuration);
        let high = Math.min(candidate.startUpper, end - required);
        // Only the shortest allowed placement can lie on the floating-point
        // reading threshold. Every earlier integer start has at least 1 ms more.
        if (high === end - required && text.length / (end / 1000 - high / 1000) > options.maxCharactersPerSecond) high--;
        const comfortable = starts.query(low, Math.min(high, Math.floor(end - preferredDwell)), false);
        const short = starts.query(Math.max(low, Math.floor(end - preferredDwell) + 1), high, true);
        let choice = comfortable;
        if (short && (!choice || compareAtEnd(short, choice, end, preferredDwell, speechStart) < 0)) choice = short;
        if (!choice) continue;
        const natural = choice.prefix.cost[0] + candidate.crossings;
        const deficit = choice.prefix.cost[1] + candidate.wordDeficit;
        if (!withinBound(natural, deficit, next)) continue;
        const cost = [natural, deficit,
          choice.prefix.cost[2] + Math.max(0, preferredDwell - (end - choice.start)),
          choice.prefix.cost[3] + 1, choice.prefix.cost[4] + candidate.clause,
          choice.prefix.cost[5] + Math.abs(choice.start - speechStart) + Math.abs(end - speechEnd)];
        const existing = pending[next].get(end);
        // Ascending word/start/end enumeration gives stable exact ties.
        if (!existing || compareCost(cost, existing.cost) < 0) pending[next].set(end,
          { start: choice.start, end, candidate, previous: choice.prefix.node, cost });
      }
    }
  }
  if (words.length > 0 && paths[words.length] === undefined) {
    const word = words[reached];
    const candidate = firstCandidates[reached];
    const identity = { segmentId: word.segment.segmentId,
      cueId: `cue-${word.segment.segmentId}-${(paths[reached]?.cost[3] ?? 0) + 1}` };
    const replacement = word.unit?.kind === "replacement-span" ? word.unit : undefined;
    const spanEvidence = replacement ? { replacementSpanId: replacement.spanId,
      sourceStartSeconds: replacement.startSeconds, sourceEndSeconds: replacement.endSeconds } : {};
    const spanDetail = replacement ? `Indivisible replacement ${JSON.stringify(replacement.text)} at ${replacement.startSeconds}-${replacement.endSeconds}s. ` : "";
    const remediation = "Review the word alignment and caption constraints; revise narration upstream if needed. Correct alignment only when its evidence is wrong. An unchanged timing retry may repeat this failure.";
    if (candidate === undefined) {
      issues.push({ ...identity, ...spanEvidence, code: "word-too-long",
        message: `${spanDetail}Content ${JSON.stringify(word.text)} exceeds the configured ${options.maxCharactersPerLine}-character/${options.maxLines}-line layout limit.`,
        remediation: "Revise the unbreakable word upstream to fit the caption line layout; timing retries cannot shorten its text." });
    } else {
      const start = Math.max(completion[reached] + gap, candidate.startLower);
      // This is an upper bound for this candidate only, never remaining text
      // across phrases/segments. Report a duration deficit only when it proves
      // a concrete constraint; window/gap/rounding conflicts need no numbers.
      const available = Math.max(0, Math.min(maximumDuration, candidate.endUpper - start)) / 1000;
      const required = Math.max(options.minimumCueDurationSeconds, candidate.text.length / options.maxCharactersPerSecond);
      const durationDeficit = start <= candidate.startUpper && candidate.endLower <= candidate.endUpper && required > available;
      issues.push({ ...identity, ...spanEvidence, code: "timing-limits-unsatisfied",
        ...(durationDeficit ? { measuredDurationSeconds: available, requiredDurationSeconds: required } : {}),
        message: durationDeficit
          ? `${spanDetail}No complete caption allocation exists. Candidate ${JSON.stringify(candidate.text)} has at most ${available} seconds within its synchronization window, safe gap and maximum duration, but requires ${required} seconds for reading speed and minimum duration.`
          : `${spanDetail}No complete caption allocation exists. Candidate ${JSON.stringify(candidate.text)} cannot satisfy its synchronization window, positive speech intersection, safe gap and duration limits on the final millisecond clock.`,
        remediation });
    }
    return { status: "failed", issues };
  }
  const schedule: Allocation[] = [];
  for (let node = paths[words.length]; node !== undefined; node = node.previous) schedule.push(node);
  schedule.reverse();
  for (const node of schedule) {
    const { candidate, start, end } = node;
    // Emit exactly the scored witness. A post-retiming pass would invalidate
    // both the quality ranking and the constructive suffix guarantee.
    cues.push({ cueId: `cue-${candidate.segmentId}-${cues.length + 1}`, segmentId: candidate.segmentId,
      phraseIds: candidate.phraseIds, index: cues.length + 1,
      ...(candidate.units.length ? { unitIds: candidate.units.map(u => u.unitId),
        sourceWordIds: [...new Set(candidate.units.flatMap(u => u.sourceWordIds))],
        replacementSpanIds: candidate.units.flatMap(u => u.kind === "replacement-span" ? [u.spanId] : []) } : {}),
      startSeconds: start / 1000 - candidate.sourceOffset, endSeconds: end / 1000 - candidate.sourceOffset,
      lines: candidate.lines, text: candidate.text });
  }
  return issues.length > 0 ? { status: "failed", issues } : { status: "formatted", cues };
}

interface AllocationCandidate {
  readonly units: readonly EffectiveCaptionUnit[];
  readonly next: number;
  readonly crossings: number;
  readonly wordDeficit: number;
  readonly clause: number;
  readonly segmentId: string;
  readonly sourceOffset: number;
  readonly text: string;
  readonly lines: readonly string[];
  readonly phraseIds: readonly string[];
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
  /** Natural crossings, word deficit, dwell deficit ms, cue count, negative clause breaks, displacement ms. */
  readonly cost: readonly number[];
}

interface Prefix {
  readonly end: number;
  readonly cost: readonly number[];
  readonly node?: Allocation;
}
interface StartChoice {
  readonly start: number;
  readonly prefix: Prefix;
}

function sentenceEnd(text: string): boolean {
  return /[.!?]["'”’\])}]*$/u.test(text);
}

function compareCost(a: readonly number[], b: readonly number[]): number {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i];
  return 0;
}

function compareStarts(a: StartChoice, b: StartChoice, short: boolean, speechStart: number): number {
  for (let i = 0; i < 6; i++) {
    const left = a.prefix.cost[i] + (i === 2 && short ? a.start : i === 5 ? Math.abs(a.start - speechStart) : 0);
    const right = b.prefix.cost[i] + (i === 2 && short ? b.start : i === 5 ? Math.abs(b.start - speechStart) : 0);
    if (left !== right) return left - right;
  }
  return a.prefix.end - b.prefix.end || a.start - b.start;
}

function compareAtEnd(a: StartChoice, b: StartChoice, end: number, dwell: number, speechStart: number): number {
  for (let i = 0; i < 6; i++) {
    const left = a.prefix.cost[i] + (i === 2 ? Math.max(0, dwell - end + a.start) : i === 5 ? Math.abs(a.start - speechStart) : 0);
    const right = b.prefix.cost[i] + (i === 2 ? Math.max(0, dwell - end + b.start) : i === 5 ? Math.abs(b.start - speechStart) : 0);
    if (left !== right) return left - right;
  }
  return a.prefix.end - b.prefix.end || a.start - b.start;
}

/**
 * Exact range minima over integer starts. For fixed end e, dwell cost has two
 * affine pieces: 0 for s <= e-target, and target-e+s otherwise. Two sparse
 * tables therefore cover every start without enumerating start/end pairs.
 * The best prefix available at s-gap is the lower-envelope prefix; the local
 * cost is identical for every prefix at that fixed start, so no other prefix
 * can improve it. No beam, endpoint sampling or feasibility fallback is used.
 */
class StartChoices {
  private readonly choices: (StartChoice | undefined)[] = [];
  private readonly tables: number[][][] = [[], []];
  constructor(frontier: readonly Prefix[], private readonly lower: number, upper: number,
    gap: number, private readonly speechStart: number) {
    let cursor = -1;
    for (let start = lower; start <= upper; start++) {
      while (cursor + 1 < frontier.length && frontier[cursor + 1].end <= start - gap) cursor++;
      this.choices.push(cursor < 0 ? undefined : { start, prefix: frontier[cursor] });
    }
    for (let mode = 0; mode < 2; mode++) {
      this.tables[mode].push(this.choices.map((choice, i) => choice ? i : -1));
      for (let span = 2, level = 1; span <= this.choices.length; span *= 2, level++) {
        const previous = this.tables[mode][level - 1];
        const row: number[] = [];
        for (let i = 0; i + span <= this.choices.length; i++) row.push(this.better(previous[i], previous[i + span / 2], mode === 1));
        this.tables[mode].push(row);
      }
    }
  }
  private better(a: number, b: number, short: boolean): number {
    if (a < 0) return b;
    if (b < 0) return a;
    return compareStarts(this.choices[a]!, this.choices[b]!, short, this.speechStart) <= 0 ? a : b;
  }
  query(low: number, high: number, short: boolean): StartChoice | undefined {
    low = Math.max(0, low - this.lower);
    high = Math.min(this.choices.length - 1, high - this.lower);
    if (low > high) return undefined;
    const level = Math.floor(Math.log2(high - low + 1));
    const row = this.tables[Number(short)][level];
    const best = this.better(row[low], row[high - 2 ** level + 1], short);
    return best < 0 ? undefined : this.choices[best];
  }
}

/** Earliest witness for one fixed grouping; used only to establish a valid quality bound. */
function earliestInterval(candidate: AllocationCandidate, previousEnd: number, gap: number,
  maximumDuration: number, speed: number): { start: number; end: number } | undefined {
  const firstStart = Math.max(previousEnd + gap, candidate.startLower, candidate.endLower - maximumDuration);
  const lastStart = Math.min(candidate.startUpper, candidate.endUpper - candidate.required);
  for (let start = firstStart; start <= lastStart; start++) {
    let end = Math.max(candidate.endLower, start + candidate.required);
    const limit = Math.min(candidate.endUpper, start + maximumDuration);
    while (end <= limit && candidate.text.length / (end / 1000 - start / 1000) > speed) end++;
    if (end <= limit) return { start, end };
    if (end > candidate.endUpper) return undefined;
  }
  return undefined;
}
