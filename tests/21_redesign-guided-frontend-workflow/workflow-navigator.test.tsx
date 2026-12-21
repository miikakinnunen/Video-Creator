// @vitest-environment jsdom
import { findProjectResumeButton } from "./helpers/project-browser.js";
import { asProjectDiscovery } from "../33_narration-timeline-fix-and-loading-performance/discovery-fixture.js";

import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { App, type ShellApiClient } from "../../src/frontend/index.js";
import type { ShellDashboardDto, ShellProjectSummaryDto } from "../../src/shared/index.js";

const projectOne: ShellProjectSummaryDto = {
  projectId: "project-1",
  folderName: "project-one",
  title: "Project One",
  source: { kind: "topic", value: "climate funding" },
  updatedAt: "2026-06-30T12:01:00.000Z",
  lastValidStage: "script",
  stages: [
    { stageId: "sources", status: "completed" },
    { stageId: "research_brief", status: "completed" },
    { stageId: "script", status: "in-progress" },
    { stageId: "storyboard", status: "ready" },
    { stageId: "narration_subtitles", status: "blocked", issueMessage: "Generate approved script evidence first." },
    { stageId: "render", status: "failed", issueMessage: "Resolve the render preflight." },
    { stageId: "outputs", status: "stale", issueMessage: "Assessment evidence is stale." }
  ]
};

const projectTwo: ShellProjectSummaryDto = {
  projectId: "project-2",
  folderName: "project-two",
  title: "Project Two",
  source: { kind: "topic", value: "city transit" },
  updatedAt: "2026-07-01T08:00:00.000Z",
  lastValidStage: "sources",
  stages: [
    { stageId: "sources", status: "in-progress" },
    { stageId: "research_brief", status: "ready" },
    { stageId: "script", status: "ready" },
    { stageId: "storyboard", status: "ready" },
    { stageId: "narration_subtitles", status: "ready" },
    { stageId: "render", status: "ready" },
    { stageId: "outputs", status: "ready" }
  ]
};

function dashboard(project: ShellProjectSummaryDto): ShellDashboardDto {
  return {
    project,
    selectedStage: project.lastValidStage ?? "sources",
    providers: { selections: {}, providers: [] },
    readiness: project.stages.map((stage) => ({
      stageId: stage.stageId,
      status: stage.status,
      summary: stage.issueMessage ?? `${stage.stageId} readiness`,
      actionable: stage.status === "in-progress" || stage.status === "ready",
      issues: stage.issueMessage === undefined ? [] : [{ code: "workflow-issue", message: stage.issueMessage }]
    }))
  };
}

describe("guided workflow navigator", () => {
  it("numbers semantic steps, keeps blocked and upcoming work inspectable, and resets selection on project switch", async () => {
    const openProject = vi.fn(async (projectId: string) => dashboard(projectId === "project-1" ? projectOne : projectTwo));
    const apiClient = {
      async discoverProjects() {
        return asProjectDiscovery({ projects: [projectOne, projectTwo], invalidProjects: [] });
      },
      openProject,
      async readActiveArtifacts() {
        return { status: "not-found" as const };
      },
      async readSourceIssues() {
        return { status: "ready", readiness: { ready: [], failed: [] } };
      },
      async readNarrationPreview() {
        return { status: "blocked" as const, issues: [{ code: "missing-script", message: "Approve Script first." }] };
      },
      async readRenderStage() {
        return {
          preflight: { state: "available", data: { status: "blocked", blockingIssues: [], warnings: [], tools: [] } },
          attempt: { state: "empty", data: { status: "none", blockingIssues: [], warnings: [], outputs: [] } },
          logs: { state: "empty", data: { status: "no-render-attempt", entries: [] } },
          outputs: { state: "empty", data: { status: "no-outputs-yet", outputs: [] } }
        };
      },
      async readProductionWorkflow() {
        return {} as never;
      }
    } as unknown as ShellApiClient;

    render(<App apiClient={apiClient} />);

    fireEvent.click(await findProjectResumeButton("Project One"));
    expect(await screen.findByRole("heading", { name: "Project One" })).toBeTruthy();

    expect(screen.getByRole("navigation", { name: "Production workflow" })).toBeTruthy();
    expect(screen.getByRole("tab", { name: "1 Sources Complete" })).toBeTruthy();
    expect(screen.getByRole("tab", { name: "3 Script In progress" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("tab", { name: "5 Narration & Subtitles Blocked" })).toBeTruthy();
    expect(screen.getByRole("tab", { name: "7 Review & Publish Stale" })).toBeTruthy();

    fireEvent.click(screen.getByRole("tab", { name: "4 Storyboard Upcoming" }));
    await waitFor(() => expect(screen.getByRole("tab", { name: "4 Storyboard Upcoming" }).getAttribute("aria-selected")).toBe("true"));
    expect(screen.getByRole("tabpanel", { name: "4 Storyboard Upcoming" })).toBeTruthy();

    fireEvent.click(screen.getByRole("tab", { name: "5 Narration & Subtitles Blocked" }));
    await waitFor(() => expect(screen.getByRole("tab", { name: "5 Narration & Subtitles Blocked" }).getAttribute("aria-selected")).toBe("true"));
    expect(screen.getByRole("tabpanel", { name: "5 Narration & Subtitles Blocked" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "5 Narration & Subtitles" })).toBeTruthy();
    expect(screen.getByText("Approve Script first.")).toBeTruthy();

    fireEvent.click(screen.getByRole("tab", { name: "6 Render Needs attention" }));
    const renderComposition = await screen.findByRole("region", { name: "6 Render" });
    expect(within(renderComposition).getByRole("region", { name: "Render package workflow" })).toBeTruthy();
    expect(within(renderComposition).getByRole("button", { name: "Start render" })).toBeTruthy();

    fireEvent.click(screen.getByRole("tab", { name: "7 Review & Publish Stale" }));
    const outputsComposition = await screen.findByRole("region", { name: "7 Review & Publish" });
    expect(within(outputsComposition).getByRole("region", { name: "Render outputs" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Projects" }));
    fireEvent.click(await findProjectResumeButton("Project Two"));
    await waitFor(() => expect(openProject).toHaveBeenLastCalledWith("project-2", { signal: expect.any(AbortSignal) }));
    expect(await screen.findByRole("heading", { name: "Project Two" })).toBeTruthy();
    expect(screen.getByRole("tab", { name: "1 Sources In progress" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.queryByRole("tabpanel", { name: /Narration & Subtitles/ })).toBeNull();
  });

  it("uses the shared guided composition for Sources and editorial stages without hiding route-backed controls", async () => {
    const apiClient = {
      async discoverProjects() {
        return asProjectDiscovery({ projects: [projectOne], invalidProjects: [] });
      },
      async openProject() {
        return dashboard(projectOne);
      },
      async readSourceIssues() {
        return {
          status: "ready" as const,
          projectId: "project-1",
          readiness: {
            readyCount: 0,
            pendingCount: 0,
            issueCount: 0,
            readySourceIds: [],
            activeSourceIds: [],
            issueBuckets: {}
          },
          approval: { status: "missing" as const },
          sources: [],
          issues: []
        };
      },
      async readActiveArtifacts() {
        return { status: "not-found" as const };
      }
    } as unknown as ShellApiClient;

    render(<App apiClient={apiClient} />);
    fireEvent.click(await findProjectResumeButton("Project One"));
    await screen.findByRole("heading", { name: "Project One" });

    const editorialStages = [
      { tab: "2 Research Brief Complete", region: "2 Research Brief" },
      { tab: "3 Script In progress", region: "3 Script" },
      { tab: "4 Storyboard Upcoming", region: "4 Storyboard" }
    ] as const;

    for (const stage of editorialStages) {
      fireEvent.click(screen.getByRole("tab", { name: stage.tab }));
      const composition = await screen.findByRole("region", { name: stage.region });
      expect(within(composition).getByRole("region", { name: "Recommended next action" })).toBeTruthy();
      expect(within(composition).getByRole("region", { name: "Completion condition" })).toBeTruthy();
      expect(within(composition).getByRole("button", { name: "Import artifacts" })).toBeTruthy();
      expect(within(composition).getByRole("button", { name: "Save stage note" })).toBeTruthy();
    }

    fireEvent.click(screen.getByRole("tab", { name: "1 Sources Complete" }));
    const sources = await screen.findByRole("region", { name: "1 Sources" });
    expect(within(sources).getByRole("button", { name: "Discover sources" })).toBeTruthy();
    expect(within(sources).getByRole("button", { name: "Add source URL" })).toBeTruthy();
    expect(within(sources).getByRole("button", { name: "Approve sources" })).toBeTruthy();
  });
});
