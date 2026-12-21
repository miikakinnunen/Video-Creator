// @vitest-environment jsdom
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { App } from "../../src/frontend/App.js";
import { createShellApiClient, type ShellFetch } from "../../src/frontend/api-client.js";
import type { ShellDashboardDto } from "../../src/shared/shell-contracts.js";
import { findProjectResumeButton } from "../21_redesign-guided-frontend-workflow/helpers/project-browser.js";
import { asProjectDiscovery } from "../33_narration-timeline-fix-and-loading-performance/discovery-fixture.js";

const projectId = "script-save";
const dashboard: ShellDashboardDto = {
  project: { projectId, title: "Script save", folderName: projectId, source: { kind: "topic", value: "Transit" },
    updatedAt: "2026-12-12T10:00:00Z", lastValidStage: "script", stages: [] },
  selectedStage: "script", providers: { selections: {}, providers: [] }, readiness: []
};
const submitted = "Revised opening";

function artifacts(value: string) {
  return { artifacts: [{ stageId: "script", readiness: "ready", artifactVersion: 1, artifactHash: "hash", validationIssues: [],
    editableFields: [
      { kind: "script_section_text", path: "hook", value, label: "Hook" },
      { kind: "script_section_text", path: "context", value: submitted, label: "Context" }
    ] }] };
}

async function openScript(write: ShellFetch) {
  const readDashboard = vi.fn(async () => Response.json(dashboard));
  const readArtifacts = vi.fn(async () => Response.json(artifacts("Original opening")));
  const edit = vi.fn(write);
  const fetch: ShellFetch = (url, init) => {
    switch (url) {
      case "/api/projects/discovery": return Promise.resolve(Response.json(asProjectDiscovery({ projects: [dashboard.project], invalidProjects: [] })));
      case `/api/projects/${projectId}/workspace`: {
        const { title, updatedAt } = dashboard.project;
        return Promise.resolve(Response.json({ projectId, title, updatedAt, workflowStatus: "pending" }));
      }
      case `/api/projects/${projectId}`: return readDashboard();
      case `/api/projects/${projectId}/artifacts/active`: return readArtifacts();
      case `/api/projects/${projectId}/artifacts/edit`: return edit(url, init);
      default: throw new Error(`Unexpected request ${url}`);
    }
  };
  render(<App apiClient={createShellApiClient({ fetch })} />);
  fireEvent.click(await findProjectResumeButton("Script save"));
  const hook = await screen.findByRole<HTMLTextAreaElement>("textbox", { name: "Hook" });
  const save = screen.getByRole<HTMLButtonElement>("button", { name: "Save Hook" });
  return { hook, save, edit, readArtifacts, readDashboard };
}

it("acknowledges an accepted no-op while status reads are still pending", async () => {
  let resolveWrite!: (value: Response) => void;
  let resolveDashboard!: (value: Response) => void;
  const { save, edit, readDashboard } = await openScript(() => new Promise(resolve => { resolveWrite = resolve; }));
  readDashboard.mockImplementationOnce(() => new Promise(resolve => { resolveDashboard = resolve; }));
  fireEvent.click(save);
  expect(screen.getByText("Saving Script edit…")).toBeTruthy();
  fireEvent.click(save);
  expect(edit).toHaveBeenCalledTimes(1);
  expect(readDashboard).toHaveBeenCalledTimes(1);
  await act(async () => resolveWrite(Response.json({ status: "edited", manifest: { projectId }, approvalChanges: [],
    artifactSet: { projectId, script: { sections: [{ kind: "hook", text: "Original opening" }] } } })));
  expect(screen.getByText("Script edit saved.")).toBeTruthy();
  expect(screen.getByText("Refreshing status…")).toBeTruthy();
  await act(async () => resolveDashboard(Response.json(dashboard)));
  expect(screen.queryByText("Refreshing status…")).toBeNull();
});

it("keeps the submitted draft and rejection detail without refreshing", async () => {
  const { hook, save, readArtifacts, readDashboard } = await openScript(async () => Response.json({
    status: "invalid", issues: [{ code: "invalid-section", message: "Choose a shorter opening." }]
  }, { status: 409 }));
  fireEvent.change(hook, { target: { value: submitted } });
  fireEvent.click(save);
  expect(await screen.findByText("Script edit was rejected. Choose a shorter opening.")).toBeTruthy();
  expect(hook.value).toBe(submitted);
  expect(save.disabled).toBe(false);
  expect(readArtifacts).toHaveBeenCalledTimes(1);
  expect(readDashboard).toHaveBeenCalledTimes(1);
});

it.each([
  [submitted, "matches the submitted value"], ["Different opening", "has a different value"]
])("reads back the exact submitted field with current value %s after a lost response", async (value, observation) => {
  const { hook, save, edit, readArtifacts, readDashboard } = await openScript(async () => { throw new Error("Write response lost"); });
  fireEvent.change(hook, { target: { value: submitted } });
  fireEvent.click(save);
  expect(await screen.findByText("Script edit result is unknown.")).toBeTruthy();
  expect(hook.value).toBe(submitted);
  expect(save.disabled).toBe(true);
  fireEvent.click(save);
  expect(JSON.parse(String(edit.mock.calls[0]?.[1]?.body))).toEqual({ stageId: "script", path: "hook", kind: "script_section_text", value: submitted });
  readArtifacts.mockResolvedValueOnce(Response.json(artifacts(value)));
  fireEvent.click(screen.getByRole("button", { name: "Refresh status" }));
  expect(await screen.findByText(`The Script field currently ${observation}.`)).toBeTruthy();
  await waitFor(() => expect(save.disabled).toBe(false));
  expect(screen.queryByText("Script edit saved.")).toBeNull();
  expect(edit).toHaveBeenCalledTimes(1);
  expect(readArtifacts).toHaveBeenCalledTimes(2);
  expect(readDashboard).toHaveBeenCalledTimes(2);
});
