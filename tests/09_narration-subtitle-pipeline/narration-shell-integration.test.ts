/**
 * Verifies the approved-script narration/subtitle flow through the local shell
 * HTTP routes backed by the real narration service. It does not inspect
 * project-local narration file names beyond public artifact references.
 */
import { describe, expect, it } from "vitest";

import { createLocalShellServer } from "../../src/backend/server.js";
import { createNarrationSubtitleService } from "../../src/narration/narration-subtitle-service.js";
import type { NarrationSubtitleServiceDependencies } from "../../src/narration/narration-subtitle-service.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";
import { createScriptArtifactFixture } from "../06_research-script-storyboard-artifacts/fixtures/artifact-fixtures.js";
import { createActiveApprovalFixture } from "../07_approval-workflow/fixtures/approval-fixtures.js";
import { narrationFixtureNow } from "./fixtures/narration-fixtures.js";

describe("narration shell integration", () => {
  it("runs an approved script from narration generation through subtitle export and readiness", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-narration-shell-integration",
        now: () => narrationFixtureNow
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "Narration shell integration"
        }
      });
      const server = createLocalShellServer({
        workspace: workspaceService,
        providerConfiguration: {
          loadSelections: async () => ({ discovery: "brave-search", tts: "test-production-tts" }),
          selectProvider: async () => ({ status: "selected", selections: { discovery: "brave-search", tts: "test-production-tts" } }),
          validateConfiguration: async () => ({ providers: [] })
        },
        narration: createNarrationSubtitleService(createDependencies({ workspace: workspaceService }))
      });

      const generated = await server.inject({ method: "POST", url: `/api/projects/${project.projectId}/narration/generate` });
      const timing = await server.inject({ method: "POST", url: `/api/projects/${project.projectId}/narration/timing` });
      const exported = await server.inject({ method: "POST", url: `/api/projects/${project.projectId}/narration/export` });
      const readiness = await server.inject({ method: "GET", url: `/api/projects/${project.projectId}/narration/readiness` });

      expect(generated.json()).toEqual(
        expect.objectContaining({
          status: "succeeded",
          outcome: expect.objectContaining({ action: "generate-audio", status: "succeeded" })
        })
      );
      expect(timing.json()).toEqual(
        expect.objectContaining({
          status: "succeeded",
          outcome: expect.objectContaining({ action: "generate-timing", status: "succeeded" })
        })
      );
      expect(exported.json()).toEqual(
        expect.objectContaining({
          status: "succeeded",
          outcome: expect.objectContaining({ action: "export-subtitles", status: "succeeded" })
        })
      );
      expect(readiness.json()).toEqual(
        expect.objectContaining({
          status: "ready",
          issues: [],
          subtitleExportRefs: ["artifacts/narration/subtitles.srt", "artifacts/narration/subtitles.vtt"]
        })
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
