// @vitest-environment jsdom
import { asProjectDiscovery } from "../33_narration-timeline-fix-and-loading-performance/discovery-fixture.js";

/**
 * Browser-facing regression coverage for the active artifact review workflow.
 * This suite owns shell behavior at the injected API-client boundary; it does
 * not inspect React component internals or backend persistence details.
 */
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { findProjectResumeButton, findWorkflowTab, getWorkflowTab } from "../21_redesign-guided-frontend-workflow/helpers/project-browser.js";
import { describe, expect, it, vi } from "vitest";

import { App } from "../../src/frontend/App.js";
import type { ShellApiClient } from "../../src/frontend/api-client.js";
import { ShellApiError } from "../../src/frontend/api-client.js";

const activeArtifactReviewState = {
  artifacts: [
    {
      stageId: "research_brief",
      artifactKind: "research_brief",
      artifactId: "research-1",
      artifactVersion: 4,
      artifactHash: "research-hash-4",
      readiness: "ready",
      editableFields: [
        { path: "summary-1", kind: "research_summary", value: "Research finding", label: "Research summary 1" }
      ],
      validationIssues: []
    },
    {
      stageId: "script",
      artifactKind: "script",
      artifactId: "script-1",
      artifactVersion: 4,
      artifactHash: "script-hash-4",
      readiness: "ready",
      editableFields: [{ path: "hook", kind: "script_section_text", value: "Opening hook", label: "Hook" }],
      validationIssues: []
    },
    {
      stageId: "storyboard",
      artifactKind: "storyboard",
      artifactId: "storyboard-1",
      artifactVersion: 4,
      artifactHash: "storyboard-hash-4",
      readiness: "ready",
      editableFields: [
        { path: "opening.platform.visualDescription", kind: "storyboard_scene_field", value: "Wide shot of the platform", label: "Scene 1 VisualDescription" },
        { path: "opening.platform.notes", kind: "storyboard_scene_field", value: "Hold on the platform", label: "Scene 1 Notes" },
        {
          path: "scene-7.onScreenText",
          kind: "storyboard_scene_field",
          value: "On-screen claim",
          label: "Scene 7 On Screen Text"
        },
        {
          path: "scene-7.narration",
          kind: "storyboard_scene_field",
          value: "The dragon is bound for a thousand years.",
          label: "Scene 7 Narration",
          linkedNarration: {
            sceneId: "scene-7",
            expectedVersion: { version: 4, hash: "bundle-hash-4" },
            sections: [{ kind: "grounded_conclusion", text: "The dragon is bound for a thousand years.\n\nThen he is released." }]
          }
        }
      ],
      validationIssues: []
    }
  ],
  approvals: [],
  handoffs: []
} as const;

describe("active artifact review tabs", () => {
  it("previews and saves the linked script text from a storyboard narration edit", async () => {
    const editArtifact = vi.fn(async () => ({ status: "edited" }));
    render(<App apiClient={createApiClient({ editArtifact })} />);
    fireEvent.click(await findProjectResumeButton("Project One"));
    fireEvent.click(await findWorkflowTab("Storyboard"));

    const narration = "The dragon is bound for one thousand years.";
    fireEvent.change(await screen.findByLabelText("Scene 7 Narration"), { target: { value: narration } });
    const preview = screen.getByRole("group", { name: "Linked script preview" });
    expect(preview.querySelector("textarea")?.value).toBe(narration + "\n\nThen he is released.");
    fireEvent.click(screen.getByRole("button", { name: "Save narration and script" }));
    await waitFor(() => expect(editArtifact).toHaveBeenCalledWith("project-1", {
      stageId: "storyboard",
      kind: "linked_scene_narration",
      path: "scene-7",
      expectedVersion: { version: 4, hash: "bundle-hash-4" },
      value: { narration, sections: [{ kind: "grounded_conclusion", text: narration + "\n\nThen he is released." }] }
    }));
  });

  it("shows imported content on every review tab and submits backend-supplied edit coordinates", async () => {
    const editArtifact = vi.fn(async (projectId: string, body: Parameters<ShellApiClient["editArtifact"]>[1]) => {
      if (body.kind !== "script_section_text") return { status: "edited" };
      return {
        status: "edited",
        artifactSet: { projectId, script: { sections: [{ kind: body.path, text: body.value }] } },
        manifest: { projectId },
        approvalChanges: []
      };
    });
    render(<App apiClient={createApiClient({ editArtifact })} />);

    fireEvent.click(await findProjectResumeButton("Project One"));

    await editVisibleField("Research summary 1", "Updated research finding");
    await waitFor(() =>
      expect(editArtifact).toHaveBeenLastCalledWith("project-1", {
        stageId: "research_brief",
        path: "summary-1",
        kind: "research_summary",
        value: "Updated research finding"
      })
    );
    await waitFor(() => expect(screen.queryByRole("status")).toBeNull());

    fireEvent.click(getWorkflowTab("Script"));
    await editVisibleField("Hook", "Updated opening hook");
    await waitFor(() =>
      expect(editArtifact).toHaveBeenLastCalledWith("project-1", {
        stageId: "script",
        path: "hook",
        kind: "script_section_text",
        value: "Updated opening hook"
      })
    );
    expect(await screen.findByText("Script edit saved.")).toBeTruthy();
    await waitFor(() => expect(screen.queryByText("Refreshing status…")).toBeNull());

    fireEvent.click(getWorkflowTab("Storyboard"));
    const opening = within(await screen.findByRole("region", { name: "Scene 1" }));
    const laterScene = within(screen.getByRole("region", { name: "Scene 7" }));
    expect(opening.getByLabelText("Scene 1 VisualDescription")).toBeTruthy();
    expect(opening.queryByLabelText("Scene 7 Narration")).toBeNull();
    expect(laterScene.getByLabelText("Scene 7 Narration")).toBeTruthy();

    await editVisibleField("Scene 1 Notes", "Hold for two beats");
    await waitFor(() =>
      expect(editArtifact).toHaveBeenLastCalledWith("project-1", {
        stageId: "storyboard",
        path: "opening.platform.notes",
        kind: "storyboard_scene_field",
        value: "Hold for two beats"
      })
    );
    await waitFor(() => expect(screen.queryByRole("status")).toBeNull());

    await editVisibleField("Scene 7 On Screen Text", "Updated on-screen claim");
    await waitFor(() =>
      expect(editArtifact).toHaveBeenLastCalledWith("project-1", {
        stageId: "storyboard",
        path: "scene-7.onScreenText",
        kind: "storyboard_scene_field",
        value: "Updated on-screen claim"
      })
    );
    await waitFor(() => expect(screen.queryByRole("status")).toBeNull());
  });

  it("keeps successful import feedback visible while refreshed artifact state is loading", async () => {
    const pendingRefresh = new Promise<unknown>(() => undefined);
    const readActiveArtifacts = vi
      .fn()
      .mockResolvedValueOnce(activeArtifactReviewState)
      .mockReturnValue(pendingRefresh);
    const importArtifacts = vi.fn(async () => ({ status: "imported", version: { version: 5, hash: "bundle-hash-5" } }));
    render(<App apiClient={createApiClient({ readActiveArtifacts, importArtifacts })} />);

    fireEvent.click(await findProjectResumeButton("Project One"));
    await screen.findByDisplayValue("Research finding");
    fireEvent.change(screen.getByLabelText("Import artifact JSON"), { target: { value: '{"schemaVersion":1}' } });
    fireEvent.click(screen.getByRole("button", { name: "Import artifacts" }));

    expect(await screen.findByText("Artifacts imported. Active version: 5.")).toBeTruthy();
    expect(screen.getByRole("status").textContent).toContain("Loading Research Brief");
    expect(readActiveArtifacts).toHaveBeenCalledTimes(2);
  });
});

describe("narration preview tab", () => {
  it("renders missing-audio guidance as tab content instead of a shell API failure", async () => {
    render(
      <App
        apiClient={createApiClient({
          async readNarrationPreview() {
            return {
              status: "blocked",
              issues: [{ code: "missing-audio", message: "Narration has not been generated for this project." }]
            };
          }
        })}
      />
    );

    fireEvent.click(await findProjectResumeButton("Project One"));
    fireEvent.click(await findWorkflowTab("Narration & Subtitles"));

    expect(await screen.findByText("Narration has not been generated for this project.")).toBeTruthy();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("keeps generation blocked and shows guidance when current script approval is missing", async () => {
    render(
      <App
        apiClient={createApiClient({
          async readNarrationPreview() {
            return { status: "blocked", issues: [] };
          },
          async generateNarration() {
            throw new ShellApiError("/api/projects/project-1/narration/generate", 409, {
              status: "blocked",
              issues: [
                {
                  code: "missing-approval",
                  message: "Current script approval is required before narration generation."
                }
              ]
            });
          }
        })}
      />
    );

    fireEvent.click(await findProjectResumeButton("Project One"));
    fireEvent.click(await findWorkflowTab("Narration & Subtitles"));
    fireEvent.click(await screen.findByRole("button", { name: "Generate narration" }));

    expect(await screen.findByText("Current script approval is required before narration generation.")).toBeTruthy();
  });
});

async function editVisibleField(label: string, value: string): Promise<void> {
  const editor = await screen.findByLabelText(label);
  fireEvent.change(editor, { target: { value } });
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: `Save ${label}` }));
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
  expect((editor as HTMLTextAreaElement).value).toBe(value);
}

function createApiClient(overrides: Partial<ShellApiClient> = {}): ShellApiClient {
  return {
    async discoverProjects() {
      return asProjectDiscovery({
        projects: [
          {
            projectId: "project-1",
            folderName: "project-one",
            title: "Project One",
            source: { kind: "topic", value: "artifact review" },
            updatedAt: "2026-07-10T08:00:00.000Z",
            lastValidStage: "research_brief",
            stages: []
          }
        ],
        invalidProjects: []
      });
    },
    async openProject() {
      return {
        project: {
          projectId: "project-1",
          folderName: "project-one",
          title: "Project One",
          source: { kind: "topic", value: "artifact review" },
          updatedAt: "2026-07-10T08:00:00.000Z",
          lastValidStage: "research_brief",
          stages: []
        },
        selectedStage: "research_brief",
        providers: { selections: {}, providers: [] },
        readiness: []
      };
    },
    async readActiveArtifacts() {
      return activeArtifactReviewState;
    },
    async readNumericSpeech(): ReturnType<ShellApiClient["readNumericSpeech"]> {
      return { status: "ready", revision: 0, expressions: [], decisions: [], history: [], plans: {} };
    },
    async editArtifact() {
      return { status: "edited" };
    },
    async importArtifacts() {
      return { status: "imported", version: { version: 5, hash: "bundle-hash-5" } };
    },
    ...overrides
  } as unknown as ShellApiClient;
}
