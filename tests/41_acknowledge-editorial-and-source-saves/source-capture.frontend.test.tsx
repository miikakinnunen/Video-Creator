// @vitest-environment jsdom
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { App } from "../../src/frontend/App.js";
import { createShellApiClient, type ShellFetch } from "../../src/frontend/api-client.js";
import { findProjectResumeButton } from "../21_redesign-guided-frontend-workflow/helpers/project-browser.js";

const projectId = "capture-feedback";
const root = `/api/projects/${projectId}`;
const project = { projectId, title: "Capture feedback", folderName: projectId, source: { kind: "topic", value: "Transit" },
  updatedAt: "2026-12-12T10:00:00Z" };

function source(sourceId: string, status: "pending" | "ready" | "failed" | "removed") {
  return { sourceId, title: `Source ${sourceId}`, url: `https://example.test/${sourceId}`, status,
    issues: status === "failed" ? [{ code: "failed", message: "Paste a readable copy.", actions: ["retry", "paste-text"],
      recordedAt: "2026-12-12T10:01:00Z" }] : [], artifacts: [] };
}

function workflow(sources: readonly ReturnType<typeof source>[]) {
  const readySourceIds = sources.filter(({ status }) => status === "ready").map(({ sourceId }) => sourceId);
  return { projectId, status: "ready", sources, approval: { status: "missing" }, issues: [], readiness: {
    readySourceIds, readyCount: readySourceIds.length,
    pendingCount: sources.filter(({ status }) => status === "pending").length,
    issueCount: sources.filter(({ status }) => status === "failed").length,
    activeSourceIds: sources.filter(({ status }) => status !== "removed").map(({ sourceId }) => sourceId), issueBuckets: {}
  } };
}

function captured(batch: readonly ReturnType<typeof source>[], collection = batch) {
  return Response.json({ result: { status: "captured", sources: batch,
    collection: { projectId, sources: Object.fromEntries(collection.map(row => [row.sourceId, row])) } }, workflow: workflow(collection) });
}

async function openSources(sources: readonly ReturnType<typeof source>[], write: ShellFetch) {
  const dashboard = vi.fn(async () => Response.json({ project: { ...project, lastValidStage: "sources", stages: [] },
    selectedStage: "sources", providers: { selections: {}, providers: [] }, readiness: [] }));
  const readSources = vi.fn(async () => Response.json(workflow(sources)));
  const capture = vi.fn(write);
  const fetch: ShellFetch = (url, init) => {
    switch (url) {
      case "/api/projects/discovery": return Promise.resolve(Response.json({ projects: [{ ...project, workflowStatus: "pending" }], invalidProjects: [] }));
      case `${root}/workspace`: return Promise.resolve(Response.json({ projectId, title: project.title, updatedAt: project.updatedAt, workflowStatus: "pending" }));
      case root: return dashboard();
      case `${root}/sources/issues`: return readSources();
      case `${root}/sources/capture`: return capture(url, init);
      default: throw new Error(`Unexpected request ${url}`);
    }
  };
  render(<App apiClient={createShellApiClient({ fetch })} />);
  fireEvent.click(await findProjectResumeButton(project.title));
  await screen.findByRole("heading", { name: "Source readiness" });
  const submit = screen.getByRole<HTMLButtonElement>("button", { name: "Capture pending sources" });
  return { submit, capture, readSources, dashboard };
}

it.each([
  [[], "No pending sources were captured."],
  [[source("one", "ready")], "Source capture completed. 1 source ready."],
  [[source("one", "failed")], "Source capture completed. 1 source needs attention."]
] as const)("reports the result of a %j capture batch", async (batch, message) => {
  const unrelated = source("previous", "ready");
  const before = [...batch.map(({ sourceId }) => source(sourceId, "pending")), unrelated];
  const after = [...batch, unrelated];
  const { submit, readSources, capture } = await openSources(before, async () => captured(batch, after));
  readSources.mockResolvedValueOnce(Response.json(workflow(after)));
  fireEvent.click(submit);
  expect(await screen.findByText(message)).toBeTruthy();
  if (batch.some(({ status }) => status === "failed")) {
    const issue = await screen.findByRole("region", { name: "one issue" });
    expect(within(issue).getByRole("button", { name: "Retry source" })).toBeTruthy();
  }
  expect(JSON.parse(String(capture.mock.calls[0]?.[1]?.body))).toEqual({ sourceIds: batch.map(({ sourceId }) => sourceId) });
});

it("keeps mixed capture evidence and inline recovery when the source read fails, then retries just that read", async () => {
  let resolveCapture!: (value: Response) => void;
  let resolveSources!: (value: Response) => void;
  const batch = [source("one", "ready"), source("two", "failed")];
  const retained = source("previous", "ready");
  const after = [...batch, retained];
  const { submit, capture, readSources, dashboard } = await openSources(
    [source("one", "pending"), source("two", "pending"), retained], () => new Promise(resolve => { resolveCapture = resolve; })
  );
  readSources.mockImplementationOnce(() => new Promise(resolve => { resolveSources = resolve; }));
  fireEvent.click(submit);
  expect(screen.getByText("Capturing pending sources…")).toBeTruthy();
  fireEvent.click(submit);
  expect(capture).toHaveBeenCalledTimes(1);
  await act(async () => resolveCapture(captured(batch, after)));
  const message = "Source capture completed. 1 source ready. 1 source needs attention.";
  expect(screen.getByText(message)).toBeTruthy();
  expect(screen.getByText("Refreshing status…")).toBeTruthy();
  const issue = await screen.findByRole("region", { name: "two issue" });
  expect(within(issue).getByText("Paste a readable copy.")).toBeTruthy();
  expect(within(issue).getByRole("button", { name: "Paste text" })).toBeTruthy();
  expect(screen.getByRole("heading", { name: "Source previous" })).toBeTruthy();
  await act(async () => resolveSources(new Response("<html>gateway timeout</html>", { status: 504 })));
  expect(screen.getByText(message)).toBeTruthy();
  expect(screen.getByText(/Stage: Gateway timeout \(HTTP 504\)/i)).toBeTruthy();
  expect(screen.getByRole("region", { name: "two issue" })).toBeTruthy();
  readSources.mockResolvedValueOnce(Response.json(workflow([source("one", "ready"), source("two", "ready"), retained])));
  fireEvent.click(await screen.findByRole("button", { name: "Refresh status" }));
  expect(await screen.findByText("3 ready, 0 pending, 0 issues")).toBeTruthy();
  expect(screen.queryByRole("region", { name: "two issue" })).toBeNull();
  expect(screen.getByText(message)).toBeTruthy();
  expect(capture).toHaveBeenCalledTimes(1);
  expect(dashboard).toHaveBeenCalledTimes(2);
  expect(readSources).toHaveBeenCalledTimes(3);
});

it("reads back only the submitted pending source IDs after a lost response", async () => {
  const previous = source("previous", "ready");
  const { submit, capture, readSources, dashboard } = await openSources(
    [source("one", "pending"), source("two", "pending"), previous], async () => { throw new Error("Capture response lost"); }
  );
  fireEvent.click(submit);
  expect(await screen.findByText("Source capture result is unknown.")).toBeTruthy();
  expect(submit.disabled).toBe(true);
  expect(JSON.parse(String(capture.mock.calls[0]?.[1]?.body))).toEqual({ sourceIds: ["one", "two"] });
  readSources.mockResolvedValueOnce(Response.json(workflow([source("one", "failed"), previous])));
  fireEvent.click(screen.getByRole("button", { name: "Refresh status" }));
  expect(await screen.findByText("Only part of the submitted source batch could be confirmed from current state.")).toBeTruthy();
  expect(screen.getByText("one: failed")).toBeTruthy();
  expect(screen.getByText("two: unavailable")).toBeTruthy();
  expect(screen.queryByText("previous: ready")).toBeNull();
  await waitFor(() => expect(submit.disabled).toBe(false));
  expect(capture).toHaveBeenCalledTimes(1);
  expect(dashboard).toHaveBeenCalledTimes(2);
  expect(readSources).toHaveBeenCalledTimes(2);
});

it("unblocks an uncertain empty batch after a fresh check and keeps newly pending sources separate", async () => {
  const { submit, capture, readSources } = await openSources([], async () => { throw new Error("Capture response lost"); });
  fireEvent.click(submit);
  expect(await screen.findByText("Source capture result is unknown.")).toBeTruthy();
  expect(submit.disabled).toBe(true);
  readSources.mockResolvedValueOnce(Response.json(workflow([source("new", "pending")])));
  fireEvent.click(screen.getByRole("button", { name: "Refresh status" }));
  expect(await screen.findByText("No pending sources were submitted for this capture.")).toBeTruthy();
  expect(screen.getByRole("heading", { name: "Source new" })).toBeTruthy();
  expect(submit.disabled).toBe(false);
  expect(JSON.parse(String(capture.mock.calls[0]?.[1]?.body))).toEqual({ sourceIds: [] });
  expect(capture).toHaveBeenCalledTimes(1);
});
