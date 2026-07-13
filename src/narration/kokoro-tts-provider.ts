/**
 * Owns Kokoro synthesis orchestration across the versioned worker and injected
 * media promotion boundary. It does not inspect FFprobe output, choose machine
 * settings, or promote unverified files by itself.
 */
import { rm } from "node:fs/promises";

import type { NarrationTimingQuality, NarrationWarning } from "./index.js";
import type { NarrationMediaProperties } from "./media-inspector.js";
import type { TtsProviderAdapter } from "./mock-tts-provider.js";
import {
  executeNarrationWorker,
  type NarrationProcessExecutor,
  type NarrationWorkerProviderMetadata
} from "./narration-process.js";

/** Input supplied to the media inspection and atomic promotion boundary. */
export interface InspectAndPromoteKokoroAudioInput {
  /** Project root that owns the final narration artifact. */
  readonly projectPath: string;
  /** Stable narration segment identity used for the destination name. */
  readonly segmentId: string;
  /** Contained temporary WAV returned by the worker. */
  readonly temporaryAudioPath: string;
  /** Disposable directory that must contain the temporary WAV. */
  readonly temporaryDirectory: string;
  /** Portable provider provenance returned by the worker. */
  readonly provider: NarrationWorkerProviderMetadata;
}

/** Successful independently inspected and promoted media result. */
export interface PromotedKokoroAudioResult {
  /** Promotion success discriminant. */
  readonly status: "promoted";
  /** Project-relative final WAV reference. */
  readonly audioArtifactRef: string;
  /** Independently measured nonzero duration. */
  readonly durationSeconds: number;
  /** Timing quality established by media inspection. */
  readonly timingQuality: NarrationTimingQuality;
  /** Independently measured properties persisted with narration state. */
  readonly media: NarrationMediaProperties;
  /** Safe media warnings retained for caller display. */
  readonly warnings: readonly NarrationWarning[];
}

/** Rejected temporary media result. */
export interface RejectedKokoroAudioResult {
  /** Promotion rejection discriminant. */
  readonly status: "rejected";
  /** Safe diagnostic without machine paths or raw tool output. */
  readonly message: string;
  /** Safe media warnings retained for caller display. */
  readonly warnings: readonly NarrationWarning[];
}

/** Boundary that must inspect media before atomically promoting it. */
export interface KokoroMediaPromotionBoundary {
  /** Inspect and promote one contained temporary WAV. */
  inspectAndPromote(
    input: InspectAndPromoteKokoroAudioInput
  ): Promise<PromotedKokoroAudioResult | RejectedKokoroAudioResult>;
}

/** Machine-local settings and injected boundaries for the Kokoro adapter. */
export interface KokoroTtsProviderOptions {
  /** Pinned Python executable. */
  readonly executable: string;
  /** Repository-owned Kokoro worker. */
  readonly workerPath: string;
  /** Machine-local ONNX model path. */
  readonly modelPath: string;
  /** Machine-local voice catalog path. */
  readonly voicesPath: string;
  /** Portable model identity persisted as provenance. */
  readonly modelIdentity: string;
  /** Configured voice identity. */
  readonly voice: string;
  /** Configured positive speed multiplier. */
  readonly speed: number;
  /** Configured synthesis language. */
  readonly language: string;
  /** Disposable root for worker output. */
  readonly temporaryRoot: string;
  /** Hard worker timeout in milliseconds. */
  readonly timeoutMs: number;
  /** Stable request ID source. */
  readonly createRequestId: () => string;
  /** Injected process lifecycle boundary. */
  readonly executor: NarrationProcessExecutor;
  /** Required independent media inspection and promotion boundary. */
  readonly mediaPromotion: KokoroMediaPromotionBoundary;
}

/**
 * Create the production-local Kokoro TTS adapter.
 *
 * @param options - Machine-local settings and injected process/media boundaries.
 * @returns TTS provider that reports generation only after inspected promotion.
 */
export function createKokoroTtsProviderAdapter(options: KokoroTtsProviderOptions): TtsProviderAdapter {
  return {
    providerId: "kokoro-local",
    async generateSegment(input) {
      const execution = await executeNarrationWorker(
        {
          requestId: options.createRequestId(),
          operation: "synthesize",
          payload: {
            text: input.text,
            language: options.language,
            voice: options.voice,
            speed: options.speed,
            modelPath: options.modelPath,
            voicesPath: options.voicesPath,
            modelIdentity: options.modelIdentity
          },
          temporaryRoot: options.temporaryRoot,
          timeoutMs: options.timeoutMs
        },
        { executable: options.executable, workerPath: options.workerPath, executor: options.executor }
      );
      if (execution.status === "failed") {
        return {
          status: "failed",
          providerId: "kokoro-local",
          message: execution.issue.message,
          warnings: []
        };
      }

      try {
        const provider = execution.response.provider;
        if (provider === undefined || provider.id !== "kokoro-local") {
          return {
            status: "failed",
            providerId: "kokoro-local",
            message: "Kokoro worker returned invalid provider provenance.",
            warnings: []
          };
        }
        const promoted = await options.mediaPromotion.inspectAndPromote({
          projectPath: input.projectPath,
          segmentId: input.segmentId,
          temporaryAudioPath: execution.absoluteOutputPath,
          temporaryDirectory: execution.temporaryDirectory,
          provider
        });
        if (promoted.status === "rejected") {
          return {
            status: "failed",
            providerId: "kokoro-local",
            message: promoted.message,
            warnings: promoted.warnings
          };
        }
        return {
          status: "generated",
          providerId: "kokoro-local",
          providerMetadata: {
            schemaVersion: 1,
            id: "kokoro-local",
            version: provider.version,
            model: provider.model,
            voice: provider.voice,
            speed: provider.speed
          },
          audioArtifactRef: promoted.audioArtifactRef,
          durationSeconds: promoted.durationSeconds,
          timingQuality: promoted.timingQuality,
          media: {
            kind: "verified-audio",
            artifactRef: promoted.audioArtifactRef,
            ...promoted.media
          },
          warnings: promoted.warnings
        };
      } finally {
        await rm(execution.temporaryDirectory, { recursive: true, force: true });
      }
    }
  };
}
