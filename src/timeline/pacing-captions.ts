/** Boundary-constrained caption formatting on the canonical production clock. No I/O. */
import {
  formatCaptionCues,
  type CaptionFormatterOptions,
} from "../narration/caption-formatter.js";
import { defaultCaptionFormatterOptions } from "../narration/caption-policy.js";
import { generateSubtitleExportBundle } from "../narration/subtitle-export-bundle.js";
import type {
  FormattedCaptionCue,
  SpeechTimingSegment,
  SpeechTimingWord,
} from "../narration/index.js";
import type { ProductionTimelineCurrentInputs } from "./timeline-input-reader.js";
import type {
  ScenePacingPlan,
  PacingCaptionMapping,
  PacingWordTiming,
  PacingUnitTiming,
} from "./scene-pacing-plan.js";
import { mapPacingSourceTime } from "./scene-pacing-planner.js";
import type { ProductionTimelineIssue } from "./index.js";
import { resolvePacingWordTiming } from "./pacing-derived-timing.js";
import { formatPacedEffectiveCaptions } from "./paced-effective-captions.js";

export interface FormatPacedCaptionsInput {
  readonly inputs: ProductionTimelineCurrentInputs;
  readonly plan: ScenePacingPlan;
  readonly options?: CaptionFormatterOptions;
}
export interface PacedCaptionCue extends FormattedCaptionCue {
  readonly sceneId: string;
  readonly sourceWordIds: readonly string[];
  readonly wordTiming?: readonly PacingWordTiming[];
  readonly unitTiming?: readonly PacingUnitTiming[];
}
export type FormatPacedCaptionsResult =
  | {
      readonly status: "formatted";
      readonly plan: ScenePacingPlan;
      readonly cues: readonly PacedCaptionCue[];
      readonly exports: {
        readonly richJson: string;
        readonly srt: string;
        readonly vtt: string;
      };
    }
  | {
      readonly status: "blocked";
      readonly issues: readonly ProductionTimelineIssue[];
    };
interface Region {
  readonly id: string;
  readonly segmentId: string;
  readonly sceneId: string;
  readonly start: number;
  readonly end: number;
  readonly segment: SpeechTimingSegment;
  readonly words: readonly (SpeechTimingWord & { readonly phraseId: string; readonly timingProvenance?: PacingWordTiming })[];
}
export function formatPacedCaptions({
  inputs,
  plan,
  options = defaultCaptionFormatterOptions,
}: FormatPacedCaptionsInput): FormatPacedCaptionsResult {
  const blocked = (
    message: string,
    segmentId?: string,
    sceneId?: string,
    cueId?: string,
  ): FormatPacedCaptionsResult => ({
    status: "blocked",
    issues: [
      {
        code: "pacing-caption-formatting-failed",
        segmentId,
        sceneId,
        field: cueId,
        message: `${message} Review caption readability or regenerate word-level source alignment for this scene; then regenerate the timeline. Previous production outputs remain available.`,
      },
    ],
  });
  const derived = resolvePacingWordTiming(inputs, plan);
  if (derived.status === "blocked") return derived;
  if (inputs.speechTiming.reconciliation?.schemaVersion === 2 || inputs.speechTiming.reconciliation?.schemaVersion === 3)
    return formatPacedEffectiveCaptions({ inputs, plan, options }, derived.words);
  const regions: Region[] = [];
  for (const source of inputs.narration.segments) {
    const timing = inputs.speechTiming.segments.find(
      (s) => s.segmentId === source.segmentId,
    );
    if (
      !timing?.phrases?.length ||
      timing.phrases.some((p) => !p.words?.length)
    )
      return blocked(
        "Paced captions require complete word timing, without invented provenance.",
        source.segmentId,
      );
    const words = timing.phrases.flatMap((phrase) =>
      phrase.words!.map((word) => {
        const provenance = derived.words.get(`${source.segmentId}\0${word.wordId}`);
        const startSeconds = mapPacingSourceTime(plan, {
          segmentId: source.segmentId, sourceSeconds: provenance?.derivedStartSeconds ?? word.startSeconds, edge: "start",
        }) ?? NaN;
        const endSeconds = mapPacingSourceTime(plan, {
          segmentId: source.segmentId, sourceSeconds: provenance?.derivedEndSeconds ?? word.endSeconds, edge: "end",
        }) ?? NaN;
        return {
        ...word,
        phraseId: phrase.phraseId,
        startSeconds, endSeconds,
        ...(provenance ? { timingProvenance: { ...provenance, productionStartSeconds: startSeconds, productionEndSeconds: endSeconds } } : {}),
      }; }),
    );
    if (
      words.some(
        (w) =>
          !Number.isFinite(w.startSeconds) || !Number.isFinite(w.endSeconds),
      )
    )
      return blocked(
        "Source word is outside the canonical map.",
        source.segmentId,
      );
    const segmentStart = mapPacingSourceTime(plan, {
      segmentId: source.segmentId,
      sourceSeconds: 0,
      edge: "start",
    })!;
    const segmentEnd = mapPacingSourceTime(plan, {
      segmentId: source.segmentId,
      sourceSeconds: source.durationSeconds,
      edge: "end",
    })!;
    const assigned = plan.sceneVisibility.flatMap((scene) =>
      words.filter(
        (w) =>
          (w.startSeconds + w.endSeconds) / 2 >= scene.startSeconds &&
          (w.startSeconds + w.endSeconds) / 2 < scene.endSeconds,
      ),
    );
    if (
      assigned.length !== words.length ||
      assigned.some((w, i) => w.wordId !== words[i].wordId)
    )
      return blocked(
        "Canonical visibility does not assign all source words exactly once.",
        source.segmentId,
      );
    for (const scene of plan.sceneVisibility) {
      const selected = words.filter(
        (w) =>
          (w.startSeconds + w.endSeconds) / 2 >= scene.startSeconds &&
          (w.startSeconds + w.endSeconds) / 2 < scene.endSeconds,
      );
      if (!selected.length) continue;
      const first = selected[0].startSeconds;
      const last = selected.at(-1)!.endSeconds;
      if (first < scene.startSeconds - 1e-7 || last > scene.endSeconds + 1e-7)
        return blocked(
          "Aligned speech crosses its canonical scene switch.",
          source.segmentId,
          scene.sceneId,
        );
      const start = Math.max(
        segmentStart,
        scene.startSeconds,
        ...[...plan.insertedSilences, ...(plan.editorialIntervals ?? [])]
          .filter((g) => g.endSeconds <= first + 1e-7)
          .map((g) => g.endSeconds),
      );
      const end = Math.min(
        segmentEnd,
        scene.endSeconds,
        ...[...plan.insertedSilences, ...(plan.editorialIntervals ?? [])]
          .filter((g) => g.startSeconds >= last - 1e-7)
          .map((g) => g.startSeconds),
      );
      const id = `pacing-region-${regions.length + 1}`;
      const phrases = timing.phrases.flatMap((p) => {
        const members = selected.filter((w) => w.phraseId === p.phraseId);
        return members.length
          ? [
              {
                ...p,
                text: members.map((w) => w.text).join(" "),
                startSeconds: members[0].startSeconds - start,
                endSeconds: members.at(-1)!.endSeconds - start,
                words: members.map((w) => ({
                  ...w,
                  startSeconds: w.startSeconds - start,
                  endSeconds: w.endSeconds - start,
                })),
              },
            ]
          : [];
      });
      regions.push({
        id,
        segmentId: source.segmentId,
        sceneId: scene.sceneId,
        start,
        end,
        words: selected,
        segment: {
          segmentId: id,
          audioArtifactRef: source.audioArtifactRef,
          inputAudioHash: source.inputAudioHash,
          durationSeconds: end - start,
          phrases,
        },
      });
    }
  }
  regions.sort((a, b) => a.start - b.start);
  const virtual: SpeechTimingSegment[] = [];
  let cursor = 0;
  for (const region of regions) {
    if (region.start < cursor - 1e-7)
      return blocked(
        "Caption allocation regions overlap.",
        region.segmentId,
        region.sceneId,
      );
    if (region.start > cursor)
      virtual.push({
        ...region.segment,
        segmentId: `padding-${region.id}`,
        durationSeconds: region.start - cursor,
        phrases: [],
      });
    virtual.push(region.segment);
    cursor = region.end;
  }
  const formatted = formatCaptionCues(virtual, {
    ...options,
    maxCharactersPerSecond: Math.min(20, options.maxCharactersPerSecond),
  });
  if (formatted.status === "failed") {
    return {
      status: "blocked",
      issues: formatted.issues.map((issue) => {
        const region = regions.find((r) => r.id === issue.segmentId);
        return {
          code: "pacing-caption-formatting-failed",
          segmentId: region?.segmentId ?? issue.segmentId,
          sceneId: region?.sceneId,
          field: issue.cueId,
          message: `${issue.message} ${issue.remediation ?? "Review narration/caption allocation and regenerate the timeline."}`,
        };
      }),
    };
  }
  const cues: PacedCaptionCue[] = [];
  const mappings: PacingCaptionMapping[] = [];
  const consumed = new Map<string, number>();
  for (const cue of formatted.cues) {
    const region = regions.find((r) => r.id === cue.segmentId)!;
    const offset = consumed.get(region.id) ?? 0;
    let count = 0;
    let text = "";
    while (offset + count < region.words.length && text !== cue.text) {
      text = [text, region.words[offset + count].text]
        .filter(Boolean)
        .join(" ");
      count++;
    }
    if (text !== cue.text)
      return blocked(
        "Formatted words lost source provenance.",
        region.segmentId,
        region.sceneId,
        cue.cueId,
      );
    const members = region.words.slice(offset, offset + count);
    consumed.set(region.id, offset + count);
    const cueId = `paced-cue-${cues.length + 1}`;
    const wordTiming = members.flatMap(w => w.timingProvenance ? [w.timingProvenance] : []);
    const startSeconds =
      Math.round((region.start + cue.startSeconds) * 1000) / 1000;
    const endSeconds =
      Math.round((region.start + cue.endSeconds) * 1000) / 1000;
    if (startSeconds < region.start - 1e-7 || endSeconds > region.end + 1e-7)
      return blocked(
        "Serialized caption escapes its safe scene/silence interval.",
        region.segmentId,
        region.sceneId,
        cueId,
      );
    cues.push({
      ...cue,
      cueId,
      segmentId: region.segmentId,
      index: cues.length + 1,
      startSeconds,
      endSeconds,
      sceneId: region.sceneId,
      sourceWordIds: members.map((w) => w.wordId),
      ...(wordTiming.length ? { wordTiming } : {}),
    });
    mappings.push({
      cueId,
      segmentId: region.segmentId,
      sceneId: region.sceneId,
      sourceWordIds: members.map((w) => w.wordId),
      sourcePhraseIds: [...new Set(members.map((w) => w.phraseId))],
      startSeconds,
      endSeconds,
      ...(wordTiming.length ? { wordTiming } : {}),
    });
  }
  if (regions.some((r) => consumed.get(r.id) !== r.words.length))
    return blocked("Caption allocation omitted source words.");
  const total = plan.sourceRanges.at(-1)?.productionEndSeconds ?? 0;
  const exports = generateSubtitleExportBundle(cues, {
    totalAudioDurationSeconds: total,
  });
  if (exports.status === "failed")
    return blocked(
      exports.issues[0].message,
      cues.find((c) => c.cueId === exports.issues[0].cueId)?.segmentId,
      mappings.find((c) => c.cueId === exports.issues[0].cueId)?.sceneId,
      exports.issues[0].cueId,
    );
  return {
    status: "formatted",
    plan: { ...plan, captionMappings: mappings },
    cues,
    exports: inputs.speechTiming.reconciliation || plan.acousticEvidence ? { ...exports,
      richJson: `${JSON.stringify({ ...JSON.parse(exports.richJson),
        ...(inputs.speechTiming.reconciliation ? { reconciliation: inputs.speechTiming.reconciliation } : {}),
        ...(plan.acousticEvidence ? { acousticEvidence: { schemaVersion: plan.acousticEvidence.schemaVersion, algorithmVersion: plan.acousticEvidence.algorithmVersion,
          evidenceHash: plan.acousticEvidence.evidenceHash, bindingHash: plan.acousticEvidence.bindingHash } } : {}),
      }, null, 2)}\n` } : exports,
  };
}
