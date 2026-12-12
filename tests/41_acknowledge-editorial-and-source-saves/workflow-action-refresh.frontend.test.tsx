// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { expect, it, vi } from "vitest";
import { useWorkflowAction, type WorkflowActionReconciler } from "../../src/frontend/use-workflow-action.js";
import { WorkflowActionFeedback } from "../../src/frontend/workflow-action-feedback.js";
import { observeWorkflowRead } from "../../src/frontend/workflow-reconciliation.js";

const edit = { kind: "edit", projectId: "project", path: "hook", value: "New text" } as const;
const context = { projectId: "project", stageId: "script", navigation: 1 } as const;
const saved = { status: "edited", manifest: { projectId: "project" }, approvalChanges: [],
  artifactSet: { projectId: "project", script: { sections: [{ kind: "hook", text: "New text" }] } } };

function Harness({ readDashboard, readStage, write }: {
  readDashboard: () => Promise<string>;
  readStage: () => Promise<string>;
  write: () => Promise<unknown>;
}) {
  const [dashboard, setDashboard] = useState("Last readable dashboard");
  const [stage, setStage] = useState("Last readable stage");
  const reconcile: WorkflowActionReconciler = async (_action, requested) => ({ outcomes: Object.fromEntries(
    await Promise.all(requested.map(async kind => [
      kind,
      await observeWorkflowRead(
        kind === "dashboard" ? readDashboard : readStage,
        () => true,
        kind === "dashboard" ? setDashboard : setStage,
        error => String(error)
      )
    ]))
  ) });
  const { action, run, retry } = useWorkflowAction(context, reconcile);
  return <>
    <button onClick={() => void run(edit, write)}>Save</button>
    <WorkflowActionFeedback action={action} onRetry={retry} />
    <p>{dashboard}</p>
    <p>{stage}</p>
  </>;
}

it.each(["dashboard", "stage"] as const)("retains saved feedback and readable evidence when the %s read fails", async failure => {
  const write = vi.fn(async () => saved);
  const readDashboard = vi.fn(async () => "Current dashboard");
  const readStage = vi.fn(async () => "Current stage");
  const failed = failure === "dashboard" ? readDashboard : readStage;
  const sibling = failure === "dashboard" ? readStage : readDashboard;
  failed.mockRejectedValueOnce(new Error(`Unavailable ${failure}`));
  render(<Harness {...{ write, readDashboard, readStage }} />);

  await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Save" })); });
  await screen.findByText("Script edit saved.");
  expect(await screen.findByText(`Current ${failure === "dashboard" ? "stage" : "dashboard"}`)).toBeTruthy();
  expect(screen.getByText(`Last readable ${failure}`)).toBeTruthy();
  expect(screen.getByText(/may be stale/i)).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Refresh status" }));
  expect(await screen.findByText(`Current ${failure}`)).toBeTruthy();
  expect(screen.queryByText(/may be stale/i)).toBeNull();
  expect(screen.getByText("Script edit saved.")).toBeTruthy();
  expect(failed).toHaveBeenCalledTimes(2);
  expect(sibling).toHaveBeenCalledTimes(1);
  expect(write).toHaveBeenCalledTimes(1);
});

it("acknowledges the save while dashboard status is still in flight", async () => {
  let finish!: (value: string) => void;
  const readDashboard = vi.fn(() => new Promise<string>(resolve => { finish = resolve; }));
  const readStage = vi.fn(async () => "Current stage");
  const write = vi.fn(async () => saved);
  render(<Harness {...{ write, readDashboard, readStage }} />);
  await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Save" })); });
  await screen.findByText("Script edit saved.");
  expect(await screen.findByText("Current stage")).toBeTruthy();
  expect(screen.getByText("Refreshing status…")).toBeTruthy();
  expect(screen.getByText("Last readable dashboard")).toBeTruthy();
  await act(async () => { finish("Current dashboard"); });
  expect(screen.queryByText("Refreshing status…")).toBeNull();
});

it("reports superseded work without publishing a stale value or error", async () => {
  let current = true;
  let finish!: (value: string) => void;
  const publish = vi.fn();
  const observation = observeWorkflowRead(
    () => new Promise<string>(resolve => { finish = resolve; }), () => current, publish, String
  );
  current = false;
  finish("Old evidence");
  await expect(observation).resolves.toEqual({ status: "superseded" });
  await expect(observeWorkflowRead(async () => { throw new Error("Old failure"); }, () => current, publish, String))
    .resolves.toEqual({ status: "superseded" });
  expect(publish).not.toHaveBeenCalled();
});
