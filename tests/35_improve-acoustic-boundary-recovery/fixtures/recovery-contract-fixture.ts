import type { AcousticBoundaryEvidenceV3, BoundarySourceBinding, AuditedAcousticWord } from "../../../src/shared/acoustic-boundary-contracts.js";
import type { BoundaryReviewDocument, BoundaryReviewEvent } from "../../../src/shared/boundary-review-contracts.js";
import { sceneAcousticLimits, sceneSpeechEdgeModel, sceneSpeechEdgeRuntime } from "../../../src/timeline/scene-acoustic-boundaries.js";
import { resolveNumericReferenceAuthority } from "../../../src/timeline/numeric-reference-authority.js";
import { canonicalIdentity } from "../../../src/visual-materialization/scene-image-authority.js";
import { hashText } from "../../../src/schemas/manifest-serialization.js";
import { createAcousticPacingFixture } from "../../29_add-natural-scene-pauses/fixtures/acoustic-pacing-fixture.js";

export const hash = (value: unknown) => hashText(canonicalIdentity(value));
export const seal = <T extends object>(base: T) => ({ ...base, hash: hash(base) });
export function legacyFixture() {
  const { inputs } = createAcousticPacingFixture();
  const ref = resolveNumericReferenceAuthority(inputs);
  if (ref.status !== "resolved") throw new Error("invalid fixture reference");
  const source = inputs.narration.segments[0];
  const outgoing = { side: "outgoing" as const, sceneId: "scene-a", scriptSectionId: source.scriptSectionId,
    segmentId: source.segmentId, phraseId: "phrase-a", wordIds: ["word-a"], observedText: "Hello", effectiveText: "Hello" };
  const incoming = { ...outgoing, side: "incoming" as const, sceneId: "scene-b", phraseId: "phrase-b", wordIds: ["word-b"] };
  const base = { projectId: "project", boundaryId: "boundary", scriptApprovalHash: hash("script"),
    storyboardApprovalHash: hash("storyboard"), narrationHash: hash("narration"), speechTimingHash: hash("timing"),
    sources: [{ segmentId: source.segmentId, audioHash: hash("audio"), sampleRate: 16000, channels: 1, frameCount: 32000,
      rawTimingHash: hash("raw"), reconciliation: { schemaVersion: 3, algorithmVersion: 4, hash: hash("reconciliation") } }],
    outgoing, incoming, referenceAuthority: ref.authority, model: sceneSpeechEdgeModel, runtime: sceneSpeechEdgeRuntime, limits: sceneAcousticLimits,
    referencePolicy: "english-acoustic-nfkd-v1" as const, acceptancePolicy: "contextual-boundary-v1" as const, evidenceAlgorithm: 4 as const };
  const binding: BoundarySourceBinding = { ...base, bindingHash: hash(base) };
  const candidate = { candidateId: "candidate", bindingHash: binding.bindingHash,
    quietRanges: [{ segmentId: source.segmentId, startFrame: 12800, endFrame: 16000 }],
    insertion: { segmentId: source.segmentId, frame: 14400 }, outgoingEndSeconds: .75,
    incomingStartSeconds: 1.05, evidenceHash: hash("observations") };
  const word = (owner: typeof outgoing | typeof incoming): AuditedAcousticWord => ({ owner,
    referenceText: "HELLO", originalSupport: { startSeconds: .1, endSeconds: .7 },
    intersectedSupport: { startSeconds: .1, endSeconds: .7 }, characterProbabilities: [.99, .99, .99, .99, .99] });
  const evidenceBase = { schemaVersion: 3 as const, algorithmVersion: 4 as const, binding,
    crops: [.1, .18].map(padding => ({ paddingSeconds: padding as .1 | .18, contextHash: hash(padding),
      outgoing: word(outgoing), incoming: { ...word(incoming), originalSupport: { startSeconds: 1.05, endSeconds: 1.5 },
        intersectedSupport: { startSeconds: 1.05, endSeconds: 1.5 } }, anchors: [] })),
    decision: { method: "ctc-refined" as const, candidate } };
  const evidence: AcousticBoundaryEvidenceV3 = { ...evidenceBase, evidenceHash: hash(evidenceBase) };
  const event = seal({ schemaVersion: 1 as const, projectId: "project", boundaryId: "boundary", decisionId: "decision",
    revision: 1, bindingHash: binding.bindingHash, actor: "operator", createdAt: "2026-11-08T10:00:00.000Z",
    previousHash: hash([]), action: "confirm" as const, provenance: "operator-listening" as const,
    binding, candidate, listeningConfirmed: true as const, previewId: "preview", note: "Listened to both words." });
  const document: BoundaryReviewDocument = seal({ schemaVersion: 1 as const, projectId: "project", revision: 1, history: [event] });
  const currentReview = { document, documentBytesHash: hash(JSON.stringify(document)) };
  return { binding, evidence, document, currentReview, event };
}
