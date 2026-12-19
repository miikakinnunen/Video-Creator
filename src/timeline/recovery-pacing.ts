/** Source-bound recovery planning. Saved authority and explicit candidate
 * preparation are injected; no storage, model construction or implicit review. */
import type { BoundaryCandidateState } from "./boundary-preview-reader.js";
import { boundaryReviewId, prepareBoundarySourceBinding } from "./boundary-preview-reader.js";
import type { BoundaryReviewBlocked, BoundaryReviewDocument } from "../shared/boundary-review-contracts.js";
import type { AcousticBoundaryEvidenceV4, AuditedAcousticCrop, BoundaryPauseOmissionReason, BoundaryRecoveryOutcome, BoundaryQuietCandidate } from "../shared/acoustic-boundary-contracts.js";
import type { PlanSceneSilenceInput, VerifiedSceneSilence } from "./scene-silence-planner.js";
import type { SceneSpeechBoundary } from "./scene-speech-boundaries.js";
import type { SceneSpeechEdgeEvidence } from "./scene-acoustic-boundaries.js";
import type { LegacyScenePacingPlan, PacingBoundaryDecision } from "./scene-pacing-plan.js";
import type { RecoveryPacingBoundary, ReviewAwareScenePacingPlan } from "./review-aware-pacing-contract.js";
import { canonicalIdentity } from "../visual-materialization/scene-image-authority.js";
import { hashText } from "../schemas/manifest-serialization.js";
import { boundaryFailureDisposition, inspectBoundaryEvidenceContract } from "./boundary-contract-validation.js";
import { inspectBoundaryOutcomeContract } from "./boundary-contract-validation.js";
import { hashNumericProductionAuthority, type PreparedNumericReference } from "./numeric-reference-authority.js";
import { matchSourceSpeechBoundaries } from "./scene-speech-boundaries.js";
import { hashSceneSpeechEdgeEvidence, preparedSpeechEdgeBindingHash, prepareSceneAcousticValidation,
  sceneSpeechEdgeBindingHash, sceneSpeechEdgeModel, sceneSpeechEdgeRuntime } from "./scene-acoustic-boundaries.js";
import type { ProductionTimelineCurrentInputs } from "./timeline-input-reader.js";
import type { ProductionTimelineIssue } from "./index.js";
import { reuseInspectionPreparation } from "../diagnostics/read-inspection-operation.js";
const recoveryPreparationKey = {};

export interface RecoveryPacingContext {
  readonly projectId: string;
  readonly review: { readonly document?: BoundaryReviewDocument; readonly documentBytesHash?: string };
  readonly readBoundaryCandidates: (boundaryId: string) => Promise<BoundaryCandidateState | BoundaryReviewBlocked>;
}
const digest = (v: unknown) => hashText(canonicalIdentity(v));
const same = (a: unknown, b: unknown) => canonicalIdentity(a) === canonicalIdentity(b);
export const recoveryBlocked = (message: string) => ({ status: "blocked" as const,
  issues: [{ code: "unsafe-scene-boundary" as const, message: `${message} Reload review and explicitly regenerate the timeline from current sources.` }] });

export async function resolveReviewedSilence(input: PlanSceneSilenceInput, boundary: SceneSpeechBoundary): Promise<
  { status: "reviewed"; boundary: VerifiedSceneSilence } | { status: "unresolved"; reason: BoundaryPauseOmissionReason }
  | { status: "blocked"; issues: readonly ProductionTimelineIssue[] }> {
  const context = input.recovery!;
  const fail = (message: string) => ({ status: "blocked" as const, issues: [{ code: "unsafe-scene-boundary" as const,
    sceneId: boundary.outgoingSceneId, segmentId: boundary.outgoingSegmentId,
    scriptSectionId: input.inputs.narration.segments.find(s => s.segmentId === boundary.outgoingSegmentId)?.scriptSectionId,
    message: `${message} Reload current source/review state and explicitly regenerate the timeline.` }] });
  const state = await context.readBoundaryCandidates(boundaryReviewId(boundary));
  if (state.status !== "ready") return { status: "blocked", issues: state.issues.map(d => ({
    code: d.code === "runtime-unavailable" ? "pacing-tool-unavailable" as const : d.code === "storage-failed" ? "pacing-storage-failed" as const : "unsafe-scene-boundary" as const,
    sceneId: d.affected[0]?.sceneId ?? boundary.outgoingSceneId, segmentId: d.affected[0]?.segmentId ?? boundary.outgoingSegmentId,
    scriptSectionId: d.affected[0]?.scriptSectionId, boundaryDiagnostic: d, message: `${d.message} ${d.remediation}` })) };
  const { document, documentBytesHash } = context.review;
  const event = document?.history.filter(e => e.boundaryId === state.binding.boundaryId).at(-1);
  const candidate = state.candidates[0];
  if (!same(state.binding, prepareBoundarySourceBinding(context.projectId, input.inputs, boundary).binding))
    return fail("Candidate source binding changed during generation.");
  if (!candidate) {
    const hard = state.diagnostics.find(d => boundaryFailureDisposition(d.code) === "hard-prerequisite");
    if (hard) return { status: "blocked", issues: [{ code: "unsafe-scene-boundary", message: `${hard.message} ${hard.remediation}`,
      sceneId: boundary.outgoingSceneId, segmentId: boundary.outgoingSegmentId, boundaryDiagnostic: hard }] };
    const reasons = state.diagnostics.map(d => d.code);
    const reason = (["ambiguous-quiet-intervals", "crop-disagreement", "detected-speech", "excessive-displacement", "incoming-quiet-too-far", "no-quiet-interval"] as const)
      .find(code => reasons.includes(code));
    return { status: "unresolved", reason: reason ?? "no-quiet-interval" };
  }
  if (document?.schemaVersion !== 2 || !documentBytesHash || event?.action !== "confirm" || event.schemaVersion !== 2
    || event.bindingHash !== state.binding.bindingHash || !same(event.candidate, candidate)
    || !same(event.judgment, state.judgment)) return { status: "unresolved", reason: "review-unconfirmed" };
  // Pause-only tuning changes the proposed playback, not the saved source/cut
  // judgment. Preserve the original confirmed pair identity as provenance.
  const base = { schemaVersion: 4 as const, algorithmVersion: 5 as const, binding: state.binding, crops: state.crops,
    decision: { method: "operator-reviewed" as const, candidate, decisionId: event.decisionId,
      reviewRevision: document.revision, reviewDocumentHash: documentBytesHash,
      previewPairId: event.previews.previewPairId, judgment: event.judgment } };
  const evidence: AcousticBoundaryEvidenceV4 = { ...base, evidenceHash: digest(base) };
  if (inspectBoundaryEvidenceContract(evidence, state.binding, { document, documentBytesHash }).status !== "compatible")
    return fail("Saved listening authority no longer matches current candidate evidence.");
  const segment = input.inputs.narration.segments.find(s => s.segmentId === candidate.insertion.segmentId)!;
  const rate = segment.sampleRate!, channels = segment.channels!;
  const offsets = new Map<string, number>(); let cursor = 0;
  for (const s of input.inputs.narration.segments) { offsets.set(s.segmentId, cursor); cursor += s.durationSeconds; }
  const natural = offsets.get(boundary.incomingSegmentId)! + candidate.incomingStartSeconds
    - offsets.get(boundary.outgoingSegmentId)! - candidate.outgoingEndSeconds;
  const editorial = (input.nonSpeech ?? []).filter(s => s.afterSceneId === boundary.outgoingSceneId).reduce((n, s) => n + s.durationSeconds, 0);
  const target = input.policy?.scenePauseSeconds ?? 1;
  const insertedFrames = Math.max(0, Math.ceil((target - natural - editorial) * rate - 1e-7));
  const recovery: BoundaryRecoveryOutcome = { outcome: "operator-reviewed", boundaryId: state.binding.boundaryId,
    binding: state.binding, targetSilenceSeconds: target, insertedFrames, existingSilenceSeconds: natural, evidence };
  return { status: "reviewed", boundary: { ...boundary,
    derivedSourceSpeechEndSeconds: candidate.outgoingEndSeconds, derivedSourceNextSpeechSeconds: candidate.incomingStartSeconds,
    existingSilenceSeconds: natural, insertedFrameCount: insertedFrames, sampleRate: rate, channels, recovery,
    quietEvidence: { maximumAbsoluteAmplitude: .001, minimumQuietFrames: Math.ceil(.04 * rate), wordGuardFrames: Math.ceil(.025 * rate),
      segmentId: candidate.insertion.segmentId, insertionFrame: candidate.insertion.frame } } };
}

/** Wrap an already independently verified automatic cut. No score is promoted
 * and strict full-gap proof needs no model observations. */
type OmittedRecovery = Extract<BoundaryRecoveryOutcome, { outcome: "pause-omitted" }>;
export function omittedRecovery(input: PlanSceneSilenceInput, boundary: SceneSpeechBoundary, reason: BoundaryPauseOmissionReason): OmittedRecovery {
  const { binding } = prepareBoundarySourceBinding(input.recovery!.projectId, input.inputs, boundary);
  return { outcome: "pause-omitted", boundaryId: binding.boundaryId, binding, insertedFrames: 0, reason,
    targetSilenceSeconds: input.policy?.scenePauseSeconds ?? 1,
    original: { outgoingEndSeconds: boundary.sourceSpeechEndSeconds, incomingStartSeconds: boundary.sourceNextSpeechSeconds } };
}

export function automaticRecovery(input: PlanSceneSilenceInput, boundary: VerifiedSceneSilence, measurements?: SceneSpeechEdgeEvidence): Exclude<BoundaryRecoveryOutcome, OmittedRecovery> {
  const binding = prepareBoundarySourceBinding(input.recovery!.projectId, input.inputs, boundary).binding;
  const native = input.inputs.narration.segments;
  const out = native.findIndex(s => s.segmentId === boundary.outgoingSegmentId), incoming = native.findIndex(s => s.segmentId === boundary.incomingSegmentId);
  const end = boundary.derivedSourceSpeechEndSeconds ?? boundary.sourceSpeechEndSeconds;
  const start = boundary.derivedSourceNextSpeechSeconds ?? boundary.sourceNextSpeechSeconds;
  const quietRanges = native.slice(out, incoming + 1).flatMap((s, index) => {
    const startFrame = index === 0 ? Math.round(end * s.sampleRate!) : 0;
    const endFrame = s.segmentId === boundary.incomingSegmentId ? Math.round(start * s.sampleRate!) : Math.round(s.durationSeconds * s.sampleRate!);
    return endFrame > startFrame ? [{ segmentId: s.segmentId, startFrame, endFrame }] : [];
  });
  const crops: AuditedAcousticCrop[] = boundary.acousticDecision?.method === "ctc-refined" ? measurements!.boundaries
    .find(b => b.outgoingSceneId === boundary.outgoingSceneId && b.incomingSceneId === boundary.incomingSceneId)!.crops.map(c => ({
      paddingSeconds: c.paddingSeconds as .1 | .18, contextHash: c.contextHash, anchors: [],
      outgoing: { owner: binding.outgoing, referenceText: c.outgoing.referenceText, originalSupport: c.outgoing.originalSupport!,
        intersectedSupport: c.outgoing.intersectedSupport!, characterProbabilities: c.outgoing.characterProbabilities },
      incoming: { owner: binding.incoming, referenceText: c.incoming.referenceText, originalSupport: c.incoming.originalSupport!,
        intersectedSupport: c.incoming.intersectedSupport!, characterProbabilities: c.incoming.characterProbabilities } })) : [];
  const candidateBase = { bindingHash: binding.bindingHash, quietRanges,
    insertion: { segmentId: boundary.quietEvidence.segmentId, frame: boundary.quietEvidence.insertionFrame },
    outgoingEndSeconds: end, incomingStartSeconds: start, evidenceHash: digest({ binding, crops, quietRanges }) };
  const candidate: BoundaryQuietCandidate = { ...candidateBase, candidateId: digest(candidateBase) };
  const evidenceBase = { schemaVersion: 4 as const, algorithmVersion: 5 as const, binding, crops,
    decision: { method: boundary.acousticDecision?.method ?? "aligned-quiet", candidate } };
  return { outcome: "automatic", boundaryId: binding.boundaryId, binding, targetSilenceSeconds: input.policy?.scenePauseSeconds ?? 1,
    insertedFrames: boundary.insertedFrameCount, existingSilenceSeconds: boundary.existingSilenceSeconds,
    evidence: { ...evidenceBase, evidenceHash: digest(evidenceBase) } };
}

/** Internal common-clock view, never persisted or presented as acoustic proof. */
export type RecoveryClockBoundary = Omit<PacingBoundaryDecision, "quietEvidence" | "existingSilenceSeconds">
  & Partial<Pick<PacingBoundaryDecision, "quietEvidence" | "existingSilenceSeconds">>;
export function recoveryBoundaryClock(row: RecoveryPacingBoundary): RecoveryClockBoundary {
  const { recovery, ...clock } = row;
  if (recovery.outcome === "pause-omitted") return clock;
  const candidate = recovery.evidence.decision.candidate;
  const rate = recovery.binding.sources.find(s => s.segmentId === candidate.insertion.segmentId)!.sampleRate;
  const refined = recovery.evidence.decision.method !== "aligned-quiet";
  return { ...clock, existingSilenceSeconds: recovery.existingSilenceSeconds,
    ...(refined ? { derivedSourceSpeechEndSeconds: candidate.outgoingEndSeconds,
      derivedSourceNextSpeechSeconds: candidate.incomingStartSeconds } : {}),
    quietEvidence: { maximumAbsoluteAmplitude: .001, minimumQuietFrames: Math.ceil((refined ? .04 : .02) * rate),
      wordGuardFrames: Math.ceil((refined ? .025 : .01) * rate), segmentId: candidate.insertion.segmentId, insertionFrame: candidate.insertion.frame } };
}

export function recoveryClockPlan(plan: ReviewAwareScenePacingPlan): Omit<LegacyScenePacingPlan, "boundaries"> & { readonly boundaries: readonly RecoveryClockBoundary[] } {
  return { ...plan, schemaVersion: 3, policy: { ...plan.policy, algorithmVersion: 3 }, boundaries: plan.boundaries.map(recoveryBoundaryClock) };
}

/** Replay recorded model observations, without inference or invented scores.
 * Current context/reference validation must still accept this envelope. */
export function replayBoundaryMeasurements(inputs: ProductionTimelineCurrentInputs, b: SceneSpeechBoundary, crops: readonly AuditedAcousticCrop[],
  prepared?: PreparedNumericReference): SceneSpeechEdgeEvidence {
  const word = (crop: AuditedAcousticCrop, side: "outgoing" | "incoming") => ({
    wordId: (side === "outgoing" ? b.outgoingWordId : b.incomingWordId)!, referenceText: crop[side].referenceText,
    ...crop[side].intersectedSupport, originalSupport: crop[side].originalSupport,
    intersectedSupport: crop[side].intersectedSupport, characterProbabilities: crop[side].characterProbabilities });
  const base = { schemaVersion: 2 as const, algorithmVersion: 3 as const, model: sceneSpeechEdgeModel, runtime: sceneSpeechEdgeRuntime,
    referenceAuthority: prepareBoundarySourceBinding("unused", inputs, b, prepared).binding.referenceAuthority,
    bindingHash: prepared ? preparedSpeechEdgeBindingHash(prepared, [b]) : sceneSpeechEdgeBindingHash(inputs, [b]),
    boundaries: [{ outgoingSceneId: b.outgoingSceneId,
      incomingSceneId: b.incomingSceneId, crops: crops.map(c => ({ paddingSeconds: c.paddingSeconds, contextHash: c.contextHash,
        outgoing: word(c, "outgoing"), incoming: word(c, "incoming") })) }] };
  return { ...base, evidenceHash: hashSceneSpeechEdgeEvidence(base) };
}

const invalidRecovery = (message: string): readonly ProductionTimelineIssue[] => [{ code: "invalid-pacing-plan", field: "pacing.recovery", message }];
export function validateRecoveryShape(value: unknown): readonly ProductionTimelineIssue[] {
  return structuredClone(reuseInspectionPreparation(recoveryPreparationKey, "shape", value, validateRecoveryShapeSnapshot));
}
function validateRecoveryShapeSnapshot(value: unknown): readonly ProductionTimelineIssue[] {
  try {
    const plan = value as ReviewAwareScenePacingPlan;
    if (plan.schemaVersion !== 5 || plan.policy.algorithmVersion !== 5 || plan.acceptancePolicy !== "boundary-recovery-v2"
      || plan.policyHash !== hashText(JSON.stringify([5, plan.policy.scenePauseSeconds, plan.policy.sceneVisualLeadInSeconds]))
      || !/^sha256:[a-f0-9]{64}$/.test(plan.numericAuthorityHash) || plan.acousticEvidence !== undefined
      || !Array.isArray(plan.boundaries)) return invalidRecovery("Malformed recovery policy or source authority.");
    for (const row of plan.boundaries) {
      const editorial = (plan.editorialIntervals ?? []).filter(s => s.afterSceneId === row.outgoingSceneId).reduce((n, s) => n + s.durationSeconds, 0);
      const result = inspectBoundaryOutcomeContract(row.recovery, row.recovery.binding, undefined, { editorialSilenceSeconds: editorial });
      // Shape validation cannot read current saved authority. The runtime's
      // independent saved-document reader owns that mandatory freshness check.
      if (result.status !== "compatible" && result.code !== "stale-review") return invalidRecovery("Malformed boundary recovery evidence.");
      const allowed = ["outgoingSceneId", "incomingSceneId", "outgoingSegmentId", "incomingSegmentId", "outgoingPhraseId", "incomingPhraseId",
        "outgoingWordId", "incomingWordId", "sourceSpeechEndSeconds", "sourceNextSpeechSeconds", "productionSpeechEndSeconds",
        "productionNextSpeechSeconds", "visualSwitchSeconds", "insertedSilenceId", "recovery"];
      if (Object.keys(row).some(k => !allowed.includes(k))) return invalidRecovery("Recovery boundary contains undeclared cut authority.");
      if (row.recovery.targetSilenceSeconds !== plan.policy.scenePauseSeconds) return invalidRecovery("Boundary target differs from the pacing policy.");
      if (row.recovery.outcome === "pause-omitted" && ("insertedSilenceId" in row || editorial !== 0
        || row.sourceSpeechEndSeconds !== row.recovery.original.outgoingEndSeconds
        || row.sourceNextSpeechSeconds !== row.recovery.original.incomingStartSeconds
        || Math.abs(row.visualSwitchSeconds - (row.productionSpeechEndSeconds + row.productionNextSpeechSeconds) / 2) > 1e-7))
        return invalidRecovery("Omitted boundary contains a cut or differs from the original clock.");
    }
    return [];
  } catch { return invalidRecovery("Malformed recovery metadata; explicitly regenerate the timeline."); }
}

/** Pure source/semantic checks only. Native PCM and saved document currentness
 * are additional mandatory obligations of the runtime reader. */
export function validateRecoverySources(plan: ReviewAwareScenePacingPlan, inputs: ProductionTimelineCurrentInputs,
  prepared?: PreparedNumericReference): readonly ProductionTimelineIssue[] {
  if (prepared && prepared.inputs !== inputs) return invalidRecovery("Prepared reference belongs to a different source snapshot.");
  // Coverage can reuse these pure source checks after comparing the full plan
  // and inputs. The prepared reference stays with its own detached source.
  return structuredClone(reuseInspectionPreparation(recoveryPreparationKey, "sources", { plan, inputs }, snapshot =>
    validateRecoverySourceSnapshot(snapshot.plan, prepared?.inputs ?? snapshot.inputs, prepared)));
}
function validateRecoverySourceSnapshot(plan: ReviewAwareScenePacingPlan, inputs: ProductionTimelineCurrentInputs,
  prepared?: PreparedNumericReference): readonly ProductionTimelineIssue[] {
  try {
    if (plan.numericAuthorityHash !== hashNumericProductionAuthority(inputs, prepared)) return invalidRecovery("Numeric source authority changed.");
    const semantic = matchSourceSpeechBoundaries(inputs, prepared);
    if (semantic.status !== "matched" || semantic.boundaries.length !== plan.boundaries.length) return invalidRecovery("Current scene ownership changed.");
    for (const [i, row] of plan.boundaries.entries()) {
      const b = semantic.boundaries[i], recovery = row.recovery;
      const binding = prepareBoundarySourceBinding(recovery.binding.projectId, inputs, b, prepared).binding;
      if (!same(binding, recovery.binding) || !Object.entries(b).every(([k, v]) => (row as unknown as Record<string, unknown>)[k] === v))
        return invalidRecovery("Current original source binding or semantic boundary changed.");
      if (recovery.outcome === "pause-omitted") continue;
      const evidence = recovery.evidence, candidate = evidence.decision.candidate;
      if (evidence.decision.method === "aligned-quiet") {
        if (candidate.outgoingEndSeconds !== b.sourceSpeechEndSeconds || candidate.incomingStartSeconds !== b.sourceNextSpeechSeconds)
          return invalidRecovery("Strict proof cannot move original speech endpoints.");
      } else {
        const replay = replayBoundaryMeasurements(inputs, b, evidence.crops, prepared);
        if (!prepareSceneAcousticValidation(inputs, [b], replay, prepared).validateEvidence())
          return invalidRecovery("Recorded crops do not match current source references and contexts.");
      }
    }
    return [];
  } catch { return invalidRecovery("Current recovery source proof is invalid; explicitly regenerate."); }
}
