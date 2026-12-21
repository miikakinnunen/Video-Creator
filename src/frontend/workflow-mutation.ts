import { sourceCaptureStatuses } from "../sources/index.js";
import type { GeneratedSelection } from "../shared/generated-result-contracts.js";
import { ShellApiError } from "./api-client.js";

/** Submitted identity retained by the shell for feedback and readback. */
export type WorkflowMutationTarget =
  | { readonly kind: "edit"; readonly projectId: string; readonly path: string; readonly value: string }
  | { readonly kind: "approval"; readonly projectId: string; readonly stage: "research_brief" | "script" | "storyboard";
      readonly artifactVersion: number; readonly artifactHash: string; readonly generatedSelection?: GeneratedSelection }
  | { readonly kind: "capture"; readonly projectId: string; readonly sourceIds: readonly string[] };

export type WorkflowMutationOutcome =
  | { readonly status: "confirmed"; readonly result: Readonly<Record<string, unknown>> }
  | { readonly status: "rejected"; readonly message: string; readonly result: Readonly<Record<string, unknown>> }
  | { readonly status: "unknown" };

/** Classifies one dispatched write. The shell owns follow-up reads and retry. */
export async function runWorkflowMutation(
  target: WorkflowMutationTarget,
  write: () => Promise<unknown>
): Promise<WorkflowMutationOutcome> {
  let payload: unknown;
  try {
    payload = await write();
  } catch (error) {
    if (!(error instanceof ShellApiError) || error.statusCode >= 500) return { status: "unknown" };
    return readRejection(target, error.payload);
  }
  if (isRecord(payload) && confirmsTarget(target, payload)) return { status: "confirmed", result: payload };
  return readRejection(target, payload);
}

function confirmsTarget(target: WorkflowMutationTarget, payload: Record<string, unknown>): boolean {
  switch (target.kind) {
    case "edit": {
      const { artifactSet, manifest, approvalChanges } = payload;
      return payload.status === "edited" && isRecord(artifactSet) && artifactSet.projectId === target.projectId &&
        isRecord(manifest) && manifest.projectId === target.projectId && Array.isArray(approvalChanges) &&
        isRecord(artifactSet.script) && Array.isArray(artifactSet.script.sections) &&
        artifactSet.script.sections.some(section => isRecord(section) && section.kind === target.path && section.text === target.value);
    }
    case "approval": {
      const { approval, state } = payload;
      if (payload.status !== "approved" || !isRecord(approval) || approval.stage !== target.stage ||
          approval.artifactVersion !== target.artifactVersion || approval.artifactHash !== target.artifactHash ||
          typeof approval.approvalId !== "string" || typeof approval.artifactId !== "string" ||
          typeof approval.approver !== "string" || typeof approval.approvedAt !== "string") return false;
      // The generated approval client validates the candidate IDs and any confirmation or attachment.
      if (target.generatedSelection !== undefined) {
        return isRecord(payload.generatedConfirmation) &&
          (target.generatedSelection.approvalId === undefined || approval.approvalId === target.generatedSelection.approvalId);
      }
      return isRecord(state) && state.projectId === target.projectId;
    }
    case "capture": {
      const { result } = payload;
      if (!isRecord(result) || result.status !== "captured" || !Array.isArray(result.sources) ||
          !isRecord(result.collection) || result.collection.projectId !== target.projectId ||
          !isRecord(result.collection.sources)) return false;
      const collectionSources = result.collection.sources;
      const seen = new Set<string>();
      return result.sources.every(source => {
        if (!isRecord(source) || typeof source.sourceId !== "string" || !target.sourceIds.includes(source.sourceId) ||
            seen.has(source.sourceId) || !sourceCaptureStatuses.some(status => status !== "pending" && status === source.status) ||
            !Array.isArray(source.issues) || !source.issues.every(issue => isRecord(issue) &&
              typeof issue.code === "string" && typeof issue.message === "string")) return false;
        const persisted = collectionSources[source.sourceId];
        seen.add(source.sourceId);
        return isRecord(persisted) && persisted.sourceId === source.sourceId && persisted.status === source.status;
      });
    }
  }
}

function readRejection(target: WorkflowMutationTarget, payload: unknown): WorkflowMutationOutcome {
  const result = target.kind === "capture" && isRecord(payload) && "result" in payload ? payload.result : payload;
  // Some failures, including a missing project during registration, can follow a persisted write.
  if (!isRecord(result) || (result.status !== "invalid" && !(target.kind === "approval" &&
      target.generatedSelection !== undefined && result.status === "conflict")) || !Array.isArray(result.issues)) {
    return { status: "unknown" };
  }
  const messages = result.issues.flatMap(issue => {
    if (typeof issue === "string" && target.kind === "capture" && issue.trim()) return [issue];
    if (isRecord(issue) && typeof issue.code === "string" && typeof issue.message === "string" && issue.message.trim()) {
      return [issue.message];
    }
    return [];
  });
  return messages.length > 0
    ? { status: "rejected", message: messages.join(" "), result }
    : { status: "unknown" };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
