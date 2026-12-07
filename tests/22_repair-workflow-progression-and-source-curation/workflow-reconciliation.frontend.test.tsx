// @vitest-environment jsdom
import { asProjectDiscovery } from "../33_narration-timeline-fix-and-loading-performance/discovery-fixture.js";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { App } from "../../src/frontend/App.js";
import type { ShellApiClient } from "../../src/frontend/api-client.js";
import { initialShellAppState, shellAppReducer, type ShellAppAction } from "../../src/frontend/app-state.js";
import { shellStageIds, type ShellDashboardDto, type ShellStageId } from "../../src/shared/index.js";
import { findProjectResumeButton, getWorkflowTab } from "../21_redesign-guided-frontend-workflow/helpers/project-browser.js";

function dashboard(recommended: ShellStageId, revision = 0): ShellDashboardDto {
  return {
    project: { projectId: "reconcile", title: "Reconcile", folderName: "reconcile", source: { kind: "topic", value: "Transit" },
      updatedAt: "2026-10-11T10:00:00Z", lastValidStage: recommended,
      stages: shellStageIds.map((stageId, index) => ({ stageId, status: index < shellStageIds.indexOf(recommended) ? "completed" : "ready" })) },
    selectedStage: recommended, providers: { selections: {}, providers: [] },
    readiness: shellStageIds.map((stageId, index) => ({ stageId, status: index < shellStageIds.indexOf(recommended) ? "completed" : "ready",
      actionable: true, summary: `${stageId} evidence revision ${revision}`, issues: [] }))
  };
}

function setup(initial: ShellStageId, next: ShellStageId = initial) {
  let changed = false;
  const mutate = vi.fn(async () => { changed = true; return { status: "succeeded" }; });
  const client = {
    discoverProjects: async () => asProjectDiscovery(({ projects: [dashboard(initial).project], invalidProjects: [] })),
    openProject: vi.fn(async () => dashboard(changed ? next : initial, changed ? 1 : 0)),
    readSourceIssues: vi.fn(async () => ({ status: "ready", sources: [{ sourceId: "candidate", title: "Candidate", url: "https://example.com", status: changed ? "removed" : "pending", issues: [], artifacts: [] }],
      readiness: { readyCount: 0, pendingCount: 1, issueCount: 0, readySourceIds: [], activeSourceIds: ["candidate"], issueBuckets: {} }, approval: { status: "missing" }, issues: [] })),
    readActiveArtifacts: vi.fn(async () => ({ artifacts: ["research_brief", "script", "storyboard"].map((stageId) => ({ stageId, readiness: "ready", artifactVersion: changed ? 2 : 1, artifactHash: changed ? "new-hash" : "old-hash",
      editableFields: [{ path: "title", kind: "text", value: "Original", label: "Title" }], validationIssues: [],
      reviewFlags: [{ flagId: "concern", kind: "tone_concern", artifactKind: stageId, path: "title", message: "Review wording", blocking: true, resolution: { status: changed ? "resolved" : "unresolved" } }] })),
      approvals: ["research_brief", "script", "storyboard"].map((stage) => ({ stage, canApprove: true, canRequestRegeneration: true })), handoffs: [] })),
    readNarrationPreview: vi.fn(async () => ({ status: "ready", warnings: [], segments: [{ segmentId: "segment-1", sourceLabel: "Hook", textPreview: "Transit", status: "ready", warnings: [] }] })),
    readNarrationRenderPreflight: async () => ({ status: "blocked", issues: [] }),
    readNarrationReadiness: async () => ({ status: "blocked", issues: [], warnings: [], audioArtifactRefs: [], subtitleExportRefs: [] }),
    removeSource: mutate, approveSourceReadiness: mutate, editArtifact: mutate, importArtifacts: vi.fn(async (): Promise<unknown> => { changed = true; return { status: "imported" }; }),
    approveStage: vi.fn(async () => { changed = true; return { status: "approved" }; }), requestRegeneration: mutate, resolveReviewFlag: mutate,
    generateNarration: mutate, generateSubtitleTiming: mutate, exportSubtitles: mutate, regenerateNarrationSegment: mutate
  };
  return { client: client as unknown as ShellApiClient, mocks: client };
}

async function open(client: ShellApiClient) {
  render(<App apiClient={client} />);
  fireEvent.click(await findProjectResumeButton("Reconcile"));
  await screen.findAllByText(/evidence revision 0/);
}

it.each([
  ["sources", "Remove source"], ["sources", "Approve sources"],
  ["script", "Save Title"], ["script", "Request regenerate Script"],
  ["narration_subtitles", "Generate narration"], ["narration_subtitles", "Generate subtitle timing"],
  ["narration_subtitles", "Export subtitles"], ["narration_subtitles", "Regenerate segment-1"]
] as const)("reconciles dashboard and stage evidence after %s / %s", async (stage, button) => {
  const { client, mocks } = setup(stage);
  await open(client);
  fireEvent.click(await screen.findByRole("button", { name: button }));
  await screen.findAllByText(`${stage} evidence revision 1`);
  expect(mocks.openProject).toHaveBeenCalledTimes(2);
  expect(getWorkflowTab(stage === "narration_subtitles" ? "Narration & Subtitles" : stage === "sources" ? "Sources" : "Script").getAttribute("aria-selected")).toBe("true");
});

it("refreshes flag readiness and exact approval identity without moving explicit inspection", async () => {
  const { client, mocks } = setup("storyboard", "research_brief");
  await open(client);
  fireEvent.click(getWorkflowTab("Script"));
  const flag = within(await screen.findByRole("region", { name: "Review flag concern" }));
  expect(flag.getByText("Review wording")).toBeTruthy();
  fireEvent.change(flag.getByRole("textbox", { name: "Resolution notes" }), { target: { value: "Checked" } });
  fireEvent.click(flag.getByRole("button", { name: "Resolve review flag" }));
  await screen.findAllByText("script evidence revision 1");
  expect(getWorkflowTab("Script").getAttribute("aria-selected")).toBe("true");
  fireEvent.click(screen.getByRole("button", { name: "Approve Script" }));
  await waitFor(() => expect(mocks.approveStage).toHaveBeenCalledWith("reconcile", { stage: "script", artifactVersion: 2, artifactHash: "new-hash", approver: "local-operator" }));
  await waitFor(() => expect(mocks.openProject).toHaveBeenCalledTimes(3));
  expect(getWorkflowTab("Script").getAttribute("aria-selected")).toBe("true");
});

it.each([["research_brief", "Research Brief", "script", "Script"], ["script", "Script", "storyboard", "Storyboard"],
  ["storyboard", "Storyboard", "narration_subtitles", "Narration & Subtitles"]] as const)("advances approval of recommended %s to %s", async (initial, label, next, nextLabel) => {
  const { client } = setup(initial, next);
  await open(client);
  fireEvent.click(await screen.findByRole("button", { name: `Approve ${label}` }));
  await waitFor(() => expect(getWorkflowTab(nextLabel).getAttribute("aria-selected")).toBe("true"));
  await screen.findAllByText(`${next} evidence revision 1`);
});

it("selects Research Brief after successful import from another editorial tab", async () => {
  const { client } = setup("sources", "research_brief");
  await open(client);
  fireEvent.click(getWorkflowTab("Storyboard"));
  await screen.findByLabelText("Title");
  fireEvent.change(await screen.findByLabelText("Import artifact JSON"), { target: { value: "{}" } });
  fireEvent.click(screen.getByRole("button", { name: "Import artifacts" }));
  await waitFor(() => expect(getWorkflowTab("Research Brief").getAttribute("aria-selected")).toBe("true"));
  await screen.findAllByText("research_brief evidence revision 1");
});

it("keeps explicit inspection chosen while an approval is pending", async () => {
  const { client, mocks } = setup("research_brief", "script");
  let finish!: () => void;
  mocks.approveStage.mockImplementationOnce(async () => {
    await new Promise<void>((resolve) => { finish = resolve; });
    return { status: "approved" };
  });
  mocks.openProject.mockImplementationOnce(async () => dashboard("research_brief"));
  mocks.openProject.mockImplementation(async () => dashboard("script", 1));
  await open(client);
  fireEvent.click(await screen.findByRole("button", { name: "Approve Research Brief" }));
  fireEvent.click(getWorkflowTab("Storyboard"));
  await screen.findAllByText("storyboard evidence revision 0");
  finish();
  await screen.findAllByText("storyboard evidence revision 1");
  expect(getWorkflowTab("Storyboard").getAttribute("aria-selected")).toBe("true");
});

it("preserves visible stage evidence and exposes a dashboard refresh failure", async () => {
  const { client, mocks } = setup("script");
  await open(client);
  mocks.openProject.mockRejectedValueOnce(new Error("Dashboard unavailable; retry."));
  fireEvent.click(await screen.findByRole("button", { name: "Save Title" }));
  await screen.findByText("Dashboard unavailable; retry.");
  expect(screen.getByLabelText("Title")).toBeTruthy();
  expect(screen.getAllByText("script evidence revision 0").length).toBeGreaterThan(0);
});

it("keeps fresh dashboard guidance when the selected-stage refresh fails", async () => {
  const { client, mocks } = setup("script");
  await open(client);
  await screen.findByLabelText("Title");
  mocks.readActiveArtifacts.mockRejectedValueOnce(new Error("Editorial read unavailable; retry."));
  fireEvent.click(screen.getByRole("button", { name: "Save Title" }));
  await screen.findByText("Editorial read unavailable; retry.");
  expect(screen.getAllByText("script evidence revision 1").length).toBeGreaterThan(0);
  expect(screen.getByLabelText("Title")).toBeTruthy();
});

it("updates badges without applying a late artifact read over a newly inspected source tab", async () => {
  const { client, mocks } = setup("script", "storyboard");
  await open(client);
  await screen.findByLabelText("Title");
  let finish!: (value: Awaited<ReturnType<typeof mocks.readActiveArtifacts>>) => void;
  const artifacts = await mocks.readActiveArtifacts();
  mocks.readActiveArtifacts.mockImplementationOnce(() => new Promise((resolve) => { finish = resolve; }));
  fireEvent.click(screen.getByRole("button", { name: "Save Title" }));
  await waitFor(() => expect(finish).toBeTypeOf("function"));
  fireEvent.click(getWorkflowTab("Sources"));
  await screen.findByRole("heading", { name: "Candidate" });
  finish(artifacts);
  await screen.findAllByText("sources evidence revision 1");
  expect(screen.getByRole("heading", { name: "Candidate" })).toBeTruthy();
  expect(getWorkflowTab("Sources").getAttribute("aria-selected")).toBe("true");
});

it("refreshes a rejected import without advancing inspection or claiming success", async () => {
  const { client, mocks } = setup("sources");
  mocks.importArtifacts.mockImplementationOnce(async () => ({ status: "invalid", issues: [{ code: "invalid-bundle", message: "Bundle needs correction." }] }));
  await open(client);
  fireEvent.click(getWorkflowTab("Storyboard"));
  await screen.findByLabelText("Title");
  fireEvent.change(screen.getByLabelText("Import artifact JSON"), { target: { value: "{}" } });
  fireEvent.click(screen.getByRole("button", { name: "Import artifacts" }));
  await screen.findByText("Bundle needs correction.");
  await waitFor(() => expect(mocks.openProject).toHaveBeenCalledTimes(2));
  expect(getWorkflowTab("Storyboard").getAttribute("aria-selected")).toBe("true");
  expect(screen.queryByText("Artifacts imported.")).toBeNull();
});

it("reducer reconciles dashboard and stage atomically while retaining package feedback", () => {
  const feedback = { projectId: "reconcile", taskId: "task", result: { status: "imported" } };
  const state = { ...initialShellAppState, dashboard: dashboard("script"), selectedStage: "script" as const, packageMutationFeedback: feedback };
  const next = shellAppReducer(state, { type: "workflow-refresh-success", dashboard: dashboard("storyboard", 1),
    expectedStage: "script", stageId: "storyboard", stageData: { evidence: "fresh" } });
  expect(next).toMatchObject({ dashboard: dashboard("storyboard", 1), selectedStage: "storyboard", stageData: { evidence: "fresh" }, packageMutationFeedback: feedback });
});

it("reducer rejects another project's refresh and preserves a newer inspection selection", () => {
  const state = { ...initialShellAppState, dashboard: dashboard("script"), selectedStage: "sources" as const, stageData: { source: "visible" } };
  const action: ShellAppAction = { type: "workflow-refresh-success", dashboard: dashboard("storyboard", 1), expectedStage: "script", stageId: "storyboard", stageData: { artifact: "late" } };
  expect(shellAppReducer(state, action)).toMatchObject({ dashboard: dashboard("storyboard", 1), selectedStage: "sources", stageData: state.stageData });
  const other = { ...state, dashboard: { ...dashboard("sources"), project: { ...dashboard("sources").project, projectId: "another" } } };
  expect(shellAppReducer(other, action)).toBe(other);
});
