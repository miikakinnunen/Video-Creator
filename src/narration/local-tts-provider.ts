/**
 * Owns the deterministic local TTS provider adapter. It does not select
 * providers, persist workspace manifests, or decide script approval freshness;
 * the narration service injects and orchestrates those boundaries.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

import type { ProviderId } from "../providers/provider-registry.js";
import type { NarrationTimingQuality, NarrationWarning } from "./index.js";

/** Input supplied to a TTS provider for one script segment. */
export interface TtsProviderSegmentInput {
  /** Absolute or process-relative project folder path where generated files may be written. */
  readonly projectPath: string;
  /** Stable segment identifier derived from the approved script. */
  readonly segmentId: string;
  /** One-based segment order used for deterministic output metadata. */
  readonly order: number;
  /** Approved script text to synthesize. */
  readonly text: string;
}

/** Successful generated audio metadata returned by provider adapters. */
export interface TtsGeneratedSegmentResult {
  /** Discriminant indicating provider generation succeeded. */
  readonly status: "generated";
  /** Provider that produced the generated audio metadata. */
  readonly providerId: ProviderId;
  /** Project-relative generated audio or audio-metadata artifact reference. */
  readonly audioArtifactRef: string;
  /** Generated segment duration in seconds. */
  readonly durationSeconds: number;
  /** Timing confidence for the returned duration. */
  readonly timingQuality: NarrationTimingQuality;
  /** Non-blocking provider warnings. */
  readonly warnings: readonly NarrationWarning[];
}

/** Failed generated audio result returned by provider adapters. */
export interface TtsFailedSegmentResult {
  /** Discriminant indicating provider generation failed. */
  readonly status: "failed";
  /** Provider that failed the generation attempt. */
  readonly providerId: ProviderId;
  /** Safe diagnostic message for callers. */
  readonly message: string;
  /** Non-blocking or recovery warnings supplied by the provider. */
  readonly warnings: readonly NarrationWarning[];
}

/** Provider result for one requested script segment. */
export type TtsProviderSegmentResult = TtsGeneratedSegmentResult | TtsFailedSegmentResult;

/** Public adapter interface implemented by local and future paid TTS providers. */
export interface TtsProviderAdapter {
  /** Provider identifier matching provider selection state. */
  readonly providerId: ProviderId;
  /**
   * Generates audio metadata for one script segment.
   *
   * @param input - Project path plus approved script segment text.
   * @returns Generated audio metadata or a structured provider failure.
   */
  generateSegment(input: TtsProviderSegmentInput): Promise<TtsProviderSegmentResult>;
}

/**
 * Creates the deterministic local TTS adapter used by tests and local-first
 * operation.
 *
 * @returns Provider adapter that writes stable JSON pseudo-audio metadata.
 */
export function createLocalTtsProvider(): TtsProviderAdapter {
  return {
    providerId: "local-tts",
    async generateSegment(input) {
      const audioArtifactRef = `artifacts/narration/audio/${input.segmentId}.local-tts.json`;
      const durationSeconds = Math.max(1, Number((input.text.trim().length / 45).toFixed(2)));
      const payload = {
        providerId: "local-tts",
        segmentId: input.segmentId,
        order: input.order,
        text: input.text,
        durationSeconds,
        timingQuality: "estimated"
      };
      await mkdir(dirname(join(input.projectPath, audioArtifactRef)), { recursive: true });
      await writeFile(join(input.projectPath, audioArtifactRef), `${JSON.stringify(payload, null, 2)}\n`, "utf8");
      return {
        status: "generated",
        providerId: "local-tts",
        audioArtifactRef,
        durationSeconds,
        timingQuality: "estimated",
        warnings: []
      };
    }
  };
}
