import { createPacingFixture } from "../29_add-natural-scene-pauses/fixtures/pacing-fixtures.js";
import { reconcileScriptSpeechTiming } from "../../src/narration/script-word-reconciliation.js";
import { measuredTiming } from "./fixtures.js";
import type { ProductionTimelineCurrentInputs } from "../../src/timeline/timeline-input-reader.js";

export function spanTimelineFixture(approved = "Two people pass him by, but a Samaritan stops.", observed = "Two people pass him by to Samaritan stops.", inputAudioHash?: string) {
  const second = "We remember someone who cannot repay it in that moment.";
  const text = `${approved} ${second}`;
  const measured = measuredTiming(`${observed} ${second}`);
  const raw = { ...measured, segments: measured.segments.map(s => ({ ...s, inputAudioHash: inputAudioHash ?? s.inputAudioHash })) };
  const resolved = reconcileScriptSpeechTiming({ timing: raw, approvedSegments: [{ segmentId: "s", text }] });
  if (resolved.status !== "resolved" || !resolved.effectiveSegments) throw new Error(JSON.stringify(resolved));
  const base = createPacingFixture().inputs;
  const source = raw.segments[0];
  const inputs: ProductionTimelineCurrentInputs = {
    ...base,
    editorial: { ...base.editorial, scriptSections: [{ kind: "context", text, claimIds: [] }],
      storyboardScenes: base.editorial.storyboardScenes.map((scene, i) => ({ ...scene, narration: i ? second : approved })) },
    narration: { ...base.narration, segments: [{ ...source, text, scriptSectionId: "context", sampleRate: 1000, channels: 1 }] },
    speechTiming: { ...base.speechTiming, reconciliation: resolved.timing.reconciliation,
      effectiveCaptionSegments: structuredClone(resolved.effectiveSegments), segments: raw.segments },
  };
  return { inputs, raw, resolved, approved, second };
}
