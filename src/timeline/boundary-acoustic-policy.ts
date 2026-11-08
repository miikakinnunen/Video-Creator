/** Separates lexical uncertainty from crop support under the frozen contextual
 * policy. This assessment never authorizes a cut: native PCM, ownership, order
 * and coverage must independently pass in the cut resolver. */
import type { AuditedAcousticCrop, BoundaryDiagnostic, BoundarySide, BoundarySourceBinding, BoundaryWordOwner } from "../shared/acoustic-boundary-contracts.js";
import { inspectBoundaryObservationContract } from "./boundary-contract-validation.js";
import { sceneAcousticLimits } from "./scene-acoustic-boundaries.js";
import { canonicalIdentity } from "../visual-materialization/scene-image-authority.js";
import { hashText } from "../schemas/manifest-serialization.js";

export function boundaryDiagnostic(input: Omit<BoundaryDiagnostic, "diagnosticId"> & { readonly bindingHash: string }): BoundaryDiagnostic {
  const { bindingHash, ...diagnostic } = input;
  return { ...diagnostic, diagnosticId: hashText(canonicalIdentity({ bindingHash, code: diagnostic.code,
    affected: diagnostic.affected, sourceRange: diagnostic.sourceRange ?? null })) };
}

/** Inputs have already passed their version-specific observation validator.
 * Complete-word confidence remains the only qualified model path. The worker
 * has no independent timed endpoint/anchor proof; edge scores cannot supply it. */
export function assessBoundaryCropSupport(input: {
  readonly bindingHash: string;
  readonly owners: Readonly<Record<BoundarySide, BoundaryWordOwner>>;
  readonly crops: readonly Readonly<Record<BoundarySide, {
    readonly startSeconds: number; readonly endSeconds: number;
    readonly characterProbabilities: readonly number[];
  }>>[];
}): readonly BoundaryDiagnostic[] {
  const diagnostics: BoundaryDiagnostic[] = [];
  for (const side of ["outgoing", "incoming"] as const) {
    const words = input.crops.map(c => c[side]);
    const affected = [input.owners[side]];
    const add = (code: BoundaryDiagnostic["code"], message: string, remediation: string) => {
      diagnostics.push(boundaryDiagnostic({ bindingHash: input.bindingHash, code, affected, message, remediation }));
    };
    const weak = words.some(w => w.characterProbabilities.some(p => p < sceneAcousticLimits.minimumCharacterProbability)
      || w.characterProbabilities.reduce((a, p) => a + p, 0) / w.characterProbabilities.length < sceneAcousticLimits.minimumWordMeanProbability);
    if (weak) {
      add("lexical-uncertainty", `Independent ${side} word evidence is weak for “${affected[0].effectiveText}”.`,
        "Inspect the measured source passage. The current contextual policy qualifies no new automatic family; lexical confidence alone cannot authorize a cut.");
      add("weak-endpoint-support", `Qualified independent timed endpoint and flanking-anchor proof is unavailable for the uncertain ${side} word.`,
        "Retain the blocked boundary until independently qualified endpoint evidence is available. First/last character scores, a word mean or listening alone cannot replace this proof.");
    }
    const edges = words.map(w => side === "outgoing" ? w.endSeconds : w.startSeconds);
    if (Math.max(...edges) - Math.min(...edges) > sceneAcousticLimits.maximumCropEdgeSpreadSeconds + 1e-7)
      add("crop-disagreement", `Independent ${side} crop endpoints disagree by more than the 40 ms limit.`,
        "Inspect both source contexts and regenerate independent acoustic evidence. Operator review cannot waive crop disagreement.");
  }
  return diagnostics;
}

/** New-protocol pre-decision reader. The caller independently derives the current
 * binding and crop hashes from source authority. strict-support is permission to
 * run the native cut checks, never a cut, review eligibility or a publication.
 * contextual-boundary-v1 qualifies no automatic exception to complete-word
 * confidence; independently timed fields alone cannot change that qualification. */
export function assessAuditedBoundaryCrops(input: {
  readonly binding: BoundarySourceBinding;
  readonly crops: unknown;
  readonly expectedContextHashes: readonly [string, string];
}): { readonly status: "strict-support"; readonly crops: readonly AuditedAcousticCrop[] }
  | { readonly status: "blocked"; readonly diagnostics: readonly BoundaryDiagnostic[] } {
  const { binding } = input;
  const invalid = () => ({ status: "blocked" as const, diagnostics: [boundaryDiagnostic({ bindingHash: binding.bindingHash,
    code: "invalid-measurements", affected: [binding.outgoing, binding.incoming],
    message: "Audited observations are missing, malformed or do not match the current source reference and crops.",
    remediation: "Explicitly regenerate independent evidence from current sources. Historical support cannot be upgraded by inventing original, endpoint or anchor measurements." })] });
  if (inspectBoundaryObservationContract(input.crops, binding).status !== "compatible") return invalid();
  const crops = input.crops as readonly AuditedAcousticCrop[];
  if (input.expectedContextHashes.length !== 2 || crops.some((c, i) => c.contextHash !== input.expectedContextHashes[i]
    || [c.outgoing, c.incoming, ...c.anchors].some(w => !binding.referenceAuthority.groups.some(g => g.segmentId === w.owner.segmentId
      && canonicalIdentity(g.sourceWordIds) === canonicalIdentity(w.owner.wordIds) && g.sourcePhraseIds.includes(w.owner.phraseId)
      && g.referenceText === w.referenceText)))) return invalid();
  const diagnostics = assessBoundaryCropSupport({ bindingHash: binding.bindingHash, owners: binding,
    crops: crops.map(c => ({ outgoing: { ...c.outgoing.intersectedSupport, characterProbabilities: c.outgoing.characterProbabilities },
      incoming: { ...c.incoming.intersectedSupport, characterProbabilities: c.incoming.characterProbabilities } })) });
  return diagnostics.length ? { status: "blocked", diagnostics } : { status: "strict-support", crops: structuredClone(crops) };
}
