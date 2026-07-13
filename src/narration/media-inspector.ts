/**
 * Owns independent narration media verification and FFprobe adaptation. It
 * does not synthesize audio, select providers, or mutate project artifacts.
 */
import { access, copyFile, mkdir, rename, rm, stat } from "node:fs/promises";
import { constants } from "node:fs";
import { execFile } from "node:child_process";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";

import type { KokoroMediaPromotionBoundary } from "./kokoro-tts-provider.js";

/** Media properties independently measured by FFprobe. */
export interface NarrationMediaProperties {
  /** Audio container name. */
  readonly container: string;
  /** Audio codec name. */
  readonly codec: string;
  /** Sample rate in Hertz. */
  readonly sampleRate: number;
  /** Audio channel count. */
  readonly channels: number;
  /** File byte size measured by FFprobe. */
  readonly byteSize: number;
  /** Nonzero measured duration in seconds. */
  readonly durationSeconds: number;
}

/** Successful result returned by the injected FFprobe boundary. */
export interface MediaProbeSuccess extends NarrationMediaProperties {
  /** Probe success discriminant. */
  readonly status: "probed";
}

/** Safe probe failure returned without raw stderr. */
export interface MediaProbeFailure {
  /** Probe failure discriminant. */
  readonly status: "failed";
  /** Safe caller-facing failure summary. */
  readonly message: string;
}

/** Injectable FFprobe execution boundary. */
export interface MediaProbe {
  /** Probe one candidate audio file. */
  (filePath: string): Promise<MediaProbeSuccess | MediaProbeFailure>;
}

/** Input accepted by narration media inspection. */
export interface InspectNarrationMediaInput {
  /** Candidate media path to inspect. */
  readonly filePath: string;
  /** Disposable directory that must contain the candidate. */
  readonly allowedRoot: string;
}

/** Stable media validation failure codes. */
export type NarrationMediaIssueCode =
  | "media-path-escaped"
  | "media-unreadable"
  | "media-empty"
  | "media-probe-failed"
  | "media-container-unsupported"
  | "media-codec-unsupported"
  | "media-sample-rate-unsupported"
  | "media-channel-count-unsupported"
  | "media-byte-size-mismatch"
  | "media-duration-invalid";

/** Safe media validation issue. */
export interface NarrationMediaIssue {
  /** Stable machine-readable validation code. */
  readonly code: NarrationMediaIssueCode;
  /** Safe explanation without local paths or raw FFprobe output. */
  readonly message: string;
}

/** Public result of independent narration media inspection. */
export type InspectNarrationMediaResult =
  | { readonly status: "verified"; readonly media: NarrationMediaProperties }
  | { readonly status: "rejected"; readonly issue: NarrationMediaIssue };

/** Public narration media inspection boundary. */
export interface NarrationMediaInspector {
  /** Inspect containment, readability, and independently probed properties. */
  inspect(input: InspectNarrationMediaInput): Promise<InspectNarrationMediaResult>;
}

/** Options accepted by the FFprobe-backed inspector. */
export interface FfprobeMediaInspectorOptions {
  /** Injected FFprobe execution and parsing boundary. */
  readonly probe: MediaProbe;
}

/** Captured result from one FFprobe command invocation. */
export interface FfprobeExecutionResult {
  /** Process completion discriminant. */
  readonly status: "exited";
  /** FFprobe process exit code. */
  readonly exitCode: number;
  /** Captured JSON stdout. */
  readonly stdout: string;
  /** Diagnostic stderr retained only inside the adapter. */
  readonly stderr: string;
}

/** Input supplied to an injectable FFprobe command runner. */
export interface FfprobeExecutionInput {
  /** FFprobe executable name or configured path. */
  readonly executable: string;
  /** Complete argument list including the candidate file. */
  readonly args: readonly string[];
}

/** Injectable FFprobe command lifecycle boundary. */
export interface FfprobeRunner {
  /** Execute FFprobe and capture its result. */
  (input: FfprobeExecutionInput): Promise<FfprobeExecutionResult>;
}

/** Options accepted by the FFprobe JSON adapter. */
export interface FfprobeMediaProbeOptions {
  /** Configured FFprobe executable; defaults to PATH resolution. */
  readonly executable?: string;
  /** Optional injected runner for deterministic tests. */
  readonly run?: FfprobeRunner;
}

/**
 * Create the concrete FFprobe JSON adapter.
 *
 * @param options - Executable selection and optional command runner.
 * @returns Probe function that maps FFprobe JSON into typed media properties.
 */
export function createFfprobeMediaProbe(options: FfprobeMediaProbeOptions = {}): MediaProbe {
  const run = options.run ?? runFfprobe;
  return async (filePath) => {
    const result = await run({
      executable: options.executable ?? "ffprobe",
      args: [
        "-v",
        "error",
        "-select_streams",
        "a:0",
        "-show_entries",
        "stream=codec_name,sample_rate,channels:format=format_name,duration,size",
        "-of",
        "json",
        filePath
      ]
    });
    if (result.exitCode !== 0) {
      return { status: "failed", message: "FFprobe could not inspect provider output." };
    }
    try {
      const parsed = JSON.parse(result.stdout) as {
        streams?: Array<{ codec_name?: unknown; sample_rate?: unknown; channels?: unknown }>;
        format?: { format_name?: unknown; duration?: unknown; size?: unknown };
      };
      const stream = parsed.streams?.[0];
      const format = parsed.format;
      if (stream === undefined || format === undefined) throw new Error("missing audio stream");
      return {
        status: "probed",
        container: String(format.format_name).split(",")[0] ?? "",
        codec: String(stream.codec_name),
        sampleRate: Number(stream.sample_rate),
        channels: Number(stream.channels),
        byteSize: Number(format.size),
        durationSeconds: Number(format.duration)
      };
    } catch {
      return { status: "failed", message: "FFprobe returned invalid media metadata." };
    }
  };
}

/** Options accepted by inspected atomic Kokoro promotion. */
export interface KokoroMediaPromotionOptions {
  /** Independent media inspector required before any project write. */
  readonly inspector: NarrationMediaInspector;
  /** Stable ID source for same-directory partial filenames. */
  readonly createId: () => string;
}

/**
 * Create the boundary that verifies temporary media then atomically promotes it.
 *
 * @param options - Independent inspector and stable partial-file ID source.
 * @returns Kokoro media promotion boundary.
 */
export function createKokoroMediaPromotionBoundary(options: KokoroMediaPromotionOptions): KokoroMediaPromotionBoundary {
  return {
    async inspectAndPromote(input) {
      const inspected = await options.inspector.inspect({
        filePath: input.temporaryAudioPath,
        allowedRoot: input.temporaryDirectory
      });
      if (inspected.status === "rejected") {
        return { status: "rejected", message: inspected.issue.message, warnings: [] };
      }
      if (!/^[a-zA-Z0-9_-]+$/.test(input.segmentId)) {
        return { status: "rejected", message: "Narration segment identity is unsafe for promotion.", warnings: [] };
      }

      // Copy into the destination filesystem first so the final rename is atomic.
      const audioArtifactRef = `artifacts/narration/audio/${input.segmentId}.wav`;
      const destination = join(resolve(input.projectPath), audioArtifactRef);
      const partial = join(dirname(destination), `.${input.segmentId}.${options.createId()}.partial`);
      await mkdir(dirname(destination), { recursive: true });
      try {
        await copyFile(input.temporaryAudioPath, partial);
        await rename(partial, destination);
      } finally {
        await rm(partial, { force: true });
      }
      return {
        status: "promoted",
        audioArtifactRef,
        durationSeconds: inspected.media.durationSeconds,
        timingQuality: "exact",
        media: inspected.media,
        warnings: []
      };
    }
  };
}

/**
 * Create an inspector that accepts only the production PCM WAV contract.
 *
 * @param options - Injected FFprobe execution boundary.
 * @returns Independent media inspector.
 */
export function createFfprobeMediaInspector(options: FfprobeMediaInspectorOptions): NarrationMediaInspector {
  return {
    async inspect(input) {
      const allowedRoot = resolve(input.allowedRoot);
      const filePath = resolve(input.filePath);
      const relativePath = relative(allowedRoot, filePath);
      if (relativePath.startsWith("..") || isAbsolute(relativePath)) {
        return rejected("media-path-escaped", "Provider output escaped its disposable directory.");
      }

      let fileSize: number;
      try {
        await access(filePath, constants.R_OK);
        const details = await stat(filePath);
        if (!details.isFile()) {
          return rejected("media-unreadable", "Provider output is not a readable file.");
        }
        fileSize = details.size;
      } catch {
        return rejected("media-unreadable", "Provider output is missing or unreadable.");
      }
      if (fileSize <= 0) {
        return rejected("media-empty", "Provider output is empty.");
      }

      const probed = await options.probe(filePath);
      if (probed.status === "failed") {
        return rejected("media-probe-failed", "FFprobe could not inspect provider output.");
      }
      if (probed.container !== "wav") return rejected("media-container-unsupported", "Provider output must be WAV.");
      if (probed.codec !== "pcm_s16le") return rejected("media-codec-unsupported", "Provider output must use PCM 16-bit audio.");
      if (probed.sampleRate !== 24_000) return rejected("media-sample-rate-unsupported", "Provider output must use 24 kHz audio.");
      if (probed.channels !== 1) return rejected("media-channel-count-unsupported", "Provider output must be mono.");
      if (probed.byteSize !== fileSize) return rejected("media-byte-size-mismatch", "FFprobe byte size does not match the file.");
      if (!Number.isFinite(probed.durationSeconds) || probed.durationSeconds <= 0) {
        return rejected("media-duration-invalid", "Provider output must have a measured nonzero duration.");
      }

      const { status: _status, ...media } = probed;
      return { status: "verified", media };
    }
  };
}

function rejected(code: NarrationMediaIssueCode, message: string): InspectNarrationMediaResult {
  return { status: "rejected", issue: { code, message } };
}

async function runFfprobe(input: FfprobeExecutionInput): Promise<FfprobeExecutionResult> {
  return new Promise((resolveExecution) => {
    execFile(input.executable, [...input.args], { encoding: "utf8" }, (error, stdout, stderr) => {
      resolveExecution({
        status: "exited",
        exitCode: error === null ? 0 : typeof error.code === "number" ? error.code : 1,
        stdout,
        stderr
      });
    });
  });
}
