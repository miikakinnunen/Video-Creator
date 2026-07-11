/**
 * Verifies subtitle timing, export, readiness, and render preflight behavior
 * through the public narration service surface. These tests protect rendered
 * media inputs without owning backend routes or frontend UI.
 */
import { describe, expect, it } from "vitest";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { createNarrationSubtitleService } from "../../src/narration/narration-subtitle-service.js";
import type { NarrationSubtitleServiceDependencies } from "../../src/narration/narration-subtitle-service.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";
import { createScriptArtifactFixture } from "../06_research-script-storyboard-artifacts/fixtures/artifact-fixtures.js";
import { createActiveApprovalFixture } from "../07_approval-workflow/fixtures/approval-fixtures.js";
import { narrationFixtureNow } from "./fixtures/narration-fixtures.js";

describe("subtitle timing export readiness", () => {
  it("generates contiguous subtitle cues from narration durations and recalculates after regeneration", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-subtitle-timing",
        now: () => narrationFixtureNow
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "Subtitle timing"
        }
      });
      let hookDuration = 2;
      const service = createNarrationSubtitleService(
        createDependencies({
          workspace: workspaceService,
          providerFactory: {
            create: async () => ({
              providerId: "test-production-tts",
              generateSegment: async (input) => ({
                status: "generated",
                providerId: "test-production-tts",
                audioArtifactRef: `artifacts/narration/audio/${input.segmentId}.${hookDuration}.json`,
                durationSeconds: input.segmentId === "script-hook" ? hookDuration : 1,
                timingQuality: "estimated",
                warnings: []
              })
            })
          }
        })
      );
      await service.generateNarration({ projectId: project.projectId });

      const firstTiming = await service.generateSubtitleTiming({ projectId: project.projectId });
      hookDuration = 4;
      await service.generateSegment({ projectId: project.projectId, segmentId: "script-hook" });
      const recalculated = await service.generateSubtitleTiming({ projectId: project.projectId });

      expect(firstTiming.status).toBe("generated");
      expect(firstTiming.status === "generated" ? firstTiming.cues.slice(0, 3) : []).toEqual([
        expect.objectContaining({ segmentId: "script-hook", startSeconds: 0, endSeconds: 2 }),
        expect.objectContaining({ segmentId: "script-context", startSeconds: 2, endSeconds: 3 }),
        expect.objectContaining({ segmentId: "script-timeline", startSeconds: 3, endSeconds: 4 })
      ]);
      expect(recalculated.status === "generated" ? recalculated.cues.slice(0, 3) : []).toEqual([
        expect.objectContaining({ segmentId: "script-hook", startSeconds: 0, endSeconds: 4 }),
        expect.objectContaining({ segmentId: "script-context", startSeconds: 4, endSeconds: 5 }),
        expect.objectContaining({ segmentId: "script-timeline", startSeconds: 5, endSeconds: 6 })
      ]);
    } finally {
      await workspace.cleanup();
    }
  });

  it("blocks subtitle timing when required audio is missing", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-subtitle-missing-audio",
        now: () => narrationFixtureNow
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "Subtitle missing audio"
        }
      });
      const service = createNarrationSubtitleService(
        createDependencies({
          workspace: workspaceService
        })
      );
      await service.generateSegment({ projectId: project.projectId, segmentId: "script-hook" });

      await expect(service.generateSubtitleTiming({ projectId: project.projectId })).resolves.toEqual({
        status: "blocked",
        issues: [
          {
            code: "missing-audio",
            message: "Subtitle timing requires generated audio for every required segment.",
            segmentIds: [
              "script-context",
              "script-timeline",
              "script-why-it-matters",
              "script-competing-interpretations",
              "script-grounded-conclusion"
            ]
          }
        ]
      });
    } finally {
      await workspace.cleanup();
    }
  });

  it("exports srt and vtt files, reports readiness, and exposes render preflight blockers", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-subtitle-export",
        now: () => narrationFixtureNow
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "Subtitle export"
        }
      });
      const service = createNarrationSubtitleService(
        createDependencies({
          workspace: workspaceService
        })
      );
      await service.generateNarration({ projectId: project.projectId });

      await expect(service.exportSubtitles({ projectId: project.projectId })).resolves.toEqual({
        status: "blocked",
        issues: [
          {
            code: "missing-timing",
            message: "Subtitle export requires generated subtitle timing."
          }
        ]
      });
      await service.generateSubtitleTiming({ projectId: project.projectId });
      const exported = await service.exportSubtitles({ projectId: project.projectId });
      const readiness = await service.readReadiness({ projectId: project.projectId });
      const preflight = await service.readRenderPreflight({ projectId: project.projectId });

      expect(exported.status).toBe("exported");
      expect(exported.status === "exported" ? exported.exports.map((record) => record.format) : []).toEqual(["srt", "vtt"]);
      expect(readiness).toEqual(
        expect.objectContaining({
          status: "ready",
          issues: [],
          subtitleExportRefs: [
            "artifacts/narration/subtitles.srt",
            "artifacts/narration/subtitles.vtt"
          ]
        })
      );
      expect(preflight).toEqual({
        status: "ready",
        issues: []
      });

      await service.generateSubtitleTiming({ projectId: project.projectId });
      const retimedProject = await workspaceService.loadProject({ projectId: project.projectId });
      expect(retimedProject.status === "loaded" ? retimedProject.snapshot.manifest.artifacts : {}).not.toHaveProperty("narration-subtitles-srt");
      expect(retimedProject.status === "loaded" ? retimedProject.snapshot.manifest.artifacts : {}).not.toHaveProperty("narration-subtitles-vtt");
      await expect(readFile(join(project.projectPath, "artifacts/narration/subtitles.srt"), "utf8")).resolves.toContain("00:00:00,000");
      await expect(readFile(join(project.projectPath, "artifacts/narration/subtitles.vtt"), "utf8")).resolves.toContain("WEBVTT");
    } finally {
      await workspace.cleanup();
    }
  });
});

function createDependencies(
  overrides: Partial<NarrationSubtitleServiceDependencies> = {}
): NarrationSubtitleServiceDependencies {
  return {
    createId: () => "narration-version-1",
    now: () => narrationFixtureNow,
    workspace: {
      capability: "project-workspace-manifest"
    },
    scriptReader: {
      readApprovedScript: async () => ({
        status: "read",
        script: createScriptArtifactFixture(),
        metadata: {
          stage: "script",
          artifactId: "script",
          artifactVersion: 1,
          artifactHash: "sha256:script-v1"
        }
      })
    },
    approvalReader: {
      readScriptApproval: async () => ({
        status: "current",
        approval: createActiveApprovalFixture("script")
      })
    },
    providerSelection: {
      loadTtsProviderId: async () => "test-production-tts"
    },
    providerFactory: {
      create: async () => ({
        providerId: "test-production-tts",
        generateSegment: async (input) => ({
          status: "generated",
          providerId: "test-production-tts",
          audioArtifactRef: `artifacts/narration/audio/${input.segmentId}.wav`,
          durationSeconds: 1,
          timingQuality: "estimated",
          warnings: []
        })
      })
    },
    ...overrides
  };
}
