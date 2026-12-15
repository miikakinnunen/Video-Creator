// @vitest-environment jsdom
import { asProjectDiscovery } from "../33_narration-timeline-fix-and-loading-performance/discovery-fixture.js";

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { findProjectResumeButton, findWorkflowTab } from "../21_redesign-guided-frontend-workflow/helpers/project-browser.js";
import { describe, expect, it, vi } from "vitest";

import { ShellApiError } from "../../src/frontend/api-client.js";
import { App } from "../../src/frontend/App.js";
import type { ShellApiClient } from "../../src/frontend/api-client.js";
import type {
  NarrationRecommendedNextAction,
  ShellNarrationActionOutcomeDto,
  ShellNarrationStageArtifactDto,
  ShellNarrationStageDto
} from "../../src/shared/index.js";

describe("caption failure operator guidance", () => {
  it("links primary guidance to failure review and keeps timing retry secondary", async () => {
    const stage = { ...createStage("review-caption-failure"), issues: [{ code: "caption-timing-unsatisfied", message: "Caption cannot fit." }] };
    const retry = vi.fn(async () => ({ status: "blocked", issues: stage.issues, stage }));
    render(<App apiClient={createApiClient({
      readNarrationPreview: async () => ({ status: "ready", segments: stage.segments, warnings: [], stage }) as never,
      generateSubtitleTiming: retry as never
    })} />);
    await openNarrationTab();
    expect(await screen.findByText("Next action: Review caption failure")).toBeTruthy();
    const link = screen.getByRole("link", { name: "Review caption failure" });
    expect(link.getAttribute("href")).toBe("#caption-failure-review");
    expect(document.getElementById("caption-failure-review")).toBeTruthy();
    const button = screen.getByRole("button", { name: "Retry subtitle timing" });
    expect(button.hasAttribute("disabled")).toBe(false);
    expect(screen.getByRole("button", { name: "Export subtitles" }).hasAttribute("disabled")).toBe(true);
    fireEvent.click(button);
    await waitFor(() => expect(retry).toHaveBeenCalledWith("project-1"));
  });
  it.each([true, false])("renders durable failure with optional duration evidence: %s", async (withSeconds) => {
    const issue = { code: "caption-timing-unsatisfied", message: 'Candidate "One." cannot fit.',
      segmentId: "hook", cueId: "cue-hook-1", remediation: "Review the approved narration upstream.",
      ...(withSeconds ? { measuredDurationSeconds: .2, requiredDurationSeconds: .4 } : {}) };
    const stage = { ...createStage("review-caption-failure"), issues: [issue],
      lastSuccess: { action: "regenerate-segment" as const, completedAt: "2026-10-21T08:00:00Z", segmentId: "hook" } };
    render(<App apiClient={createApiClient({
      readNarrationPreview: async () => ({ status: "ready", segments: stage.segments, warnings: [], stage }) as never
    })} />);
    await openNarrationTab();
    expect(await screen.findByText("Subtitle generation is blocked.")).toBeTruthy();
    expect(screen.getByText("Segment:", { selector: "strong" }).parentElement?.textContent).toBe("Segment: hook");
    expect(screen.getByText("Cue:", { selector: "strong" }).parentElement?.textContent).toBe("Cue: cue-hook-1");
    expect(screen.getByText(issue.remediation)).toBeTruthy();
    expect(screen.getByText("Earlier successful action: Regenerate segment (hook) at 2026-10-21T08:00:00Z.")).toBeTruthy();
    expect(screen.getByText("An unchanged timing retry may repeat this failure. Review the constraint and remediation before retrying.")).toBeTruthy();
    if (withSeconds) {
      expect(screen.getByText("at most 0.2 seconds.", { selector: "p" })).toBeTruthy();
      expect(screen.getByText("0.4 seconds.", { selector: "p" })).toBeTruthy();
    } else {
      expect(screen.queryByText(/Available display time|Required display time/)).toBeNull();
    }
    expect(screen.queryByText(/Generate timing succeeded/)).toBeNull();
  });

  it("labels an earlier audio outcome after a blocked timing response without calling timing successful", async () => {
    let stage = createStage("generate-timing");
    const issue = { code: "caption-timing-unsatisfied", message: "Synchronization window is exhausted.", segmentId: "hook", cueId: "cue-hook-1", remediation: "Review synchronization upstream." };
    const regenerate = vi.fn(async () => mutation("regenerate-segment", stage, "hook", 4.5));
    const retry = vi.fn(async () => {
      stage = { ...createStage("review-caption-failure"), issues: [issue] };
      throw new ShellApiError("/api/projects/project-1/narration/timing", 409, { status: "blocked", issues: [issue], stage });
    });
    render(<App apiClient={createApiClient({
      readNarrationPreview: async () => ({ status: "ready", segments: stage.segments, warnings: [], stage }) as never,
      regenerateNarrationSegment: regenerate as never, generateSubtitleTiming: retry as never
    })} />);
    await openNarrationTab();
    fireEvent.click(screen.getByRole("button", { name: "Regenerate hook" }));
    expect(await screen.findByText("Regenerate segment succeeded at 2026-07-13T08:00:00.000Z.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Generate subtitle timing" }));
    expect(await screen.findByText("Subtitle generation is blocked.")).toBeTruthy();
    expect(screen.getByText("Earlier successful action: Regenerate segment (hook) at 2026-07-13T08:00:00.000Z.")).toBeTruthy();
    expect(screen.getByText(issue.remediation)).toBeTruthy();
    expect(screen.queryByText(/Generate timing succeeded/)).toBeNull();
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
  const hasTiming = !["generate-audio", "generate-timing", "review-caption-failure"].includes(recommendedNextAction);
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
