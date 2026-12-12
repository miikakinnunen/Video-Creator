import { editorialStageName, hasReadback, type WorkflowActionState } from "./use-workflow-action.js";

export function WorkflowActionFeedback({ action, onRetry }: {
  readonly action: WorkflowActionState | undefined;
  readonly onRetry: () => Promise<void>;
}) {
  if (action === undefined) return null;
  if (action.status === "pending") return <p role="status">{action.label}…</p>;
  if (action.status === "rejected") return <p role="alert">{actionName(action)} was rejected. {action.message}</p>;
  const pending = action.refresh?.pending === true;
  const outcomes = action.refresh?.outcomes;
  const failures = (["dashboard", "stage", "destination"] as const).flatMap(kind => {
    const outcome = outcomes?.[kind];
    return outcome?.status === "failed" ? [{ kind, message: outcome.message }] : [];
  });
  const unresolved = action.status === "unknown" && !hasReadback(action);
  const readback = action.refresh?.readback;
  const retry = failures.length > 0 || unresolved || Object.values(outcomes ?? {}).some(outcome => outcome?.status === "superseded");
  return (
    <div>
      {action.status === "confirmed" ? <p role="status">{actionName(action)} saved.</p> : null}
      {unresolved ? <p role="status">{actionName(action)} result is unknown.</p> : null}
      {readback === undefined ? null : <>
        <p role="status">{readback.message}</p>
        {readback.sources === undefined ? null : <ul>{readback.sources.map(({ sourceId, status }) =>
          <li key={sourceId}>{sourceId}: {status}</li>
        )}</ul>}
      </>}
      {pending ? <p role="status">Refreshing status…</p> : null}
      {!pending && failures.length > 0 ? <>
        <p role="alert">Status could not be refreshed. Visible evidence may be stale.</p>
        {failures.map(({ kind, message }) =>
          <p key={kind}>{{ dashboard: "Dashboard", stage: "Stage", destination: "Next stage" }[kind]}: {message}</p>)}
      </> : null}
      {!pending && retry ? <button type="button" className="vc-secondary-action" onClick={() => void onRetry()}>Refresh status</button> : null}
    </div>
  );
}

function actionName({ target }: WorkflowActionState): string {
  switch (target.kind) {
    case "edit": return "Script edit";
    case "approval": return `${editorialStageName(target.stage)} approval`;
    case "capture": return "Source capture";
  }
}
