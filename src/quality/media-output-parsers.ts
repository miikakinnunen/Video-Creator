/**
 * Pure parsers for sanitized FFprobe/FFmpeg output. This module owns output
 * compatibility only; process execution, tool selection, and policy decisions
 * remain with production analyzers.
 */

export interface QualityMediaSpan {
  readonly startSeconds: number;
  readonly endSeconds: number;
  readonly durationSeconds: number;
}

export interface QualityProbeStream {
  readonly index: number;
  readonly type: "video" | "audio" | "subtitle" | "data" | "unknown";
  readonly codecName?: string;
}

export interface QualityProbeMetadata {
  readonly durationSeconds: number;
  readonly sizeBytes: number;
  readonly width: number;
  readonly height: number;
  readonly fps: number;
  readonly streams: readonly QualityProbeStream[];
}

export type QualityMediaParserResult<T> =
  | { readonly status: "parsed"; readonly value: T }
  | { readonly status: "unsupported-output"; readonly parser: "ffprobe" | "blackdetect" | "freezedetect" | "ebur128"; readonly message: string };

export function parseFfprobeQualityOutput(output: string): QualityMediaParserResult<QualityProbeMetadata> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(output);
  } catch {
    return unsupported("ffprobe", "FFprobe returned malformed JSON metadata.");
  }
  const record = asRecord(parsed);
  const format = asRecord(record?.format);
  if (!Array.isArray(record?.streams) || format === undefined) {
    return unsupported("ffprobe", "FFprobe output is missing streams or format metadata.");
  }
  const streams = record.streams.map((value, fallbackIndex) => mapProbeStream(value, fallbackIndex));
  const video = record.streams.map(asRecord).find((stream) => stream?.codec_type === "video");
  const durationSeconds = finitePositive(format.duration);
  const sizeBytes = integerPositive(format.size);
  const width = integerPositive(video?.width);
  const height = integerPositive(video?.height);
  const fps = parseFrameRate(video?.avg_frame_rate ?? video?.r_frame_rate);
  if (durationSeconds === undefined || sizeBytes === undefined || width === undefined || height === undefined || fps === undefined) {
    return unsupported("ffprobe", "FFprobe output is missing usable duration, size, resolution, or frame-rate metadata.");
  }
  return { status: "parsed", value: { durationSeconds, sizeBytes, width, height, fps, streams } };
}

export function parseFfmpegBlackdetectOutput(output: string): QualityMediaParserResult<{ readonly spans: readonly QualityMediaSpan[] }> {
  const spans = [...output.matchAll(/black_start:\s*(-?\d+(?:\.\d+)?)\s+black_end:\s*(-?\d+(?:\.\d+)?)\s+black_duration:\s*(-?\d+(?:\.\d+)?)/g)]
    .map((match) => span(Number(match[1]), Number(match[2]), Number(match[3])))
    .filter((value): value is QualityMediaSpan => value !== undefined);
  if (spans.length === 0 && /black_(?:start|end|duration):/.test(output)) {
    return unsupported("blackdetect", "FFmpeg blackdetect output contains an unsupported span format.");
  }
  return { status: "parsed", value: { spans } };
}

export function parseFfmpegFreezedetectOutput(output: string): QualityMediaParserResult<{ readonly spans: readonly QualityMediaSpan[] }> {
  const events = [...output.matchAll(/(?:lavfi\.freezedetect\.)?freeze_(start|end|duration):\s*(-?\d+(?:\.\d+)?)/g)];
  const spans: QualityMediaSpan[] = [];
  let current: { startSeconds?: number; endSeconds?: number; durationSeconds?: number } = {};
  for (const event of events) {
    const field = event[1];
    const value = Number(event[2]);
    if (field === "start") {
      current = { startSeconds: value };
    } else if (field === "end") {
      current.endSeconds = value;
    } else {
      current.durationSeconds = value;
    }
    if (current.startSeconds !== undefined && current.endSeconds !== undefined && current.durationSeconds !== undefined) {
      const completed = span(current.startSeconds, current.endSeconds, current.durationSeconds);
      if (completed !== undefined) spans.push(completed);
      current = {};
    }
  }
  if (events.length > 0 && (spans.length === 0 || Object.keys(current).length > 0)) {
    return unsupported("freezedetect", "FFmpeg freezedetect output contains incomplete span metadata.");
  }
  return { status: "parsed", value: { spans } };
}

export function parseFfmpegEbur128Output(output: string): QualityMediaParserResult<{
  readonly integratedLoudnessLufs: number;
  readonly truePeakDbtp: number;
}> {
  const loudness = [...output.matchAll(/\bI:\s*(-?\d+(?:\.\d+)?)\s+LUFS/gi)].at(-1);
  const peak = [...output.matchAll(/\b(?:Peak:|True peak:)\s*(-?\d+(?:\.\d+)?)\s+dB(?:FS|TP)/gi)].at(-1);
  if (loudness === undefined || peak === undefined) {
    return unsupported("ebur128", "FFmpeg EBU R128 output is missing integrated loudness or true peak.");
  }
  return {
    status: "parsed",
    value: { integratedLoudnessLufs: Number(loudness[1]), truePeakDbtp: Number(peak[1]) }
  };
}

function mapProbeStream(value: unknown, fallbackIndex: number): QualityProbeStream {
  const stream = asRecord(value);
  const codecType = stream?.codec_type;
  const type = codecType === "video" || codecType === "audio" || codecType === "subtitle" || codecType === "data"
    ? codecType
    : "unknown";
  const index = Number(stream?.index);
  return {
    index: Number.isInteger(index) && index >= 0 ? index : fallbackIndex,
    type,
    ...(typeof stream?.codec_name === "string" ? { codecName: stream.codec_name } : {})
  };
}

function parseFrameRate(value: unknown): number | undefined {
  if (typeof value === "number") return value > 0 && Number.isFinite(value) ? value : undefined;
  if (typeof value !== "string") return undefined;
  const [numeratorText, denominatorText = "1"] = value.split("/");
  const numerator = Number(numeratorText);
  const denominator = Number(denominatorText);
  const fps = numerator / denominator;
  return Number.isFinite(fps) && fps > 0 ? fps : undefined;
}

function span(startSeconds: number, endSeconds: number, durationSeconds: number): QualityMediaSpan | undefined {
  return [startSeconds, endSeconds, durationSeconds].every(Number.isFinite) && startSeconds >= 0 && endSeconds >= startSeconds && durationSeconds >= 0
    ? { startSeconds, endSeconds, durationSeconds }
    : undefined;
}

function finitePositive(value: unknown): number | undefined {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
}

function integerPositive(value: unknown): number | undefined {
  const parsed = finitePositive(value);
  return parsed !== undefined && Number.isInteger(parsed) ? parsed : undefined;
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? value as Record<string, unknown> : undefined;
}

function unsupported(parser: "ffprobe" | "blackdetect" | "freezedetect" | "ebur128", message: string) {
  return { status: "unsupported-output" as const, parser, message };
}
