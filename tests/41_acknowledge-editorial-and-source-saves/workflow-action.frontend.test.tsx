// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { useWorkflowAction, type WorkflowActionContext } from "../../src/frontend/use-workflow-action.js";
import type { WorkflowMutationTarget } from "../../src/frontend/workflow-mutation.js";

const script = { projectId: "project", stageId: "script", navigation: 1 } as const;
const edit = { kind: "edit", projectId: "project", path: "hook", value: "New text" } as const;
const saved = { status: "edited", manifest: { projectId: "project" }, approvalChanges: [],
  artifactSet: { projectId: "project", script: { sections: [{ kind: "hook", text: "New text" }] } } };

function Harness({ context, target = edit, write }: {
  context: WorkflowActionContext;
  target?: WorkflowMutationTarget;
  write: () => Promise<unknown>;
}) {
  const { action, blocked, run } = useWorkflowAction(context);
  return <>
    <button onClick={() => { void run(target, write); void run(target, write); }}>Submit twice immediately</button>
    <p role="status">{action?.label ?? "No action"} {action?.status} {blocked ? "Blocked" : "Available"}</p>
    <p>{action?.target.kind === "edit" ? action.target.path : ""}</p>
  </>;
}

it("names an in-flight save and admits only one write in the same event", async () => {
  let finish!: (value: unknown) => void;
  const write = vi.fn(() => new Promise(resolve => { finish = resolve; }));
  render(<Harness context={script} write={write} />);
  fireEvent.click(screen.getByRole("button"));
  const submissionCount = write.mock.calls.length;
  const pending = screen.getByRole("status").textContent;
  await act(() => { finish(saved); });
  expect(submissionCount).toBe(1);
  expect(pending).toBe("Saving Script edit pending Blocked");
  expect(screen.getByRole("status").textContent).toBe("Saving Script edit confirmed Available");
});

it("retains a lost response at its original target across tabs and projects", async () => {
  let finish!: (value: unknown) => void;
  const write = vi.fn(() => new Promise(resolve => { finish = resolve; }));
  const { rerender } = render(<Harness context={script} write={write} />);
  fireEvent.click(screen.getByRole("button"));
  rerender(<Harness context={{ ...script, stageId: "sources", navigation: 2 }} write={write} />);
  await act(() => { finish({ status: "edited" }); });
  expect(screen.getByRole("status").textContent).toBe("No action  Available");
  rerender(<Harness context={{ ...script, projectId: "another", navigation: 3 }} write={write} />);
  expect(screen.getByRole("status").textContent).toBe("No action  Available");
  rerender(<Harness context={{ ...script, navigation: 4 }} write={write} />);
  expect(screen.getByRole("status").textContent).toBe("Saving Script edit unknown Blocked");
  expect(screen.getByText("hook")).toBeTruthy();
  fireEvent.click(screen.getByRole("button"));
  expect(write).toHaveBeenCalledTimes(1);
});

it("keeps a late confirmed save from replacing feedback after explicit navigation", async () => {
  let finish!: (value: unknown) => void;
  const write = vi.fn(() => new Promise(resolve => { finish = resolve; }));
  const { rerender } = render(<Harness context={script} write={write} />);
  fireEvent.click(screen.getByRole("button"));
  rerender(<Harness context={{ ...script, stageId: "sources", navigation: 2 }} write={write} />);
  rerender(<Harness context={{ ...script, navigation: 3 }} write={write} />);
  await act(() => { finish(saved); });
  expect(screen.getByRole("status").textContent).toBe("No action  Available");
});
