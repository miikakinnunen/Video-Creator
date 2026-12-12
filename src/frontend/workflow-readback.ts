import { sourceCaptureStatuses } from "../sources/index.js";
import type { WorkflowMutationTarget } from "./workflow-mutation.js";

/** Current observations of the submitted target carry no write attribution. */
export interface WorkflowTargetReadback {
  readonly status: "matched" | "different" | "partial" | "unavailable";
  readonly message: string;
  readonly sources?: readonly { readonly sourceId: string; readonly status: string }[];
}

export function readWorkflowTarget(target: WorkflowMutationTarget, value: unknown): WorkflowTargetReadback {
  if (!isRecord(value)) return unavailable();
  if (target.kind === "capture") {
    if (value.status !== "ready" || value.projectId !== target.projectId || !Array.isArray(value.sources)) return unavailable();
    if (target.sourceIds.length === 0) return { status: "matched", message: "No pending sources were submitted for this capture." };
    const available = rows(value.sources);
    const sources = target.sourceIds.map(sourceId => {
      const source = available.find(row => row.sourceId === sourceId);
      const status = sourceCaptureStatuses.find(status => status === source?.status) ?? "unavailable";
      return { sourceId, status };
    });
    const observed = sources.filter(({ status }) => status !== "unavailable");
    if (observed.length === 0) return { ...unavailable(), sources };
    const settled = observed.filter(({ status }) => status !== "pending" && status !== "removed");
    if (settled.length === sources.length) return { status: "matched", message: "Current states for the submitted sources:", sources };
    if (observed.length < sources.length || settled.length > 0) {
      return { status: "partial", message: "Only part of the submitted source batch could be confirmed from current state.", sources };
    }
    return { status: "different", message: "The submitted sources currently have these states:", sources };
  }

  if (target.kind === "edit") {
    const script = rows(value.artifacts).find(row => row.stageId === "script");
    const field = rows(script?.editableFields).find(row => row.kind === "script_section_text" && row.path === target.path);
    if (typeof field?.value !== "string") return unavailable();
    return field.value === target.value
      ? { status: "matched", message: "The Script field currently matches the submitted value." }
      : { status: "different", message: "The Script field currently has a different value." };
  }

  const approval = rows(value.approvals).find(row => row.stage === target.stage && Array.isArray(row.issues) && row.issues.length === 0);
  if (approval === undefined) return unavailable();
  const name = { research_brief: "Research Brief", script: "Script", storyboard: "Storyboard" }[target.stage];
  if (approval.status === "current") {
    if (typeof approval.artifactVersion !== "number" || typeof approval.artifactHash !== "string") return unavailable();
    return approval.artifactVersion === target.artifactVersion && approval.artifactHash === target.artifactHash &&
      (target.generatedSelection?.approvalId === undefined || target.generatedSelection.approvalId === approval.approvalId)
      ? { status: "matched", message: `The reviewed ${name} artifact has a current approval.` }
      : { status: "different", message: `The current approval is for a different ${name} artifact or approval identity.` };
  }
  if (["missing", "stale", "invalidated", "superseded"].some(status => status === approval.status)) {
    return { status: "different", message: `There is no current approval for the reviewed ${name} artifact.` };
  }
  return unavailable();
}

function unavailable(): WorkflowTargetReadback {
  return { status: "unavailable", message: "The current state of the submitted target is unavailable." };
}

function rows(value: unknown): readonly Record<string, unknown>[] {
  return Array.isArray(value) ? value.filter(isRecord) : [];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
