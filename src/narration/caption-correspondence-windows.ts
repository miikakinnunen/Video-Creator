/** Selects deterministic windows from original lexical and measured support.
 * Correspondence and correction eligibility are evaluated by the caller.
 */
import type { SpeechTimingWord } from "./index.js";

export const MAX_CORRESPONDENCE_GRID = 2_000_000;
export const MAX_WINDOWED_TOKENS = 12_000;
export const MAX_WINDOWED_TEXT_LENGTH = 512 * 1024;
export const MAX_WINDOWED_CONTEXT_WORK = 8_000_000;
export const WINDOW_ANCHOR_RADIUS = 8;
const MAX_TOTAL_GRID = 8_000_000;
const TARGET_WINDOW_TOKENS = 600;
const DIAGNOSTIC_RADIUS = 12;

export interface CorrespondencePosition {
  readonly approved: number;
  readonly observed: number;
}

export interface CorrespondenceWindow {
  readonly start: CorrespondencePosition;
  readonly end: CorrespondencePosition;
}

export interface CaptionWindowProof {
  readonly policy: "unique-original-context-v1";
  readonly seams: readonly CorrespondencePosition[];
  readonly largestGrid: number;
  readonly totalGrid: number;
}

export type PartitionFailureReason = "unsupported-boundary" | "conflicting-order" | "work-limit";

const failureMessages: Record<PartitionFailureReason, string> = {
  "unsupported-boundary": "No safe window boundary has unique, ordered original measured support in this region.",
  "conflicting-order": "Unique original boundary contexts in this region occur in conflicting order.",
  "work-limit": "This region exceeds the bounded window correspondence work allowance.",
};

export function partitionFailure(reason: PartitionFailureReason, position: CorrespondencePosition, end: CorrespondencePosition) {
  return {
    status: "blocked" as const, partitionFailure: reason, reason: failureMessages[reason],
    approvedIndex: Math.max(0, position.approved - DIAGNOSTIC_RADIUS),
    approvedEnd: Math.min(end.approved, position.approved + DIAGNOSTIC_RADIUS),
    observedIndex: Math.max(0, position.observed - DIAGNOSTIC_RADIUS),
    observedEnd: Math.min(end.observed, position.observed + DIAGNOSTIC_RADIUS),
  };
}

export function correspondenceGrid(start: CorrespondencePosition, end: CorrespondencePosition): number {
  return (end.approved - start.approved + 1) * (end.observed - start.observed + 1);
}

function uniqueContexts(tokens: readonly string[]) {
  const keys: string[] = [];
  const positions = new Map<string, number>();
  for (let at = WINDOW_ANCHOR_RADIUS; at + WINDOW_ANCHOR_RADIUS <= tokens.length; at++) {
    const key = tokens.slice(at - WINDOW_ANCHOR_RADIUS, at + WINDOW_ANCHOR_RADIUS).join("\0");
    keys[at] = key;
    positions.set(key, positions.has(key) ? -1 : at);
  }
  return { keys, positions };
}

/** Index every context before applying timing and protection filters so a
 * repeated sequence can never become unique by excluding one of its copies.
 */
export function selectCorrespondenceWindows(input: {
  readonly approved: readonly string[];
  readonly observed: readonly { readonly text: string; readonly word: SpeechTimingWord }[];
  readonly sentenceEdges: ReadonlySet<number>;
  readonly durationSeconds: number;
  readonly approvedProtected: (at: number) => boolean;
  readonly observedProtected: (at: number) => boolean;
}): { readonly status: "selected"; readonly windows: readonly CorrespondenceWindow[]; readonly proof: CaptionWindowProof }
  | ReturnType<typeof partitionFailure> {
  const { approved, observed } = input;
  const end = { approved: approved.length, observed: observed.length };
  const start = { approved: 0, observed: 0 };
  const left = uniqueContexts(approved), right = uniqueContexts(observed.map(row => row.text));
  const candidates: CorrespondencePosition[] = [];
  for (let a = WINDOW_ANCHOR_RADIUS; a + WINDOW_ANCHOR_RADIUS <= approved.length; a++) {
    const key = left.keys[a];
    const b = right.positions.get(key);
    if (left.positions.get(key) !== a || b === undefined || b < 0) continue;
    let supported = true;
    for (let offset = -WINDOW_ANCHOR_RADIUS; offset < WINDOW_ANCHOR_RADIUS; offset++) {
      const { word } = observed[b + offset];
      const previous = observed[b + offset - 1]?.word;
      const next = observed[b + offset + 1]?.word;
      if (input.approvedProtected(a + offset) || input.observedProtected(b + offset)
        || previous?.wordId === word.wordId || next?.wordId === word.wordId
        || !Number.isFinite(word.startSeconds) || !Number.isFinite(word.endSeconds)
        || word.startSeconds < 0 || word.endSeconds <= word.startSeconds || word.endSeconds > input.durationSeconds
        || (offset > -WINDOW_ANCHOR_RADIUS && previous.endSeconds > word.startSeconds)) {
        supported = false;
        break;
      }
    }
    if (!supported) continue;
    const candidate = { approved: a, observed: b };
    if (b <= (candidates.at(-1)?.observed ?? 0)) return partitionFailure("conflicting-order", candidate, end);
    candidates.push(candidate);
  }

  const windows: CorrespondenceWindow[] = [], seams: CorrespondencePosition[] = [];
  let from = start, largestGrid = 0, totalGrid = 0, cursor = 0;
  while (from !== end) {
    const target = { approved: Math.min(end.approved, from.approved + TARGET_WINDOW_TOKENS),
      observed: Math.min(end.observed, from.observed + TARGET_WINDOW_TOKENS) };
    let to = end;
    if (correspondenceGrid(from, end) > (TARGET_WINDOW_TOKENS + 1) ** 2) {
      let closest: CorrespondencePosition | undefined;
      let best = Infinity;
      while (cursor < candidates.length) {
        const candidate = candidates[cursor];
        if (correspondenceGrid(from, candidate) > MAX_CORRESPONDENCE_GRID) break;
        const distance = Math.abs(target.approved - candidate.approved) + Math.abs(target.observed - candidate.observed);
        // Prefer a nearby approved sentence edge without crossing a long unsupported passage.
        const rank = distance - (input.sentenceEdges.has(candidate.approved) ? 32 : 0);
        if (closest && candidate.approved >= target.approved && candidate.observed >= target.observed && distance - 32 > best) break;
        cursor++;
        if (candidate.approved - from.approved < WINDOW_ANCHOR_RADIUS * 2 || candidate.observed - from.observed < WINDOW_ANCHOR_RADIUS * 2) continue;
        if (rank < best) { closest = candidate; best = rank; }
      }
      if (closest) {
        to = closest;
        seams.push(to);
      } else if (correspondenceGrid(from, end) > MAX_CORRESPONDENCE_GRID) {
        return partitionFailure("unsupported-boundary", target, end);
      }
    }
    const grid = correspondenceGrid(from, to);
    largestGrid = Math.max(largestGrid, grid);
    totalGrid += grid;
    if (totalGrid > MAX_TOTAL_GRID) return partitionFailure("work-limit", target, end);
    windows.push({ start: from, end: to });
    from = to;
  }
  return { status: "selected", windows, proof: { policy: "unique-original-context-v1", seams, largestGrid, totalGrid } };
}
