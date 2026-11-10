/** Validates the production-only edge view before captions consume it. It never
 * rewrites recognition, source captions, models, media or persisted history. */
import { canonicalIdentity } from "../visual-materialization/scene-image-authority.js";
import type { ProductionTimelineIssue } from "./index.js";
import type { ProductionTimelineCurrentInputs } from "./timeline-input-reader.js";
import type { ScenePacingPlan, PacingWordTiming } from "./scene-pacing-plan.js";
import { validatePacingShape } from "./pacing-validation.js";
import { matchSceneSpeechBoundaries } from "./scene-speech-boundaries.js";
import { prepareSceneAcousticValidation, validateDerivedSpeechOrder } from "./scene-acoustic-boundaries.js";
import { hashNumericProductionAuthority } from "./numeric-reference-authority.js";
import { recoveryClockPlan, validateRecoveryShape, validateRecoverySources } from "./recovery-pacing.js";

export type DerivedPacingWordTiming = Omit<PacingWordTiming, "productionStartSeconds" | "productionEndSeconds">;
export function resolvePacingWordTiming(inputs: ProductionTimelineCurrentInputs, plan: ScenePacingPlan):
  | { readonly status: "resolved"; readonly words: ReadonlyMap<string, DerivedPacingWordTiming> }
  | { readonly status: "blocked"; readonly issues: readonly ProductionTimelineIssue[] } {
  const words = new Map<string, DerivedPacingWordTiming>();
  if (plan.schemaVersion === 5) {
    const issues = [...validateRecoveryShape(plan), ...validateRecoverySources(plan, inputs)];
    const view = recoveryClockPlan(plan);
    if (issues.length || !validateDerivedSpeechOrder(inputs, view.boundaries)) return { status: "blocked", issues: issues.length ? issues : [
      { code: "pacing-caption-formatting-failed", message: "Reviewed boundary endpoints conflict with original word order." }] };
    const changes = new Map<string, { start?: number; end?: number; evidenceHash: string }>();
    for (const row of plan.boundaries) {
      const recovery = row.recovery;
      if (recovery.outcome === "pause-omitted") continue;
      if (recovery.evidence.decision.method === "aligned-quiet") continue;
      const candidate = recovery.evidence.decision.candidate, evidenceHash = recovery.evidence.evidenceHash;
      const outgoing = `${row.outgoingSegmentId}\0${row.outgoingWordId}`, incoming = `${row.incomingSegmentId}\0${row.incomingWordId}`;
      changes.set(outgoing, { ...changes.get(outgoing), end: candidate.outgoingEndSeconds, evidenceHash });
      changes.set(incoming, { ...changes.get(incoming), start: candidate.incomingStartSeconds, evidenceHash });
    }
    for (const segment of inputs.speechTiming.segments) for (const phrase of segment.phrases ?? []) for (const word of phrase.words ?? []) {
      const key = `${segment.segmentId}\0${word.wordId}`, change = changes.get(key);
      words.set(key, { wordId: word.wordId, phraseId: phrase.phraseId, originalStartSeconds: word.startSeconds, originalEndSeconds: word.endSeconds,
        derivedStartSeconds: change?.start ?? word.startSeconds, derivedEndSeconds: change?.end ?? word.endSeconds,
        ...(change ? { evidenceHash: change.evidenceHash } : {}) });
    }
    return { status: "resolved", words };
  }
  if (plan.schemaVersion === 1) return { status: "resolved", words };
  const fail = (message: string, sceneId = plan.boundaries[0]?.outgoingSceneId, segmentId = plan.boundaries[0]?.outgoingSegmentId) => ({
    status: "blocked" as const, issues: [{ code: "pacing-caption-formatting-failed" as const, sceneId, segmentId,
      message: `${message} Regenerate verified scene pacing from current source timing before exporting captions.` }],
  });
  if (validatePacingShape(plan).length) return fail("Malformed independent pacing evidence.");
  if (plan.schemaVersion === 3 && plan.numericAuthorityHash !== hashNumericProductionAuthority(inputs))
    return fail("Numeric pronunciation authority changed after pacing verification.");
  const expectedInputs = { scriptApproval: inputs.editorial.scriptApproval, storyboardApproval: inputs.editorial.storyboardApproval,
    narration: inputs.narration.identity, speechTiming: inputs.speechTiming.identity, captions: inputs.captions.identity };
  if (canonicalIdentity(plan.sourceInputs) !== canonicalIdentity(expectedInputs)) return fail("Source identities changed after boundary verification.");
  const semantic = matchSceneSpeechBoundaries(inputs);
  if (semantic.status !== "matched" || semantic.boundaries.length !== plan.boundaries.length
    || !semantic.boundaries.every((b, i) => Object.entries(b).every(([k, v]) => (plan.boundaries[i] as unknown as Record<string, unknown>)[k] === v))
    || !validateDerivedSpeechOrder(inputs, plan.boundaries)) return fail("Derived boundary words have unsafe or stale semantic timing.");
  const acoustic = plan.acousticEvidence ? prepareSceneAcousticValidation(inputs, semantic.boundaries, plan.acousticEvidence) : undefined;
  if (acoustic && !acoustic.validateEvidence())
    return fail("Independent acoustic evidence no longer binds current source recognition.");
  const changes = new Map<string, { start?: number; end?: number; evidenceHash: string }>();
  for (const [index, b] of plan.boundaries.entries()) {
    if (b.acousticDecision?.method !== "ctc-refined") continue;
    if (!plan.acousticEvidence) return fail("Independent source-bound evidence is missing.", b.outgoingSceneId, b.outgoingSegmentId);
    const verified = acoustic!.resolveBoundary(index, [{ start: b.acousticDecision.quietStart, end: b.acousticDecision.quietEnd, incomplete: false }]);
    if (verified.status !== "verified" || b.acousticDecision.evidenceHash !== plan.acousticEvidence.evidenceHash
      || verified.derivedSourceSpeechEndSeconds !== b.derivedSourceSpeechEndSeconds
      || verified.derivedSourceNextSpeechSeconds !== b.derivedSourceNextSpeechSeconds
      || verified.insertion.segmentId !== b.quietEvidence.segmentId || verified.insertion.frame !== b.quietEvidence.insertionFrame)
      return fail("Derived endpoints or native insertion no longer agree with their evidence.", b.outgoingSceneId, b.outgoingSegmentId);
    const outKey = `${b.outgoingSegmentId}\0${b.outgoingWordId}`;
    const inKey = `${b.incomingSegmentId}\0${b.incomingWordId}`;
    changes.set(outKey, { ...changes.get(outKey), end: verified.derivedSourceSpeechEndSeconds, evidenceHash: plan.acousticEvidence.evidenceHash });
    changes.set(inKey, { ...changes.get(inKey), start: verified.derivedSourceNextSpeechSeconds, evidenceHash: plan.acousticEvidence.evidenceHash });
  }
  for (const segment of inputs.speechTiming.segments) for (const phrase of segment.phrases ?? []) for (const word of phrase.words ?? []) {
    const key = `${segment.segmentId}\0${word.wordId}`;
    const change = changes.get(key);
    words.set(key, { wordId: word.wordId, phraseId: phrase.phraseId,
      originalStartSeconds: word.startSeconds, originalEndSeconds: word.endSeconds,
      derivedStartSeconds: change?.start ?? word.startSeconds, derivedEndSeconds: change?.end ?? word.endSeconds,
      ...(change ? { evidenceHash: change.evidenceHash } : {}) });
  }
  return { status: "resolved", words };
}
