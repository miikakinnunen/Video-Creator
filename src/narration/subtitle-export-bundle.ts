/**
 * Owns synchronized rich JSON, SRT, and WebVTT serialization from one current
 * formatted cue list. It does not format captions, persist files, register
 * artifacts, or determine active-export supersession.
 */
import type { FormattedCaptionCue } from "./index.js";
import { productionCaptionReadability } from "../shared/caption-readability.js";

/** Audio bound required before serializing production subtitle exports. */
export interface SubtitleExportBundleOptions {
  /** Sum of independently measured current segment audio durations. */
  readonly totalAudioDurationSeconds: number;
}

/** Structured export validation issue. */
export interface SubtitleExportBundleIssue {
  /** Stable export failure category. */
  readonly code: "cue-outside-audio" | "cue-order-invalid" | "timing-limits-unsatisfied";
  /** Cue that violates the export contract. */
  readonly cueId: string;
  /** Safe caller-facing explanation. */
  readonly message: string;
}

/** Synchronized subtitle serialization result. */
export type SubtitleExportBundleResult =
  | { readonly status: "generated"; readonly richJson: string; readonly srt: string; readonly vtt: string }
  | { readonly status: "failed"; readonly issues: readonly SubtitleExportBundleIssue[] };

/**
 * Generates every production subtitle representation from one cue list.
 *
 * @param cues - Ordered current formatted caption cues.
 * @param options - Final measured audio bound.
 * @returns Synchronized serialized outputs or structured bound/order issues.
 */
export function generateSubtitleExportBundle(cues: readonly FormattedCaptionCue[], options: SubtitleExportBundleOptions): SubtitleExportBundleResult {
  cues = cues.map((cue) => ({ ...cue, startSeconds: Math.round(cue.startSeconds * 1000) / 1000, endSeconds: Math.round(cue.endSeconds * 1000) / 1000 }));
  const issues: SubtitleExportBundleIssue[] = [];
  let previousEnd = 0;
  for (const [index, cue] of cues.entries()) {
    if (cue.endSeconds > options.totalAudioDurationSeconds || cue.startSeconds < 0) {
      issues.push({ code: "cue-outside-audio", cueId: cue.cueId, message: "Caption cue exceeds the final measured audio duration." });
    } else if (!Number.isFinite(cue.startSeconds) || !Number.isFinite(cue.endSeconds) || cue.index !== index + 1 || cue.startSeconds < previousEnd || cue.endSeconds <= cue.startSeconds) {
      issues.push({ code: "cue-order-invalid", cueId: cue.cueId, message: "Caption cues must be positively timed, ordered, and non-overlapping." });
    } else if (cue.text.length / (cue.endSeconds - cue.startSeconds) > productionCaptionReadability.maxCharactersPerSecond) {
      issues.push({ code: "timing-limits-unsatisfied", cueId: cue.cueId, message: "Serialized caption interval exceeds publication reading speed; regenerate timing or revise narration upstream." });
    }
    previousEnd = cue.endSeconds;
  }
  if (issues.length > 0) return { status: "failed", issues };

  const richJson = `${JSON.stringify({ schemaVersion: 1, cues }, null, 2)}\n`;
  const srt = `${cues.map((cue) => `${cue.index}\n${formatTime(cue.startSeconds, ",")} --> ${formatTime(cue.endSeconds, ",")}\n${cue.lines.join("\n")}\n`).join("\n")}\n`;
  const vtt = `WEBVTT\n\n${cues.map((cue) => `${cue.cueId}\n${formatTime(cue.startSeconds, ".")} --> ${formatTime(cue.endSeconds, ".")}\n${cue.lines.join("\n")}\n`).join("\n")}`;
  return { status: "generated", richJson, srt, vtt };
}

function formatTime(seconds: number, separator: "," | "."): string {
  const totalMilliseconds = Math.round(seconds * 1000);
  const hours = Math.floor(totalMilliseconds / 3_600_000);
  const minutes = Math.floor((totalMilliseconds % 3_600_000) / 60_000);
  const wholeSeconds = Math.floor((totalMilliseconds % 60_000) / 1000);
  const milliseconds = totalMilliseconds % 1000;
  return `${pad(hours, 2)}:${pad(minutes, 2)}:${pad(wholeSeconds, 2)}${separator}${pad(milliseconds, 3)}`;
}

function pad(value: number, width: number): string {
  return String(value).padStart(width, "0");
}
