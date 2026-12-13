import { withWorkflowRenderFixture } from "../34_render-readiness-timeout/fixtures/workflow-client.js";
import { asProjectDiscovery } from "../33_narration-timeline-fix-and-loading-performance/discovery-fixture.js";
/**
 * Frontend workflow smoke tests for the local operator shell.
 * These tests exercise the React app through user-visible behavior with an
 * injected API client; they do not inspect component internals or project files.
 */
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { findProjectResumeButton, getWorkflowTab } from "../21_redesign-guided-frontend-workflow/helpers/project-browser.js";
import { qualityWorkflow } from "../24_repair-quality-assessment-tracking/fixtures.js";
import { describe, expect, it, vi } from "vitest";

import { App } from "../../src/frontend/App.js";
import type { ShellApiClient } from "../../src/frontend/api-client.js";
import { ShellApiError } from "../../src/frontend/api-client.js";

function createApiClient(overrides: Partial<ShellApiClient> = {}): ShellApiClient {
  return withWorkflowRenderFixture({
    async discoverProjects() {
      return asProjectDiscovery({
        projects: [
          {
            projectId: "project-1",
            folderName: "project-one",
            title: "Project One",
            source: { kind: "topic", value: "climate funding" },
            updatedAt: "2026-06-30T12:01:00.000Z",
            lastValidStage: "research_brief",
            stages: [
              { stageId: "sources", status: "completed" },
              { stageId: "research_brief", status: "in-progress" },
              { stageId: "script", status: "ready" },
              { stageId: "storyboard", status: "ready" },
              { stageId: "narration_subtitles", status: "ready" },
              { stageId: "render", status: "ready" },
              { stageId: "outputs", status: "ready" }
            ]
          }
        ],
        invalidProjects: []
      });
    },
    async createProject() {
      throw new Error("createProject was not expected.");
    },
    async openProject() {
      throw new Error("openProject was not expected.");
    },
    async selectProject() {
      throw new Error("selectProject was not expected.");
    },
    async resumeProject() {
      throw new Error("resumeProject was not expected.");
    },
    async readProviders() {
      throw new Error("readProviders was not expected.");
    },
    async readReadiness() {
      return { readiness: [] };
    },
    async readSourceIssues() {
      return { status: "ready", readiness: { ready: [], failed: [] } };
    },
    async discoverSources() {
      throw new Error("discoverSources was not expected.");
    },
    async addManualSourceUrl() {
      throw new Error("addManualSourceUrl was not expected.");
    },
    async captureSources() {
      throw new Error("captureSources was not expected.");
    },
    async approveSourceReadiness() {
      throw new Error("approveSourceReadiness was not expected.");
    },
    async retrySource() {
      throw new Error("retrySource was not expected.");
    },
    async removeSource() {
      throw new Error("removeSource was not expected.");
    },
    async pasteSourceText() {
      throw new Error("pasteSourceText was not expected.");
    },
    async uploadSourceScreenshot() {
      throw new Error("uploadSourceScreenshot was not expected.");
    },
    async continueSourceWithWarning() {
      throw new Error("continueSourceWithWarning was not expected.");
    },
    async readActiveArtifacts() {
      return { status: "not-found" };
    },
    async importArtifacts() {
      throw new Error("importArtifacts was not expected.");
    },
    async editArtifact() {
      throw new Error("editArtifact was not expected.");
    },
    async editStageNote() {
      throw new Error("editStageNote was not expected.");
    },
    async approveStage() {
      throw new Error("approveStage was not expected.");
    },
    async requestRegeneration() {
      throw new Error("requestRegeneration was not expected.");
    },
    async readNarrationPreview() {
      return { status: "blocked", issues: [] };
    },
    async generateNarration() {
      throw new Error("generateNarration was not expected.");
    },
    async regenerateNarrationSegment() {
      throw new Error("regenerateNarrationSegment was not expected.");
    },
    async generateSubtitleTiming() {
      throw new Error("generateSubtitleTiming was not expected.");
    },
    async exportSubtitles() {
      throw new Error("exportSubtitles was not expected.");
    },
    async generateProductionTimeline() {
      throw new Error("generateProductionTimeline was not expected.");
    },
    async readNarrationReadiness() {
      return { status: "blocked", issues: [], warnings: [], audioArtifactRefs: [], subtitleExportRefs: [] };
    },
    async readNarrationRenderPreflight() {
      return { status: "blocked", issues: [] };
    },
    async readRenderStage() {
      return {
        preflight: {
          state: "available",
          data: {
            status: "ready",
            renderPackage: {
              projectId: "project-1", packageId: "shell-package", packageVersion: 1, packageHash: "shell-package-hash", approvalId: "shell-approval",
              packageRoot: "render-package", entrypoint: "render-package/index.html",
              renderSettings: { entrypoint: "render-package/index.html", width: 1920, height: 1080, fps: 30, durationMs: 2000, background: "black", audioMixPolicy: "replace" },
              timelineIdentity: { artifactId: "production-timeline", artifactVersion: 1, artifactHash: "timeline-hash", durationMs: 2000 },
              members: [], previews: [], packageWarnings: []
            },
            requiredAssetIds: [],
            subtitleArtifactRefs: [],
            blockingIssues: [],
            warnings: [],
            tools: []
          }
        },
        attempt: { state: "empty", data: { status: "none", blockingIssues: [], warnings: [], outputs: [] } },
        logs: { state: "empty", data: { status: "no-render-attempt", entries: [] } },
        outputs: { state: "empty", data: { status: "no-outputs-yet", outputs: [] } }
      };
    },
    async readRenderPreflight() {
      return {
        status: "ready",
        requiredAssetIds: [],
        subtitleArtifactRefs: [],
        blockingIssues: [],
        warnings: [],
        tools: []
      };
    },
    async startRender() {
      throw new Error("startRender was not expected.");
    },
    async readRenderStatus() {
      return { status: "none", blockingIssues: [], warnings: [], outputs: [] };
    },
    async readRenderLogs() {
      return { status: "no-render-attempt", entries: [] };
    },
    async discoverRenderOutputs() {
      return { status: "no-outputs-yet", outputs: [] };
    },
    async readProductionWorkflow() {
      return {
        status: "unavailable",
        code: "production-workflow-unavailable",
        message: "Production workflow is not configured."
      } as never;
    },
    async chooseRecovery() {
      throw new Error("chooseRecovery was not expected.");
    },
    ...overrides
  } as unknown as ShellApiClient);
}

describe("App", () => {
  it("opens to a project browser populated from the injected API client", async () => {
    render(<App apiClient={createApiClient()} />);

    expect(await screen.findByRole("heading", { name: "Projects" })).toBeTruthy();
    expect(await findProjectResumeButton("Project One")).toBeTruthy();
    expect(screen.getByText("Workflow status pending")).toBeTruthy();
  });

  it("supports empty, validation, create, select, and reopen project browser states", async () => {
    const createProject = vi.fn(async () => ({
      project: {
        projectId: "project-2",
        folderName: "project-two",
        title: "New Project",
        source: { kind: "topic" as const, value: "New Project" },
        updatedAt: "2026-06-30T12:03:00.000Z",
        lastValidStage: null,
        stages: []
      }
    }));
    const openProject = vi.fn(async () => ({
      project: {
        projectId: "project-2",
        folderName: "project-two",
        title: "New Project",
        source: { kind: "topic" as const, value: "New Project" },
        updatedAt: "2026-06-30T12:03:00.000Z",
        lastValidStage: null,
        stages: []
      },
      selectedStage: "sources" as const,
      providers: { selections: {}, providers: [] },
      readiness: []
    }));

    render(
      <App
        apiClient={createApiClient({
          async discoverProjects() {
            return asProjectDiscovery({ projects: [], invalidProjects: [] });
          },
          createProject,
          openProject,
          selectProject: openProject
        })}
      />
    );

    expect(await screen.findByText("No projects yet")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Create project" }));
    expect((await screen.findByRole("alert")).textContent).toBe("Enter a topic or query.");

    fireEvent.change(screen.getByLabelText("Project topic or recent-news query"), { target: { value: "New Project" } });
    fireEvent.click(screen.getByRole("button", { name: "Create project" }));
    expect(createProject).toHaveBeenCalledWith({ source: { kind: "topic", value: "New Project" } });
    expect(await screen.findByRole("heading", { name: "New Project" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Projects" }));
    fireEvent.click(await findProjectResumeButton("New Project"));
    await waitFor(() => expect(openProject).toHaveBeenCalledWith("project-2", { signal: expect.any(AbortSignal) }));
  });

  it("renders a dashboard frame with project identity providers recovery and stage tabs", async () => {
    render(
      <App
        apiClient={createApiClient({
          async openProject() {
            return {
              project: {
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
                  { stageId: "narration_subtitles", status: "ready" },
                  { stageId: "render", status: "ready" },
                  { stageId: "outputs", status: "ready" }
                ]
              },
              selectedStage: "script",
              providers: {
                selections: { discovery: "brave-search" },
                providers: [
                  {
                    stage: "discovery",
                    providerId: "brave-search",
                    configured: false,
                    requiredSettings: [{ settingName: "BRAVE_API_KEY", present: false, secret: true }],
                    issues: [{ code: "missing-configuration", field: "BRAVE_API_KEY", message: "Missing Brave key." }]
                  }
                ]
              },
              readiness: [],
              recovery: {
                kind: "external-change",
                message: "Project metadata changed on disk.",
                choices: ["reload-project"],
                stageId: "script"
              }
            };
          }
        })}
      />
    );

    fireEvent.click(await findProjectResumeButton("Project One"));

    expect(await screen.findByRole("heading", { name: "Project One" })).toBeTruthy();
    expect(screen.getByText("brave-search")).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toContain("Project metadata changed on disk.");
    expect(getWorkflowTab("Script").getAttribute("aria-selected")).toBe("true");
    expect(getWorkflowTab("Sources")).toBeTruthy();
    expect(getWorkflowTab("Review & Publish")).toBeTruthy();
  });

  it("opens narration subtitles tab and runs narration generation regeneration export and refresh actions", async () => {
    const readNarrationPreview = vi.fn(async () => ({
      status: "ready" as const,
      segments: [
        {
          segmentId: "script-hook",
          sourceLabel: "hook",
          textPreview: "A city budget vote could change how often buses arrive.",
          status: "pending" as const,
          warnings: [],
          issues: [{ code: "missing-audio", message: "Narration audio is missing for this segment." }]
        }
      ],
      warnings: [{ code: "provider-generation-failed", message: "Local timing is estimated.", providerId: "local-tts" }]
    }));
    const generateNarration = vi.fn(async () => ({ status: "generated" as const, state: {} as never }));
    const regenerateNarrationSegment = vi.fn(async () => ({ status: "generated" as const, state: {} as never }));
    const generateSubtitleTiming = vi.fn(async () => ({ status: "generated" as const, cues: [] }));
    const exportSubtitles = vi.fn(async () => ({ status: "exported" as const, exports: [] }));
    const readNarrationReadiness = vi.fn(async () => ({
      status: "blocked" as const,
      issues: [{ code: "missing-audio", message: "Narration audio is missing for required script segments." }],
      warnings: [],
      audioArtifactRefs: [],
      subtitleExportRefs: []
    }));
    render(
      <App
        apiClient={createApiClient({
          async openProject() {
            return {
              project: {
                projectId: "project-1",
                folderName: "project-one",
                title: "Project One",
                source: { kind: "topic", value: "climate funding" },
                updatedAt: "2026-06-30T12:01:00.000Z",
                lastValidStage: "narration_subtitles",
                stages: []
              },
              selectedStage: "narration_subtitles",
              providers: { selections: { tts: "local-tts" }, providers: [] },
              readiness: []
            };
          },
          readNarrationPreview,
          generateNarration,
          regenerateNarrationSegment,
          generateSubtitleTiming,
          exportSubtitles,
          readNarrationReadiness
        })}
      />
    );

    fireEvent.click(await findProjectResumeButton("Project One"));

    expect(await screen.findByRole("heading", { name: "Project One" })).toBeTruthy();
    expect(await screen.findByText("A city budget vote could change how often buses arrive.")).toBeTruthy();
    expect(screen.getByText("Narration audio is missing for this segment.")).toBeTruthy();
    expect(screen.getByText("Local timing is estimated.")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Generate narration" }));
    await waitFor(() => expect(generateNarration).toHaveBeenCalledWith("project-1"));

    fireEvent.click(screen.getByRole("button", { name: "Regenerate script-hook" }));
    await waitFor(() => expect(regenerateNarrationSegment).toHaveBeenCalledWith("project-1", "script-hook"));

    fireEvent.click(screen.getByRole("button", { name: "Generate subtitle timing" }));
    await waitFor(() => expect(generateSubtitleTiming).toHaveBeenCalledWith("project-1"));

    fireEvent.click(screen.getByRole("button", { name: "Export subtitles" }));
    await waitFor(() => expect(exportSubtitles).toHaveBeenCalledWith("project-1"));

    fireEvent.click(screen.getByRole("button", { name: "Refresh readiness" }));
    await waitFor(() => expect(readNarrationReadiness).toHaveBeenCalledWith("project-1"));
    expect(await screen.findByText("Narration audio is missing for required script segments.")).toBeTruthy();
  });

  it("locks narration submissions through generation and workflow refresh, including after a tab switch", async () => {
    const dashboard = {
      project: {
        projectId: "project-1", folderName: "project-one", title: "Project One",
        source: { kind: "topic" as const, value: "climate funding" },
        updatedAt: "2026-06-30T12:01:00.000Z", lastValidStage: "narration_subtitles" as const, stages: []
      },
      selectedStage: "narration_subtitles" as const, providers: { selections: {}, providers: [] }, readiness: []
    };
    const generated = { status: "generated" as const, state: {} as never };
    let finishGeneration!: (value: typeof generated) => void;
    let finishRefresh!: (value: typeof dashboard) => void;
    const generation = new Promise<typeof generated>(resolve => { finishGeneration = resolve; });
    const refresh = new Promise<typeof dashboard>(resolve => { finishRefresh = resolve; });
    const generateNarration = vi.fn(() => generation);
    const regenerateNarrationSegment = vi.fn();
    render(<App apiClient={createApiClient({
      openProject: vi.fn().mockResolvedValueOnce(dashboard).mockReturnValueOnce(refresh),
      readNarrationPreview: async () => ({ status: "ready", warnings: [], segments: [
        { segmentId: "script-hook", sourceLabel: "hook", textPreview: "Hook text.", status: "pending", warnings: [] }
      ] }),
      generateNarration,
      regenerateNarrationSegment
    })} />);

    fireEvent.click(await findProjectResumeButton("Project One"));
    const generate = () => screen.getByRole<HTMLButtonElement>("button", { name: "Generate narration" });
    const regenerate = () => screen.getByRole<HTMLButtonElement>("button", { name: "Regenerate script-hook" });
    await screen.findByText("Hook text.");
    act(() => {
      fireEvent.click(generate());
      fireEvent.click(generate());
      fireEvent.click(regenerate());
    });
    expect(generateNarration).toHaveBeenCalledExactlyOnceWith("project-1");
    expect(regenerateNarrationSegment).not.toHaveBeenCalled();
    expect(screen.getByText("Generating narration…")).toBeTruthy();
    expect(screen.queryByText("Loading Narration & Subtitles")).toBeNull();
    expect(regenerate().disabled).toBe(true);

    fireEvent.click(getWorkflowTab("Sources"));
    fireEvent.click(getWorkflowTab("Narration & Subtitles"));
    await screen.findByText("Hook text.");
    expect(generate().disabled).toBe(true);
    fireEvent.click(generate());
    expect(generateNarration).toHaveBeenCalledTimes(1);

    await act(async () => finishGeneration(generated));
    expect(screen.getByText("Refreshing narration readiness…")).toBeTruthy();
    expect(screen.queryByText("Generating narration…")).toBeNull();
    expect(generate().disabled).toBe(true);
    await act(async () => finishRefresh(dashboard));
    expect(generate().disabled).toBe(false);
    expect(screen.queryByText("Refreshing narration readiness…")).toBeNull();
  });

  it("shows narration recovery issues without leaving controls stale", async () => {
    render(
      <App
        apiClient={createApiClient({
          async openProject() {
            return {
              project: {
                projectId: "project-1",
                folderName: "project-one",
                title: "Project One",
                source: { kind: "topic", value: "climate funding" },
                updatedAt: "2026-06-30T12:01:00.000Z",
                lastValidStage: "narration_subtitles",
                stages: []
              },
              selectedStage: "narration_subtitles",
              providers: { selections: { tts: "local-tts" }, providers: [] },
              readiness: []
            };
          },
          async readNarrationPreview() {
            return {
              status: "ready",
              segments: [
                {
                  segmentId: "script-hook",
                  sourceLabel: "hook",
                  textPreview: "Hook text.",
                  status: "pending",
                  warnings: []
                }
              ],
              warnings: []
            };
          },
          async generateNarration() {
            throw new ShellApiError("/api/projects/project-1/narration/generate", 409, {
              status: "blocked",
              issues: [{ code: "provider-not-configured", message: "Select an available TTS provider before generation." }]
            });
          }
        })}
      />
    );

    fireEvent.click(await findProjectResumeButton("Project One"));
    fireEvent.click(await screen.findByRole("button", { name: "Generate narration" }));

    expect(await screen.findByText("Select an available TTS provider before generation.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Generate narration" }).hasAttribute("disabled")).toBe(false);
  });

  it("opens the backend resume stage and clears stale dashboard state when switching projects", async () => {
    const openProject = vi.fn(async (projectId: string) =>
      projectId === "project-1"
        ? {
            project: {
              projectId: "project-1",
              folderName: "project-one",
              title: "Project One",
              source: { kind: "topic" as const, value: "climate funding" },
              updatedAt: "2026-06-30T12:01:00.000Z",
              lastValidStage: "storyboard" as const,
              stages: []
            },
            selectedStage: "storyboard" as const,
            providers: { selections: {}, providers: [] },
            readiness: [],
            recovery: { kind: "stale-stage" as const, message: "Script changed.", choices: ["reload-project" as const], stageId: "storyboard" as const }
          }
        : {
            project: {
              projectId: "project-2",
              folderName: "project-two",
              title: "Project Two",
              source: { kind: "topic" as const, value: "housing" },
              updatedAt: "2026-06-30T12:04:00.000Z",
              lastValidStage: "sources" as const,
              stages: []
            },
            selectedStage: "sources" as const,
            providers: { selections: {}, providers: [] },
            readiness: []
          }
    );

    render(
      <App
        apiClient={createApiClient({
          async discoverProjects() {
            return asProjectDiscovery({
              projects: [
                {
                  projectId: "project-1",
                  folderName: "project-one",
                  title: "Project One",
                  source: { kind: "topic", value: "climate funding" },
                  updatedAt: "2026-06-30T12:01:00.000Z",
                  lastValidStage: "storyboard",
                  stages: []
                },
                {
                  projectId: "project-2",
                  folderName: "project-two",
                  title: "Project Two",
                  source: { kind: "topic", value: "housing" },
                  updatedAt: "2026-06-30T12:04:00.000Z",
                  lastValidStage: "sources",
                  stages: []
                }
              ],
              invalidProjects: []
            });
          },
          openProject
        })}
      />
    );

    expect((await screen.findAllByText("Workflow status pending")).length).toBe(2);
    fireEvent.click(await findProjectResumeButton("Project One"));
    expect(await screen.findByRole("heading", { name: "Project One" })).toBeTruthy();
    expect(getWorkflowTab("Storyboard").getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("alert").textContent).toContain("Script changed.");

    fireEvent.click(screen.getByRole("button", { name: "Projects" }));
    fireEvent.click(await findProjectResumeButton("Project Two"));
    expect(await screen.findByRole("heading", { name: "Project Two" })).toBeTruthy();
    expect(getWorkflowTab("Sources").getAttribute("aria-selected")).toBe("true");
    expect(screen.queryByText("Script changed.")).toBeNull();
  });

  it("loads selected stage data, disables refresh while pending, and shows route errors", async () => {
    let rejectSourceRead: ((error: Error) => void) | undefined;
    const readSourceIssues = vi.fn(
      () =>
        new Promise((_resolve, reject) => {
          rejectSourceRead = reject;
        })
    );

    render(
      <App
        apiClient={createApiClient({
          async openProject() {
            return {
              project: {
                projectId: "project-1",
                folderName: "project-one",
                title: "Project One",
                source: { kind: "topic", value: "climate funding" },
                updatedAt: "2026-06-30T12:01:00.000Z",
                lastValidStage: "sources",
                stages: []
              },
              selectedStage: "sources",
              providers: { selections: {}, providers: [] },
              readiness: []
            };
          },
          readSourceIssues
        })}
      />
    );

    fireEvent.click(await findProjectResumeButton("Project One"));
    const refreshButton = (await screen.findByRole("button", { name: "Refresh Sources" })) as HTMLButtonElement;
    await waitFor(() => expect(refreshButton.disabled).toBe(true));
    expect(screen.getByRole("status").textContent).toBe("Loading Sources");

    rejectSourceRead?.(new Error("source route failed"));

    expect((await screen.findByRole("alert")).textContent).toContain("source route failed");
    expect(screen.queryByText("No source issues")).toBeNull();
    expect(readSourceIssues).toHaveBeenCalledWith("project-1", { signal: expect.any(AbortSignal) });
  });

  it("renders source issue cards and calls route-backed recovery actions", async () => {
    const retrySource = vi.fn(async () => ({ status: "retried" }));

    render(
      <App
        apiClient={createApiClient({
          async openProject() {
            return {
              project: {
                projectId: "project-1",
                folderName: "project-one",
                title: "Project One",
                source: { kind: "topic", value: "climate funding" },
                updatedAt: "2026-06-30T12:01:00.000Z",
                lastValidStage: "sources",
                stages: []
              },
              selectedStage: "sources",
              providers: { selections: {}, providers: [] },
              readiness: []
            };
          },
          async readSourceIssues() {
            return {
              sources: [
                {
                  sourceId: "source-1",
                  url: "https://example.com/story",
                  title: "Example Story",
                  status: "failed",
                  issues: [
                    {
                      code: "failed",
                      message: "Readable text could not be captured.",
                      actions: ["retry", "remove", "paste-text", "attach-screenshot", "continue-without-source"],
                      recordedAt: "2026-06-30T12:00:00.000Z"
                    }
                  ]
                }
              ]
            };
          },
          retrySource
        })}
      />
    );

    fireEvent.click(await findProjectResumeButton("Project One"));
    expect(await screen.findByRole("heading", { name: "Example Story" })).toBeTruthy();
    expect(screen.getByText("Readable text could not be captured.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Retry source" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Remove source" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Paste text" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Record screenshot metadata" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Continue with warning" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Retry source" }));
    await waitFor(() => expect(retrySource).toHaveBeenCalledWith("project-1", "source-1"));
  });

  it("renders an empty but available source workflow with controls", async () => {
    render(
      <App
        apiClient={createApiClient({
          async openProject() {
            return {
              project: {
                projectId: "project-1",
                folderName: "project-one",
                title: "Project One",
                source: { kind: "topic", value: "climate funding" },
                updatedAt: "2026-06-30T12:01:00.000Z",
                lastValidStage: "sources",
                stages: []
              },
              selectedStage: "sources",
              providers: { selections: {}, providers: [] },
              readiness: []
            };
          },
          async readSourceIssues() {
            return {
              status: "ready",
              projectId: "project-1",
              readiness: {
                readyCount: 0,
                pendingCount: 0,
                issueCount: 0,
                readySourceIds: [],
                activeSourceIds: [],
                issueBuckets: {}
              },
              approval: { status: "missing" },
              sources: [],
              issues: []
            };
          }
        })}
      />
    );

    fireEvent.click(await findProjectResumeButton("Project One"));

    expect(await screen.findByRole("button", { name: "Discover sources" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Add source URL" })).toBeTruthy();
    expect(await screen.findByText("0 ready, 0 pending, 0 issues")).toBeTruthy();
    expect(screen.getByText("No source issues")).toBeTruthy();
  });

  it("renders source workflow readiness, origins, statuses, artifacts, and approval state", async () => {
    render(
      <App
        apiClient={createApiClient({
          async openProject() {
            return {
              project: {
                projectId: "project-1",
                folderName: "project-one",
                title: "Project One",
                source: { kind: "topic", value: "climate funding" },
                updatedAt: "2026-06-30T12:01:00.000Z",
                lastValidStage: "sources",
                stages: []
              },
              selectedStage: "sources",
              providers: { selections: {}, providers: [] },
              readiness: []
            };
          },
          async readSourceIssues() {
            return {
              status: "ready",
              projectId: "project-1",
              readiness: {
                readyCount: 1,
                pendingCount: 1,
                issueCount: 1,
                readySourceIds: ["source-1"],
                activeSourceIds: ["source-1", "source-2"],
                issueBuckets: { failed: ["source-2"] }
              },
              approval: {
                status: "approved",
                collectionHash: "sha256:source-collection",
                approver: "local-operator",
                approvedAt: "2026-06-30T12:10:00.000Z"
              },
              sources: [
                {
                  sourceId: "source-1",
                  url: "https://example.com/story",
                  title: "Example Story",
                  status: "ready",
                  origin: { kind: "provider", providerId: "brave-search", query: "climate funding" },
                  resolvedUrl: "https://example.com/story?ref=search",
                  publisher: "Example News",
                  fetchedAt: "2026-06-30T12:05:00.000Z",
                  artifacts: [
                    {
                      kind: "content",
                      path: "sources/source-1/content.txt",
                      hash: "sha256:content",
                      createdAt: "2026-06-30T12:06:00.000Z"
                    }
                  ],
                  issues: []
                },
                {
                  sourceId: "source-2",
                  url: "https://manual.example/report",
                  status: "failed",
                  origin: { kind: "manual" },
                  artifacts: [],
                  issues: [
                    {
                      code: "failed",
                      message: "Readable text could not be captured.",
                      actions: ["retry"],
                      recordedAt: "2026-06-30T12:00:00.000Z"
                    }
                  ]
                }
              ],
              issues: []
            };
          }
        })}
      />
    );

    fireEvent.click(await findProjectResumeButton("Project One"));

    expect(await screen.findByText("1 ready, 1 pending, 1 issue")).toBeTruthy();
    expect(screen.getByText("Approved by local-operator")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Example Story" })).toBeTruthy();
    expect(screen.getByText("ready")).toBeTruthy();
    expect(screen.getByText("Provider: brave-search")).toBeTruthy();
    expect(screen.getByText("Query: climate funding")).toBeTruthy();
    expect(screen.getByText("Publisher: Example News")).toBeTruthy();
    expect(screen.getByText("Resolved URL: https://example.com/story?ref=search")).toBeTruthy();
    expect(screen.getByText("content: sources/source-1/content.txt")).toBeTruthy();
    expect(screen.getByText("manual")).toBeTruthy();
    expect(screen.getByText("failed")).toBeTruthy();
  });

  it("runs source discovery, manual URL intake, capture, and approval controls", async () => {
    const workflow = {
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
    const discoverSources = vi.fn(async () => ({ result: { status: "discovered" }, workflow }));
    const addManualSourceUrl = vi.fn(async () => ({ result: { status: "added" }, workflow }));
    const captureSources = vi.fn(async () => ({ result: { status: "captured", sources: [],
      collection: { projectId: "project-1", sources: {} } }, workflow }));
    const approveSourceReadiness = vi.fn(async () => ({ result: { status: "approved" }, workflow }));

    render(
      <App
        apiClient={createApiClient({
          async openProject() {
            return {
              project: {
                projectId: "project-1",
                folderName: "project-one",
                title: "Project One",
                source: { kind: "topic", value: "climate funding" },
                updatedAt: "2026-06-30T12:01:00.000Z",
                lastValidStage: "sources",
                stages: []
              },
              selectedStage: "sources",
              providers: { selections: {}, providers: [] },
              readiness: []
            };
          },
          async readSourceIssues() {
            return {
              status: "ready",
              projectId: "project-1",
              readiness: {
                readyCount: 1,
                pendingCount: 1,
                issueCount: 0,
                readySourceIds: ["source-1"],
                activeSourceIds: ["source-1", "source-2"],
                issueBuckets: {}
              },
              approval: { status: "missing" },
              sources: [
                {
                  sourceId: "source-1",
                  url: "https://example.com/story",
                  title: "Example Story",
                  status: "ready",
                  origin: { kind: "manual" },
                  artifacts: [],
                  issues: []
                }
              ],
              issues: []
            };
          },
          discoverSources,
          addManualSourceUrl,
          captureSources,
          approveSourceReadiness
        })}
      />
    );

    fireEvent.click(await findProjectResumeButton("Project One"));

    fireEvent.change(await screen.findByLabelText("Discovery query override"), { target: { value: "renewable funding" } });
    fireEvent.click(screen.getByRole("button", { name: "Discover sources" }));
    await waitFor(() => expect(discoverSources).toHaveBeenCalledWith("project-1", { query: "renewable funding" }));

    fireEvent.change(screen.getByLabelText("Manual source URL"), { target: { value: "https://manual.example/report" } });
    fireEvent.click(screen.getByRole("button", { name: "Add source URL" }));
    await waitFor(() => expect(addManualSourceUrl).toHaveBeenCalledWith("project-1", { url: "https://manual.example/report" }));

    fireEvent.click(screen.getByRole("button", { name: "Capture pending sources" }));
    await waitFor(() => expect(captureSources).toHaveBeenCalledWith("project-1", { sourceIds: [] }));

    fireEvent.click(screen.getByRole("button", { name: "Approve sources" }));
    await waitFor(() =>
      expect(approveSourceReadiness).toHaveBeenCalledWith("project-1", {
        approver: "local-operator"
      })
    );
  });

  it("renders provider and validation issues from source operations inline", async () => {
    const workflow = {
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
    const discoverSources = vi.fn(async () => ({
      result: {
        status: "provider-invalid",
        providerId: "brave-search",
        issues: [
          {
            code: "failed",
            message: "Missing required provider setting BRAVE_SEARCH_API_KEY. Set BRAVE_SEARCH_API_KEY before discovery.",
            actions: ["retry"],
            recordedAt: "2026-06-30T12:00:00.000Z"
          }
        ]
      },
      workflow
    }));
    const addManualSourceUrl = vi.fn(async () => ({
      result: {
        status: "invalid-url",
        issue: {
          code: "failed",
          message: "Manual URL not-a-url is malformed or unsupported.",
          actions: ["retry"],
          recordedAt: "2026-06-30T12:00:00.000Z"
        }
      },
      workflow
    }));

    render(
      <App
        apiClient={createApiClient({
          async openProject() {
            return {
              project: {
                projectId: "project-1",
                folderName: "project-one",
                title: "Project One",
                source: { kind: "topic", value: "climate funding" },
                updatedAt: "2026-06-30T12:01:00.000Z",
                lastValidStage: "sources",
                stages: []
              },
              selectedStage: "sources",
              providers: { selections: {}, providers: [] },
              readiness: []
            };
          },
          async readSourceIssues() {
            return workflow;
          },
          discoverSources,
          addManualSourceUrl
        })}
      />
    );

    fireEvent.click(await findProjectResumeButton("Project One"));
    fireEvent.click(await screen.findByRole("button", { name: "Discover sources" }));

    expect(await screen.findByText("Missing required provider setting BRAVE_SEARCH_API_KEY. Set BRAVE_SEARCH_API_KEY before discovery.")).toBeTruthy();
    expect(screen.queryByText("No source issues")).toBeNull();

    fireEvent.change(screen.getByLabelText("Manual source URL"), { target: { value: "not-a-url" } });
    fireEvent.click(screen.getByRole("button", { name: "Add source URL" }));

    expect(await screen.findByText("Manual URL not-a-url is malformed or unsupported.")).toBeTruthy();
  });

  it("requires an explicit recovery choice before source actions run", async () => {
    const chooseRecovery = vi.fn(async () => ({ status: "accepted" }));
    const retrySource = vi.fn(async () => ({ status: "retried" }));

    render(
      <App
        apiClient={createApiClient({
          async openProject() {
            return {
              project: {
                projectId: "project-1",
                folderName: "project-one",
                title: "Project One",
                source: { kind: "topic", value: "climate funding" },
                updatedAt: "2026-06-30T12:01:00.000Z",
                lastValidStage: "sources",
                stages: []
              },
              selectedStage: "sources",
              providers: { selections: {}, providers: [] },
              readiness: [],
              recovery: {
                kind: "external-change",
                message: "Project metadata changed on disk.",
                choices: ["reload-project"],
                stageId: "sources"
              }
            };
          },
          async readSourceIssues() {
            return {
              sources: [
                {
                  sourceId: "source-1",
                  url: "https://example.com/story",
                  title: "Example Story",
                  status: "failed",
                  issues: [
                    {
                      code: "failed",
                      message: "Readable text could not be captured.",
                      actions: ["retry"],
                      recordedAt: "2026-06-30T12:00:00.000Z"
                    }
                  ]
                }
              ]
            };
          },
          chooseRecovery,
          retrySource
        })}
      />
    );

    fireEvent.click(await findProjectResumeButton("Project One"));
    const retryButton = (await screen.findByRole("button", { name: "Retry source" })) as HTMLButtonElement;

    expect(screen.getByRole("alert").textContent).toContain("Project metadata changed on disk.");
    expect(retryButton.disabled).toBe(true);

    fireEvent.click(screen.getByRole("button", { name: "Reload project" }));
    await waitFor(() =>
      expect(chooseRecovery).toHaveBeenCalledWith("project-1", {
        kind: "external-change",
        choice: "reload-project",
        stageId: "sources"
      })
    );

    await waitFor(() => expect(retryButton.disabled).toBe(false));
    fireEvent.click(retryButton);
    await waitFor(() => expect(retrySource).toHaveBeenCalledWith("project-1", "source-1"));
  });

  it("surfaces corrupted metadata and validation recovery choices from backend responses", async () => {
    const retrySource = vi.fn(async () => {
      throw new ShellApiError("/api/projects/project-1/sources/source-1/retry", 409, {
        kind: "validation-failure",
        message: "Source state changed before retry.",
        choices: ["reload-project", "use-latest"],
        stageId: "sources"
      });
    });

    render(
      <App
        apiClient={createApiClient({
          async discoverProjects() {
            return asProjectDiscovery({
              projects: [
                {
                  projectId: "project-1",
                  folderName: "project-one",
                  title: "Project One",
                  source: { kind: "topic", value: "climate funding" },
                  updatedAt: "2026-06-30T12:01:00.000Z",
                  lastValidStage: "sources",
                  stages: []
                }
              ],
              invalidProjects: [
                {
                  folderName: "broken-project",
                  reason: "invalid-schema",
                  recoveryOptions: ["repair", "import-backup", "create-repaired-copy"]
                }
              ]
            });
          },
          async openProject() {
            return {
              project: {
                projectId: "project-1",
                folderName: "project-one",
                title: "Project One",
                source: { kind: "topic", value: "climate funding" },
                updatedAt: "2026-06-30T12:01:00.000Z",
                lastValidStage: "sources",
                stages: []
              },
              selectedStage: "sources",
              providers: { selections: {}, providers: [] },
              readiness: []
            };
          },
          async readSourceIssues() {
            return {
              sources: [
                {
                  sourceId: "source-1",
                  url: "https://example.com/story",
                  title: "Example Story",
                  status: "failed",
                  issues: [
                    {
                      code: "failed",
                      message: "Readable text could not be captured.",
                      actions: ["retry"],
                      recordedAt: "2026-06-30T12:00:00.000Z"
                    }
                  ]
                }
              ]
            };
          },
          retrySource
        })}
      />
    );

    expect(await screen.findByRole("region", { name: "Invalid project broken-project" })).toBeTruthy();
    expect(screen.getByText("invalid-schema")).toBeTruthy();
    expect(screen.getByText("Repair")).toBeTruthy();
    expect(screen.getByText("Import backup")).toBeTruthy();
    expect(screen.getByText("Create repaired copy")).toBeTruthy();

    fireEvent.click(await findProjectResumeButton("Project One"));
    fireEvent.click(await screen.findByRole("button", { name: "Retry source" }));

    expect(await screen.findByRole("button", { name: "Use latest" })).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toContain("Source state changed before retry.");
  });

  it("refreshes selected stage summaries after a route-backed action succeeds", async () => {
    const retrySource = vi.fn(async () => ({ status: "retried" }));
    const readSourceIssues = vi
      .fn()
      .mockResolvedValueOnce({
        sources: [
          {
            sourceId: "source-1",
            url: "https://example.com/story",
            title: "Example Story",
            status: "failed",
            issues: [
              {
                code: "failed",
                message: "Readable text could not be captured.",
                actions: ["retry"],
                recordedAt: "2026-06-30T12:00:00.000Z"
              }
            ]
          }
        ]
      })
      .mockResolvedValueOnce({ sources: [] });

    render(
      <App
        apiClient={createApiClient({
          async openProject() {
            return {
              project: {
                projectId: "project-1",
                folderName: "project-one",
                title: "Project One",
                source: { kind: "topic", value: "climate funding" },
                updatedAt: "2026-06-30T12:01:00.000Z",
                lastValidStage: "sources",
                stages: []
              },
              selectedStage: "sources",
              providers: { selections: {}, providers: [] },
              readiness: []
            };
          },
          readSourceIssues,
          retrySource
        })}
      />
    );

    fireEvent.click(await findProjectResumeButton("Project One"));
    fireEvent.click(await screen.findByRole("button", { name: "Retry source" }));

    await waitFor(() => expect(retrySource).toHaveBeenCalledWith("project-1", "source-1"));
    await waitFor(() => expect(readSourceIssues).toHaveBeenCalledTimes(2));
    expect(await screen.findByText("No source issues")).toBeTruthy();
  });

  it("renders artifact fields validation import and stage note controls", async () => {
    const editArtifact = vi.fn(async () => ({ status: "edited" }));
    const importArtifacts = vi.fn(async () => ({
      status: "imported",
      version: { version: 7, hash: "hash-7" }
    }));
    const editStageNote = vi.fn(async () => ({ status: "updated" }));

    render(
      <App
        apiClient={createApiClient({
          async openProject() {
            return {
              project: {
                projectId: "project-1",
                folderName: "project-one",
                title: "Project One",
                source: { kind: "topic", value: "climate funding" },
                updatedAt: "2026-06-30T12:01:00.000Z",
                lastValidStage: "script",
                stages: []
              },
              selectedStage: "script",
              providers: { selections: {}, providers: [] },
              readiness: []
            };
          },
          async readActiveArtifacts() {
            return {
              artifacts: [
                {
                  stageId: "script",
                  artifactKind: "script",
                  artifactId: "artifact-1",
                  readiness: "ready",
                  editableFields: [{ path: "script.hook", kind: "script_section_text", value: "Original hook", label: "Hook" }],
                  validationIssues: [{ code: "needs-citation", message: "Add citation to the hook." }]
                }
              ]
            };
          },
          editArtifact,
          importArtifacts,
          editStageNote
        })}
      />
    );

    fireEvent.click(await findProjectResumeButton("Project One"));
    expect(await screen.findByDisplayValue("Original hook")).toBeTruthy();
    expect(screen.getByText("Add citation to the hook.")).toBeTruthy();

    fireEvent.change(screen.getByLabelText("Hook"), { target: { value: "Updated hook" } });
    fireEvent.click(screen.getByRole("button", { name: "Save Hook" }));
    await waitFor(() =>
      expect(editArtifact).toHaveBeenCalledWith("project-1", {
        stageId: "script",
        path: "script.hook",
        kind: "script_section_text",
        value: "Updated hook"
      })
    );

    fireEvent.change(screen.getByLabelText("Import artifact JSON"), { target: { value: "{bad json" } });
    fireEvent.click(screen.getByRole("button", { name: "Import artifacts" }));
    expect(importArtifacts).not.toHaveBeenCalled();
    expect(await screen.findByText("Artifact JSON is invalid.")).toBeTruthy();

    fireEvent.change(screen.getByLabelText("Import artifact JSON"), { target: { value: "{\"schemaVersion\":1}" } });
    fireEvent.click(screen.getByRole("button", { name: "Import artifacts" }));
    await waitFor(() =>
      expect(importArtifacts).toHaveBeenCalledWith("project-1", {
        source: "manual-json",
        artifactSet: { schemaVersion: 1 }
      })
    );
    expect(await screen.findByText("Artifacts imported. Active version: 7.")).toBeTruthy();

    await waitFor(() => expect(getWorkflowTab("Research Brief").getAttribute("aria-selected")).toBe("true"));
    fireEvent.click(getWorkflowTab("Script"));
    await screen.findByLabelText("Hook");

    fireEvent.change(screen.getByLabelText("Stage note"), { target: { value: "Needs a tighter ending." } });
    fireEvent.click(screen.getByRole("button", { name: "Save stage note" }));
    await waitFor(() => expect(editStageNote).toHaveBeenCalledWith("project-1", { stageId: "script", note: "Needs a tighter ending." }));
  });

  it("renders approval and regeneration controls from artifact workflow state", async () => {
    const approveStage = vi.fn(async () => ({ status: "approved" }));
    const requestRegeneration = vi.fn(async () => ({ status: "requested" }));

    render(
      <App
        apiClient={createApiClient({
          async openProject() {
            return {
              project: {
                projectId: "project-1",
                folderName: "project-one",
                title: "Project One",
                source: { kind: "topic", value: "climate funding" },
                updatedAt: "2026-06-30T12:01:00.000Z",
                lastValidStage: "script",
                stages: []
              },
              selectedStage: "script",
              providers: { selections: {}, providers: [] },
              readiness: []
            };
          },
          async readActiveArtifacts() {
            return {
              artifacts: [
                {
                  stageId: "script",
                  artifactKind: "script",
                  artifactId: "artifact-1",
                  artifactVersion: 3,
                  artifactHash: "hash-3",
                  readiness: "ready",
                  editableFields: [],
                  validationIssues: []
                }
              ],
              approvals: [{ stage: "script", status: "missing", canApprove: true, canRequestRegeneration: true, issues: [] }],
              handoffs: [{ taskId: "task-1", status: "pending", nextAction: "Wait for agent output." }]
            };
          },
          approveStage,
          requestRegeneration
        })}
      />
    );

    fireEvent.click(await findProjectResumeButton("Project One"));
    expect(await screen.findByText("Wait for agent output.")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Approve Script" }));
    await waitFor(() =>
      expect(approveStage).toHaveBeenCalledWith("project-1", {
        stage: "script",
        artifactVersion: 3,
        artifactHash: "hash-3",
        approver: "local-operator"
      })
    );

    fireEvent.click(screen.getByRole("button", { name: "Request regenerate Script" }));
    await waitFor(() => expect(requestRegeneration).toHaveBeenCalledWith("project-1", { stage: "script", requestedBy: "local-operator" }));
  });

  it("loads Render and Outputs stage data from combined workflow resources", async () => {
    const calls: string[] = [];
    render(
      <App
        apiClient={createApiClient({
          async openProject() {
            return {
              project: {
                projectId: "project-1",
                folderName: "project-one",
                title: "Project One",
                source: { kind: "topic", value: "climate funding" },
                updatedAt: "2026-06-30T12:01:00.000Z",
                lastValidStage: "render",
                stages: []
              },
              selectedStage: "render",
              providers: { selections: {}, providers: [] },
              readiness: []
            };
          },
          async readRenderStage(projectId) {
            calls.push(`stage:${projectId}`);
            return {
              preflight: {
                state: "available",
                data: { status: "ready", requiredAssetIds: ["asset-bus-1"], subtitleArtifactRefs: [], blockingIssues: [], warnings: [], tools: [] }
              },
              attempt: { state: "empty", data: { status: "none", blockingIssues: [], warnings: [], outputs: [] } },
              logs: { state: "empty", data: { status: "no-render-attempt", entries: [] } },
              outputs: { state: "empty", data: { status: "no-outputs-yet", outputs: [] } }
            };
          }
        })}
      />
    );

    fireEvent.click(await findProjectResumeButton("Project One"));
    await waitFor(() => expect(calls).toEqual(["stage:project-1"]));

    fireEvent.click(getWorkflowTab("Review & Publish"));
    await waitFor(() => expect(calls).toEqual(["stage:project-1", "stage:project-1"]));
  });

  it("renders Render tab preflight issues warnings start status logs and disabled states", async () => {
    const startRender = vi.fn(async () => ({
      status: "started" as const,
      attempt: { attemptId: "render-attempt-2", status: "rendering" as const, stage: "hyperframes" as const },
      warnings: []
    }));
    render(
      <App
        apiClient={createApiClient({
          async openProject() {
            return {
              project: {
                projectId: "project-1",
                folderName: "project-one",
                title: "Project One",
                source: { kind: "topic", value: "climate funding" },
                updatedAt: "2026-06-30T12:01:00.000Z",
                lastValidStage: "render",
                stages: []
              },
              selectedStage: "render",
              providers: { selections: {}, providers: [] },
              readiness: []
            };
          },
          async readRenderStage() {
            return {
              preflight: {
                state: "blocked",
                data: {
                  status: "blocked", requiredAssetIds: ["asset-bus-1"], subtitleArtifactRefs: ["artifacts/narration/subtitles.srt"],
                  blockingIssues: [{ code: "missing-asset", severity: "blocking", assetId: "asset-bus-1", message: "Asset asset-bus-1 is missing." }],
                  warnings: [{ code: "rights-warning", severity: "warning", assetId: "asset-bus-2", message: "Review rights before rendering." }],
                  tools: [{ tool: "hyperframes", status: "available", version: "0.7.26" }]
                }
              },
              attempt: {
                state: "available",
                data: {
                  status: "failed", attempt: { attemptId: "render-attempt-1", status: "failed", stage: "hyperframes" },
                  blockingIssues: [{ code: "hyperframes-render-failed", severity: "blocking", message: "HyperFrames exited 1." }],
                  warnings: [], outputs: []
                }
              },
              logs: {
                state: "available",
                data: {
                  status: "available", attemptId: "render-attempt-1",
                  entries: [{ timestamp: "2026-07-01T10:00:00.000Z", stage: "hyperframes", level: "error", message: "CLI render failed." }]
                }
              },
              outputs: { state: "empty", data: { status: "no-outputs-yet", outputs: [] } }
            };
          },
          startRender
        })}
      />
    );

    fireEvent.click(await findProjectResumeButton("Project One"));

    expect(await screen.findByText("Asset asset-bus-1 is missing.")).toBeTruthy();
    expect(screen.getByText("Review rights before rendering.")).toBeTruthy();
    expect(screen.getByRole("region", { name: "Render status" }).textContent).toContain("Status: Render failed");
    expect(screen.getByText("CLI render failed.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Start render" }).hasAttribute("disabled")).toBe(true);
    expect(startRender).not.toHaveBeenCalled();
  });

  it("starts rendering from the Render tab when preflight is ready", async () => {
    const startRender = vi.fn(async () => ({
      status: "started" as const,
      attempt: { attemptId: "render-attempt-1", status: "rendering" as const, stage: "hyperframes" as const },
      warnings: []
    }));
    render(
      <App
        apiClient={createApiClient({
          async openProject() {
            return {
              project: {
                projectId: "project-1",
                folderName: "project-one",
                title: "Project One",
                source: { kind: "topic", value: "climate funding" },
                updatedAt: "2026-06-30T12:01:00.000Z",
                lastValidStage: "render",
                stages: []
              },
              selectedStage: "render",
              providers: { selections: {}, providers: [] },
              readiness: []
            };
          },
          startRender
        })}
      />
    );

    fireEvent.click(await findProjectResumeButton("Project One"));
    const startRenderButton = (await screen.findByRole("button", { name: "Start render" })) as HTMLButtonElement;
    await waitFor(() => expect(startRenderButton.disabled).toBe(false));
    fireEvent.click(startRenderButton);

    await waitFor(() => expect(startRender).toHaveBeenCalledWith("project-1"));
  });

  it("renders Outputs tab successful output subtitles retry history and no-outputs-yet state", async () => {
    render(
      <App
        apiClient={createApiClient({
          async openProject() {
            return {
              project: {
                projectId: "project-1",
                folderName: "project-one",
                title: "Project One",
                source: { kind: "topic", value: "climate funding" },
                updatedAt: "2026-06-30T12:01:00.000Z",
                lastValidStage: "outputs",
                stages: []
              },
              selectedStage: "outputs",
              providers: { selections: {}, providers: [] },
              readiness: []
            };
          },
          async readRenderStage() {
            return {
              preflight: { state: "unavailable", code: "render-subread-failed", message: "Preflight unavailable." },
              attempt: { state: "empty", data: { status: "none", blockingIssues: [], warnings: [], outputs: [] } },
              logs: { state: "empty", data: { status: "no-render-attempt", entries: [] } },
              outputs: {
                state: "available",
                data: {
                  status: "available",
                  outputs: [{
                    artifactId: "render-video-current", artifactRef: "artifacts/render/outputs/current.mp4",
                    renderedAt: "2026-07-01T10:01:00.000Z", sourceStoryboardVersion: 3,
                    sourceStoryboardHash: "storyboard-hash-3",
                    subtitleArtifactRefs: ["artifacts/narration/subtitles.srt", "artifacts/narration/subtitles.vtt"]
                  }],
                  latestAttempt: { attemptId: "render-attempt-2", status: "failed", stage: "hyperframes" }
                }
              }
            };
          }
        })}
      />
    );

    fireEvent.click(await findProjectResumeButton("Project One"));

    expect(await screen.findByRole("heading", { name: "Successful technical renders" })).toBeTruthy();
    expect(await screen.findByText("artifacts/render/outputs/current.mp4")).toBeTruthy();
    expect(screen.getByText("artifacts/narration/subtitles.srt")).toBeTruthy();
    expect(screen.getByText("artifacts/narration/subtitles.vtt")).toBeTruthy();
    expect(screen.getByText("render-attempt-2")).toBeTruthy();
    expect(screen.getByText("failed")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /request render package/i })).toBeNull();
    expect(screen.queryByRole("button", { name: /import render package/i })).toBeNull();
    expect(screen.queryByRole("button", { name: /preview render package/i })).toBeNull();
    expect(screen.queryByRole("button", { name: /approve render package/i })).toBeNull();
    expect(screen.queryByText(/publish candidate/i)).toBeNull();
  });

  it("renders Outputs tab no-outputs-yet state", async () => {
    render(
      <App
        apiClient={createApiClient({
          async openProject() {
            return {
              project: {
                projectId: "project-1",
                folderName: "project-one",
                title: "Project One",
                source: { kind: "topic", value: "climate funding" },
                updatedAt: "2026-06-30T12:01:00.000Z",
                lastValidStage: "outputs",
                stages: []
              },
              selectedStage: "outputs",
              providers: { selections: {}, providers: [] },
              readiness: []
            };
          },
          async discoverRenderOutputs() {
            return { status: "no-outputs-yet", outputs: [] };
          }
        })}
      />
    );

    fireEvent.click(await findProjectResumeButton("Project One"));

    expect(await screen.findByText("No outputs yet")).toBeTruthy();
  });

  it("renders partial typed render state with recovery, previous success, and expandable diagnostics", async () => {
    render(
      <App
        apiClient={createApiClient({
          async openProject() {
            return {
              project: {
                projectId: "project-1",
                folderName: "project-one",
                title: "Project One",
                source: { kind: "topic", value: "climate funding" },
                updatedAt: "2026-06-30T12:01:00.000Z",
                lastValidStage: "render",
                stages: []
              },
              selectedStage: "render",
              providers: { selections: {}, providers: [] },
              readiness: []
            };
          },
          async readRenderStage() {
            return {
              preflight: { state: "unavailable", code: "render-subread-failed", message: "Render preflight is temporarily unavailable." },
              attempt: {
                state: "available",
                data: {
                  status: "failed",
                  attempt: {
                    attemptId: "render-attempt-2",
                    status: "failed",
                    stage: "rendering",
                    lastStage: "rendering",
                    recovery: { action: "retry-exact-package", message: "Retry the exact approved package." }
                  },
                  blockingIssues: [{ code: "hyperframes-render-failed", severity: "blocking", message: "HyperFrames failed." }],
                  warnings: [],
                  outputs: []
                }
              },
              logs: {
                state: "available",
                data: {
                  status: "available",
                  attemptId: "render-attempt-2",
                  entries: [{ timestamp: "2026-07-16T12:00:00.000Z", stage: "rendering", level: "error", message: "CLI diagnostic." }]
                }
              },
              outputs: {
                state: "available",
                data: {
                  status: "available",
                  outputs: [{
                    artifactId: "render-video-current",
                    artifactRef: "artifacts/render/outputs/previous.mp4",
                    renderedAt: "2026-07-16T11:00:00.000Z",
                    sourceStoryboardVersion: 3,
                    sourceStoryboardHash: "storyboard-hash-3",
                    subtitleArtifactRefs: []
                  }]
                }
              }
            };
          }
        })}
      />
    );

    fireEvent.click(await findProjectResumeButton("Project One"));

    expect(await screen.findByText("Render preflight is temporarily unavailable.")).toBeTruthy();
    expect(screen.getByRole("region", { name: "Render status" }).textContent).toContain("Final step completed: Rendering");
    expect(screen.getByText("Retry the exact approved package.")).toBeTruthy();
    expect(screen.getByText("artifacts/render/outputs/previous.mp4")).toBeTruthy();
    expect(screen.getByText("Raw diagnostics")).toBeTruthy();
    expect(screen.getByText("CLI diagnostic.")).toBeTruthy();
  });

  it("seeds from the aggregate and observes the exact attempt until terminal state", async () => {
    const attemptStatus = "rendering" as const;
    const readRenderStage = vi.fn(async () => {
      return {
        preflight: {
          state: "available" as const,
          data: { status: "ready" as const, requiredAssetIds: [], subtitleArtifactRefs: [], blockingIssues: [], warnings: [], tools: [] }
        },
        attempt: {
          state: "available" as const,
          data: {
            status: attemptStatus,
            attempt: { attemptId: "render-attempt-3", status: attemptStatus, stage: "rendering" as const },
            blockingIssues: [], warnings: [], outputs: []
          }
        },
        logs: { state: "empty" as const, data: { status: "no-render-attempt" as const, entries: [] } },
        outputs: { state: "empty" as const, data: { status: "no-outputs-yet" as const, outputs: [] } }
      };
    });
    const readRenderAttemptObservation = vi.fn(async () => ({
      status: "available" as const,
      projectId: "project-1",
      attempt: { attemptId: "render-attempt-3", status: "succeeded" as const, lastStage: "promotion" as const }
    }));
    render(
      <App
        renderPollIntervalMs={10}
        apiClient={createApiClient({
          async openProject() {
            return {
              project: {
                projectId: "project-1", folderName: "project-one", title: "Project One",
                source: { kind: "topic", value: "climate funding" }, updatedAt: "2026-06-30T12:01:00.000Z",
                lastValidStage: "render", stages: []
              },
              selectedStage: "render", providers: { selections: {}, providers: [] }, readiness: []
            };
          },
          async readProductionWorkflow() {
            return qualityWorkflow({ projectId: "project-1" });
          },
          readRenderStage,
          readRenderAttemptObservation
        })}
      />
    );

    fireEvent.click(await findProjectResumeButton("Project One"));

    await waitFor(() => {
      expect(screen.getByRole("region", { name: "Render status" }).textContent).toContain("Status: Render complete");
    });
    expect(readRenderAttemptObservation).toHaveBeenCalledTimes(1);
    expect(readRenderStage).toHaveBeenCalledTimes(2);
  });

  it("renders a safe typed message instead of raw ShellApiError JSON", async () => {
    render(
      <App
        apiClient={createApiClient({
          async openProject() {
            return {
              project: {
                projectId: "project-1", folderName: "project-one", title: "Project One",
                source: { kind: "topic", value: "climate funding" }, updatedAt: "2026-06-30T12:01:00.000Z",
                lastValidStage: "render", stages: []
              },
              selectedStage: "render", providers: { selections: {}, providers: [] }, readiness: []
            };
          },
          async readRenderStage() {
            throw new ShellApiError("/api/projects/project-1/render", 503, {
              status: "unavailable",
              code: "renderer-unavailable",
              message: "Renderer is unavailable."
            });
          }
        })}
      />
    );

    fireEvent.click(await findProjectResumeButton("Project One"));

    const feedback = await screen.findByRole("alert", { name: "Render could not be loaded." });
    expect(feedback.textContent).toContain("Retry when the backend is available.");
    expect(feedback.textContent).toContain("Renderer is unavailable.");
    expect(screen.getByText("Technical details").closest("details")?.hasAttribute("open")).toBe(false);
    expect(screen.queryByText(/Shell API .* failed with 503/)).toBeNull();
  });
});
