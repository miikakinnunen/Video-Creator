// @vitest-environment jsdom

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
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
      async listProjects() {
        return { projects: [projectOne, projectTwo], invalidProjects: [] };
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
      }
    } as unknown as ShellApiClient;

    render(<App apiClient={apiClient} />);

    fireEvent.click(await screen.findByRole("button", { name: "Resume Script" }));
    expect(await screen.findByRole("heading", { name: "Project One" })).toBeTruthy();

    expect(screen.getByRole("navigation", { name: "Production workflow" })).toBeTruthy();
    expect(screen.getByRole("tab", { name: "1 Sources Complete" })).toBeTruthy();
    expect(screen.getByRole("tab", { name: "3 Script In progress" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("tab", { name: "5 Narration & Subtitles Blocked" })).toBeTruthy();
    expect(screen.getByRole("tab", { name: "7 Review & Publish Stale" })).toBeTruthy();

    fireEvent.click(screen.getByRole("tab", { name: "4 Storyboard Upcoming" }));
    await waitFor(() => expect(screen.getByRole("tab", { name: "4 Storyboard Upcoming" }).getAttribute("aria-selected")).toBe("true"));
    expect(screen.getByRole("region", { name: "Storyboard stage" })).toBeTruthy();

    fireEvent.click(screen.getByRole("tab", { name: "5 Narration & Subtitles Blocked" }));
    await waitFor(() => expect(screen.getByRole("tab", { name: "5 Narration & Subtitles Blocked" }).getAttribute("aria-selected")).toBe("true"));
    expect(screen.getByRole("region", { name: "Narration & Subtitles stage" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Projects" }));
    fireEvent.click(screen.getByRole("button", { name: "Resume Sources" }));
    await waitFor(() => expect(openProject).toHaveBeenLastCalledWith("project-2"));
    expect(await screen.findByRole("heading", { name: "Project Two" })).toBeTruthy();
    expect(screen.getByRole("tab", { name: "1 Sources In progress" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.queryByRole("region", { name: "Narration & Subtitles stage" })).toBeNull();
  });
});
