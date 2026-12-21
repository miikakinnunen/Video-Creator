// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { useRef, useState } from "react";
import { expect, it, vi } from "vitest";
import type { ShellDashboardDto, ShellStageId } from "../../src/shared/shell-contracts.js";
import { useWorkflowAction, type WorkflowActionReconciler } from "../../src/frontend/use-workflow-action.js";
import { WorkflowActionFeedback } from "../../src/frontend/workflow-action-feedback.js";
import { observeWorkflowRead, reconcileWorkflowAction } from "../../src/frontend/workflow-reconciliation.js";
import type { WorkflowMutationTarget } from "../../src/frontend/workflow-mutation.js";

const projectId = "project";
const approval = { kind: "approval", projectId, stage: "script", artifactVersion: 4, artifactHash: "reviewed" } as const;
const edit = { kind: "edit", projectId, path: "hook", value: "New text" } as const;
const capture = { kind: "capture", projectId, sourceIds: ["a", "b"] } as const;
const confirmedApproval = {
  status: "approved",
  approval: { ...approval, approvalId: "approval", artifactId: "script", approver: "operator", approvedAt: "now" },
  state: { projectId }
};
const scriptStatus = (artifactHash: string) => ({
  artifacts: [{ stageId: "script", artifactVersion: 4, artifactHash: "reviewed" }],
  approvals: [{ stage: "script", status: "current", artifactVersion: 4, artifactHash, issues: [] }]
});
const scriptEdit = (value: string) => ({ artifacts: [{ stageId: "script", editableFields: [
  { kind: "script_section_text", path: "other", value: "New text" },
  { kind: "script_section_text", path: "hook", value }
] }] });

function dashboard(lastValidStage: ShellStageId): ShellDashboardDto {
  return {
    project: { projectId, title: "Test", folderName: "test", source: { kind: "topic", value: "test" },
      updatedAt: "now", lastValidStage, stages: [] },
    selectedStage: lastValidStage, providers: { selections: {}, providers: [] }, readiness: []
  };
}

function Harness({ target, write, readDashboard, readStage }: {
  target: WorkflowMutationTarget;
  write: () => Promise<unknown>;
  readDashboard: () => Promise<ShellDashboardDto>;
  readStage: (stage: ShellStageId) => Promise<unknown>;
}) {
  const origin = target.kind === "capture" ? "sources" : "script";
  const [stage, setStage] = useState<ShellStageId>(origin);
  const [navigation, setNavigation] = useState(1);
  const currentNavigation = useRef(navigation);
  const reconcile: WorkflowActionReconciler = (action, requested, isCurrent, previous) => reconcileWorkflowAction({
    action, requested, previous,
    dashboard: () => observeWorkflowRead(readDashboard, isCurrent, () => {}, String),
    stage: () => observeWorkflowRead(() => readStage(stage), () => isCurrent() && currentNavigation.current === navigation, () => {}, String),
    canAdvance: () => isCurrent() && currentNavigation.current === action.context.navigation,
    advance: destination => observeWorkflowRead(() => readStage(destination),
      () => isCurrent() && currentNavigation.current === action.context.navigation, () => setStage(destination), String)
  });
  const { action, blocked, run, retry } = useWorkflowAction({ projectId, stageId: stage, navigation, recommendedStage: origin }, reconcile);
  return <>
    <p>Showing {stage}</p>
    <button onClick={() => { setNavigation(++currentNavigation.current); setStage("research_brief"); }}>Inspect Research Brief</button>
    <button onClick={() => { setNavigation(++currentNavigation.current); setStage(origin); }}>Return to originating stage</button>
    <button disabled={blocked} onClick={() => void run(target, write)}>Submit</button>
    <WorkflowActionFeedback action={action} onRetry={retry} />
  </>;
}

it("reads the reviewed approval before advancing and reports observed current state", async () => {
  const write = vi.fn(async () => { throw new Error("Lost response"); });
  const readDashboard = vi.fn(async () => dashboard("storyboard"));
  const readStage = vi.fn(async stage => stage === "script" ? scriptStatus("reviewed") : { artifacts: [] });
  render(<Harness target={approval} {...{ write, readDashboard, readStage }} />);
  fireEvent.click(screen.getByRole("button", { name: "Submit" }));
  expect(await screen.findByText("Script approval result is unknown.")).toBeTruthy();
  expect((screen.getByRole("button", { name: "Submit" }) as HTMLButtonElement).disabled).toBe(true);
  fireEvent.click(screen.getByRole("button", { name: "Refresh status" }));
  expect(await screen.findByText("Showing storyboard")).toBeTruthy();
  expect(await screen.findByText(/reviewed Script artifact has a current approval/i)).toBeTruthy();
  expect(screen.queryByText("Script approval saved.")).toBeNull();
  expect(readStage.mock.calls).toEqual([["script"], ["storyboard"]]);
  expect(write).toHaveBeenCalledTimes(1);
});

it("uses the approval identity even when the dashboard recommends the next stage", async () => {
  const write = vi.fn(async () => { throw new Error("Lost response"); });
  const readDashboard = vi.fn(async () => dashboard("storyboard"));
  const readStage = vi.fn(async () => scriptStatus("different"));
  render(<Harness target={approval} {...{ write, readDashboard, readStage }} />);
  fireEvent.click(screen.getByRole("button", { name: "Submit" }));
  fireEvent.click(await screen.findByRole("button", { name: "Refresh status" }));
  expect(await screen.findByText(/current approval is for a different/i)).toBeTruthy();
  expect(screen.getByText("Showing script")).toBeTruthy();
  expect((screen.getByRole("button", { name: "Submit" }) as HTMLButtonElement).disabled).toBe(false);
  expect(write).toHaveBeenCalledTimes(1);
});

it("keeps an unknown Script save blocked until its exact field can be read", async () => {
  const write = vi.fn(async () => { throw new Error("Lost response"); });
  const readDashboard = vi.fn(async () => dashboard("script"));
  const readStage = vi.fn(async () => scriptEdit("Different text")).mockRejectedValueOnce(new Error("Artifacts unavailable"));
  render(<Harness target={edit} {...{ write, readDashboard, readStage }} />);
  fireEvent.click(screen.getByRole("button", { name: "Submit" }));
  fireEvent.click(await screen.findByRole("button", { name: "Refresh status" }));
  expect(await screen.findByText(/stage:.*Artifacts unavailable/i)).toBeTruthy();
  expect((screen.getByRole("button", { name: "Submit" }) as HTMLButtonElement).disabled).toBe(true);
  fireEvent.click(screen.getByRole("button", { name: "Refresh status" }));
  expect(await screen.findByText(/Script field.*different value/i)).toBeTruthy();
  expect((screen.getByRole("button", { name: "Submit" }) as HTMLButtonElement).disabled).toBe(false);
  expect(readDashboard).toHaveBeenCalledTimes(1);
  expect(readStage).toHaveBeenCalledTimes(2);
  expect(write).toHaveBeenCalledTimes(1);
});

it("reports which submitted source IDs could be observed after a lost response", async () => {
  const write = vi.fn(async () => { throw new Error("Lost response"); });
  const readDashboard = vi.fn(async () => dashboard("sources"));
  const readStage = vi.fn(async () => ({ status: "ready", projectId, sources: [
    { sourceId: "a", status: "ready" }, { sourceId: "unrelated", status: "ready" }
  ] }));
  render(<Harness target={capture} {...{ write, readDashboard, readStage }} />);
  fireEvent.click(screen.getByRole("button", { name: "Submit" }));
  fireEvent.click(await screen.findByRole("button", { name: "Refresh status" }));
  expect(await screen.findByText(/a: ready/)).toBeTruthy();
  expect(screen.getByText(/b: unavailable/)).toBeTruthy();
  expect(screen.queryByText(/unrelated/)).toBeNull();
  expect((screen.getByRole("button", { name: "Submit" }) as HTMLButtonElement).disabled).toBe(false);
  expect(write).toHaveBeenCalledTimes(1);
});

it("keeps a confirmed approval visible through its canonical advance", async () => {
  const write = vi.fn(async () => confirmedApproval);
  const readDashboard = vi.fn(async () => dashboard("storyboard"));
  const readStage = vi.fn(async () => ({ artifacts: [] }));
  render(<Harness target={approval} {...{ write, readDashboard, readStage }} />);
  fireEvent.click(screen.getByRole("button", { name: "Submit" }));
  expect(await screen.findByText("Showing storyboard")).toBeTruthy();
  expect(screen.getByText("Script approval saved.")).toBeTruthy();
});

it("preserves explicit navigation while the approval dashboard is delayed", async () => {
  const write = vi.fn(async () => confirmedApproval);
  let finish!: (value: ShellDashboardDto) => void;
  const readDashboard = vi.fn(() => new Promise<ShellDashboardDto>(resolve => { finish = resolve; }));
  const readStage = vi.fn(async (_stage: ShellStageId) => ({ artifacts: [] }));
  render(<Harness target={approval} {...{ write, readDashboard, readStage }} />);
  await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Submit" })); });
  expect(screen.getByText("Script approval saved.")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Inspect Research Brief" }));
  await act(async () => { finish(dashboard("storyboard")); });
  expect(screen.getByText("Showing research_brief")).toBeTruthy();
  expect(screen.queryByText("Script approval saved.")).toBeNull();
  expect(readStage.mock.calls).toEqual([["script"]]);
});

it("leaves an unknown write blocked after supersession and offers a fresh read on return", async () => {
  const write = vi.fn(async () => { throw new Error("Lost response"); });
  let finish!: (value: unknown) => void;
  const readDashboard = vi.fn(async () => dashboard("script"));
  const readStage = vi.fn<(_stage: ShellStageId) => Promise<unknown>>(async () => scriptEdit("New text"))
    .mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
  render(<Harness target={edit} {...{ write, readDashboard, readStage }} />);
  fireEvent.click(screen.getByRole("button", { name: "Submit" }));
  fireEvent.click(await screen.findByRole("button", { name: "Refresh status" }));
  fireEvent.click(screen.getByRole("button", { name: "Inspect Research Brief" }));
  fireEvent.click(screen.getByRole("button", { name: "Return to originating stage" }));
  expect(screen.getByText("Script edit result is unknown.")).toBeTruthy();
  expect((screen.getByRole("button", { name: "Submit" }) as HTMLButtonElement).disabled).toBe(true);
  fireEvent.click(screen.getByRole("button", { name: "Refresh status" }));
  expect(await screen.findByText(/Script field currently matches/)).toBeTruthy();
  await act(async () => { finish(scriptEdit("Old text")); });
  expect(screen.queryByText(/different value/i)).toBeNull();
  expect(readStage.mock.calls).toEqual([["script"], ["script"]]);
  expect(write).toHaveBeenCalledTimes(1);
});

it("retries a failed next-stage read without repeating a successful dashboard or origin read", async () => {
  const write = vi.fn(async () => confirmedApproval);
  const readDashboard = vi.fn(async () => dashboard("storyboard"));
  const readStage = vi.fn(async (_stage: ShellStageId) => ({ artifacts: [] }))
    .mockResolvedValueOnce({ artifacts: [] }).mockRejectedValueOnce(new Error("Next stage unavailable"));
  render(<Harness target={approval} {...{ write, readDashboard, readStage }} />);
  fireEvent.click(screen.getByRole("button", { name: "Submit" }));
  expect(await screen.findByText(/Next stage unavailable/)).toBeTruthy();
  expect(screen.getByText("Showing script")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Refresh status" }));
  expect(await screen.findByText("Showing storyboard")).toBeTruthy();
  expect(screen.getByText("Script approval saved.")).toBeTruthy();
  expect(readDashboard).toHaveBeenCalledTimes(1);
  expect(readStage.mock.calls).toEqual([["script"], ["storyboard"], ["storyboard"]]);
  expect(write).toHaveBeenCalledTimes(1);
});
