/**
 * Owns deterministic proportional allocation of measured narration audio to
 * storyboard scenes plus explicit non-speech insertion. It does not read
 * inputs, validate complete coverage, persist timelines, or choose transitions.
 */
import type { ProductionTimelineCurrentInputs } from "./timeline-input-reader.js";
import type {
  ProductionTimelineIssue,
  ProductionTimelinePauseSpan,
  ProductionTimelineSpan,
  ProductionTimelineSpokenSpan,
  ProductionTimelineTransitionSpan
} from "./index.js";

export type ProductionTimelineNonSpeechInput =
  | (Omit<ProductionTimelinePauseSpan, "startSeconds" | "endSeconds"> & {
      readonly durationSeconds: number;
      readonly afterSceneId?: string;
    })
  | (Omit<ProductionTimelineTransitionSpan, "startSeconds" | "endSeconds"> & {
      readonly durationSeconds: number;
      readonly afterSceneId?: string;
    });

export interface AllocateProductionTimelineInput {
  readonly inputs: ProductionTimelineCurrentInputs;
  readonly nonSpeech: readonly ProductionTimelineNonSpeechInput[];
  /** Decimal precision used for cumulative boundary rounding. */
  readonly precision: number;
}

export type AllocateProductionTimelineResult =
  | {
      readonly status: "allocated";
      readonly spans: readonly ProductionTimelineSpan[];
      readonly spokenDurationSeconds: number;
      readonly nonSpeechDurationSeconds: number;
      readonly totalDurationSeconds: number;
    }
  | { readonly status: "blocked"; readonly issues: readonly ProductionTimelineIssue[] };

type SpanDraft =
  | (Omit<ProductionTimelineSpokenSpan, "startSeconds" | "endSeconds"> & { readonly durationSeconds: number })
  | ProductionTimelineNonSpeechInput;

/** Allocates a gap-free canonical sequence from measured audio and positive editorial weights. */
export function allocateProductionTimelineSpans(input: AllocateProductionTimelineInput): AllocateProductionTimelineResult {
  const issues: ProductionTimelineIssue[] = [];
  if (!Number.isInteger(input.precision) || input.precision < 0 || input.precision > 6) {
    return { status: "blocked", issues: [{ code: "malformed-field", field: "precision", message: "precision must be an integer from 0 through 6" }] };
  }
  const round = (value: number) => Number(value.toFixed(input.precision));
  const drafts: SpanDraft[] = [];
  const narrationBySection = new Map(input.inputs.narration.segments.map((segment) => [segment.scriptSectionId, segment]));
  const orderedScenes = [...input.inputs.editorial.storyboardScenes].sort((left, right) => left.order - right.order);

  for (const section of input.inputs.editorial.scriptSections) {
    if (section.text.trim().length === 0) continue;
    const narration = narrationBySection.get(section.kind);
    if (narration === undefined) {
      issues.push({ code: "missing-narration", scriptSectionId: section.kind, message: `script section ${section.kind} has no verified narration segment` });
      continue;
    }
    const scenes = orderedScenes.filter((scene) => scene.scriptSectionIds.includes(section.kind));
    if (scenes.length === 0) {
      issues.push({ code: "ambiguous-storyboard-linkage", scriptSectionId: section.kind, message: `script section ${section.kind} has no linked storyboard scene` });
      continue;
    }
    const weightedScenes = scenes.map((scene) => ({ scene, weight: scene.endSeconds - scene.startSeconds }));
    for (const { scene, weight } of weightedScenes) {
      if (!Number.isFinite(weight) || weight <= 0) {
        issues.push({
          code: "ambiguous-storyboard-linkage",
          sceneId: scene.sceneId,
          scriptSectionId: section.kind,
          message: "storyboard allocation weights must be finite and positive"
        });
      }
    }
    if (weightedScenes.some(({ weight }) => !Number.isFinite(weight) || weight <= 0)) continue;

    const totalWeight = weightedScenes.reduce((sum, candidate) => sum + candidate.weight, 0);
    const roundedDuration = round(narration.durationSeconds);
    let cumulativeWeight = 0;
    let localStart = 0;
    weightedScenes.forEach(({ scene, weight }, index) => {
      cumulativeWeight += weight;
      const localEnd = index === weightedScenes.length - 1 ? roundedDuration : round((roundedDuration * cumulativeWeight) / totalWeight);
      const cueIds = input.inputs.captions.cues
        .filter((cue) => cue.segmentId === narration.segmentId)
        .filter((cue) => {
          const midpoint = (cue.startSeconds + cue.endSeconds) / 2;
          return midpoint >= localStart && (index === weightedScenes.length - 1 ? midpoint <= localEnd : midpoint < localEnd);
        })
        .map((cue) => cue.cueId);
      drafts.push({
        kind: "spoken",
        spanId: `spoken-${section.kind}-${scene.sceneId}`,
        durationSeconds: round(localEnd - localStart),
        sceneId: scene.sceneId,
        scriptSectionId: section.kind,
        segmentId: narration.segmentId,
        audioArtifactRef: narration.audioArtifactRef,
        inputAudioHash: narration.inputAudioHash,
        cueIds
      });
      localStart = localEnd;
    });
  }

  const sceneIds = new Set(orderedScenes.map((scene) => scene.sceneId));
  for (const span of input.nonSpeech) {
    if (!Number.isFinite(span.durationSeconds) || span.durationSeconds <= 0) {
      issues.push({ code: "invalid-span-order", spanId: span.spanId, message: "explicit non-speech duration must be finite and positive" });
    }
    if (span.afterSceneId !== undefined && !sceneIds.has(span.afterSceneId)) {
      issues.push({ code: "ambiguous-storyboard-linkage", sceneId: span.afterSceneId, spanId: span.spanId, message: "non-speech insertion references an unknown scene" });
    }
  }
  if (issues.length > 0) return { status: "blocked", issues };

  const byScene = new Map<string, ProductionTimelineNonSpeechInput[]>();
  const trailing: ProductionTimelineNonSpeechInput[] = [];
  for (const span of input.nonSpeech) {
    if (span.afterSceneId === undefined) trailing.push(span);
    else byScene.set(span.afterSceneId, [...(byScene.get(span.afterSceneId) ?? []), span]);
  }
  const lastSpokenIndexByScene = new Map<string, number>();
  drafts.forEach((draft, index) => {
    if (draft.kind === "spoken") lastSpokenIndexByScene.set(draft.sceneId, index);
  });
  const orderedDrafts = drafts.flatMap((draft, index) => {
    if (draft.kind !== "spoken" || lastSpokenIndexByScene.get(draft.sceneId) !== index) return [draft];
    return [draft, ...(byScene.get(draft.sceneId) ?? [])];
  });
  orderedDrafts.push(...trailing);

  let cursor = 0;
  const spans: ProductionTimelineSpan[] = orderedDrafts.map((draft) => {
    const startSeconds = cursor;
    const endSeconds = round(cursor + draft.durationSeconds);
    cursor = endSeconds;
    if (draft.kind === "spoken") {
      const { durationSeconds: _duration, ...span } = draft;
      return { ...span, startSeconds, endSeconds };
    }
    const { durationSeconds: _duration, afterSceneId: _afterSceneId, ...span } = draft;
    return { ...span, startSeconds, endSeconds } as ProductionTimelinePauseSpan | ProductionTimelineTransitionSpan;
  });
  const spokenDurationSeconds = round(input.inputs.narration.segments.reduce((sum, segment) => sum + segment.durationSeconds, 0));
  const nonSpeechDurationSeconds = round(input.nonSpeech.reduce((sum, span) => sum + span.durationSeconds, 0));
  return {
    status: "allocated",
    spans,
    spokenDurationSeconds,
    nonSpeechDurationSeconds,
    totalDurationSeconds: round(spokenDurationSeconds + nonSpeechDurationSeconds)
  };
}
