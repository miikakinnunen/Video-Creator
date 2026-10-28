/**
 * Owns the deterministic development-only mock TTS provider adapter. It does
 * not create playable audio, satisfy production readiness, select providers,
 * or persist workspace manifests.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

import type { ProviderId } from "../providers/provider-registry.js";
import type { NarrationProviderMetadata, NarrationSegmentMedia, NarrationTimingQuality, NarrationWarning } from "./index.js";

/** Input supplied to a TTS provider for one script segment. */
export interface TtsProviderSegmentInput {
  /** Absolute or process-relative project folder path where generated files may be written. */
  readonly projectPath: string;
  /** Stable segment identifier derived from the approved script. */
  readonly segmentId: string;
  /** One-based segment order used for deterministic output metadata. */
  readonly order: number;
  /** Exact composed speech request; approved display text stays in narration state. */
  readonly text: string;
}

/** Successful generated provider result; callers must independently establish renderability. */
export interface TtsGeneratedSegmentResult {
  /** Discriminant indicating provider generation succeeded. */
  readonly status: "generated";
  /** Provider that produced the generated output. */
  readonly providerId: ProviderId;
  /** Versioned portable provider provenance, when supplied by the adapter. */
  readonly providerMetadata?: NarrationProviderMetadata;
  /** Project-relative generated audio or metadata artifact reference. */
  readonly audioArtifactRef: string;
  /** Generated or estimated segment duration in seconds. */
  readonly durationSeconds: number;
  /** Timing confidence for the returned duration. */
  readonly timingQuality: NarrationTimingQuality;
  /** Non-blocking provider warnings. */
  readonly warnings: readonly NarrationWarning[];
  /** Explicit media class and independently established properties. */
  readonly media?: NarrationSegmentMedia;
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
  /** Generate one segment result; renderability is independently inspected. */
  generateSegment(input: TtsProviderSegmentInput): Promise<TtsProviderSegmentResult>;
}

/**
 * Creates deterministic non-renderable metadata for development workflows.
 *
 * @returns Mock adapter that writes stable JSON duration estimates.
 */
export function createMockTtsProvider(): TtsProviderAdapter {
  return {
    providerId: "mock-tts",
    async generateSegment(input) {
      const audioArtifactRef = `artifacts/narration/audio/${input.segmentId}.mock-tts.json`;
      const durationSeconds = Math.max(1, Number((input.text.trim().length / 45).toFixed(2)));
      const payload = {
        providerId: "mock-tts",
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
        providerId: "mock-tts",
        providerMetadata: { schemaVersion: 1, id: "mock-tts", version: "deterministic-v1" },
        audioArtifactRef,
        durationSeconds,
        timingQuality: "estimated",
        warnings: [],
        media: { kind: "mock-metadata", artifactRef: audioArtifactRef, durationSeconds }
      };
    }
  };
}
