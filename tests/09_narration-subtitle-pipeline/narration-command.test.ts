/**
 * Verifies the minimal scriptable narration command entry point. These tests
 * exercise public commands without a browser UI, paid TTS provider, or
 * knowledge of project-local narration file names.
 */
import { describe, expect, it } from "vitest";

import { runNarrationCommand } from "../../src/entrypoint/narration-command.js";
import type { NarrationSubtitleServiceDependencies } from "../../src/narration/narration-subtitle-service.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";
import { createScriptArtifactFixture } from "../06_research-script-storyboard-artifacts/fixtures/artifact-fixtures.js";
import { createActiveApprovalFixture } from "../07_approval-workflow/fixtures/approval-fixtures.js";
import { narrationFixtureNow } from "./fixtures/narration-fixtures.js";

describe("narration command entry point", () => {
  it("generates regenerates previews times exports and reads readiness through structured commands", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-narration-command",
        now: () => narrationFixtureNow
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "Narration command"
        }
      });
      const dependencies = createDependencies({ workspace: workspaceService });

      await expect(runNarrationCommand({ command: "generate", dependencies, projectId: project.projectId })).resolves.toEqual(
        expect.objectContaining({ ok: true, code: "narration-generated", data: expect.objectContaining({ status: "generated" }) })
      );
      await expect(
        runNarrationCommand({ command: "regenerate-segment", dependencies, projectId: project.projectId, segmentId: "script-hook" })
      ).resolves.toEqual(
        expect.objectContaining({ ok: true, code: "narration-segment-generated", data: expect.objectContaining({ status: "generated" }) })
      );
      await expect(runNarrationCommand({ command: "preview", dependencies, projectId: project.projectId })).resolves.toEqual(
        expect.objectContaining({ ok: true, code: "narration-preview-read", data: expect.objectContaining({ status: "ready" }) })
      );
      await expect(runNarrationCommand({ command: "timing", dependencies, projectId: project.projectId })).resolves.toEqual(
        expect.objectContaining({ ok: true, code: "subtitle-timing-generated", data: expect.objectContaining({ status: "generated" }) })
      );
      await expect(runNarrationCommand({ command: "export", dependencies, projectId: project.projectId })).resolves.toEqual(
        expect.objectContaining({ ok: true, code: "subtitles-exported", data: expect.objectContaining({ status: "exported" }) })
      );
      await expect(runNarrationCommand({ command: "readiness", dependencies, projectId: project.projectId })).resolves.toEqual(
        expect.objectContaining({ ok: true, code: "narration-readiness-read", data: expect.objectContaining({ status: "ready" }) })
      );
      await expect(runNarrationCommand({ command: "render-preflight", dependencies, projectId: project.projectId })).resolves.toEqual(
        expect.objectContaining({ ok: true, code: "narration-render-preflight-read", data: { status: "ready", issues: [] } })
      );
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
