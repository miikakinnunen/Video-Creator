/** Read-only native and saved-authority validation. Recorded crops are replayed
 * through current eligibility guards; no model, recovery lease or write exists. */
import { createRecoveryBoundaryPreviewReader, prepareBoundarySourceBinding, type BoundaryPreviewSource } from "./boundary-preview-reader.js";
import type { BoundaryReviewDocument } from "../shared/boundary-review-contracts.js";
import type { ReviewAwareScenePacingPlan } from "./review-aware-pacing-contract.js";
import { createPacingMediaAdapter } from "./pacing-media-adapter.js";
import { planAlignedSceneSilence, inspectBoundaryQuiet } from "./scene-silence-planner.js";
import { matchSourceSpeechBoundaries } from "./scene-speech-boundaries.js";
import { inspectRecoveryPacingExtension } from "./boundary-contract-validation.js";
import { replayBoundaryMeasurements, validateRecoverySources, recoveryBoundaryClock } from "./recovery-pacing.js";
import { prepareSceneAcousticValidation, validateDerivedSpeechOrder } from "./scene-acoustic-boundaries.js";
import { prepareNumericReference } from "./numeric-reference-authority.js";
import { canonicalIdentity } from "../visual-materialization/scene-image-authority.js";
import type { ProductionTimelineIssue } from "./index.js";
import { withSourceAudioReadPolicy } from "../filesystem/source-audio-read.js";
import { traceDiagnostic } from "../diagnostics/read-inspection.js";

interface RecoveryPacingReadInput { readonly source: BoundaryPreviewSource;
  readonly plan: ReviewAwareScenePacingPlan;
  readonly review: { readonly document?: BoundaryReviewDocument; readonly documentBytesHash?: string };
  readonly signal?: AbortSignal }
export async function verifyRecoveryPacingPlan(input: RecoveryPacingReadInput): Promise<readonly ProductionTimelineIssue[]> {
  try {
    return await traceDiagnostic("pacing.recovery.verify", () =>
      withSourceAudioReadPolicy({ maximumBytes: Number.MAX_SAFE_INTEGER, signal: input.signal }, () => verifyNativeRecovery(input)));
  }
  catch { return [{ code: "pacing-regeneration-required", field: "pacing.recovery", message: "Native recovery inspection was cancelled or its source changed. Reload current readiness before rendering." }]; }
}
async function verifyNativeRecovery(input: RecoveryPacingReadInput): Promise<readonly ProductionTimelineIssue[]> {
  const fail = (message: string): readonly ProductionTimelineIssue[] => [{ code: "pacing-regeneration-required", field: "pacing.recovery",
    message: `${message} Explicitly regenerate the production timeline; saved or historical packages remain unchanged.` }];
  try {
    input.signal?.throwIfAborted();
    const { plan, review } = input;
    const prepared = prepareNumericReference(input.source.inputs);
    const source = { ...input.source, inputs: prepared.inputs };
    const sourceIssues = validateRecoverySources(plan, source.inputs, prepared);
    if (sourceIssues.length) return sourceIssues;
    const semantic = matchSourceSpeechBoundaries(source.inputs, prepared);
    if (semantic.status !== "matched") return semantic.issues;
    const bindings = semantic.boundaries.map(b => prepareBoundarySourceBinding(source.projectId, source.inputs, b, prepared).binding);
    const authority = review.document && review.documentBytesHash ? { document: review.document, documentBytesHash: review.documentBytesHash } : undefined;
    if (inspectRecoveryPacingExtension(plan, bindings, authority).status !== "compatible") return fail("Current review bytes/revision or boundary outcomes changed.");
    const media = createPacingMediaAdapter({ projectPath: source.projectPath });
    const inspectedOmittedSources = new Set<string>();
    for (const [index, row] of plan.boundaries.entries()) {
      input.signal?.throwIfAborted();
      const b = semantic.boundaries[index], recovery = row.recovery;
      if (recovery.outcome === "pause-omitted") {
        for (const bindingSource of recovery.binding.sources) {
          if (inspectedOmittedSources.has(bindingSource.segmentId)) continue;
          const segment = source.inputs.narration.segments.find(s => s.segmentId === bindingSource.segmentId)!;
          const inspected = await media.inspectSource({ ...segment, sampleRate: bindingSource.sampleRate, channels: bindingSource.channels });
          if (inspected.status === "blocked") return inspected.issues;
          inspectedOmittedSources.add(bindingSource.segmentId);
        }
        continue;
      }
      const evidence = recovery.evidence, candidate = evidence.decision.candidate;
      const request = { inputs: source.inputs, pcmReader: media, policy: plan.policy, nonSpeech: plan.editorialIntervals, signal: input.signal };
      const expected = recoveryBoundaryClock(row);
      if (evidence.decision.method === "aligned-quiet") {
        const aligned = await planAlignedSceneSilence(request, b, prepared);
        if (aligned.status !== "planned" || aligned.boundaries[0].quietEvidence.segmentId !== candidate.insertion.segmentId
          || aligned.boundaries[0].quietEvidence.insertionFrame !== candidate.insertion.frame
          || Math.abs(aligned.boundaries[0].existingSilenceSeconds - recovery.existingSilenceSeconds) > 1e-7
          || aligned.boundaries[0].insertedFrameCount !== recovery.insertedFrames) return fail("Strict native gap proof no longer matches the plan.");
      } else if (evidence.decision.method === "operator-reviewed") {
        const reader = createRecoveryBoundaryPreviewReader({ policy: plan.policy,
          readCurrent: async () => ({ status: "ready", source }),
          speechEdgeProvider: { verify: async () => ({ status: "verified", evidence: replayBoundaryMeasurements(source.inputs, b, evidence.crops, prepared) }) }
        }, prepared);
        const current = await reader.readBoundaryCandidates({ projectId: source.projectId, boundaryId: recovery.boundaryId, signal: input.signal });
        if (current.status !== "ready" || canonicalIdentity(current.candidates[0]) !== canonicalIdentity(candidate)
          || canonicalIdentity(current.judgment) !== canonicalIdentity(evidence.decision.judgment)) return fail("Recorded reviewed cut no longer passes native/crop/ownership guards.");
      } else if (evidence.decision.method === "ctc-refined") {
        const quiet = await inspectBoundaryQuiet(request, b);
        if (quiet.status !== "inspected") return fail(quiet.message);
        const replay = replayBoundaryMeasurements(source.inputs, b, evidence.crops, prepared);
        const verified = prepareSceneAcousticValidation(source.inputs, [b], replay, prepared).resolveBoundary(0, quiet.runs);
        if (verified.status !== "verified" || verified.insertion.segmentId !== candidate.insertion.segmentId
          || verified.insertion.frame !== candidate.insertion.frame || verified.derivedSourceSpeechEndSeconds !== expected.derivedSourceSpeechEndSeconds
          || verified.derivedSourceNextSpeechSeconds !== expected.derivedSourceNextSpeechSeconds) return fail("Automatic refined cut no longer has independent native ownership proof.");
      } else return fail("No contextual automatic family is qualified.");
    }
    if (!validateDerivedSpeechOrder(source.inputs, plan.boundaries.map(recoveryBoundaryClock))) return fail("Combined recovery endpoints conflict with original word order.");
    input.signal?.throwIfAborted();
    return [];
  } catch { return fail(input.signal?.aborted ? "Recovery inspection was cancelled." : "Recovery authority or source media could not be validated."); }
}
