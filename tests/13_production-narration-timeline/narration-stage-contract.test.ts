import { describe, expect, it } from "vitest";

import { createLocalShellServer } from "../../src/backend/server.js";
import {
  narrationActionKinds,
  narrationRecommendedNextActions,
  type ShellNarrationMutationResponseDto,
  type ShellNarrationStageDto
} from "../../src/shared/shell-contracts.js";

describe("unified narration-stage shell contract", () => {
  it("exports stable action and recommended-next-action discriminants", () => {
    expect(narrationActionKinds).toEqual([
      "generate-audio",
      "regenerate-segment",
      "generate-timing",
      "export-subtitles",
      "generate-timeline"
    ]);
    expect(narrationRecommendedNextActions).toEqual([
      "generate-audio",
      "generate-timing",
      "export-subtitles",
      "generate-timeline",
      "ready-for-render"
    ]);
  });

  it("returns one complete stage model from preview reads", async () => {
    const server = createLocalShellServer({
      workspace: {} as never,
      providerConfiguration: {} as never,
      narration: {
        async readPreview() {
          return { status: "ready", segments: [], warnings: [] };
        },
        async readStage() { return stage("generate-audio"); }
      }
    });

    const response = await server.inject({ method: "GET", url: "/api/projects/project-stage/narration/preview" });
    const payload = response.json() as { readonly stage?: ShellNarrationStageDto };

    expect(response.statusCode).toBe(200);
    expect(payload.stage).toEqual(
      expect.objectContaining({
        projectId: "project-stage",
        totalMeasuredDurationSeconds: expect.any(Number),
        timing: expect.objectContaining({ cueCount: expect.any(Number) }),
        artifacts: expect.any(Array),
        invalidations: expect.any(Array),
        readiness: expect.any(Object),
        recommendedNextAction: expect.any(String)
      })
    );
  });

  it("returns an action outcome and refreshed stage from successful mutations", async () => {
    const server = createLocalShellServer({
      workspace: {} as never,
      providerConfiguration: {} as never,
      narration: {
        async generateSubtitleTiming() {
          return { status: "generated", cues: [] };
        },
        async readStage() { return stage("export-subtitles"); }
      }
    });

    const response = await server.inject({ method: "POST", url: "/api/projects/project-stage/narration/timing" });
    const payload = response.json() as ShellNarrationMutationResponseDto;

    expect(response.statusCode).toBe(200);
    expect(payload).toEqual(
      expect.objectContaining({
        status: "succeeded",
        outcome: expect.objectContaining({
          action: "generate-timing",
          completedAt: expect.any(String),
          invalidated: expect.arrayContaining([
            expect.objectContaining({ kind: "subtitle-srt", current: false }),
            expect.objectContaining({ kind: "production-timeline", current: false })
          ])
        }),
        stage: expect.objectContaining({ recommendedNextAction: "export-subtitles" })
      })
    );
  });
});

function stage(recommendedNextAction: ShellNarrationStageDto["recommendedNextAction"]): ShellNarrationStageDto {
  return {
    projectId: "project-stage",
    segments: [],
    totalMeasuredDurationSeconds: 0,
    timing: { status: "missing", cueCount: 0 },
    artifacts: [],
    invalidations: [],
    issues: [],
    warnings: [],
    readiness: { status: "blocked", issues: [], warnings: [], audioArtifactRefs: [], subtitleExportRefs: [] },
    recommendedNextAction
  };
}
