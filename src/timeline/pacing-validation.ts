/** Validates the versioned pacing extension and its source/production clock invariants. No I/O. */
import type {
  ProductionTimelineFile,
  ProductionTimelineIssue,
} from "./index.js";
import type { ProductionTimelineCurrentInputs } from "./timeline-input-reader.js";
import {
  resolveScenePacingPolicy,
  type ScenePacingPolicy,
} from "./scene-pacing-policy.js";
import { isSceneSpeechEdgeEvidence, prepareSceneAcousticValidation, validateDerivedSpeechOrder } from "./scene-acoustic-boundaries.js";
import { matchSceneSpeechBoundaries } from "./scene-speech-boundaries.js";
import { effectiveCaptionSupport } from "./effective-caption-support.js";
import { canonicalIdentity } from "../visual-materialization/scene-image-authority.js";
import { resolvePacingWordTiming } from "./pacing-derived-timing.js";
import { mapEffectiveUnitTiming } from "./paced-unit-timing.js";
import { hashNumericProductionAuthority } from "./numeric-reference-authority.js";
import { recoveryClockPlan, validateRecoveryShape, validateRecoverySources } from "./recovery-pacing.js";
import { hashText } from "../schemas/manifest-serialization.js";
const importPolicyHash = (algorithm: number, pause: number, lead: number) => hashText(JSON.stringify([algorithm, pause, lead]));

type RecordValue = Record<string, unknown>;
const record = (value: unknown): value is RecordValue =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const finite = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);
const text = (value: unknown): value is string =>
  typeof value === "string" && value.length > 0;
const integer = (value: unknown): value is number =>
  finite(value) && Number.isSafeInteger(value) && value >= 0;

/** Shape validation precedes typed semantic access. Source identities are validated by the timeline schema. */
export function validatePacingShape(
  value: unknown,
): readonly ProductionTimelineIssue[] {
  return validatePacingShapeWithClock(value, new Set());
}

function validatePacingShapeWithClock(
  value: unknown,
  omittedBoundaries: ReadonlySet<number>,
): readonly ProductionTimelineIssue[] {
  const issues: ProductionTimelineIssue[] = [];
  const fail = (field: string) =>
    issues.push({
      code: "invalid-pacing-plan",
      field: `pacing.${field}`,
      message:
        "Malformed pacing metadata; explicitly regenerate the production timeline from current source inputs.",
    });
  if (!record(value)) {
    fail("");
    return issues;
  }
  if (value.schemaVersion === 5) {
    const recoveryIssues = validateRecoveryShape(value);
    if (recoveryIssues.length) return recoveryIssues;
    const view = recoveryClockPlan(value as unknown as import("./review-aware-pacing-contract.js").ReviewAwareScenePacingPlan);
    // Common range/caption/visibility shape, without manufacturing acoustic proof.
    const omitted = new Set(view.boundaries.flatMap((b, index) => b.quietEvidence ? [] : [index]));
    return validatePacingShapeWithClock({ ...view, schemaVersion: 1, policy: { ...view.policy, algorithmVersion: 1 },
      policyHash: importPolicyHash(1, view.policy.scenePauseSeconds, view.policy.sceneVisualLeadInSeconds),
      boundaries: view.boundaries.map(({ derivedSourceSpeechEndSeconds: _end, derivedSourceNextSpeechSeconds: _start, ...b }) => b) }, omitted);
  }
  if (value.schemaVersion !== 1 && value.schemaVersion !== 2 && value.schemaVersion !== 3) fail("schemaVersion");
  if (
    !record(value.policy) ||
    (value.policy.algorithmVersion !== 1 && value.policy.algorithmVersion !== 2 && value.policy.algorithmVersion !== 3) ||
    value.policy.algorithmVersion !== value.schemaVersion ||
    !finite(value.policy.scenePauseSeconds) ||
    !finite(value.policy.sceneVisualLeadInSeconds)
  )
    fail("policy");
  else {
    const resolved = resolveScenePacingPolicy(value.policy, value.policy.algorithmVersion);
    if (resolved.status !== "resolved" || resolved.hash !== value.policyHash)
      fail("policyHash");
  }
  if (!record(value.sourceInputs)) fail("sourceInputs");
  if (value.schemaVersion === 3 && (typeof value.numericAuthorityHash !== "string" || !/^sha256:[a-f0-9]{64}$/.test(value.numericAuthorityHash))) fail("numericAuthorityHash");
  if (value.acousticEvidence !== undefined && (value.schemaVersion !== 2 && value.schemaVersion !== 3 || !isSceneSpeechEdgeEvidence(value.acousticEvidence))) fail("acousticEvidence");
  if (value.schemaVersion === 3 && record(value.acousticEvidence) && value.acousticEvidence.schemaVersion !== 2) fail("acousticEvidence");
  const rows = (name: string, check: (row: RecordValue, index: number) => boolean) => {
    const list = value[name];
    if (!Array.isArray(list)) {
      fail(name);
      return;
    }
    list.forEach((row, index) => {
      if (!record(row) || !check(row, index)) fail(`${name}.${index}`);
    });
  };
  const interval = (
    row: RecordValue,
    start = "startSeconds",
    end = "endSeconds",
  ) =>
    finite(row[start]) &&
    (row[start] as number) >= 0 &&
    finite(row[end]) &&
    (row[end] as number) > (row[start] as number);
  const strings = (row: RecordValue, fields: string[]) =>
    fields.every((key) => text(row[key]));
  const stringList = (value: unknown) =>
    Array.isArray(value) && value.every(text);
  rows(
    "sourceRanges",
    (row) =>
      strings(row, [
        "rangeId",
        "segmentId",
        "sourceAudioArtifactRef",
        "sourceAudioHash",
      ]) &&
      integer(row.sampleRate) &&
      row.sampleRate > 0 &&
      integer(row.channels) &&
      row.channels > 0 &&
      integer(row.sourceStartFrame) &&
      integer(row.sourceEndFrame) &&
      row.sourceEndFrame > row.sourceStartFrame &&
      interval(row, "productionStartSeconds", "productionEndSeconds") &&
      (row.derivedMedia === undefined ||
        (record(row.derivedMedia) &&
          strings(row.derivedMedia, ["artifactRef", "hash"]) &&
          integer(row.derivedMedia.frameCount) &&
          row.derivedMedia.frameCount > 0)),
  );
  if (value.editorialIntervals !== undefined)
    rows(
      "editorialIntervals",
      (row) =>
        strings(row, ["spanId", "afterRangeId"]) &&
        (row.kind === "pause"
          ? text(row.reason)
          : row.kind === "transition" && text(row.transitionId)) &&
        finite(row.durationSeconds) &&
        row.durationSeconds > 0 &&
        interval(row) &&
        ["afterSceneId", "beforeSceneId", "fromSceneId", "toSceneId"].every(
          (key) => row[key] === undefined || text(row[key]),
        ),
    );
  rows(
    "insertedSilences",
    (row) =>
      strings(row, ["silenceId", "afterRangeId"]) &&
      [row.sampleRate, row.channels, row.frameCount].every(
        (n) => integer(n) && n > 0,
      ) &&
      interval(row),
  );
  rows("sceneVisibility", (row) => text(row.sceneId) && interval(row));
  rows(
    "boundaries",
    (row, index) =>
      strings(row, [
        "outgoingSceneId",
        "incomingSceneId",
        "outgoingSegmentId",
        "incomingSegmentId",
        "outgoingPhraseId",
        "incomingPhraseId",
      ]) &&
      ["outgoingWordId", "incomingWordId", "insertedSilenceId"].every(
        (key) => row[key] === undefined || text(row[key]),
      ) &&
      [
        "sourceSpeechEndSeconds",
        "sourceNextSpeechSeconds",
        "productionSpeechEndSeconds",
        "productionNextSpeechSeconds",
        "visualSwitchSeconds",
      ].every((key) => finite(row[key]) && (row[key] as number) >= 0) &&
      (omittedBoundaries.has(index) ? row.quietEvidence === undefined && row.existingSilenceSeconds === undefined && row.insertedSilenceId === undefined :
      finite(row.existingSilenceSeconds) && row.existingSilenceSeconds >= 0 && record(row.quietEvidence) &&
      text(row.quietEvidence.segmentId) &&
      [
        row.quietEvidence.minimumQuietFrames,
        row.quietEvidence.wordGuardFrames,
        row.quietEvidence.insertionFrame,
      ].every(integer) &&
      finite(row.quietEvidence.maximumAbsoluteAmplitude) &&
      row.quietEvidence.maximumAbsoluteAmplitude >= 0) &&
      (value.schemaVersion === 1
        ? row.acousticDecision === undefined && row.derivedSourceSpeechEndSeconds === undefined && row.derivedSourceNextSpeechSeconds === undefined
        : record(row.acousticDecision) && (row.acousticDecision.method === "aligned-quiet"
          ? row.derivedSourceSpeechEndSeconds === undefined && row.derivedSourceNextSpeechSeconds === undefined
          : row.acousticDecision.method === "ctc-refined" && isSceneSpeechEdgeEvidence(value.acousticEvidence)
            && row.acousticDecision.evidenceHash === value.acousticEvidence.evidenceHash
            && finite(row.derivedSourceSpeechEndSeconds) && row.derivedSourceSpeechEndSeconds >= 0
            && finite(row.derivedSourceNextSpeechSeconds) && row.derivedSourceNextSpeechSeconds >= 0
            && [row.acousticDecision.quietStart, row.acousticDecision.quietEnd].every(p => record(p) && text(p.segmentId) && integer(p.frame)))),
  );
  rows(
    "captionMappings",
    (row) =>
      strings(row, ["cueId", "segmentId", "sceneId"]) &&
      stringList(row.sourceWordIds) &&
      stringList(row.sourcePhraseIds) &&
      interval(row) &&
      (row.unitIds === undefined || stringList(row.unitIds)) &&
      (row.replacementSpanIds === undefined || stringList(row.replacementSpanIds)) &&
      (row.unitTiming === undefined || (Array.isArray(row.unitTiming) && stringList(row.unitIds)
        && row.unitTiming.length === (row.unitIds as string[]).length
        && row.unitTiming.every((u: unknown, i: number) => record(u) && u.unitId === (row.unitIds as string[])[i]
          && (u.kind === "measured-word" || u.kind === "replacement-span") && stringList(u.sourceWordIds)
          && interval(u, "originalStartSeconds", "originalEndSeconds") && interval(u, "derivedStartSeconds", "derivedEndSeconds")
          && interval(u, "productionStartSeconds", "productionEndSeconds")))) &&
      (row.wordTiming === undefined || (Array.isArray(row.wordTiming)
        && (row.unitTiming !== undefined || row.wordTiming.length === (row.sourceWordIds as string[]).length)
        && row.wordTiming.every((w: unknown, i: number) => record(w)
          && (row.unitTiming !== undefined ? (row.sourceWordIds as string[]).includes(w.wordId as string) : w.wordId === (row.sourceWordIds as string[])[i])
          && (row.sourcePhraseIds as string[]).includes(w.phraseId as string)
          && interval(w, "originalStartSeconds", "originalEndSeconds")
          && interval(w, "derivedStartSeconds", "derivedEndSeconds")
          && interval(w, "productionStartSeconds", "productionEndSeconds")
          && (w.evidenceHash === undefined || text(w.evidenceHash))))),
  );
  if (
    value.productionCaptions !== undefined &&
    (!record(value.productionCaptions) ||
      !strings(value.productionCaptions, [
        "richJsonArtifactRef",
        "srtArtifactRef",
        "vttArtifactRef",
        "cueSetHash",
      ]))
  )
    fail("productionCaptions");
  return issues;
}

/** Compares exact sample coverage, mapped outputs and visibility against current source evidence. */
export function validatePacingCoverage(
  timeline: ProductionTimelineFile,
  current: ProductionTimelineCurrentInputs,
  selectedPolicy?: ScenePacingPolicy,
): readonly ProductionTimelineIssue[] {
  const issues: ProductionTimelineIssue[] = [];
  const fail = (field: string, message: string) =>
    issues.push({
      code: "invalid-pacing-plan",
      field: `pacing.${field}`,
      message,
    });
  const originalPlan = timeline.pacing;
  if (originalPlan === undefined) {
    if (selectedPolicy !== undefined)
      issues.push({
        code: "pacing-regeneration-required",
        field: "pacing",
        message:
          "Legacy timeline remains readable. Generate the paced production timeline, then prepare and approve a successor package.",
      });
    return issues;
  }
  const recoveryPlan = originalPlan.schemaVersion === 5 ? originalPlan : undefined;
  if (recoveryPlan) issues.push(...validateRecoverySources(recoveryPlan, current));
  const plan = recoveryPlan ? recoveryClockPlan(recoveryPlan) : originalPlan as import("./scene-pacing-plan.js").LegacyScenePacingPlan;
  if (selectedPolicy !== undefined) {
    const resolved = resolveScenePacingPolicy(selectedPolicy, selectedPolicy.algorithmVersion);
    if (resolved.status === "blocked") issues.push(...resolved.issues);
    else if (resolved.hash !== originalPlan.policyHash)
      issues.push({
        code: "stale-pacing-policy",
        field: "pacing.policyHash",
        message:
          "The selected production pacing policy changed. Regenerate the timeline from existing narration and alignment, then prepare a successor package.",
      });
  }
  const hasCurrentNumericAuthority = Object.values(current.numericSpeechAuthorities ?? {}).some(a => a.length)
    || Object.values(current.numericSpeechCandidateEvidence ?? {}).some(a => a.length)
    || current.speechTiming.reconciliation?.schemaVersion === 3;
  if (plan.schemaVersion === 3 ? plan.numericAuthorityHash !== hashNumericProductionAuthority(current) : hasCurrentNumericAuthority)
    fail("numericAuthorityHash", "Numeric pronunciation authority changed; refresh source captions when needed and regenerate the paced successor from current authority.");
  const tolerance = timeline.coverage.toleranceSeconds;
  const close = (a: number, b: number) => Math.abs(a - b) <= 1e-7;
  const identity = (a: object, b: object) =>
    Object.entries(b).every(
      ([key, value]) => (a as RecordValue)[key] === value,
    );
  const currentIdentities = {
    scriptApproval: current.editorial.scriptApproval,
    storyboardApproval: current.editorial.storyboardApproval,
    narration: current.narration.identity,
    speechTiming: current.speechTiming.identity,
    captions: current.captions.identity,
  };
  for (const key of Object.keys(
    currentIdentities,
  ) as (keyof typeof currentIdentities)[]) {
    if (!identity(plan.sourceInputs[key], currentIdentities[key]))
      fail(
        `sourceInputs.${key}`,
        "Source inputs changed; regenerate the paced successor from current source identities.",
      );
  }
  if (
    plan.productionCaptions !== undefined &&
    !identity(timeline.inputs.captions, plan.productionCaptions)
  )
    fail(
      "productionCaptions",
      "Timeline must bind the mapped production caption exports.",
    );

  const unique = (values: readonly string[], field: string) => {
    if (new Set(values).size !== values.length)
      fail(field, "Pacing identities must be unique.");
  };
  const editorial = plan.editorialIntervals ?? [];
  unique(
    [
      ...plan.sourceRanges.map((r) => r.rangeId),
      ...plan.insertedSilences.map((g) => g.silenceId),
      ...editorial.map((s) => s.spanId),
    ],
    "placements",
  );
  unique(
    plan.sourceRanges.map((range) => range.rangeId),
    "sourceRanges",
  );
  unique(
    plan.insertedSilences.map((gap) => gap.silenceId),
    "insertedSilences",
  );
  unique(
    plan.captionMappings.map((cue) => cue.cueId),
    "captionMappings",
  );
  const segments = new Map(
    current.narration.segments.map((segment) => [segment.segmentId, segment]),
  );
  const segmentOrder = current.narration.segments.map(
    (segment) => segment.segmentId,
  );
  let previousOrder = -1;
  for (const range of plan.sourceRanges) {
    const segment = segments.get(range.segmentId);
    const order = segmentOrder.indexOf(range.segmentId);
    if (!segment || order < previousOrder) {
      fail(
        "sourceRanges",
        "Source ranges must follow approved narration order and refer to known segments.",
      );
      continue;
    }
    previousOrder = order;
    if (
      range.sourceAudioArtifactRef !== segment.audioArtifactRef ||
      range.sourceAudioHash !== segment.inputAudioHash ||
      range.sampleRate !== segment.sampleRate ||
      range.channels !== segment.channels
    )
      fail(
        "sourceRanges",
        "Source range identity and sample format must match current verified narration.",
      );
    const frames = range.sourceEndFrame - range.sourceStartFrame;
    if (
      !close(
        range.productionEndSeconds - range.productionStartSeconds,
        frames / range.sampleRate,
      )
    )
      fail(
        "sourceRanges",
        "Source and production ranges must have identical sample duration.",
      );
    if (range.derivedMedia && range.derivedMedia.frameCount !== frames)
      fail(
        "sourceRanges.derivedMedia",
        "Derived media must retain exactly the declared source frames.",
      );
    const spoken = timeline.spans.filter(
      (span) =>
        span.kind === "spoken" &&
        span.segmentId === range.segmentId &&
        close(span.startSeconds, range.productionStartSeconds) &&
        close(span.endSeconds, range.productionEndSeconds),
    );
    if (spoken.length !== 1)
      fail(
        "sourceRanges",
        "Each source range must have exactly one matching spoken placement.",
      );
  }
  for (const segment of current.narration.segments) {
    let cursor = 0;
    const ranges = plan.sourceRanges.filter(
      (range) => range.segmentId === segment.segmentId,
    );
    for (const range of ranges) {
      if (range.sourceStartFrame !== cursor)
        fail(
          "sourceRanges",
          "Every source sample must appear exactly once with no overlap or omission.",
        );
      cursor = range.sourceEndFrame;
    }
    const expectedFrames = Math.round(
      segment.durationSeconds * (segment.sampleRate ?? 0),
    );
    if (
      ranges.length === 0 ||
      expectedFrames === 0 ||
      cursor !== expectedFrames
    )
      fail(
        "sourceRanges",
        "Ranges must cover the entire measured source at its verified sample rate.",
      );
  }
  if (
    timeline.spans.filter((span) => span.kind === "spoken").length !==
    plan.sourceRanges.length
  )
    fail(
      "sourceRanges",
      "Spoken placements must not add unplanned source playback.",
    );
  for (const interval of editorial) {
    const range = plan.sourceRanges.find(
      (r) => r.rangeId === interval.afterRangeId,
    );
    const siblings = editorial.filter(
      (s) => s.afterRangeId === interval.afterRangeId,
    );
    const position = siblings.indexOf(interval);
    const start =
      position === 0
        ? range?.productionEndSeconds
        : siblings[position - 1].endSeconds;
    const span = timeline.spans.find((s) => s.spanId === interval.spanId);
    const boundary = plan.boundaries.find(
      (b) => b.outgoingSceneId === interval.afterSceneId,
    );
    const trailing =
      interval.afterSceneId === undefined ||
      interval.afterSceneId === plan.sceneVisibility.at(-1)?.sceneId;
    const {
      durationSeconds: _duration,
      afterRangeId: _range,
      afterSceneId: _after,
      ...expected
    } = interval;
    if (
      !range ||
      !close(start ?? NaN, interval.startSeconds) ||
      !close(
        interval.endSeconds - interval.startSeconds,
        interval.durationSeconds,
      ) ||
      !span ||
      !identity(span, expected) ||
      (trailing
        ? range !== plan.sourceRanges.at(-1)
        : !boundary?.quietEvidence ||
          range.segmentId !== boundary.quietEvidence.segmentId ||
          range.sourceEndFrame !== boundary.quietEvidence.insertionFrame)
    )
      fail(
        "editorialIntervals",
        "Editorial intervals must preserve full duration, identity, order and evidenced source placement.",
      );
  }
  const explicitSpans = timeline.spans.filter((s) => s.kind !== "spoken");
  if (explicitSpans.length !== editorial.length + plan.insertedSilences.length)
    fail(
      "editorialIntervals",
      "Non-speech placements must match only planned editorial intervals and policy top-ups.",
    );
  for (const silence of plan.insertedSilences) {
    const range = plan.sourceRanges.find(
      (r) => r.rangeId === silence.afterRangeId,
    );
    const pauses = timeline.spans.filter(
      (s) =>
        s.kind === "pause" &&
        s.spanId === silence.silenceId &&
        close(s.startSeconds, silence.startSeconds) &&
        close(s.endSeconds, silence.endSeconds),
    );
    if (
      !range ||
      !close(
        editorial.filter((s) => s.afterRangeId === range.rangeId).at(-1)
          ?.endSeconds ?? range.productionEndSeconds,
        silence.startSeconds,
      ) ||
      range.sampleRate !== silence.sampleRate ||
      range.channels !== silence.channels ||
      !close(
        silence.endSeconds - silence.startSeconds,
        silence.frameCount / silence.sampleRate,
      ) ||
      pauses.length !== 1 ||
      silence.startSeconds <= 0 ||
      silence.endSeconds >= timeline.coverage.totalDurationSeconds ||
      plan.boundaries.filter(
        (boundary) => boundary.insertedSilenceId === silence.silenceId,
      ).length !== 1
    )
      fail(
        "insertedSilences",
        "Inserted silence must match exact new frames, a source split and one internal scene boundary.",
      );
  }
  const placements = [
    ...plan.sourceRanges.map((range) => ({
      start: range.productionStartSeconds,
      end: range.productionEndSeconds,
    })),
    ...timeline.spans
      .filter((span) => span.kind !== "spoken")
      .map((span) => ({ start: span.startSeconds, end: span.endSeconds })),
  ].sort((a, b) => a.start - b.start);
  let cursor = 0;
  for (const interval of placements) {
    if (!close(interval.start, cursor))
      fail(
        "sourceRanges",
        "Source playback and explicit non-speech must partition the production clock.",
      );
    cursor = interval.end;
  }
  if (!close(cursor, timeline.coverage.totalDurationSeconds))
    fail(
      "sourceRanges",
      "Source map must cover the complete production duration.",
    );

  const scenes = [...current.editorial.storyboardScenes].sort(
    (a, b) => a.order - b.order,
  );
  if (
    plan.sceneVisibility.length !== scenes.length ||
    plan.boundaries.length !== Math.max(0, scenes.length - 1)
  )
    fail(
      "sceneVisibility",
      "Visibility and boundaries must cover every ordered scene exactly once.",
    );
  cursor = 0;
  plan.sceneVisibility.forEach((visible, index) => {
    if (
      visible.sceneId !== scenes[index]?.sceneId ||
      !close(visible.startSeconds, cursor)
    )
      fail(
        "sceneVisibility",
        "Visual intervals must form ordered complete nonoverlapping coverage.",
      );
    cursor = visible.endSeconds;
  });
  if (!close(cursor, timeline.coverage.totalDurationSeconds))
    fail(
      "sceneVisibility",
      "Visibility must end at the final production time.",
    );
  const sourceOffsets = new Map<string, number>();
  cursor = 0;
  for (const segment of current.narration.segments) {
    sourceOffsets.set(segment.segmentId, cursor);
    cursor += segment.durationSeconds;
  }
  const semantic = plan.schemaVersion >= 2 ? matchSceneSpeechBoundaries(current) : undefined;
  const acoustic = plan.acousticEvidence && semantic?.status === "matched" ? prepareSceneAcousticValidation(current, semantic.boundaries, plan.acousticEvidence) : undefined;
  if (plan.acousticEvidence && !acoustic?.validateEvidence())
    fail("acousticEvidence", "Independent acoustic evidence must bind current source media, raw timing, approved wording and ordered scene boundaries.");
  if (plan.schemaVersion >= 2 && !validateDerivedSpeechOrder(current, plan.boundaries))
    fail("boundaries", "Combined derived word timing, scene speech and source insertions must remain positive and ordered.");
  const mappedTime = (segmentId: string, time: number, end: boolean) => {
    const ranges = plan.sourceRanges.filter((r) => r.segmentId === segmentId);
    const range = ranges.find(
      (r) =>
        time * r.sampleRate >= r.sourceStartFrame - 1e-7 &&
        (end
          ? time * r.sampleRate <= r.sourceEndFrame + 1e-7
          : time * r.sampleRate < r.sourceEndFrame - 1e-7),
    );
    return range
      ? range.productionStartSeconds +
          time -
          range.sourceStartFrame / range.sampleRate
      : NaN;
  };
  plan.boundaries.forEach((boundary, index) => {
    const omitted = recoveryPlan?.boundaries[index]?.recovery.outcome === "pause-omitted";
    if (plan.schemaVersion >= 2 && !recoveryPlan) {
      const expected = semantic?.status === "matched" ? semantic.boundaries[index] : undefined;
      if (!expected || !Object.entries(expected).every(([k, v]) => (boundary as unknown as RecordValue)[k] === v))
        fail("boundaries", "Acoustic decisions must retain the uniquely matched current semantic boundary.");
      if (boundary.acousticDecision?.method === "ctc-refined") {
        const decision = boundary.acousticDecision;
        const result = expected ? acoustic?.resolveBoundary(index, [{ start: decision.quietStart, end: decision.quietEnd, incomplete: false }]) : undefined;
        if (!result || result.status !== "verified" || decision.evidenceHash !== plan.acousticEvidence?.evidenceHash
          || !close(result.derivedSourceSpeechEndSeconds, boundary.derivedSourceSpeechEndSeconds ?? NaN)
          || !close(result.derivedSourceNextSpeechSeconds, boundary.derivedSourceNextSpeechSeconds ?? NaN)
          || result.insertion.segmentId !== boundary.quietEvidence?.segmentId || result.insertion.frame !== boundary.quietEvidence?.insertionFrame)
          fail("boundaries", "Refined endpoints and the native insertion must agree with validated independent ownership evidence.");
      } else if (boundary.acousticDecision?.method !== "aligned-quiet" || boundary.derivedSourceSpeechEndSeconds !== undefined || boundary.derivedSourceNextSpeechSeconds !== undefined)
        fail("boundaries", "Only corroborated refined decisions may change production source endpoints.");
    }
    const outgoingPhrase = current.speechTiming.segments
      .find((s) => s.segmentId === boundary.outgoingSegmentId)
      ?.phrases?.find((p) => p.phraseId === boundary.outgoingPhraseId);
    const incomingPhrase = current.speechTiming.segments
      .find((s) => s.segmentId === boundary.incomingSegmentId)
      ?.phrases?.find((p) => p.phraseId === boundary.incomingPhraseId);
    const outgoingEndpoint =
      boundary.outgoingWordId === undefined
        ? outgoingPhrase?.endSeconds
        : outgoingPhrase?.words?.find(
            (w) => w.wordId === boundary.outgoingWordId,
          )?.endSeconds;
    const incomingEndpoint =
      boundary.incomingWordId === undefined
        ? incomingPhrase?.startSeconds
        : incomingPhrase?.words?.find(
            (w) => w.wordId === boundary.incomingWordId,
          )?.startSeconds;
    if (
      !close(outgoingEndpoint ?? NaN, boundary.sourceSpeechEndSeconds) ||
      !close(incomingEndpoint ?? NaN, boundary.sourceNextSpeechSeconds)
    )
      fail(
        "boundaries",
        "Boundary endpoints must retain current aligned phrase/word provenance.",
      );
    const actualGap =
      boundary.productionNextSpeechSeconds -
      boundary.productionSpeechEndSeconds;
    const silence = plan.insertedSilences.find(
      (gap) => gap.silenceId === boundary.insertedSilenceId,
    );
    const editorialDuration = editorial
      .filter((s) => s.afterSceneId === boundary.outgoingSceneId)
      .reduce((sum, s) => sum + s.durationSeconds, 0);
    const added =
      (silence ? silence.frameCount / silence.sampleRate : 0) +
      editorialDuration;
    const sourceGap =
      (sourceOffsets.get(boundary.incomingSegmentId) ?? NaN) +
      (boundary.derivedSourceNextSpeechSeconds ?? boundary.sourceNextSpeechSeconds) -
      (sourceOffsets.get(boundary.outgoingSegmentId) ?? NaN) -
      (boundary.derivedSourceSpeechEndSeconds ?? boundary.sourceSpeechEndSeconds);
    if (silence) {
      // Subtract floating-point roundoff before ceil, never a complete sample frame.
      const missingFrames = Math.ceil(
        Math.max(
          0,
          plan.policy.scenePauseSeconds - sourceGap - editorialDuration,
        ) *
          silence.sampleRate -
          1e-7,
      );
      const split = plan.sourceRanges.find(
        (range) => range.rangeId === silence.afterRangeId,
      );
      const evidence = boundary.quietEvidence;
      const insertionGlobal = split && evidence
        ? (sourceOffsets.get(evidence.segmentId) ?? NaN) +
          evidence.insertionFrame / split.sampleRate
        : NaN;
      const speechEndGlobal =
        (sourceOffsets.get(boundary.outgoingSegmentId) ?? NaN) +
        (boundary.derivedSourceSpeechEndSeconds ?? boundary.sourceSpeechEndSeconds);
      const nextSpeechGlobal =
        (sourceOffsets.get(boundary.incomingSegmentId) ?? NaN) +
        (boundary.derivedSourceNextSpeechSeconds ?? boundary.sourceNextSpeechSeconds);
      if (
        silence.frameCount !== missingFrames ||
        !split ||
        !evidence || evidence.segmentId !== split.segmentId ||
        evidence.insertionFrame !== split.sourceEndFrame ||
        !Number.isFinite(insertionGlobal) ||
        insertionGlobal < speechEndGlobal - 1e-7 ||
        insertionGlobal > nextSpeechGlobal + 1e-7
      )
        fail(
          "boundaries",
          "Add only missing silence frames at the evidenced source split between aligned speech endpoints.",
        );
    }
    const switchTime = omitted ? (boundary.productionSpeechEndSeconds + boundary.productionNextSpeechSeconds) / 2
      : boundary.productionNextSpeechSeconds - Math.min(plan.policy.sceneVisualLeadInSeconds, actualGap / 2);
    if (
      boundary.outgoingSceneId !== scenes[index]?.sceneId ||
      boundary.incomingSceneId !== scenes[index + 1]?.sceneId ||
      (omitted ? added !== 0 || sourceGap < -1e-7 : actualGap < plan.policy.scenePauseSeconds - 1e-7
        || !close(sourceGap, boundary.existingSilenceSeconds ?? NaN)) ||
      !close(actualGap, sourceGap + added) ||
      !close(switchTime, boundary.visualSwitchSeconds) ||
      !close(plan.sceneVisibility[index]?.endSeconds ?? NaN, switchTime) ||
      !close(
        mappedTime(
          boundary.outgoingSegmentId,
          boundary.derivedSourceSpeechEndSeconds ?? boundary.sourceSpeechEndSeconds,
          true,
        ),
        boundary.productionSpeechEndSeconds,
      ) ||
      !close(
        mappedTime(
          boundary.incomingSegmentId,
          boundary.derivedSourceNextSpeechSeconds ?? boundary.sourceNextSpeechSeconds,
          false,
        ),
        boundary.productionNextSpeechSeconds,
      ) ||
      (boundary.insertedSilenceId !== undefined && !silence)
    )
      fail(
        "boundaries",
        omitted ? "An omitted pause must retain the original mapped clock with no added silence and a midpoint visual switch."
          : "Scene switches must use mapped speech endpoints, total-silence accounting and the capped visual lead-in.",
      );
  });

  const effective = current.speechTiming.reconciliation?.schemaVersion === 2 || current.speechTiming.reconciliation?.schemaVersion === 3;
  let effectiveSegments: import("../narration/index.js").EffectiveCaptionSegment[] = [];
  if (effective) {
    try { effectiveSegments = current.narration.segments.map(s => effectiveCaptionSupport(current, s.segmentId)!); }
    catch { fail("captionMappings", "Current validated effective caption coverage is missing or inconsistent."); }
    const allUnits = effectiveSegments.flatMap(s => s.units.map(u => `${s.segmentId}\0${u.unitId}`));
    const mappedUnits = plan.captionMappings.flatMap(c => (c.unitIds ?? []).map(id => `${c.segmentId}\0${id}`));
    if (canonicalIdentity(allUnits) !== canonicalIdentity(mappedUnits)) fail("captionMappings", "Mapped captions must retain every effective unit once in source order.");
    const derived = resolvePacingWordTiming(current, originalPlan);
    if (derived.status !== "resolved") fail("captionMappings", "Mapped unit timing lacks verified source endpoints.");
    else for (const cue of plan.captionMappings) {
      const sourceUnits = effectiveSegments.find(s => s.segmentId === cue.segmentId)?.units ?? [];
      const selected = sourceUnits.filter(u => cue.unitIds?.includes(u.unitId));
      const spanIds = selected.flatMap(u => u.kind === "replacement-span" ? [u.spanId] : []);
      const expectedTiming = selected.map(u => mapEffectiveUnitTiming(cue.segmentId, u, originalPlan, derived.words));
      const measuredIds = selected.flatMap(u => u.kind === "measured-word" && u.sourceWordIds.length === 1 ? u.sourceWordIds : []);
      if (canonicalIdentity(cue.unitTiming) !== canonicalIdentity(expectedTiming)
        || canonicalIdentity(cue.replacementSpanIds ?? []) !== canonicalIdentity(spanIds)
        || canonicalIdentity(cue.sourceWordIds) !== canonicalIdentity(selected.flatMap(u => u.sourceWordIds))
        || cue.wordTiming?.some(w => !measuredIds.includes(w.wordId)))
        fail("captionMappings", "Whole-unit timing/provenance must match current source support and the canonical pause map, without synthetic measured words.");
    }
  }
  const words = effective ? effectiveSegments.flatMap(s => s.units.flatMap(u => u.sourceWordIds.map(id => `${s.segmentId}\0${id}`))) : current.speechTiming.segments.flatMap((segment) =>
    (segment.phrases ?? []).flatMap((phrase) =>
      (phrase.words ?? []).map(
        (word) => `${segment.segmentId}\0${word.wordId}`,
      ),
    ),
  );
  const mappedWords = plan.captionMappings.flatMap((cue) =>
    cue.sourceWordIds.map((wordId) => `${cue.segmentId}\0${wordId}`),
  );
  if (
    words.length !== mappedWords.length ||
    words.some((word, index) => word !== mappedWords[index])
  )
    fail(
      "captionMappings",
      "Mapped captions must retain every aligned word once and in order.",
    );
  const phraseIds = (effective ? effectiveSegments.flatMap(s => s.units.flatMap(u => u.sourcePhraseIds.map(id => `${s.segmentId}\0${id}`))) : current.speechTiming.segments.flatMap((segment) =>
    (segment.phrases ?? []).map(
      (phrase) => `${segment.segmentId}\0${phrase.phraseId}`,
    ),
  )).filter((id, index, all) => index === 0 || id !== all[index - 1]);
  const mappedPhraseIds = plan.captionMappings
    .flatMap((cue) =>
      cue.sourcePhraseIds.map((id) => `${cue.segmentId}\0${id}`),
    )
    .filter((id, index, all) => index === 0 || id !== all[index - 1]);
  if (
    phraseIds.length !== mappedPhraseIds.length ||
    phraseIds.some((id, index) => id !== mappedPhraseIds[index])
  )
    fail(
      "captionMappings",
      "Mapped captions must retain every source phrase in order, including phrase-only alignment.",
    );
  const cueCounts = new Map<string, number>();
  timeline.spans.forEach((span) => {
    if (span.kind === "spoken")
      span.cueIds.forEach((cue) =>
        cueCounts.set(cue, (cueCounts.get(cue) ?? 0) + 1),
      );
  });
  for (const cue of plan.captionMappings) {
    const scene = plan.sceneVisibility.find(
      (visible) => visible.sceneId === cue.sceneId,
    );
    const phrases =
      current.speechTiming.segments.find(
        (segment) => segment.segmentId === cue.segmentId,
      )?.phrases ?? [];
    const sourceWords = phrases
      .filter((phrase) => cue.sourcePhraseIds.includes(phrase.phraseId))
      .flatMap((phrase) => phrase.words ?? []);
    if (
      !scene ||
      cue.startSeconds < scene.startSeconds - tolerance ||
      cue.endSeconds > scene.endSeconds + tolerance ||
      cue.sourcePhraseIds.length === 0 ||
      cue.sourcePhraseIds.some(
        (id) => !phrases.some((phrase) => phrase.phraseId === id),
      ) ||
      cue.sourceWordIds.some(
        (id) => !sourceWords.some((word) => word.wordId === id),
      ) ||
      cueCounts.get(cue.cueId) !== 1 ||
      [...plan.insertedSilences, ...editorial].some(
        (gap) =>
          cue.startSeconds < gap.endSeconds &&
          cue.endSeconds > gap.startSeconds,
      )
    )
      fail(
        "captionMappings",
        "Each mapped cue must retain source provenance, occur once and clear scene switches and inserted silence.",
      );
  }
  if (
    [...cueCounts.keys()].some(
      (id) => !plan.captionMappings.some((cue) => cue.cueId === id),
    ) ||
    timeline.coverage.captionCueCount !== plan.captionMappings.length
  )
    fail(
      "captionMappings",
      "Timeline cue coverage must match only mapped production captions.",
    );
  return issues;
}
