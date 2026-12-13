// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { App } from "../../src/frontend/App.js";
import type { ShellApiClient } from "../../src/frontend/api-client.js";
import { composeNarrationStage, type ComposeNarrationStageInput } from "../../src/narration/narration-stage.js";
import type { ShellNarrationStageDto, ShellProductionWorkflowDto } from "../../src/shared/shell-contracts.js";
import { asProjectDiscovery } from "../33_narration-timeline-fix-and-loading-performance/discovery-fixture.js";
import { findProjectResumeButton, findWorkflowTab } from "../21_redesign-guided-frontend-workflow/helpers/project-browser.js";
import { legacyFixture } from "./fixtures/recovery-contract-fixture.js";

const projectId = "narration-progression";
const policy = { algorithmVersion: 5, scenePauseSeconds: 1, sceneVisualLeadInSeconds: .4 } as const;
const artifacts = ["speech-timing", "rich-captions", "subtitle-srt", "subtitle-vtt", "production-timeline"] as const;
const segment = { segmentId: "script-hook", sourceLabel: "Hook", textPreview: "One cat.", status: "generated",
  audioValidity: "verified", audioArtifactRef: "artifacts/narration/audio/hook.wav", warnings: [] } as const;
const { outgoing, incoming, boundaryId, bindingHash } = legacyFixture().binding;
const transition = { outgoing, incoming, boundaryId, bindingHash };
const omission = { ...transition, outcome: "pause-omitted", targetSilenceSeconds: 1, addedSilenceSeconds: 0,
  reason: "review-unconfirmed" } as const;

function narration(overrides: Partial<ComposeNarrationStageInput> = {}): ShellNarrationStageDto {
  return composeNarrationStage({
    projectId, segments: [segment], timing: { status: "current", cueCount: 2 },
    artifacts: artifacts.map(kind => ({ kind, current: true })), warnings: [], issues: [],
    pacing: { policy, status: "current", issues: [], reviewTransitions: [transition], boundaryOutcomes: [omission] },
    ...overrides
  });
}

async function openNarration(readStage: () => ShellNarrationStageDto, overrides: Partial<ShellApiClient> = {}) {
  const project = { projectId, folderName: "progression", title: "Progression Project", source: { kind: "topic", value: "source" },
    updatedAt: "2026-11-23T10:00:00.000Z", lastValidStage: "research_brief", stages: [] } as const;
  render(<App apiClient={{
    discoverProjects: async () => asProjectDiscovery({ projects: [project], invalidProjects: [] }),
    openProject: async () => ({ project, selectedStage: "research_brief", providers: { selections: {}, providers: [] }, readiness: [] }),
    readNarrationPreview: async () => ({ status: "ready", segments: [segment], warnings: [], stage: readStage() }),
    ...overrides
  } as unknown as ShellApiClient} />);
  fireEvent.click(await findProjectResumeButton(project.title));
  fireEvent.click(await findWorkflowTab("Narration & Subtitles"));
  return within(await screen.findByRole("region", { name: "Narration workflow status" }));
}

afterEach(() => { cleanup(); window.history.replaceState(null, "", "/"); });

describe("Narration prerequisite and package progression", () => {
  it.each([["missing-timing", true], ["stale-speech-timing", false]] as const)("routes retained old captions and %s back to Generate subtitle timing", async (code, reusable) => {
    const issue = { code, message: "Source timing predates current pronunciation authority. Generate subtitle timing for current narration.",
      ...(reusable ? { alignmentRecovery: "reuse-current" as const } : {}) };
    const generateSubtitleTiming = vi.fn(async () => ({ status: "blocked" as const, issues: [issue], stage: snapshot }));
    const generateProductionTimeline = vi.fn();
    const snapshot = narration({ issues: [issue], pacing: { policy, status: "stale", issues: [issue], reviewTransitions: [transition] } });
    const summary = await openNarration(() => snapshot, { generateSubtitleTiming, generateProductionTimeline });
    expect(summary.getByText("Next action: Generate speech timing")).toBeTruthy();
    expect(snapshot.timing.status).toBe("stale");
    expect(snapshot.readiness.status).toBe("stale");
    expect(snapshot.artifacts.filter(artifact => artifact.current)).toEqual([]);
    expect(screen.queryByRole("button", { name: "Prepare successor package" })).toBeNull();
    expect(screen.queryByRole("button", { name: /Review transition/ })).toBeNull();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Generate subtitle timing" })));
    expect(generateSubtitleTiming.mock.calls).toEqual([reusable ? [projectId, { alignmentMode: "reuse-current" }] : [projectId]]);
    expect(generateProductionTimeline).not.toHaveBeenCalled();
  });

  it("gives a superseded script precedence over a downstream pronunciation blocker", () => {
    const issue = { code: "numeric-pronunciation-required", message: "The old recording needs pronunciation review." };
    const snapshot = narration({ issues: [{ code: "stale-script-approval", message: "Narration belongs to an earlier script." }],
      pacing: { policy, status: "blocked", issues: [issue], reviewTransitions: [transition] } });
    expect(snapshot.recommendedNextAction).toBe("generate-audio");
    expect(snapshot.readiness.status).toBe("blocked");
    expect(snapshot.pacing?.reviewTransitions).toBeUndefined();
  });

  it("routes required pronunciation to its own controls", async () => {
    const snapshot = narration({ issues: [{ code: "numeric-pronunciation-required", message: "Review only this occurrence." }] });
    await openNarration(() => snapshot);
    const control = screen.getByRole("link", { name: "Review numeric speech" });
    expect(control.getAttribute("href")).toBe("#numeric-pronunciation");
    expect(await screen.findByRole("region", { name: "Numeric pronunciation" })).toHaveProperty("id", "numeric-pronunciation");
  });

  it("uses the Storyboard repair action for missing approval and withholds optional review and package guidance", async () => {
    const issue = { code: "missing-storyboard-approval", message: "Approve the storyboard before generating the production timeline." };
    const snapshot = narration({ issues: [issue], pacing: { policy, status: "blocked", issues: [issue], reviewTransitions: [transition] } });
    const summary = await openNarration(() => snapshot);
    expect(summary.getByText(issue.message)).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Prepare successor package|Review transition/ })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Review Storyboard approval" }));
    expect((await findWorkflowTab("Storyboard")).getAttribute("aria-selected")).toBe("true");
  });

  it("loads Render and Outputs once each after explicit generation verifies an omitted pause", async () => {
    const ready = narration();
    const issue = { code: "missing-timeline", message: "Production timeline has not been generated." };
    let current = narration({ issues: [issue], pacing: { policy, status: "missing", issues: [issue] },
      artifacts: artifacts.map(kind => ({ kind, current: kind !== "production-timeline" })) });
    const generateProductionTimeline = vi.fn(async () => {
      current = ready;
      return { status: "succeeded" as const, stage: ready, outcome: { status: "succeeded" as const,
        action: "generate-timeline" as const, completedAt: "2026-11-23T10:00:00.000Z", changedSegmentIds: [], invalidated: [] } };
    });
    const empty = { state: "empty", message: "No outputs yet." } as const;
    const unavailable = (resource: string) => ({ state: "unavailable", code: "renderer-unavailable", message: `No ${resource} for this fixture.` } as const);
    const readProductionWorkflow = vi.fn(async (): Promise<ShellProductionWorkflowDto> => ({
      projectId, packageRequest: empty, packageHandoff: empty, packageHandoffs: empty, packagePreview: empty,
      packageReadiness: empty, packageApproval: empty, technicalRender: empty, qualityReport: empty,
      frames: empty, review: empty, render: {
        preflight: unavailable("preflight"), attempt: unavailable("attempt"), outputs: unavailable("outputs"), logs: unavailable("logs")
      }
    }));
    const readRenderStage = vi.fn();
    const readBoundaryReview = vi.fn();
    await openNarration(() => current, { generateProductionTimeline, readProductionWorkflow, readRenderStage, readBoundaryReview });
    expect(screen.queryByRole("button", { name: "Prepare successor package" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Generate production timeline" }));
    expect(await screen.findByRole("region", { name: "Omitted scene pauses" })).toBeTruthy();
    fireEvent.click(await screen.findByRole("button", { name: "Prepare successor package" }));
    await waitFor(() => expect(readProductionWorkflow).toHaveBeenCalledTimes(1));
    await screen.findByRole("region", { name: "Render controls" });
    fireEvent.click(await findWorkflowTab("Review & Publish"));
    await waitFor(() => expect(readProductionWorkflow).toHaveBeenCalledTimes(2));
    expect(readProductionWorkflow.mock.calls).toEqual([
      [projectId, undefined, { includeRender: true, signal: expect.any(AbortSignal) }],
      [projectId, undefined, { includeRender: true, signal: expect.any(AbortSignal) }]
    ]);
    expect(generateProductionTimeline).toHaveBeenCalledExactlyOnceWith(projectId);
    expect(readRenderStage).not.toHaveBeenCalled();
    expect(readBoundaryReview).not.toHaveBeenCalled();
  });
});
