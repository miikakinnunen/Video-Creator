import { isGeneratedAttachmentResponse, isGeneratedIssues } from "../shared/generated-result-contracts.js";
import { editorialStageName, hasReadback, type WorkflowActionState } from "./use-workflow-action.js";

export function WorkflowActionFeedback({ action, onRetry }: {
  readonly action: WorkflowActionState | undefined;
  readonly onRetry: () => Promise<void>;
}) {
  if (action === undefined) return null;
  if (action.status === "pending") return <p role="status">{action.label}…</p>;
  if (action.status === "rejected") return <p role="alert">{actionName(action)} was rejected. {action.message}</p>;
  const pending = action.refresh?.pending === true;
  const delayed = action.refresh?.delayed ?? [];
  const outcomes = action.refresh?.outcomes;
  const failures = (["dashboard", "stage", "destination"] as const).flatMap(kind => {
    const outcome = outcomes?.[kind];
    return outcome?.status === "failed" ? [{ kind, message: outcome.message }] : [];
  });
  const unresolved = action.status === "unknown" && !hasReadback(action);
  const readback = action.refresh?.readback;
  const generatedIssue = generatedApprovalIssue(action);
  const retry = failures.length > 0 || unresolved || Object.values(outcomes ?? {}).some(outcome => outcome?.status === "superseded");
  return (
    <div>
      {action.status === "confirmed" ? <p role="status">{confirmedMessage(action)}</p> : null}
      {generatedIssue === undefined ? null : <p role="status">{generatedIssue}</p>}
      {unresolved ? <p role="status">{actionName(action)} result is unknown.</p> : null}
      {readback === undefined ? null : <>
        <p role="status">{readback.message}</p>
        {readback.sources === undefined ? null : <ul>{readback.sources.map(({ sourceId, status }) =>
          <li key={sourceId}>{sourceId}: {status}</li>
        )}</ul>}
      </>}
      {pending ? <p role="status">{delayed.length === 0 ? "Refreshing status…" : `Still checking ${delayed.map(kind =>
        ({ dashboard: "the dashboard", stage: "stage evidence", destination: "next-stage evidence" })[kind]).join(" and ")}…`}</p> : null}
      {!pending && failures.length > 0 ? <>
        <p role="alert">Status could not be refreshed. Visible evidence may be stale.</p>
        {failures.map(({ kind, message }) =>
          <p key={kind}>{{ dashboard: "Dashboard", stage: "Stage", destination: "Next stage" }[kind]}: {message}</p>)}
      </> : null}
      {!pending && retry ? <button type="button" className="vc-secondary-action" onClick={() => void onRetry()}>Refresh status</button> : null}
    </div>
  );
}

function confirmedMessage(action: Extract<WorkflowActionState, { status: "confirmed" }>): string {
  if (action.target.kind !== "capture") return `${actionName(action)} saved.`;
  const { result } = action.result;
  const rows = typeof result === "object" && result !== null && "sources" in result && Array.isArray(result.sources) ? result.sources : [];
  if (rows.length === 0) return "No pending sources were captured.";
  const ready = rows.filter(row => row.status === "ready").length;
  const needsAttention = rows.length - ready;
  return [
    "Source capture completed.",
    ready > 0 ? `${ready} ${ready === 1 ? "source" : "sources"} ready.` : "",
    needsAttention > 0 ? `${needsAttention} ${needsAttention === 1 ? "source needs" : "sources need"} attention.` : ""
  ].filter(Boolean).join(" ");
}

function generatedApprovalIssue(action: WorkflowActionState): string | undefined {
  if (action.status !== "confirmed" || action.target.kind !== "approval" || action.target.generatedSelection === undefined) return;
  const { generatedConfirmation, generatedAttachment } = action.result;
  const { projectId, generatedSelection: { resultId } } = action.target;
  if (typeof generatedConfirmation === "object" && generatedConfirmation !== null && "issues" in generatedConfirmation &&
      isGeneratedIssues(generatedConfirmation.issues)) {
    const details = generatedConfirmation.issues.map(({ message }) => message).join(" ");
    return [details || "Generated image confirmation needs attention.", "Open Scene images in Storyboard to review the selection."].join(" ");
  }
  if (!isGeneratedAttachmentResponse(generatedAttachment, projectId, resultId)) return;
  const issues = ("issues" in generatedAttachment ? generatedAttachment.issues : []).concat(
    generatedAttachment.outcomes.flatMap(outcome => outcome.status === "failed" ? outcome.issues : [])
  );
  if (issues.length === 0 && generatedAttachment.status === "complete") return;
  const details = [...new Set(issues.map(({ message }) => message))].join(" ");
  return [details || "Generated images need attention.", "Open Scene images in Storyboard for recovery."].join(" ");
}

function actionName({ target }: WorkflowActionState): string {
  switch (target.kind) {
    case "edit": return "Script edit";
    case "approval": return `${editorialStageName(target.stage)} approval`;
    case "capture": return "Source capture";
  }
}
