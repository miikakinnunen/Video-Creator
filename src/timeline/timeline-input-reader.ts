import { traceInspection } from "../diagnostics/read-inspection.js";
/**
 * Composes current production-timeline inputs from injected domain readers.
 * It owns deterministic blocker aggregation, not upstream file layouts,
 * approval persistence, media inspection, caption formatting, or startup DI.
 */
import type { ScriptSection, ScriptSectionKind, StoryboardScene } from "../artifacts/index.js";
import type { SpeechTimingPhrase } from "../narration/index.js";
import type {
  ProductionTimelineApprovalIdentity,
  ProductionTimelineArtifactIdentity,
  ProductionTimelineCaptionIdentity,
  ProductionTimelineIssue
} from "./index.js";
import { productionTimelineIssueCodes } from "./index.js";
import type { NumericSpeechCurrentReader } from "../narration/numeric-speech-current.js";

export interface ProductionTimelineProjectInput {
  readonly projectId: string;
}

export interface ProductionTimelineEditorialInput {
  readonly scriptApproval: ProductionTimelineApprovalIdentity & { readonly stage: "script" };
  readonly storyboardApproval: ProductionTimelineApprovalIdentity & { readonly stage: "storyboard" };
  readonly scriptSections: readonly ScriptSection[];
  readonly storyboardScenes: readonly StoryboardScene[];
}

export interface ProductionTimelineNarrationSegmentInput {
  readonly speechPlan?: import("../narration/numeric-speech-current.js").NumericAudioSpeechPlan;
  readonly segmentId: string;
  /** Explicit approved script identity; callers must not infer it from segmentId formatting. */
  readonly scriptSectionId: ScriptSectionKind;
  readonly text: string;
  readonly audioArtifactRef: string;
  readonly inputAudioHash: string;
  readonly durationSeconds: number;
  /** Optional on legacy readers; pacing requires verified sample-format metadata. */
  readonly sampleRate?: number;
  readonly channels?: number;
}

export interface ProductionTimelineNarrationInput {
  readonly identity: ProductionTimelineArtifactIdentity;
  readonly segments: readonly ProductionTimelineNarrationSegmentInput[];
}

export interface ProductionTimelineTimingSegmentInput {
  readonly segmentId: string;
  readonly durationSeconds: number;
  readonly inputAudioHash?: string;
  /** Preserve full source-clock alignment; absence is legacy metadata, not safe timing. */
  readonly phrases?: readonly SpeechTimingPhrase[];
}

export interface ProductionTimelineSpeechTimingInput {
  /** Original measured binding evidence, separate from effective caption words
   * and sample-clock playback durations. Source adapters validate ownership. */
  readonly originalEvidence?: import("./original-speech-evidence.js").OriginalSpeechEvidence;
  readonly reconciliation?: import("../narration/index.js").SpeechTimingReconciliation;
  /** Validated by the source timing reader; raw phrases remain measurement authority. */
  readonly effectiveCaptionSegments?: readonly import("../narration/index.js").EffectiveCaptionSegment[];
  readonly identity: ProductionTimelineArtifactIdentity;
  readonly segments: readonly ProductionTimelineTimingSegmentInput[];
}

export interface ProductionTimelineCaptionCueInput {
  readonly cueId: string;
  readonly segmentId: string;
  readonly startSeconds: number;
  readonly endSeconds: number;
}

export interface ProductionTimelineCaptionsInput {
  readonly identity: ProductionTimelineCaptionIdentity;
  readonly cues: readonly ProductionTimelineCaptionCueInput[];
}

export interface ProductionTimelineCurrentInputs {
  readonly editorial: ProductionTimelineEditorialInput;
  readonly narration: ProductionTimelineNarrationInput;
  readonly speechTiming: ProductionTimelineSpeechTimingInput;
  readonly captions: ProductionTimelineCaptionsInput;
  /** Normalized source-bound authorities supplied by numeric provenance readers.
   * No pending new-synthesis intent or client-supplied reference text belongs here. */
  readonly numericSpeechAuthorities?: Readonly<Record<string, readonly import("./numeric-acoustic-references.js").NumericAcousticAuthority[]>>;
  readonly numericSpeechCandidateEvidence?: Readonly<Record<string, readonly import("./numeric-candidate-policy.js").NumericCandidateEvidence[]>>;
}

export type ProductionTimelineUpstreamReadResult<T> =
  | { readonly status: "current"; readonly value: T }
  | { readonly status: "blocked"; readonly issues: readonly ProductionTimelineIssue[] };

export interface ProductionTimelineUpstreamReader<T> {
  readCurrent(input: ProductionTimelineProjectInput): Promise<ProductionTimelineUpstreamReadResult<T>>;
}

export interface ProductionTimelineInputReaderDependencies {
  readonly numericSpeechReader?: NumericSpeechCurrentReader;
  readonly editorial: ProductionTimelineUpstreamReader<ProductionTimelineEditorialInput>;
  readonly narration: ProductionTimelineUpstreamReader<ProductionTimelineNarrationInput>;
  readonly speechTiming: ProductionTimelineUpstreamReader<ProductionTimelineSpeechTimingInput>;
  readonly captions: ProductionTimelineUpstreamReader<ProductionTimelineCaptionsInput>;
}

export type ReadProductionTimelineInputsResult =
  | { readonly status: "ready"; readonly value: ProductionTimelineCurrentInputs }
  | { readonly status: "blocked"; readonly issues: readonly ProductionTimelineIssue[] };

export interface ProductionTimelineInputReader {
  read(input: ProductionTimelineProjectInput): Promise<ReadProductionTimelineInputsResult>;
}

/** Creates deterministic layout-free input composition over injected readers. */
export function createProductionTimelineInputReader(
  dependencies: ProductionTimelineInputReaderDependencies
): ProductionTimelineInputReader {
  return {
    async read(input) {
      // A failed branch must not return while sibling source/media readers still
      // own files. Preserve parallel preparation, then surface the first error.
      const settled = await Promise.allSettled([
        traceInspection("timeline-inputs.editorial.readCurrent", async () => dependencies.editorial.readCurrent(input)),
        traceInspection("timeline-inputs.narration.readCurrent", async () => dependencies.narration.readCurrent(input)),
        traceInspection("timeline-inputs.speechTiming.readCurrent", async () => dependencies.speechTiming.readCurrent(input)),
        traceInspection("timeline-inputs.captions.readCurrent", async () => dependencies.captions.readCurrent(input)),
        traceInspection("timeline-inputs.numericSpeechReader?.readCurrent", async () => dependencies.numericSpeechReader?.readCurrent(input))
      ]);
      for (const result of settled) if (result.status === "rejected") throw result.reason;
      const [editorial, narration, speechTiming, captions, numeric] = settled.map(result => (result as PromiseFulfilledResult<unknown>).value) as [
        ProductionTimelineUpstreamReadResult<ProductionTimelineEditorialInput>, ProductionTimelineUpstreamReadResult<ProductionTimelineNarrationInput>,
        ProductionTimelineUpstreamReadResult<ProductionTimelineSpeechTimingInput>, ProductionTimelineUpstreamReadResult<ProductionTimelineCaptionsInput>,
        Awaited<ReturnType<NumericSpeechCurrentReader["readCurrent"]>> | undefined
      ];
      const results = [editorial, narration, speechTiming, captions] as const;
      const issues = results.flatMap((result) => (result.status === "blocked" ? result.issues : []));
      if (numeric?.status === "blocked") issues.push(...numeric.issues.map(i => ({ ...i,
        code: productionTimelineIssueCodes.find(c => c === i.code) ?? "input-hash-mismatch" as const })));
      if (issues.length > 0) return { status: "blocked", issues };
      if (editorial.status !== "current" || narration.status !== "current" || speechTiming.status !== "current" || captions.status !== "current") {
        return { status: "blocked", issues: [] };
      }
      return {
        status: "ready",
        value: {
          editorial: editorial.value,
          narration: narration.value,
          speechTiming: speechTiming.value,
          captions: captions.value,
          ...(numeric?.status === "ready" ? { numericSpeechAuthorities: numeric.snapshot.authorities,
            numericSpeechCandidateEvidence: numeric.snapshot.candidateEvidence } : {})
        }
      };
    }
  };
}
