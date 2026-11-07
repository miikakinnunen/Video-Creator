// @vitest-environment jsdom
import { asProjectDiscovery } from "../33_narration-timeline-fix-and-loading-performance/discovery-fixture.js";

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { findProjectResumeButton, findWorkflowTab } from "../21_redesign-guided-frontend-workflow/helpers/project-browser.js";
import { describe, expect, it, vi } from "vitest";

import { App } from "../../src/frontend/App.js";
import { composeNarrationStage } from "../../src/narration/narration-stage.js";
import type { ShellApiClient } from "../../src/frontend/api-client.js";
import type {
  NarrationRecommendedNextAction,
  ShellNarrationActionOutcomeDto,
  ShellNarrationStageArtifactDto,
  ShellNarrationStageDto
} from "../../src/shared/index.js";

describe("narration operator workflow", () => {
  it("enables narration regeneration for a stale script despite existing audio, captions and exports", async () => {
    let stage = composeNarrationStage({
      ...createStage("generate-timeline", [
        { kind: "speech-timing", current: true },
        { kind: "rich-captions", current: true },
        { kind: "subtitle-srt", current: true },
        { kind: "subtitle-vtt", current: true }
      ]),
      issues: [{ code: "stale-script-approval", message: "Narration was generated for a different script approval.", segmentIds: ["hook"] }]
    });
    const generateNarration = vi.fn(async () => mutation("generate-audio", stage = createStage("generate-timing")));
    render(<App apiClient={createApiClient({
      readNarrationPreview: async () => ({ status: "ready", segments: stage.segments, warnings: [], stage }) as never,
      generateNarration: generateNarration as never
    })} />);

    await openNarrationTab();
    expect(await screen.findByText("Next action: Generate narration audio")).toBeTruthy();
    const generate = screen.getByRole("button", { name: "Generate narration" });
    expect(generate.hasAttribute("disabled")).toBe(false);
    expect(screen.getByRole("button", { name: "Generate production timeline" }).hasAttribute("disabled")).toBe(true);
    expect(generateNarration).not.toHaveBeenCalled();

    fireEvent.click(generate);
    expect(await screen.findByText("Next action: Generate speech timing")).toBeTruthy();
    expect(generateNarration).toHaveBeenCalledExactlyOnceWith("project-1");
  });

  it("advances through audio, timing, subtitle export, and timeline generation with visible outcomes", async () => {
    let stage = createStage("generate-audio");
    const generateNarration = vi.fn(async () => mutation("generate-audio", stage = createStage("generate-timing")));
    const generateSubtitleTiming = vi.fn(async () => mutation(
      "generate-timing",
      stage = createStage("export-subtitles", invalidatedArtifacts("generate-timing-completed"))
    ));
    const exportSubtitles = vi.fn(async () => mutation(
      "export-subtitles",
      stage = createStage("generate-timeline", invalidatedArtifacts("export-subtitles-completed", ["production-timeline"]))
    ));
    const generateProductionTimeline = vi.fn(async () => mutation(
      "generate-timeline",
      stage = createStage("ready-for-render", [{ kind: "production-timeline", current: true, artifactRef: "artifacts/production-timeline/active.json" }])
    ));

    render(<App apiClient={createApiClient({
      readNarrationPreview: async () => ({ status: "ready", segments: stage.segments, warnings: [], stage }) as never,
      generateNarration: generateNarration as never,
      generateSubtitleTiming: generateSubtitleTiming as never,
      exportSubtitles: exportSubtitles as never,
      generateProductionTimeline: generateProductionTimeline as never
    })} />);

    await openNarrationTab();
    expect(await screen.findByText("Next action: Generate narration audio")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Generate subtitle timing" }).hasAttribute("disabled")).toBe(true);

    fireEvent.click(screen.getByRole("button", { name: "Generate narration" }));
    expect(await screen.findByText("Generate audio succeeded at 2026-07-13T08:00:00.000Z.")).toBeTruthy();
    expect(screen.getByText("Next action: Generate speech timing")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Generate subtitle timing" }));
    expect(await screen.findByText("Generate timing succeeded at 2026-07-13T08:00:00.000Z.")).toBeTruthy();
    expect(screen.getByText("Production timeline invalidated: generate-timing-completed")).toBeTruthy();
    expect(screen.getByText("Next action: Export subtitles")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Export subtitles" }));
    expect(await screen.findByText("Next action: Generate production timeline")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Generate production timeline" }));
    expect(await screen.findByText("Next action: Ready for render")).toBeTruthy();
    expect(generateNarration).toHaveBeenCalledWith("project-1");
    expect(generateSubtitleTiming).toHaveBeenCalledWith("project-1");
    expect(exportSubtitles).toHaveBeenCalledWith("project-1");
    expect(generateProductionTimeline).toHaveBeenCalledWith("project-1");
  });

  it("rolls a ready stage back to timing after segment regeneration and guides legacy recovery", async () => {
    let stage = createStage("ready-for-render", [{ kind: "production-timeline", current: true }]);
    stage = { ...stage, segments: [{ ...stage.segments[0]!, audioValidity: "legacy", durationSeconds: undefined }] };
    const regenerateNarrationSegment = vi.fn(async () => {
      stage = {
        ...createStage("generate-timing", invalidatedArtifacts("regenerate-segment-completed")),
        segments: [{ ...createStage("generate-timing").segments[0]!, durationSeconds: 4.75 }]
      };
      return mutation("regenerate-segment", stage, "hook", 4.75);
    });

    render(<App apiClient={createApiClient({
      readNarrationPreview: async () => ({ status: "ready", segments: stage.segments, warnings: [], stage }) as never,
      regenerateNarrationSegment: regenerateNarrationSegment as never
    })} />);

    await openNarrationTab();
    expect(await screen.findByText("Legacy narration is non-renderable; regenerate production audio.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Regenerate hook" }));

    expect(await screen.findByText("Regenerate segment succeeded at 2026-07-13T08:00:00.000Z.")).toBeTruthy();
    expect(screen.getByText("Measured duration: 4.75 seconds")).toBeTruthy();
    expect(screen.getByText("Next action: Generate speech timing")).toBeTruthy();
    expect(screen.getByText("Production timeline invalidated: regenerate-segment-completed")).toBeTruthy();
    expect(regenerateNarrationSegment).toHaveBeenCalledWith("project-1", "hook");
  });
});

async function openNarrationTab(): Promise<void> {
  fireEvent.click(await findProjectResumeButton("Project One"));
  fireEvent.click(await findWorkflowTab("Narration & Subtitles"));
  await waitFor(() => expect(screen.queryByRole("status")).toBeNull());
}

function createStage(
  recommendedNextAction: NarrationRecommendedNextAction,
  artifacts: readonly ShellNarrationStageArtifactDto[] = []
): ShellNarrationStageDto {
  const hasAudio = recommendedNextAction !== "generate-audio";
  const hasTiming = !["generate-audio", "generate-timing"].includes(recommendedNextAction);
  return {
    projectId: "project-1",
    segments: [{
      segmentId: "hook",
      sourceLabel: "Hook",
      textPreview: "Welcome to Wraeclast.",
      status: hasAudio ? "generated" : "pending",
      ...(hasAudio ? { providerId: "kokoro-local", audioValidity: "verified", durationSeconds: 4.5 } : { audioValidity: "missing" }),
      warnings: []
    }],
    totalMeasuredDurationSeconds: hasAudio ? 4.5 : 0,
    timing: { status: hasTiming ? "current" : "missing", cueCount: hasTiming ? 1 : 0 },
    artifacts,
    invalidations: artifacts.filter((artifact) => !artifact.current),
    issues: [],
    warnings: [],
    readiness: {
      status: recommendedNextAction === "ready-for-render" ? "ready" : "blocked",
      issues: [],
      warnings: [],
      audioArtifactRefs: hasAudio ? ["artifacts/narration/audio/hook.wav"] : [],
      subtitleExportRefs: hasTiming ? ["artifacts/narration/subtitles.srt"] : []
    },
    recommendedNextAction
  };
}

function mutation(
  action: ShellNarrationActionOutcomeDto["action"],
  stage: ShellNarrationStageDto,
  segmentId?: string,
  measuredDurationSeconds?: number
) {
  return {
    status: "succeeded" as const,
    outcome: {
      action,
      status: "succeeded" as const,
      completedAt: "2026-07-13T08:00:00.000Z",
      changedSegmentIds: segmentId === undefined ? [] : [segmentId],
      invalidated: stage.invalidations
    },
    stage: {
      ...stage,
      lastSuccess: { action, completedAt: "2026-07-13T08:00:00.000Z", ...(segmentId === undefined ? {} : { segmentId }), ...(measuredDurationSeconds === undefined ? {} : { measuredDurationSeconds }) }
    }
  };
}

function invalidatedArtifacts(
  reason: string,
  kinds: readonly ShellNarrationStageArtifactDto["kind"][] = ["subtitle-srt", "subtitle-vtt", "production-timeline"]
): readonly ShellNarrationStageArtifactDto[] {
  return kinds.map((kind) => ({ kind, current: false, invalidatedAt: "2026-07-13T08:00:00.000Z", reason }));
}

function createApiClient(overrides: Partial<ShellApiClient>): ShellApiClient {
  return {
    async discoverProjects() {
      return asProjectDiscovery({ projects: [{ projectId: "project-1", folderName: "project-one", title: "Project One", source: { kind: "topic", value: "narration" }, updatedAt: "2026-07-13T08:00:00.000Z", lastValidStage: "research_brief", stages: [] }], invalidProjects: [] });
    },
    async openProject() {
      return { project: { projectId: "project-1", folderName: "project-one", title: "Project One", source: { kind: "topic", value: "narration" }, updatedAt: "2026-07-13T08:00:00.000Z", lastValidStage: "research_brief", stages: [] }, selectedStage: "research_brief", providers: { selections: {}, providers: [] }, readiness: [] };
    },
    ...overrides
  } as unknown as ShellApiClient;
}
