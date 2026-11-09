/** Native PCM16 RIFF parsing, exact reads and serialization shared by pacing
 * and pronunciation previews. Callers own containment, identity and size limits;
 * this module never opens paths, converts samples, registers or writes media. */
import { createHash } from "node:crypto";
import type { FileHandle } from "node:fs/promises";
import { sourceAudioReadPolicy } from "./source-audio-read.js";

export class PcmWaveError extends Error {}
const invalid = (message: string): never => { throw new PcmWaveError(message); };
export async function hashPcmFile(file: FileHandle, signal?: AbortSignal, maximumBytes = Infinity): Promise<string> {
  signal ??= sourceAudioReadPolicy()?.signal;
  maximumBytes = Math.min(maximumBytes, sourceAudioReadPolicy()?.maximumBytes ?? Infinity);
  signal?.throwIfAborted();
  const hash = createHash("sha256");
  const buffer = Buffer.alloc(65536);
  let position = 0;
  for (;;) {
    signal?.throwIfAborted();
    const { bytesRead } = await file.read(buffer, 0, buffer.length, position);
    if (!bytesRead) break;
    hash.update(buffer.subarray(0, bytesRead));
    position += bytesRead;
    if (position > maximumBytes) invalid("Source WAV exceeds its byte limit.");
  }
  return `sha256:${hash.digest("hex")}`;
}
export async function readPcmBytes(file: FileHandle, length: number, position: number, signal?: AbortSignal) {
  signal ??= sourceAudioReadPolicy()?.signal;
  const bytes = Buffer.alloc(length);
  let cursor = 0;
  while (cursor < length) {
    signal?.throwIfAborted();
    const read = await file.read(
      bytes,
      cursor,
      length - cursor,
      position + cursor,
    );
    if (!read.bytesRead) invalid("Truncated WAV data.");
    cursor += read.bytesRead;
  }
  return bytes;
}
export interface PcmWave {
  readonly dataOffset: number;
  readonly dataBytes: number;
  readonly sampleRate: number;
  readonly channels: number;
  readonly frames: number;
}
export async function inspectPcmWave(file: FileHandle, signal?: AbortSignal, maximumChunks = Infinity): Promise<PcmWave> {
  signal ??= sourceAudioReadPolicy()?.signal;
  const size = (await file.stat()).size;
  const header = await readPcmBytes(file, 12, 0);
  if (
    header.toString("ascii", 0, 4) !== "RIFF" ||
    header.toString("ascii", 8, 12) !== "WAVE" ||
    header.readUInt32LE(4) + 8 !== size
  )
    invalid("Expected a complete RIFF PCM WAV.");
  let format: { sampleRate: number; channels: number } | undefined;
  let data: { offset: number; bytes: number } | undefined;
  let chunks = 0;
  for (let cursor = 12; cursor + 8 <= size;) {
    signal?.throwIfAborted();
    if (++chunks > maximumChunks) invalid("WAV contains too many chunks.");
    const chunk = await readPcmBytes(file, 8, cursor);
    const length = chunk.readUInt32LE(4);
    const tag = chunk.toString("ascii", 0, 4);
    if (cursor + 8 + length > size) invalid("Truncated WAV chunk.");
    if (tag === "fmt ") {
      if (format || length < 16) invalid("Invalid WAV format chunk.");
      const f = await readPcmBytes(file, 16, cursor + 8);
      const channels = f.readUInt16LE(2);
      const sampleRate = f.readUInt32LE(4);
      if (
        f.readUInt16LE(0) !== 1 ||
        f.readUInt16LE(14) !== 16 ||
        channels < 1 ||
        sampleRate < 1 ||
        f.readUInt16LE(12) !== channels * 2 ||
        f.readUInt32LE(8) !== sampleRate * channels * 2
      )
        invalid(
          "Pacing requires uncompressed signed 16-bit little-endian PCM without resampling/downmixing.",
        );
      format = { sampleRate, channels };
    }
    if (tag === "data") {
      if (data) invalid("Multiple WAV data chunks are ambiguous.");
      data = { offset: cursor + 8, bytes: length };
    }
    cursor += 8 + length + (length % 2);
  }
  if (!format || !data || !data.bytes || data.bytes % (format.channels * 2))
    return invalid("Missing or incomplete PCM frames.");
  return {
    ...format,
    dataOffset: data.offset,
    dataBytes: data.bytes,
    frames: data.bytes / (format.channels * 2),
  };
}
export function pcmWaveHeader(bytes: number, rate: number, channels: number) {
  if (bytes > 0xffffffff - 36)
    invalid("Derived chunk exceeds RIFF WAV limits.");
  const h = Buffer.alloc(44);
  h.write("RIFF");
  h.writeUInt32LE(36 + bytes, 4);
  h.write("WAVEfmt ", 8);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(channels, 22);
  h.writeUInt32LE(rate, 24);
  h.writeUInt32LE(rate * channels * 2, 28);
  h.writeUInt16LE(channels * 2, 32);
  h.writeUInt16LE(16, 34);
  h.write("data", 36);
  h.writeUInt32LE(bytes, 40);
  return h;
}
