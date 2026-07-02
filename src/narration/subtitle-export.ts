/**
 * Owns subtitle cue generation and file serialization for narration timing.
 * It does not read workspace files, register artifacts, or decide readiness;
 * the narration service owns those orchestration concerns.
 */
import type { NarrationSegmentState, SubtitleCue } from "./index.js";

/**
 * Generates contiguous subtitle cues from narration segment durations.
 *
 * @param segments - Generated narration segments in script order.
 * @returns Subtitle cues with deterministic start/end times.
 */
export function generateSubtitleCues(segments: readonly NarrationSegmentState[]): readonly SubtitleCue[] {
  let cursor = 0;
  return segments.map((segment, index) => {
    const startSeconds = Number(cursor.toFixed(3));
    const endSeconds = Number((cursor + (segment.durationSeconds ?? 0)).toFixed(3));
    cursor = endSeconds;
    return {
      cueId: `cue-${segment.segmentId}`,
      segmentId: segment.segmentId,
      index: index + 1,
      startSeconds,
      endSeconds,
      text: segment.text
    };
  });
}

/**
 * Serializes subtitle cues to SubRip text.
 *
 * @param cues - Cues to serialize in index order.
 * @returns SRT file content.
 */
export function serializeSrt(cues: readonly SubtitleCue[]): string {
  return `${cues
    .map((cue) => `${cue.index}\n${formatSrtTime(cue.startSeconds)} --> ${formatSrtTime(cue.endSeconds)}\n${cue.text}\n`)
    .join("\n")}\n`;
}

/**
 * Serializes subtitle cues to WebVTT text.
 *
 * @param cues - Cues to serialize in index order.
 * @returns VTT file content.
 */
export function serializeVtt(cues: readonly SubtitleCue[]): string {
  return `WEBVTT\n\n${cues
    .map((cue) => `${formatVttTime(cue.startSeconds)} --> ${formatVttTime(cue.endSeconds)}\n${cue.text}\n`)
    .join("\n")}\n`;
}

function formatSrtTime(seconds: number): string {
  const parts = timeParts(seconds);
  return `${parts.hours}:${parts.minutes}:${parts.seconds},${parts.milliseconds}`;
}

function formatVttTime(seconds: number): string {
  const parts = timeParts(seconds);
  return `${parts.hours}:${parts.minutes}:${parts.seconds}.${parts.milliseconds}`;
}

function timeParts(seconds: number): {
  readonly hours: string;
  readonly minutes: string;
  readonly seconds: string;
  readonly milliseconds: string;
} {
  const millisecondsTotal = Math.round(seconds * 1000);
  const hours = Math.floor(millisecondsTotal / 3_600_000);
  const minutes = Math.floor((millisecondsTotal % 3_600_000) / 60_000);
  const wholeSeconds = Math.floor((millisecondsTotal % 60_000) / 1000);
  const milliseconds = millisecondsTotal % 1000;
  return {
    hours: String(hours).padStart(2, "0"),
    minutes: String(minutes).padStart(2, "0"),
    seconds: String(wholeSeconds).padStart(2, "0"),
    milliseconds: String(milliseconds).padStart(3, "0")
  };
}
