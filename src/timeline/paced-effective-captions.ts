/** Maps indivisible effective units, then uses the shared caption allocator.
 * This layer owns clock/scene constraints; it never creates word measurements. */
import { formatCaptionCues } from "../narration/caption-formatter.js";
import { generateSubtitleExportBundle } from "../narration/subtitle-export-bundle.js";
import { defaultCaptionFormatterOptions } from "../narration/caption-policy.js";
import type { EffectiveCaptionSegment, EffectiveCaptionUnit } from "../narration/index.js";
import type { FormatPacedCaptionsInput, FormatPacedCaptionsResult, PacedCaptionCue } from "./pacing-captions.js";
import type { DerivedPacingWordTiming } from "./pacing-derived-timing.js";
import type { PacingCaptionMapping, PacingUnitTiming } from "./scene-pacing-plan.js";
import { effectiveCaptionSupport } from "./effective-caption-support.js";
import { mapPacingSourceTime } from "./scene-pacing-planner.js";
import { mapEffectiveUnitTiming } from "./paced-unit-timing.js";

type MappedUnit = { unit: EffectiveCaptionUnit; timing: PacingUnitTiming };
type Region = { id: string; segmentId: string; sceneId: string; start: number; end: number; members: MappedUnit[] };

export function formatPacedEffectiveCaptions({ inputs, plan, options }: FormatPacedCaptionsInput,
  derived: ReadonlyMap<string, DerivedPacingWordTiming>): FormatPacedCaptionsResult {
  const fail = (message: string, segmentId?: string, sceneId?: string): FormatPacedCaptionsResult => ({ status: "blocked", issues: [{
    code: "pacing-caption-formatting-failed", segmentId, sceneId,
    message: `${message} Review the whole replacement support and scene/caption constraints, then regenerate the timeline. Previous outputs remain available.` }], });
  const regions: Region[] = [];
  for (const source of inputs.narration.segments) {
    let effective;
    try { effective = effectiveCaptionSupport(inputs, source.segmentId); }
    catch (error) { return fail((error as Error).message, source.segmentId); }
    if (!effective) return fail("Missing effective caption support.", source.segmentId);
    const mapped = effective.units.map(unit => ({ unit, timing: mapEffectiveUnitTiming(source.segmentId, unit, plan, derived) }));
    for (const member of mapped) {
      const t = member.timing;
      if (!Number.isFinite(t.productionStartSeconds + t.productionEndSeconds) || t.productionEndSeconds <= t.productionStartSeconds
        || Math.abs((t.productionEndSeconds - t.productionStartSeconds) - (t.derivedEndSeconds - t.derivedStartSeconds)) > 1e-7)
        return fail(`Indivisible unit ${member.unit.unitId} crosses a source split or leaves the canonical map.`, source.segmentId);
    }
    const assigned = new Set<string>();
    for (const scene of plan.sceneVisibility) {
      const members = mapped.filter(m => (m.timing.productionStartSeconds + m.timing.productionEndSeconds) / 2 >= scene.startSeconds
        && (m.timing.productionStartSeconds + m.timing.productionEndSeconds) / 2 < scene.endSeconds);
      if (!members.length) continue;
      const first = members[0].timing.productionStartSeconds, last = members.at(-1)!.timing.productionEndSeconds;
      if (first < scene.startSeconds - 1e-7 || last > scene.endSeconds + 1e-7)
        return fail("Whole effective support crosses its canonical scene switch.", source.segmentId, scene.sceneId);
      const gaps = [...plan.insertedSilences, ...(plan.editorialIntervals ?? [])];
      const start = Math.max(scene.startSeconds, mapPacingSourceTime(plan, { segmentId: source.segmentId, sourceSeconds: 0, edge: "start" })!,
        ...gaps.filter(g => g.endSeconds <= first + 1e-7).map(g => g.endSeconds));
      const end = Math.min(scene.endSeconds, mapPacingSourceTime(plan, { segmentId: source.segmentId, sourceSeconds: source.durationSeconds, edge: "end" })!,
        ...gaps.filter(g => g.startSeconds >= last - 1e-7).map(g => g.startSeconds));
      if (gaps.some(g => first < g.endSeconds && last > g.startSeconds)) return fail("Effective support crosses inserted silence.", source.segmentId, scene.sceneId);
      for (const member of members) {
        if (assigned.has(member.unit.unitId)) return fail("Effective unit assigned to more than one scene.", source.segmentId);
        assigned.add(member.unit.unitId);
      }
      regions.push({ id: `pacing-region-${regions.length + 1}`, segmentId: source.segmentId, sceneId: scene.sceneId, start, end, members });
    }
    if (assigned.size !== mapped.length) return fail("Canonical visibility does not assign every effective unit once.", source.segmentId);
  }
  regions.sort((a, b) => a.start - b.start);
  const virtual: EffectiveCaptionSegment[] = [];
  let cursor = 0;
  for (const region of regions) {
    if (region.start < cursor - 1e-7) return fail("Caption regions overlap.", region.segmentId, region.sceneId);
    if (region.start > cursor) virtual.push({ segmentId: `padding-${region.id}`, durationSeconds: region.start - cursor, units: [] });
    virtual.push({ segmentId: region.id, durationSeconds: region.end - region.start,
      units: region.members.map(({ unit, timing }) => ({ ...unit, segmentId: region.id,
        startSeconds: timing.productionStartSeconds - region.start, endSeconds: timing.productionEndSeconds - region.start })) });
    cursor = region.end;
  }
  const formatted = formatCaptionCues(virtual, { ...defaultCaptionFormatterOptions, ...options, maxCharactersPerSecond: Math.min(20, options?.maxCharactersPerSecond ?? 20) });
  if (formatted.status === "failed") {
    const issue = formatted.issues[0], region = regions.find(r => r.id === issue.segmentId);
    return fail(issue.message, region?.segmentId ?? issue.segmentId, region?.sceneId);
  }
  const cues: PacedCaptionCue[] = [], mappings: PacingCaptionMapping[] = [];
  for (const cue of formatted.cues) {
    const region = regions.find(r => r.id === cue.segmentId)!;
    const members = region.members.filter(m => cue.unitIds?.includes(m.unit.unitId));
    if (members.length !== cue.unitIds?.length) return fail("Caption lost effective-unit provenance.", region.segmentId, region.sceneId);
    const startSeconds = Math.round((region.start + cue.startSeconds) * 1000) / 1000;
    const endSeconds = Math.round((region.start + cue.endSeconds) * 1000) / 1000;
    if (startSeconds < region.start - 1e-7 || endSeconds > region.end + 1e-7)
      return fail("Serialized caption escapes its scene/silence interval.", region.segmentId, region.sceneId);
    const sourceWordIds = members.flatMap(m => m.unit.sourceWordIds);
    const sourcePhraseIds = [...new Set(members.flatMap(m => m.unit.sourcePhraseIds))];
    const unitTiming = members.map(m => m.timing);
    const wordTiming = members.flatMap(({ unit, timing }) => {
      if (unit.kind !== "measured-word" || unit.sourceWordIds.length !== 1) return [];
      const original = derived.get(`${region.segmentId}\0${unit.sourceWordIds[0]}`);
      return original ? [{ ...original, productionStartSeconds: timing.productionStartSeconds, productionEndSeconds: timing.productionEndSeconds }] : [];
    });
    const cueId = `paced-cue-${cues.length + 1}`;
    cues.push({ ...cue, cueId, index: cues.length + 1, segmentId: region.segmentId, sceneId: region.sceneId,
      startSeconds, endSeconds, sourceWordIds, unitTiming, ...(wordTiming.length ? { wordTiming } : {}) });
    mappings.push({ cueId, segmentId: region.segmentId, sceneId: region.sceneId, startSeconds, endSeconds,
      sourceWordIds, sourcePhraseIds, unitIds: cue.unitIds, replacementSpanIds: cue.replacementSpanIds, unitTiming, ...(wordTiming.length ? { wordTiming } : {}) });
  }
  if (mappings.flatMap(c => c.unitIds ?? []).join("\0") !== regions.flatMap(r => r.members.map(m => m.unit.unitId)).join("\0"))
    return fail("Caption allocation omitted or reordered effective units.");
  const exports = generateSubtitleExportBundle(cues, { totalAudioDurationSeconds: plan.sourceRanges.at(-1)?.productionEndSeconds ?? 0 });
  if (exports.status === "failed") return fail(exports.issues[0].message);
  return { status: "formatted", plan: { ...plan, captionMappings: mappings }, cues,
    exports: { ...exports, richJson: `${JSON.stringify({ ...JSON.parse(exports.richJson), reconciliation: inputs.speechTiming.reconciliation,
      ...(plan.acousticEvidence ? { acousticEvidence: { schemaVersion: plan.acousticEvidence.schemaVersion, algorithmVersion: plan.acousticEvidence.algorithmVersion,
        evidenceHash: plan.acousticEvidence.evidenceHash, bindingHash: plan.acousticEvidence.bindingHash } } : {}) }, null, 2)}\n` } };
}
