/** Builds bounded, lossless approved-text contexts over immutable native ranges.
 * It performs no model, file or process operations. */
import { canonicalIdentity } from "../visual-materialization/scene-image-authority.js";
import { hashText } from "../schemas/manifest-serialization.js";
import type { ProductionTimelineCurrentInputs } from "./timeline-input-reader.js";
import type { SceneSpeechBoundary } from "./scene-speech-boundaries.js";
import { NumericAcousticReferenceError } from "./timeline-acoustic-reference-groups.js";
import { resolveNumericReferenceAuthority, type NumericReferenceAuthority, type PreparedNumericReference } from "./numeric-reference-authority.js";

export interface SpeechEdgeContextRange {
  readonly segmentId: string; readonly startFrame: number; readonly endFrame: number;
  readonly sampleRate: number; readonly channels: number;
}
export interface SpeechEdgeContextCrop {
  readonly paddingSeconds: number;
  readonly contextHash: string;
  readonly sourceStartSeconds: number;
  readonly ranges: readonly SpeechEdgeContextRange[];
  readonly groups: readonly { readonly referenceText: string; readonly wordIds: readonly string[]; readonly segmentId: string }[];
}
export interface SpeechEdgeContext {
  readonly referenceAuthority: NumericReferenceAuthority;
  readonly outgoingSceneId: string; readonly incomingSceneId: string;
  readonly outgoingWordId: string; readonly incomingWordId: string;
  readonly outgoingSegmentId: string; readonly incomingSegmentId: string;
  readonly crops: readonly SpeechEdgeContextCrop[];
}

export function createSpeechEdgeContexts(inputs: ProductionTimelineCurrentInputs, boundaries: readonly SceneSpeechBoundary[]): readonly SpeechEdgeContext[] {
  return prepareSpeechEdgeContexts(inputs).createContexts(boundaries);
}

/** Internal synchronous source preparation: callers receive a source-bound
 * context constructor, never an option to assert an unvalidated authority. */
export function prepareSpeechEdgeContexts(inputs: ProductionTimelineCurrentInputs, prepared?: PreparedNumericReference) {
  const resolved = prepared?.resolve(inputs) ?? resolveNumericReferenceAuthority(inputs);
  if (resolved.status === "blocked") throw new NumericAcousticReferenceError(resolved.issues);
  return { reference: resolved, createContexts(boundaries: readonly SceneSpeechBoundary[]): readonly SpeechEdgeContext[] {
    const offsets = new Map<string, number>();
    let duration = 0;
    const groups: { referenceText: string; wordIds: string[]; start: number; end: number; segmentId: string }[] = [];
    for (const source of inputs.narration.segments) {
      offsets.set(source.segmentId, duration);
      for (const group of resolved.authority.groups.filter(g => g.segmentId === source.segmentId))
        groups.push({ referenceText: group.referenceText, wordIds: [...group.sourceWordIds],
          start: duration + group.startSeconds, end: duration + group.endSeconds, segmentId: source.segmentId });
      duration += source.durationSeconds;
    }
    const indexOf = (segmentId: string, wordId?: string) => groups.findIndex(g => g.segmentId === segmentId && g.wordIds.includes(wordId ?? ""));
    return boundaries.map((b, boundaryIndex) => {
      const outgoing = indexOf(b.outgoingSegmentId, b.outgoingWordId), incoming = indexOf(b.incomingSegmentId, b.incomingWordId);
      if (outgoing < 0 || incoming !== outgoing + 1 || !b.outgoingWordId || !b.incomingWordId) throw new Error("Independent alignment cannot split a bundled word or skip measured speech.");
      if (Math.abs(groups[outgoing].end - offsets.get(b.outgoingSegmentId)! - b.sourceSpeechEndSeconds) > 1e-7
        || Math.abs(groups[incoming].start - offsets.get(b.incomingSegmentId)! - b.sourceNextSpeechSeconds) > 1e-7)
        throw new Error("Independent alignment requires the complete indivisible original support; an internal cut is not measured evidence.");
      const previous = boundaries[boundaryIndex - 1], next = boundaries[boundaryIndex + 1];
      const first = Math.max(0, outgoing - 3, previous ? indexOf(previous.incomingSegmentId, previous.incomingWordId) : 0);
      const last = Math.min(groups.length - 1, incoming + 3, next ? indexOf(next.outgoingSegmentId, next.outgoingWordId) : groups.length - 1);
      const selected = groups.slice(first, last + 1);
      const crops = [.1, .18].map(paddingSeconds => {
        const start = Math.max(0, selected[0].start - paddingSeconds), end = Math.min(duration, selected.at(-1)!.end + paddingSeconds);
        const ranges = inputs.narration.segments.flatMap(s => {
          const offset = offsets.get(s.segmentId)!;
          if (end <= offset || start >= offset + s.durationSeconds) return [];
          if (!s.sampleRate || !s.channels) throw new Error("Native sample format is required before independent alignment.");
          return [{ segmentId: s.segmentId, sampleRate: s.sampleRate, channels: s.channels,
            startFrame: Math.max(0, Math.round((start - offset) * s.sampleRate)),
            endFrame: Math.min(Math.round(s.durationSeconds * s.sampleRate), Math.round((end - offset) * s.sampleRate)) }];
        });
        const firstSource = inputs.narration.segments.find(s => s.segmentId === ranges[0].segmentId)!;
        const base = { paddingSeconds, sourceStartSeconds: offsets.get(firstSource.segmentId)! + ranges[0].startFrame / firstSource.sampleRate!,
          ranges, groups: selected.map(g => ({ referenceText: g.referenceText, wordIds: g.wordIds, segmentId: g.segmentId })) };
        return { ...base, contextHash: hashText(canonicalIdentity({ ...base, referenceAuthority: resolved.authority })) };
      });
      return { referenceAuthority: resolved.authority, outgoingSceneId: b.outgoingSceneId, incomingSceneId: b.incomingSceneId,
        outgoingWordId: b.outgoingWordId, incomingWordId: b.incomingWordId,
        outgoingSegmentId: b.outgoingSegmentId, incomingSegmentId: b.incomingSegmentId, crops };
    });
  } };
}
