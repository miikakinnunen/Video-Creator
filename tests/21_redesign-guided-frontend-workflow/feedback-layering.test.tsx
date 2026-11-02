// @vitest-environment jsdom
import { asProjectDiscovery } from "../33_narration-timeline-fix-and-loading-performance/discovery-fixture.js";

import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { App, type ShellApiClient } from "../../src/frontend/index.js";

describe("operator feedback layering", () => {
  it("preserves readable stage evidence while placing transport detail behind concise recovery guidance", async () => {
    let reads = 0;
    const apiClient = {
      async discoverProjects() {
        return asProjectDiscovery({
          projects: [{
            projectId: "project-1",
            folderName: "project-one",
            title: "Project One",
            source: { kind: "topic" as const, value: "climate funding" },
            updatedAt: "2026-07-22T18:00:00.000Z",
            lastValidStage: "sources" as const,
            stages: [{ stageId: "sources" as const, status: "in-progress" as const }]
          }],
          invalidProjects: []
        });
      },
      async openProject() {
        return {
          project: {
            projectId: "project-1",
            folderName: "project-one",
            title: "Project One",
            source: { kind: "topic" as const, value: "climate funding" },
            updatedAt: "2026-07-22T18:00:00.000Z",
            lastValidStage: "sources" as const,
            stages: [{ stageId: "sources" as const, status: "in-progress" as const }]
          },
          selectedStage: "sources" as const,
          providers: { selections: {}, providers: [] },
          readiness: [{ stageId: "sources" as const, status: "in-progress" as const, summary: "Review collected sources.", issues: [] }]
        };
      },
      async readSourceIssues() {
        reads += 1;
        if (reads > 1) throw new Error("GET /api/projects/project-1/sources ECONNRESET");
        return {
          status: "ready" as const,
          projectId: "project-1",
          readiness: { readyCount: 1, pendingCount: 0, issueCount: 0, readySourceIds: ["source-1"], activeSourceIds: ["source-1"], issueBuckets: {} },
          approval: { status: "missing" as const },
          sources: [{ sourceId: "source-1", url: "https://example.com/evidence", title: "Readable source", status: "ready", artifacts: [], issues: [] }],
          issues: []
        };
      }
    } as unknown as ShellApiClient;

    render(<App apiClient={apiClient} />);
    fireEvent.click(await screen.findByRole("button", { name: "Open project" }));
    expect(await screen.findByRole("heading", { name: "Readable source" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Refresh Sources" }));

    const feedback = await screen.findByRole("alert", { name: "Sources could not be updated." });
    expect(within(feedback).getByText("Visible stage evidence is preserved. Retry when the backend is available.")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Readable source" })).toBeTruthy();
    const details = within(feedback).getByText("Technical details").closest("details");
    expect(details?.hasAttribute("open")).toBe(false);
    expect(within(details as HTMLElement).getByText("GET /api/projects/project-1/sources ECONNRESET")).toBeTruthy();
    await waitFor(() => expect(reads).toBe(2));
  });
});
