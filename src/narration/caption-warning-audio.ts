import { constants, type Stats } from "node:fs";
import { open, stat } from "node:fs/promises";
import { containedProjectFile } from "../filesystem/contained-project-files.js";
import { hashPcmFile, inspectPcmWave, pcmWaveHeader, readPcmBytes } from "../filesystem/pcm-wave.js";
import { hashText } from "../schemas/manifest-serialization.js";
import type { CaptionReplacementDetail, NarrationStateFile, NarrationWarning } from "./index.js";

export type CaptionWarningAudioResult =
  | { readonly status: "ready"; readonly bytes: Buffer }
  | { readonly status: "stale" | "unavailable"; readonly message: string };

export function captionWarningPreviewId(state: NarrationStateFile, warning: NarrationWarning): string | undefined {
  if (!state.version || !warning.replacement || !state.segments.some(segment => segment.segmentId === warning.segmentId && segment.media?.kind === "verified-audio")) return;
  return hashText(JSON.stringify([state.projectId, state.version.version, state.version.hash, warning.segmentId, warning.replacement]));
}

const sourceLimit = 256 * 1024 * 1024;
const clipLimit = 4 * 1024 * 1024;
const sourceIdentity = (details: Stats) => [details.dev, details.ino, details.size, details.mtimeMs, details.ctimeMs].join(":");

/** Read the measured interval and up to one second of context on each side. */
export async function readCaptionWarningClip(input: {
  projectPath: string; artifactRef: string; audioHash: string; range: CaptionReplacementDetail; signal?: AbortSignal;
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
