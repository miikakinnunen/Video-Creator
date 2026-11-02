// @vitest-environment jsdom
import { asProjectDiscovery } from "../33_narration-timeline-fix-and-loading-performance/discovery-fixture.js";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { App } from "../../src/frontend/App.js";
import type { ShellApiClient } from "../../src/frontend/api-client.js";
import { findProjectResumeButton } from "../21_redesign-guided-frontend-workflow/helpers/project-browser.js";

it("offers pending removal, blocks conflicting controls, and refreshes counts while retaining sibling and removed rows", async () => {
  const project = { projectId: "curation", folderName: "curation", title: "Curation", source: { kind: "topic" as const, value: "Curation" }, updatedAt: "2026-10-11T10:00:00Z", lastValidStage: "sources" as const, stages: [] };
  const dashboard = { project, selectedStage: "sources" as const, readiness: [], providers: { selections: {}, providers: [] } };
  let removed = false;
  let finish!: () => void;
  const removeSource = vi.fn(async () => {
    await new Promise<void>((resolve) => { finish = resolve; });
    removed = true;
    return { status: "updated" };
  });
  const readSourceIssues = vi.fn(async () => ({
    status: "ready", sources: [
      { sourceId: "remove", url: "https://example.com/remove", title: "Remove candidate", status: removed ? "removed" : "pending", issues: [], artifacts: [] },
      { sourceId: "keep", url: "https://example.com/keep", title: "Keep candidate", status: "pending", issues: [], artifacts: [] }
    ],
    readiness: { readyCount: 0, pendingCount: removed ? 1 : 2, issueCount: 0, readySourceIds: [], activeSourceIds: removed ? ["keep"] : ["remove", "keep"], issueBuckets: {} },
    approval: { status: "missing" }, issues: []
  }));
  const client = { discoverProjects: async () => asProjectDiscovery(({ projects: [project], invalidProjects: [] })), openProject: async () => dashboard, readSourceIssues, removeSource } as unknown as ShellApiClient;
  const view = render(<App apiClient={client} />);
  fireEvent.click(await findProjectResumeButton("Curation"));
  const row = (await screen.findByRole("heading", { name: "Remove candidate" })).closest("article")!;
  fireEvent.click(within(row).getByRole("button", { name: "Remove source" }));
  expect(removeSource).toHaveBeenCalledWith("curation", "remove");
  expect((screen.getByRole("button", { name: "Capture pending sources" }) as HTMLButtonElement).disabled).toBe(true);
  expect((within(row).getByRole("button", { name: "Remove source" }) as HTMLButtonElement).disabled).toBe(true);
  finish();
  await screen.findByText("0 ready, 1 pending, 0 issues");
  await waitFor(() => expect(within(row).queryByRole("button", { name: "Remove source" })).toBeNull());
  expect(screen.getByRole("heading", { name: "Keep candidate" })).toBeTruthy();
  expect(screen.getByText("removed")).toBeTruthy();
  view.unmount();
  render(<App apiClient={client} />);
  fireEvent.click(await findProjectResumeButton("Curation"));
  await screen.findByText("removed");
  expect(screen.getAllByRole("button", { name: "Remove source" })).toHaveLength(1);
});
