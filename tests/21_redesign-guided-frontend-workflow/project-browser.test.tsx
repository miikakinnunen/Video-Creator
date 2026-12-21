// @vitest-environment jsdom
import { asProjectDiscovery } from "../33_narration-timeline-fix-and-loading-performance/discovery-fixture.js";

import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { App, type ShellApiClient } from "../../src/frontend/index.js";

describe("guided project browser", () => {
  it("renders one structured project card with one unambiguous resume action", async () => {
    const apiClient = {
      async discoverProjects() {
        return asProjectDiscovery({
          projects: [
            {
              projectId: "project-1",
              folderName: "project-one",
              title: "Project One",
              source: { kind: "topic" as const, value: "climate funding" },
              updatedAt: "2026-06-30T12:01:00.000Z",
              lastValidStage: "research_brief" as const,
              stages: [
                { stageId: "sources" as const, status: "completed" as const },
                { stageId: "research_brief" as const, status: "in-progress" as const },
                { stageId: "script" as const, status: "ready" as const },
                { stageId: "storyboard" as const, status: "ready" as const },
                { stageId: "narration_subtitles" as const, status: "ready" as const },
                { stageId: "render" as const, status: "ready" as const },
                { stageId: "outputs" as const, status: "ready" as const }
              ]
            }
          ],
          invalidProjects: []
        });
      }
    } as unknown as ShellApiClient;

    render(<App apiClient={apiClient} />);

    const card = await screen.findByRole("article", { name: "Project One" });
    expect(within(card).getByRole("heading", { name: "Project One" })).toBeTruthy();
    expect(within(card).getByText("Workflow status pending")).toBeTruthy();
    expect(within(card).queryByRole("progressbar")).toBeNull();
    expect(card.querySelector('time[datetime="2026-06-30T12:01:00.000Z"]')).toBeTruthy();
    expect(within(card).getAllByRole("button")).toHaveLength(1);
    expect(within(card).getByRole("button", { name: "Open project" })).toBeTruthy();
    expect(screen.getAllByText("Project One")).toHaveLength(1);
  });

  it("loads the authoritative dashboard after creating a project", async () => {
    const project = {
      projectId: "project-2",
      folderName: "project-two",
      title: "New Project",
      source: { kind: "topic" as const, value: "New Project" },
      updatedAt: "2026-07-22T17:00:00.000Z",
      lastValidStage: "sources" as const,
      stages: [{ stageId: "sources" as const, status: "in-progress" as const }]
    };
    const openProject = vi.fn(async () => ({
      project,
      selectedStage: "sources" as const,
      providers: {
        selections: { discovery: "brave-search" },
        providers: [
          {
            stage: "discovery" as const,
            providerId: "brave-search",
            configured: true,
            requiredSettings: [],
            issues: []
          }
        ]
      },
      readiness: [
        { stageId: "sources" as const, status: "ready" as const, summary: "Sources can be collected.", issues: [] }
      ]
    }));
    const apiClient = {
      async discoverProjects() {
        return asProjectDiscovery({ projects: [], invalidProjects: [] });
      },
      async createProject() {
        return { project };
      },
      openProject,
      async readSourceIssues() {
        return { status: "ready", readiness: { ready: [], failed: [] } };
      }
    } as unknown as ShellApiClient;

    render(<App apiClient={apiClient} />);

    await screen.findByRole("heading", { name: "Projects" });
    fireEvent.change(screen.getByLabelText("Project topic or recent-news query"), { target: { value: "New Project" } });
    fireEvent.click(screen.getByRole("button", { name: "Create project" }));

    await waitFor(() => expect(openProject).toHaveBeenCalledWith("project-2", { signal: expect.any(AbortSignal) }));
    expect(await screen.findByRole("heading", { name: "New Project" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "Provider summary" }).textContent).toContain("brave-search");
    expect(screen.getByRole("region", { name: "Provider summary" }).textContent).toContain("Configured");
  });
});
