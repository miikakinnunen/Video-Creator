/** Binds explicit generated image review to saved storyboard authority. */
import type { ApprovalRecord } from "../approvals/index.js";
import type { ApproveArtifactInput, ApprovalWorkflowService } from "../approvals/approval-workflow-service.js";
import { writeProjectFileAtomically } from "../filesystem/atomic-project-file.js";
import { readBoundedProjectFile } from "../filesystem/read-bounded-project-file.js";
import {
  isGeneratedConfirmation, isGeneratedSelection,
  type ApproveGeneratedStoryboardResponseDto, type GeneratedConfirmation,
  type GeneratedConfirmationFailure, type GeneratedSelection, type ReadGeneratedConfirmationResponseDto
} from "../shared/generated-result-contracts.js";
import type { ProjectVisualMutationCoordinator } from "../visual-materialization/project-visual-mutation-coordinator.js";
import { generatedResultReceiptDirectory } from "./generated-result-contract.js";
import type { GeneratedResultDependencies, GeneratedResultService, GeneratedResultSnapshot } from "./generated-result-service.js";

const confirmationPath = `${generatedResultReceiptDirectory}/confirmation.json`;

type ProjectResult = { readonly projectId: string; readonly resultId: string };
type ConfirmInput = ApproveArtifactInput & { readonly generatedSelection: GeneratedSelection };
interface Dependencies {
  readonly results: Pick<GeneratedResultService, "readResult">;
  readonly approvals: Pick<ApprovalWorkflowService, "approve" | "readApproval">;
  readonly resolveProject: GeneratedResultDependencies["resolveProject"];
  readonly mutations: ProjectVisualMutationCoordinator;
}

export interface GeneratedImageConfirmationService {
  approve(input: ConfirmInput): Promise<ApproveGeneratedStoryboardResponseDto>;
  read(input: ProjectResult): Promise<ReadGeneratedConfirmationResponseDto>;
}

export function createGeneratedImageConfirmationService(dependencies: Dependencies): GeneratedImageConfirmationService {
  const { results, approvals, resolveProject, mutations } = dependencies;

  return {
    async approve({ generatedSelection, ...input }) {
      if (input.stage !== "storyboard" || !isGeneratedSelection(generatedSelection)) return invalidSelection();
      const { projectId } = input;
      const { resultId, candidateIds, approvalId } = generatedSelection;
      let savedApproval: ApprovalRecord | undefined;
      try {
        const located = await resolveProject(input);
        if (located.status !== "ready") return reviewChanged();
        const locked = await mutations.run({ projectPath: located.projectPath }, async (): Promise<ApproveGeneratedStoryboardResponseDto> => {
          const current = await results.readResult(input);
          if (current.status !== "ready" || current.result.resultId !== resultId ||
              current.result.artifactVersion.version !== input.artifactVersion) return reviewChanged();
          if (!selectionMatches(current.result, candidateIds)) return invalidSelection();

          const previous = await approvals.readApproval({ projectId, stage: "storyboard" });
          if (previous.status === "current") {
            if (previous.approval.approvalId !== approvalId || previous.approval.artifactHash !== input.artifactHash ||
                previous.approval.artifactVersion !== input.artifactVersion) return reviewChanged();
            savedApproval = previous.approval;
          } else {
            if (approvalId !== undefined) return reviewChanged();
            const approved = await approvals.approve(input);
            if (approved.status !== "approved") return approved;
            savedApproval = approved.approval;
          }

          const confirmation: GeneratedConfirmation = {
            projectId, resultId, candidateIds, artifactVersion: current.result.artifactVersion,
            approval: approvalIdentity(savedApproval)
          };
          await writeProjectFileAtomically(located.projectPath, confirmationPath, JSON.stringify({ schemaVersion: 1, ...confirmation }));
          return { status: "approved", approval: savedApproval, generatedConfirmation: { status: "confirmed", confirmation } };
        });
        return locked.status === "completed" ? locked.value : reviewChanged(locked.message);
      } catch {
        const failure = storageUnavailable();
        return savedApproval === undefined ? failure : { status: "approved", approval: savedApproval, generatedConfirmation: failure };
      }
    },
    async read(input) {
      try {
        const located = await resolveProject(input);
        if (located.status !== "ready") return reviewChanged();
        const current = await results.readResult(input);
        if (current.status !== "ready" || current.result.resultId !== input.resultId) return reviewChanged();
        const bytes = await readBoundedProjectFile(located.projectPath, confirmationPath, 16 * 1024);
        if (bytes === undefined) return { status: "unconfirmed" };
        const parsed: unknown = JSON.parse(bytes.toString("utf8"));
        if (!isGeneratedConfirmation(parsed) || !("schemaVersion" in parsed) || parsed.schemaVersion !== 1 || parsed.projectId !== input.projectId) {
          return storageUnavailable();
        }
        if (parsed.resultId !== input.resultId) return { status: "unconfirmed" };
        // Staged images can carry forward. Selection still needs review for the new version.
        if (parsed.artifactVersion.version < current.result.artifactVersion.version) return { status: "unconfirmed" };
        if (parsed.artifactVersion.hash !== current.result.artifactVersion.hash ||
            parsed.artifactVersion.version !== current.result.artifactVersion.version ||
            !selectionMatches(current.result, parsed.candidateIds)) return reviewChanged();
        const authority = await approvals.readApproval({ projectId: input.projectId, stage: "storyboard" });
        if (authority.status !== "current" || !sameApproval(authority.approval, parsed.approval)) return reviewChanged();
        const { projectId, resultId, artifactVersion, candidateIds, approval } = parsed;
        return { status: "confirmed", confirmation: { projectId, resultId, artifactVersion, candidateIds, approval } };
      } catch { return storageUnavailable(); }
    }
  };
}

function selectionMatches(result: GeneratedResultSnapshot, candidateIds: readonly string[]): boolean {
  return candidateIds.every(id => result.candidates.some(candidate => candidate.candidateId === id));
}

function approvalIdentity({ approvalId, artifactVersion, artifactHash }: ApprovalRecord): GeneratedConfirmation["approval"] {
  return { approvalId, artifactVersion, artifactHash };
}

function sameApproval(approval: ApprovalRecord, expected: GeneratedConfirmation["approval"]): boolean {
  return approval.approvalId === expected.approvalId && approval.artifactVersion === expected.artifactVersion &&
    approval.artifactHash === expected.artifactHash;
}

function invalidSelection(): GeneratedConfirmationFailure {
  return { status: "invalid", issues: [{ code: "invalid-generated-selection", message: "Review the current generated results and select only their candidate images before confirming the storyboard." }] };
}

function reviewChanged(message = "The generated result or storyboard approval changed. Refresh the storyboard and review the current selection before confirming."): GeneratedConfirmationFailure {
  return { status: "conflict", issues: [{ code: "generated-review-changed", message }] };
}

function storageUnavailable(): GeneratedConfirmationFailure {
  return { status: "unavailable", issues: [{ code: "confirmation-storage-unavailable", message: "Restore writable generated-result receipt storage, refresh the storyboard, and confirm again against the current approval." }] };
}
