/**
 * Owns production speech-timing generation and freshness orchestration across
 * injected narration, audio hashing, alignment, and persistence boundaries. It
 * does not know workspace paths, construct process adapters, or format cues.
 */
import { speechTimingSchemaVersion, type NarrationStateFile, type SpeechTimingEngineProvenance, type SpeechTimingFile, type SpeechTimingSegment, type SpeechTimingValidationIssue } from "./index.js";
import type { SpeechAlignmentInput, SpeechTimingAdapter } from "./speech-alignment-adapter.js";
import { reconcileScriptSpeechTiming, resolveReconciledSpeechTiming } from "./script-word-reconciliation.js";
import { validateSpeechTiming } from "./speech-timing.js";

/** Project identity accepted by production timing operations. */
export interface ProductionSpeechTimingInput {
  /** Stable project manifest identity. */
  readonly projectId: string;
  /** Explicit provider-free refresh; omitted preserves fresh alignment generation. */
  readonly alignmentMode?: "generate" | "reuse-current";
}

/** Boundary that supplies current narration state without exposing its layout. */
export interface ProductionTimingNarrationReader {
  /** Read the current narration state, or no state when audio has not been generated. */
  readCurrent(input: ProductionSpeechTimingInput): Promise<NarrationStateFile | undefined>;
}

/** Boundary that hashes one current verified audio artifact. */
export interface ProductionTimingAudioHasher {
  /** Return a portable content hash for a project-relative audio artifact. */
  hash(input: ProductionSpeechTimingInput & { readonly audioArtifactRef: string }): Promise<string>;
}

/** Boundary that resolves a portable audio reference for machine-local alignment. */
export interface ProductionTimingAudioResolver {
  /** Resolve one current project-relative audio reference to a worker-readable path. */
  resolve(input: ProductionSpeechTimingInput & { readonly audioArtifactRef: string }): Promise<string>;
}

/** Persistence boundary for the active production speech-timing document. */
export interface ProductionSpeechTimingStore {
  /** Read the active timing document, if one exists. */
  readCurrent(input: ProductionSpeechTimingInput): Promise<SpeechTimingFile | undefined>;
  /** Atomically replace the active timing document. */
  writeCurrent(timing: SpeechTimingFile): Promise<void>;
}

/** Stable generation/readiness issue categories for production timing. */
export type ProductionSpeechTimingIssueCode =
  | "missing-audio"
  | "mock-audio-not-renderable"
  | "legacy-metadata-audio"
  | "alignment-failed"
  | "missing-timing"
  | SpeechTimingValidationIssue["code"];

/** Structured production timing issue returned by generation or readiness. */
export interface ProductionSpeechTimingIssue {
  /** Machine-readable recovery category. */
  readonly code: ProductionSpeechTimingIssueCode;
  /** Segment affected by the issue, when applicable. */
  readonly segmentId?: string;
  /** Safe caller-facing explanation. */
  readonly message: string;
}

/** Result of generating current production timing. */
export type GenerateProductionSpeechTimingResult =
  | { readonly status: "generated"; readonly timing: SpeechTimingFile; readonly effectiveSegments?: readonly SpeechTimingSegment[] }
  | { readonly status: "blocked"; readonly issues: readonly ProductionSpeechTimingIssue[] };

/** Current readiness of persisted production timing. */
export type ProductionSpeechTimingReadinessResult =
  | { readonly status: "ready"; readonly timing: SpeechTimingFile; readonly effectiveSegments?: readonly SpeechTimingSegment[]; readonly issues: readonly [] }
  | { readonly status: "stale"; readonly timing: SpeechTimingFile; readonly issues: readonly ProductionSpeechTimingIssue[] }
  | { readonly status: "blocked"; readonly issues: readonly ProductionSpeechTimingIssue[] };

/** Public production timing orchestration boundary. */
export interface ProductionSpeechTimingService {
  /** Generate and persist timing from every current verified narration segment. */
  generate(input: ProductionSpeechTimingInput): Promise<GenerateProductionSpeechTimingResult>;
  /** Read timing readiness after checking every current audio content hash. */
  readiness(input: ProductionSpeechTimingInput): Promise<ProductionSpeechTimingReadinessResult>;
}

/** Dependencies accepted by production timing orchestration. */
export interface ProductionSpeechTimingServiceDependencies {
  /** Supplies deterministic timestamps for persisted timing. */
  readonly now: () => string;
  /** Reads current narration state. */
  readonly narrationReader: ProductionTimingNarrationReader;
  /** Hashes current verified audio content. */
  readonly audioHasher: ProductionTimingAudioHasher;
  /** Resolves portable audio references without persisting machine paths. */
  readonly audioResolver?: ProductionTimingAudioResolver;
  /** Aligns verified audio through an injected production boundary. */
  readonly alignment: SpeechTimingAdapter;
  /** Reads and atomically writes active timing. */
  readonly timingStore: ProductionSpeechTimingStore;
  /** Portable pinned engine identity persisted with timing. */
  readonly provenance: SpeechTimingEngineProvenance;
}

/**
 * Creates production timing orchestration with no constructed dependencies.
 *
 * @param dependencies - Narration, hashing, alignment, persistence, and clock boundaries.
 * @returns Service for timing generation and freshness reads.
 */
export function createProductionSpeechTimingService(dependencies: ProductionSpeechTimingServiceDependencies): ProductionSpeechTimingService {
  return {
    async generate(input) {
      const narration = await dependencies.narrationReader.readCurrent(input);
      const eligible = eligibleSegments(narration);
      if (eligible.status === "blocked") return eligible;

      if (input.alignmentMode === "reuse-current") {
        const cached = await dependencies.timingStore.readCurrent(input);
        if (!cached) return { status: "blocked", issues: [{ code: "missing-timing", message: "Cached caption refresh requires current raw alignment; generate source timing first." }] };
        const currentAudioHashes = Object.fromEntries(await Promise.all(eligible.segments.map(async s => [s.segmentId,
          await dependencies.audioHasher.hash({ projectId: input.projectId, audioArtifactRef: s.media.artifactRef })])));
        const validation = validateSpeechTiming(cached, { currentAudioHashes });
        if (!validation.valid) return { status: "blocked", issues: validation.issues };
        const result = reconcileScriptSpeechTiming({ timing: cached, approvedSegments: eligible.segments });
        if (result.status === "blocked") return reconciliationBlocked(result.issues);
        await dependencies.timingStore.writeCurrent(result.timing);
        return { status: "generated", timing: result.timing, ...(result.timing.reconciliation ? { effectiveSegments: result.segments } : {}) };
      }
      const segments = [];
      for (const segment of eligible.segments) {
        const inputAudioHash = await dependencies.audioHasher.hash({ projectId: input.projectId, audioArtifactRef: segment.media.artifactRef });
        const audioFile = dependencies.audioResolver === undefined
          ? segment.media.artifactRef
          : await dependencies.audioResolver.resolve({ projectId: input.projectId, audioArtifactRef: segment.media.artifactRef });
        const alignmentInput: SpeechAlignmentInput = {
          segmentId: segment.segmentId,
          audioFile,
          audioArtifactRef: segment.media.artifactRef,
          inputAudioHash,
          durationSeconds: segment.media.durationSeconds,
          approvedText: segment.text
        };
        const aligned = await dependencies.alignment.align(alignmentInput);
        if (aligned.status === "failed") {
          return { status: "blocked", issues: [{ code: "alignment-failed", segmentId: segment.segmentId, message: aligned.issue.message }] };
        }
        segments.push(aligned.segment);
      }
      const timestamp = dependencies.now();
      const timing: SpeechTimingFile = {
        schemaVersion: speechTimingSchemaVersion,
        projectId: input.projectId,
        segments,
        provenance: dependencies.provenance,
        createdAt: timestamp,
        updatedAt: timestamp
      };
      const result = reconcileScriptSpeechTiming({ timing, approvedSegments: eligible.segments });
      if (result.status === "blocked") return reconciliationBlocked(result.issues);
      await dependencies.timingStore.writeCurrent(result.timing);
      return { status: "generated", timing: result.timing, ...(result.timing.reconciliation ? { effectiveSegments: result.segments } : {}) };
    },

    readiness: (input) => readProductionSpeechTiming(dependencies, input)
  };
}

/** Provider-free production timing reads using the same freshness validation as generation service. */
export function createProductionSpeechTimingReader(dependencies: {
  readonly narrationReader: ProductionTimingNarrationReader;
  readonly audioHasher: ProductionTimingAudioHasher;
  readonly timingStore: Pick<ProductionSpeechTimingStore, "readCurrent">;
}): Pick<ProductionSpeechTimingService, "readiness"> {
  return { readiness: (input) => readProductionSpeechTiming(dependencies, input) };
}

async function readProductionSpeechTiming(dependencies: Parameters<typeof createProductionSpeechTimingReader>[0], input: ProductionSpeechTimingInput): Promise<ProductionSpeechTimingReadinessResult> {
      const narration = await dependencies.narrationReader.readCurrent(input);
      const eligible = eligibleSegments(narration);
      if (eligible.status === "blocked") return eligible;
      const timing = await dependencies.timingStore.readCurrent(input);
      if (timing === undefined) return { status: "blocked", issues: [{ code: "missing-timing", message: "Production speech timing has not been generated." }] };
      const currentAudioHashes: Record<string, string> = {};
      for (const segment of eligible.segments) {
        currentAudioHashes[segment.segmentId] = await dependencies.audioHasher.hash({ projectId: input.projectId, audioArtifactRef: segment.media.artifactRef });
      }
      const validation = validateSpeechTiming(timing, { currentAudioHashes });
      if (!validation.valid) return { status: "stale", timing, issues: validation.issues };
      if (timing.reconciliation !== undefined) {
        const result = resolveReconciledSpeechTiming({ timing, approvedSegments: eligible.segments });
        if (result.status === "blocked") return { status: "stale", timing, issues: result.issues.map(issue => ({ ...issue, code: "malformed-field" as const })) };
        return { status: "ready", timing, effectiveSegments: result.segments, issues: [] };
      }
      return { status: "ready", timing, issues: [] };
}

type VerifiedSegment = NarrationStateFile["segments"][number] & { readonly media: Extract<NonNullable<NarrationStateFile["segments"][number]["media"]>, { readonly kind: "verified-audio" }> };

function eligibleSegments(narration: NarrationStateFile | undefined): { readonly status: "eligible"; readonly segments: readonly VerifiedSegment[] } | { readonly status: "blocked"; readonly issues: readonly ProductionSpeechTimingIssue[] } {
  if (narration === undefined) return { status: "blocked", issues: [{ code: "missing-audio", message: "Production speech timing requires current verified narration audio." }] };
  const issues: ProductionSpeechTimingIssue[] = [];
  const segments: VerifiedSegment[] = [];
  for (const segment of narration.segments) {
    if (segment.media?.kind === "verified-audio") {
      segments.push(segment as VerifiedSegment);
      continue;
    }
    const code = segment.media?.kind === "mock-metadata" ? "mock-audio-not-renderable" : segment.media?.kind === "legacy-metadata-audio" ? "legacy-metadata-audio" : "missing-audio";
    issues.push({ code, segmentId: segment.segmentId, message: "Production speech timing requires current verified narration audio." });
  }
  return issues.length > 0 ? { status: "blocked", issues } : { status: "eligible", segments };
}

function reconciliationBlocked(issues: readonly { readonly segmentId?: string; readonly message: string }[]): GenerateProductionSpeechTimingResult {
  return { status: "blocked", issues: issues.map(issue => ({ ...issue, code: "malformed-field" as const })) };
}
