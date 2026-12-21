import { constants, type Stats } from "node:fs";
import { open, stat } from "node:fs/promises";
import { isDeepStrictEqual } from "node:util";
import { containedProjectFile, readContainedProjectFile } from "../filesystem/contained-project-files.js";
import { hashPcmFile, inspectPcmWave, pcmWaveHeader, readPcmBytes } from "../filesystem/pcm-wave.js";
import { hashText } from "../schemas/manifest-serialization.js";
import type { CaptionConflictPassage, ShellNarrationIssueDto } from "../shared/shell-contracts.js";
import { speechLexicalSpans } from "../shared/speech-lexical-spans.js";
import type { CaptionCorrespondenceConflict, NarrationStateFile, NarrationWarning, SpeechTimingSegment } from "./index.js";
import { hashApprovedSpeechText, type ProductionSpeechTimingFailure } from "./production-speech-timing-service.js";
import { hashSpeechTiming, validateReusableRawSpeechTiming } from "./speech-timing.js";
import { captionWordingReviewKind } from "./caption-wording-acceptance.js";

export type CaptionWarningAudioResult =
  | { readonly status: "ready"; readonly bytes: Buffer }
  | { readonly status: "stale" | "unavailable"; readonly message: string };

export function captionWarningPreviewId(state: NarrationStateFile, warning: NarrationWarning): string | undefined {
  if (!state.version || !warning.replacement || !state.segments.some(segment => segment.segmentId === warning.segmentId && segment.media?.kind === "verified-audio")) return;
  return hashText(JSON.stringify([state.projectId, state.version.version, state.version.hash, warning.segmentId, warning.replacement]));
}

type ClipRange = { readonly startSeconds: number; readonly endSeconds: number };

interface CaptionConflictPreview {
  readonly previewId: string;
  readonly segmentId: string;
  readonly conflict: CaptionCorrespondenceConflict;
  readonly range: ClipRange;
  readonly audioHash: string;
  readonly rawTimingHash: string;
  readonly wordingReviewKind?: ReturnType<typeof captionWordingReviewKind>;
  readonly conflictPassages?: ShellNarrationIssueDto["conflictPassages"];
  readonly sentenceBreakReview?: { readonly observedPassage: string; readonly approvedPassage: string };
}

/** Match the saved blocker to its original alignment and the current narration version. */
export async function readCaptionConflictPreviews(projectPath: string, state: NarrationStateFile): Promise<CaptionConflictPreview[]> {
  const { projectId, version, captionFormattingIssues } = state;
  if (!version || !captionFormattingIssues?.some(issue => issue.conflict)) return [];
  try {
    const [failureBytes, rawBytes] = await Promise.all([
      readContainedProjectFile(projectPath, "artifacts/narration/speech-caption-failure.json"),
      readContainedProjectFile(projectPath, "artifacts/narration/speech-alignment-raw.json")
    ]);
    if (!failureBytes || !rawBytes) return [];
    const failure: ProductionSpeechTimingFailure | null = JSON.parse(failureBytes.toString("utf8"));
    const raw = validateReusableRawSpeechTiming(JSON.parse(rawBytes.toString("utf8")));
    if (failure?.schemaVersion !== 1 || failure.projectId !== projectId || !Array.isArray(failure.issues) ||
        failure.approvedTextHash !== hashApprovedSpeechText(state.segments) || !raw.valid ||
        raw.timing.projectId !== projectId || raw.timing.reconciliation !== undefined ||
        failure.rawTimingHash !== hashSpeechTiming(raw.timing)) return [];

    return failure.issues.flatMap(({ segmentId, conflict, code, partitionFailure }) => {
      if (partitionFailure || !segmentId || !conflict || !captionFormattingIssues.some(issue =>
        !issue.partitionFailure && issue.segmentId === segmentId && issue.code === code && isDeepStrictEqual(issue.conflict, conflict))) return [];
      const segment = state.segments.find(row => row.segmentId === segmentId);
      const measured = raw.timing.segments.find(row => row.segmentId === segmentId);
      if (segment?.media?.kind !== "verified-audio" || !measured ||
          measured.audioArtifactRef !== segment.media.artifactRef || measured.durationSeconds !== segment.media.durationSeconds) return [];
      const support = measuredConflictSupport(measured, conflict);
      if (!support) return [];
      const kind = captionWordingReviewKind(conflict);
      const reviewed = segment.speechPlan?.plan.sourceMap.some(mapping => (mapping.selectionReason === "reviewed" || mapping.selectionReason === "grouped")
        && mapping.displayRange.start < conflict.approvedRange.characterEnd && mapping.displayRange.end > conflict.approvedRange.characterStart);
      const sentenceBreak = !reviewed && code === "caption-correspondence-unresolved"
        ? measuredSentenceBreakReview(measured, segment.text, conflict, support.range) : undefined;
      const previewId = hashText(JSON.stringify([projectId, version.version, version.hash, failure.rawTimingHash, segmentId, conflict,
        ...(sentenceBreak ? [state.scriptApproval.approvalId, measured.audioArtifactRef, measured.inputAudioHash] : [])]));
      const { characterStart, characterEnd } = conflict.approvedRange;
      const conflictPassages = support.passage && Number.isSafeInteger(characterStart) && Number.isSafeInteger(characterEnd)
        && characterStart >= 0 && characterStart <= characterEnd && characterEnd <= segment.text.length
        && segment.text.slice(characterStart, characterEnd) === conflict.approvedText ? {
          recognized: support.passage,
          approved: boundedPassage(segment.text, characterStart, characterEnd)
        } : undefined;
      return [{ previewId, segmentId, conflict, range: sentenceBreak?.range ?? support.range, audioHash: measured.inputAudioHash,
        ...(conflictPassages ? { conflictPassages } : {}),
        ...(sentenceBreak ? { sentenceBreakReview: sentenceBreak.passages } : {}),
        rawTimingHash: failure.rawTimingHash, wordingReviewKind: !reviewed && (code === "caption-correspondence-unresolved" ||
          (code === "numeric-semantic-conflict" && kind === "equivalent-number")) ? kind : undefined }];
    });
  } catch {
    return [];
  }
}

function measuredSentenceBreakReview(segment: SpeechTimingSegment, approvedText: string,
  conflict: CaptionCorrespondenceConflict, mismatch: ClipRange) {
  const candidate = conflict.sentenceBreakCandidate;
  if (!candidate || !conflict.sourceWordIds.length) return;
  const words = segment.phrases.flatMap(phrase => (phrase.words ?? [])
    .map(word => ({ ...word, phraseId: phrase.phraseId })));
  const beforeIndex = words.findIndex(word => word.wordId === candidate.before.wordId && word.phraseId === candidate.before.phraseId);
  if (beforeIndex < 0) return;
  const before = words[beforeIndex], after = words[beforeIndex + 1];
  if (!after || after.wordId !== candidate.after.wordId || after.phraseId !== candidate.after.phraseId ||
      before.wordId === after.wordId || before.endSeconds !== candidate.before.endSeconds ||
      after.startSeconds !== candidate.after.startSeconds || before.endSeconds > after.startSeconds ||
      before.startSeconds >= before.endSeconds || after.startSeconds >= after.endSeconds) return;

  const tokens = speechLexicalSpans(approvedText);
  const left = tokens[candidate.approvedTokenIndex - 1], right = tokens[candidate.approvedTokenIndex];
  if (!left || !right || candidate.approvedCharacterIndex < left.end || candidate.approvedCharacterIndex >= right.start ||
      !/[.!?]/u.test(approvedText[candidate.approvedCharacterIndex])) return;

  const firstWord = Math.min(beforeIndex, words.findIndex(word => word.wordId === conflict.sourceWordIds[0]));
  const lastWord = Math.max(beforeIndex + 1, words.findIndex(word => word.wordId === conflict.sourceWordIds.at(-1)));
  const range = { startSeconds: Math.min(mismatch.startSeconds, before.startSeconds),
    endSeconds: Math.max(mismatch.endSeconds, after.endSeconds) };
  if (firstWord < 0 || range.startSeconds < 0 || range.endSeconds > segment.durationSeconds) return;
  const { characterStart, characterEnd } = conflict.approvedRange;
  return {
    range,
    passages: {
      observedPassage: words.slice(firstWord, lastWord + 1).map(word => word.text).join(" "),
      approvedPassage: approvedText.slice(Math.min(characterStart, left.start), Math.max(characterEnd, right.end)).trim()
    }
  };
}

function measuredConflictSupport(segment: SpeechTimingSegment, conflict: CaptionCorrespondenceConflict) {
  const { startSeconds, endSeconds, sourceWordIds } = conflict;
  if (startSeconds === undefined || endSeconds === undefined || startSeconds < 0 ||
      endSeconds <= startSeconds || endSeconds > segment.durationSeconds) return;
  const words = segment.phrases.flatMap(phrase => phrase.words ?? []);
  const measured = words.filter(word => sourceWordIds.includes(word.wordId));
  let first: number;
  let end: number;
  if (sourceWordIds.length) {
    if (measured.length !== sourceWordIds.length || measured[0].startSeconds !== startSeconds || measured.at(-1)?.endSeconds !== endSeconds) return;
    first = words.indexOf(measured[0]);
    end = words.indexOf(measured[measured.length - 1]) + 1;
    if (end - first !== measured.length) return { range: { startSeconds, endSeconds } };
  } else {
    const gap = words.findIndex((word, index) => word.endSeconds === startSeconds && words[index + 1]?.startSeconds === endSeconds);
    if (gap < 0) return;
    first = end = gap + 1;
  }
  const contextWords = 8;
  const left = Math.max(0, first - contextWords);
  const right = Math.min(words.length, end + contextWords);
  const before = words.slice(left, first).map(word => word.text).join(" ");
  const difference = measured.map(word => word.text).join(" ");
  const after = words.slice(end, right).map(word => word.text).join(" ");
  const prefix = (left > 0 ? "… " : "") + (before ? before + " " : "");
  const suffix = (after ? (difference ? " " : "") + after : "") + (right < words.length ? " …" : "");
  return {
    range: { startSeconds, endSeconds },
    passage: boundedPassage(prefix + difference + suffix, prefix.length, prefix.length + difference.length)
  };
}

function boundedPassage(text: string, start: number, end: number): CaptionConflictPassage {
  const limit = 100;
  const before = start > limit
    ? "… " + text.slice(start - limit, start).replace(/^\S*\s+/u, "")
    : text.slice(0, start).trimStart();
  const after = text.length - end > limit
    ? text.slice(end, end + limit).replace(/\s+\S*$/u, "") + " …"
    : text.slice(end).trimEnd();
  return {
    before,
    difference: end - start > limit ? text.slice(start, start + limit) + "…" : text.slice(start, end),
    after
  };
}

const sourceLimit = 256 * 1024 * 1024;
const clipLimit = 4 * 1024 * 1024;
const sourceIdentity = (details: Stats) => [details.dev, details.ino, details.size, details.mtimeMs, details.ctimeMs].join(":");

/** Read the measured interval and up to one second of context on each side. */
export async function readCaptionWarningClip(input: {
  projectPath: string; artifactRef: string; audioHash: string; range: ClipRange; signal?: AbortSignal;
}): Promise<Buffer | undefined> {
  const { projectPath, artifactRef, audioHash, range, signal } = input;
  signal?.throwIfAborted();
  const path = await containedProjectFile(projectPath, artifactRef);
  const file = await open(path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
  try {
    const before = await file.stat();
    if (!before.isFile() || before.size > sourceLimit) throw new Error("Unavailable narration WAV");
    if (await hashPcmFile(file, signal, sourceLimit) !== audioHash) return;
    const wave = await inspectPcmWave(file, signal, 4096);
    if (wave.channels > 2 || wave.sampleRate < 8000 || wave.sampleRate > 96000) throw new Error("Unsupported narration WAV");
    const stride = wave.channels * 2;
    const start = Math.floor(range.startSeconds * wave.sampleRate), end = Math.ceil(range.endSeconds * wave.sampleRate);
    const maxFrames = Math.floor((clipLimit - 44) / stride);
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 0 || end > wave.frames || end <= start || end - start > maxFrames)
      throw new Error("Unavailable measured excerpt");
    const context = Math.min(wave.sampleRate, Math.floor((maxFrames - (end - start)) / 2));
    const first = Math.max(0, start - context), last = Math.min(wave.frames, end + context);
    const length = (last - first) * stride;
    const data = await readPcmBytes(file, length, wave.dataOffset + first * stride, signal);
    const currentPath = await containedProjectFile(projectPath, artifactRef);
    const expected = sourceIdentity(before);
    if (sourceIdentity(await file.stat()) !== expected || sourceIdentity(await stat(currentPath)) !== expected) return;
    signal?.throwIfAborted();
    return Buffer.concat([pcmWaveHeader(length, wave.sampleRate, wave.channels), data]);
  } finally { await file.close(); }
}
