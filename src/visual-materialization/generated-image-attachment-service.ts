/** Applies only currently authorized candidates through coordinated image intake. */
import type { GeneratedResultDependencies, GeneratedResultService } from "../artifacts/generated-result-service.js";
import type { GeneratedImageConfirmationService } from "../artifacts/generated-image-confirmation-service.js";
import type { GeneratedAttachmentOutcome, GeneratedAttachmentResponseDto, GeneratedConfirmation } from "../shared/generated-result-contracts.js";
import type { ProductionSceneImageService } from "./production-scene-images.js";
import type { ProjectVisualMutationCoordinator } from "./project-visual-mutation-coordinator.js";
import type { ResolveVisualMediaAssetMetadata } from "./visual-media-candidate-intake-service.js";
import type { ImportedImageProvenance } from "../artifacts/generated-result-contract.js";
import { canonicalIdentity, createSceneImageExpectedIdentity } from "./scene-image-authority.js";

type ProjectResult = { readonly projectId: string; readonly resultId: string };
type AttachRequest = ProjectResult & { readonly expected?: GeneratedConfirmation };
interface Dependencies {
  readonly results: Pick<GeneratedResultService, "readResult" | "readPreview">;
  readonly confirmations: Pick<GeneratedImageConfirmationService, "read">;
  readonly images: Pick<ProductionSceneImageService, "readAuthority" | "resolveImageCandidate" | "recover">;
  readonly resolveProject: GeneratedResultDependencies["resolveProject"];
  readonly mutations: ProjectVisualMutationCoordinator;
}

export interface GeneratedImageAttachmentService {
  apply(input: AttachRequest): Promise<GeneratedAttachmentResponseDto>;
  resumeAfterReconciliation(input: { readonly projectId: string; readonly approvalId: string }): Promise<GeneratedAttachmentResponseDto | undefined>;
}

export function createGeneratedImageAttachmentService(dependencies: Dependencies): GeneratedImageAttachmentService {
  const { results, confirmations, images, mutations, resolveProject } = dependencies;

  async function apply(input: AttachRequest): Promise<GeneratedAttachmentResponseDto> {
    const request = { projectId: input.projectId, resultId: input.resultId };
    const outcomes: GeneratedAttachmentOutcome[] = [];
    try {
      const located = await resolveProject(request);
      if (located.status !== "ready") return conflict(request, outcomes);
      const locked = await mutations.run({ projectPath: located.projectPath, recovery: true }, async (): Promise<GeneratedAttachmentResponseDto> => {
        const [result, approved] = await Promise.all([results.readResult(request), confirmations.read(request)]);
        if (approved.status === "unavailable") return { ...request, status: "unavailable", outcomes, issues: approved.issues };
        if (result.status !== "ready" || result.result.resultId !== request.resultId || approved.status !== "confirmed" ||
            input.expected !== undefined && canonicalIdentity(input.expected) !== canonicalIdentity(approved.confirmation)) return conflict(request, outcomes);
        const { candidateIds, approval } = approved.confirmation;
        if (candidateIds.length === 0) return { ...request, status: "complete", outcomes };
        const recovered = await images.recover(request);
        if (recovered.status === "blocked") return unavailable(request, outcomes, recovered.message);

        for (const candidate of result.result.candidates.filter(item => candidateIds.includes(item.candidateId))) {
          const target = { candidateId: candidate.candidateId, sceneId: candidate.sceneId, requirementId: candidate.requirementId };
          const authority = await images.readAuthority(request);
          if (authority.status !== "ready") {
            outcomes.push({ ...target, status: "failed", issues: authority.issues });
            continue;
          }
          const storyboard = authority.storyboard.identity;
          if (storyboard.approvalId !== approval.approvalId || storyboard.artifactVersion !== approval.artifactVersion ||
              storyboard.artifactHash !== approval.artifactHash) return conflict(request, outcomes);
          const ledger = authority.materialization;
          if (ledger !== undefined && canonicalIdentity(ledger.storyboard) !== canonicalIdentity(storyboard)) {
            return { ...request, status: "pending-reconciliation", outcomes, issues: [{ code: "stale-storyboard",
              message: "Storyboard approval is saved. Review and reconcile prior visual assignments to resume applying confirmed images.",
              recovery: "rematerialize-current-storyboard" }] };
          }
          const expected = createSceneImageExpectedIdentity(authority, target);
          if (expected.previousFulfillmentHash !== "absent") {
            outcomes.push({ ...target, status: "preserved" });
            continue;
          }
          const preview = await results.readPreview({ ...request, candidateId: candidate.candidateId });
          if (preview.status === "conflict") return conflict(request, outcomes);
          if (preview.status !== "ready") {
            outcomes.push({ ...target, status: "failed", issues: preview.issues });
            continue;
          }
          try {
            const applied = await images.resolveImageCandidate({
              projectId: request.projectId, sceneId: target.sceneId, requirementId: target.requirementId,
              expected, presentation: { fit: candidate.fit }, candidate: { kind: "staged-image-bytes", bytes: preview.bytes },
              asset: importedAssetMetadata(candidate.provenance, request.resultId, candidate.candidateId)
            });
            if ("asset" in applied) outcomes.push({ ...target, status: "attached" });
            else outcomes.push({ ...target, status: "failed", issues: "issues" in applied ? applied.issues : [applied.issue] });
          } catch {
            outcomes.push({ ...target, status: "failed", issues: [{ code: "generated-image-attachment-failed",
              message: "Check project image storage, then retry the confirmed image." }] });
          }
        }
        return { ...request, status: outcomes.some(item => item.status === "failed") ? "partial" : "complete", outcomes };
      });
      return locked.status === "completed" ? locked.value : unavailable(request, outcomes, locked.message);
    } catch { return unavailable(request, outcomes, "Restore access to the project image storage, refresh the storyboard, and retry confirmed images."); }
  }

  return {
    apply,
    async resumeAfterReconciliation(input) {
      const active = await results.readResult(input);
      if (active.status !== "ready") return undefined;
      const request = { projectId: input.projectId, resultId: active.result.resultId };
      const approved = await confirmations.read(request);
      return approved.status === "confirmed" && approved.confirmation.approval.approvalId === input.approvalId
        ? apply({ ...request, expected: approved.confirmation }) : undefined;
    }
  };
}

function importedAssetMetadata(provenance: ImportedImageProvenance, resultId: string, candidateId: string): ResolveVisualMediaAssetMetadata {
  if (provenance.kind === "archival") {
    return { type: "uploaded-asset", approvalStatus: "needs-review", rightsStatus: provenance.rightsStatus,
      sourceReference: { url: provenance.sourceUrl }, attribution: { text: provenance.credit, url: provenance.sourceUrl },
      ...(provenance.rightsNotes === undefined ? {} : { rightsNotes: provenance.rightsNotes }) };
  }
  const origin = [provenance.tool, provenance.model].filter(Boolean).join(" / ").slice(0, 400);
  return { type: "generated-visual", rightsStatus: "unknown", approvalStatus: "needs-review",
    attribution: { text: origin ? `AI-generated with ${origin}` : "AI-generated image" },
    rightsNotes: `Review usage rights for generated result ${resultId}, candidate ${candidateId}.` };
}

function conflict(request: ProjectResult, outcomes: readonly GeneratedAttachmentOutcome[]): GeneratedAttachmentResponseDto {
  return { ...request, status: "conflict", outcomes, issues: [{ code: "generated-review-changed",
    message: "The result or approving storyboard changed. Refresh the storyboard and confirm the current generated results or attach images manually." }] };
}

function unavailable(request: ProjectResult, outcomes: readonly GeneratedAttachmentOutcome[], message: string): GeneratedAttachmentResponseDto {
  return { ...request, status: "unavailable", outcomes, issues: [{ code: "generated-image-attachment-unavailable", message }] };
}
