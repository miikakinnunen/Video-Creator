/** Versioned handoff from planning to immutable media/caption publication. All ranges are half-open. */
import type { ProductionTimelineNonSpeechInput } from "./timeline-allocation.js";
import type { ScenePacingPolicy } from "./scene-pacing-policy.js";
import type { AcousticBoundaryDecision, SceneSpeechEdgeEvidence } from "./scene-acoustic-boundaries.js";
import type {
  ProductionTimelineCaptionIdentity,
  ProductionTimelineInputIdentities,
} from "./index.js";

export const scenePacingPlanSchemaVersion = 3;

/** Frames count all channels together. Source sample frames are never trimmed or resampled. */
export interface PacingSourceRange {
  readonly rangeId: string;
  readonly segmentId: string;
  readonly sourceAudioArtifactRef: string;
  readonly sourceAudioHash: string;
  readonly sampleRate: number;
  readonly channels: number;
  readonly sourceStartFrame: number;
  readonly sourceEndFrame: number;
  readonly productionStartSeconds: number;
  readonly productionEndSeconds: number;
  /** Assigned only after materialization/probing. Plans alone do not prove playable bytes. */
  readonly derivedMedia?: {
    readonly artifactRef: string;
    readonly hash: string;
    readonly frameCount: number;
  };
}

export interface PacingInsertedSilence {
  readonly silenceId: string;
  readonly afterRangeId: string;
  readonly sampleRate: number;
  readonly channels: number;
  readonly frameCount: number;
  readonly startSeconds: number;
  readonly endSeconds: number;
}

export interface PacingSceneVisibility {
  readonly sceneId: string;
  readonly startSeconds: number;
  readonly endSeconds: number;
}

export interface PacingBoundaryDecision {
  readonly outgoingSceneId: string;
  readonly incomingSceneId: string;
  readonly outgoingSegmentId: string;
  readonly incomingSegmentId: string;
  readonly outgoingPhraseId: string;
  readonly incomingPhraseId: string;
  /** Optional word identities when only complete-phrase alignment is available. */
  readonly outgoingWordId?: string;
  readonly incomingWordId?: string;
  readonly sourceSpeechEndSeconds: number;
  readonly sourceNextSpeechSeconds: number;
  /** Separate verified source-clock endpoints; original recognition above stays immutable. */
  readonly derivedSourceSpeechEndSeconds?: number;
  readonly derivedSourceNextSpeechSeconds?: number;
  readonly acousticDecision?: AcousticBoundaryDecision;
  readonly existingSilenceSeconds: number;
  readonly insertedSilenceId?: string;
  readonly productionSpeechEndSeconds: number;
  readonly productionNextSpeechSeconds: number;
  readonly visualSwitchSeconds: number;
  /** Exact detector settings and selected local source insertion point, populated by PCM planning. */
  readonly quietEvidence: {
    readonly maximumAbsoluteAmplitude: number;
    readonly minimumQuietFrames: number;
    readonly wordGuardFrames: number;
    readonly segmentId: string;
    readonly insertionFrame: number;
  };
}

export interface PacingCaptionMapping {
  readonly cueId: string;
  readonly segmentId: string;
  readonly sourceWordIds: readonly string[];
  readonly sourcePhraseIds: readonly string[];
  readonly sceneId: string;
  readonly startSeconds: number;
  readonly endSeconds: number;
  readonly wordTiming?: readonly PacingWordTiming[];
  readonly unitIds?: readonly string[];
  readonly replacementSpanIds?: readonly string[];
  readonly unitTiming?: readonly PacingUnitTiming[];
}

/** Whole-unit source support and canonical mapped clock, never internal word measurements. */
export interface PacingUnitTiming {
  readonly unitId: string;
  readonly kind: "measured-word" | "replacement-span";
  readonly sourceWordIds: readonly string[];
  readonly originalStartSeconds: number;
  readonly originalEndSeconds: number;
  readonly derivedStartSeconds: number;
  readonly derivedEndSeconds: number;
  readonly productionStartSeconds: number;
  readonly productionEndSeconds: number;
}

/** Original and derived fields use the immutable segment-local source clock;
 * production fields use the canonical playback clock. Display slack is separate. */
export interface PacingWordTiming {
  readonly wordId: string;
  readonly phraseId: string;
  readonly originalStartSeconds: number;
  readonly originalEndSeconds: number;
  readonly derivedStartSeconds: number;
  readonly derivedEndSeconds: number;
  readonly productionStartSeconds: number;
  readonly productionEndSeconds: number;
  readonly evidenceHash?: string;
}

/** Full editorial duration plus canonical placement, separate from policy top-ups.
 * afterRangeId binds the insertion to a verified source split (or final range).
 */
export type PacingEditorialInterval = ProductionTimelineNonSpeechInput & {
  readonly afterRangeId: string;
  readonly startSeconds: number;
  readonly endSeconds: number;
};

export interface LegacyScenePacingPlan {
  readonly schemaVersion: 1 | 2 | typeof scenePacingPlanSchemaVersion;
  /** Required on schema 3. Current numeric policy/plan/choice/original ownership
   * identity, independent of pause settings and frozen package snapshots. */
  readonly numericAuthorityHash?: string;
  readonly acousticEvidence?: SceneSpeechEdgeEvidence;
  readonly policy: ScenePacingPolicy;
  readonly policyHash: string;
  /** Immutable source identities; inputs.captions on the timeline binds production outputs. */
  readonly sourceInputs: ProductionTimelineInputIdentities;
  readonly sourceRanges: readonly PacingSourceRange[];
  readonly editorialIntervals?: readonly PacingEditorialInterval[];
  readonly insertedSilences: readonly PacingInsertedSilence[];
  readonly boundaries: readonly PacingBoundaryDecision[];
  readonly sceneVisibility: readonly PacingSceneVisibility[];
  /** Unset until coordinated successor publication, owned by Phase 2. */
  readonly productionCaptions?: ProductionTimelineCaptionIdentity;
  readonly captionMappings: readonly PacingCaptionMapping[];
}

export type ScenePacingPlan = LegacyScenePacingPlan | import("./review-aware-pacing-contract.js").ReviewAwareScenePacingPlan;
