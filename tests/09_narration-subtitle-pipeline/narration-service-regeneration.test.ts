/**
 * Verifies segment-level narration regeneration and recovery behavior through
 * the public service surface. These tests protect state preservation rather
 * than private persistence details.
 */
import { describe, expect, it } from "vitest";

import { createNarrationSubtitleService } from "../../src/narration/narration-subtitle-service.js";
import type { NarrationSubtitleServiceDependencies } from "../../src/narration/narration-subtitle-service.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";
import { createScriptArtifactFixture } from "../06_research-script-storyboard-artifacts/fixtures/artifact-fixtures.js";
import { createActiveApprovalFixture } from "../07_approval-workflow/fixtures/approval-fixtures.js";
import { narrationFixtureNow } from "./fixtures/narration-fixtures.js";

describe("narration subtitle service regeneration", () => {
  it("regenerates one segment while preserving unaffected segment metadata", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-narration-regenerate",
        now: () => narrationFixtureNow
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "Narration regenerate"
        }
      });
      let contextDuration = 2.5;
      const service = createNarrationSubtitleService(
        createDependencies({
          workspace: workspaceService,
          providerFactory: {
            create: async () => ({
              providerId: "local-tts",
              generateSegment: async (input) => ({
                status: "generated",
                providerId: "local-tts",
                audioArtifactRef: `artifacts/narration/audio/${input.segmentId}.${contextDuration}.json`,
                durationSeconds: input.segmentId === "script-context" ? contextDuration : 1.5,
                timingQuality: "estimated",
                warnings: []
              })
            })
          }
        })
      );
      const first = await service.generateNarration({ projectId: project.projectId });
      contextDuration = 4.25;

      const regenerated = await service.generateSegment({
        projectId: project.projectId,
        segmentId: "script-context"
      });

      expect(first.status).toBe("generated");
      expect(regenerated.status).toBe("generated");
      const firstSegments = first.status === "generated" ? first.state.segments : [];
      const regeneratedSegments = regenerated.status === "generated" ? regenerated.state.segments : [];
      expect(regeneratedSegments.find((segment) => segment.segmentId === "script-context")).toEqual(
        expect.objectContaining({
          durationSeconds: 4.25,
          audioArtifactRef: "artifacts/narration/audio/script-context.4.25.json"
        })
      );
      expect(regeneratedSegments.find((segment) => segment.segmentId === "script-hook")?.audioArtifactRef).toBe(
        firstSegments.find((segment) => segment.segmentId === "script-hook")?.audioArtifactRef
      );
    } finally {
      await workspace.cleanup();
    }
  });

  it("rejects unknown segments and preserves current narration state", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-narration-unknown-segment",
        now: () => narrationFixtureNow
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "Narration unknown segment"
        }
      });
      const service = createNarrationSubtitleService(
        createDependencies({
          workspace: workspaceService
        })
      );
      const first = await service.generateNarration({ projectId: project.projectId });

      const rejected = await service.generateSegment({
        projectId: project.projectId,
        segmentId: "script-unknown"
      });
      const preview = await service.readPreview({ projectId: project.projectId });

      expect(rejected).toEqual({
        status: "blocked",
        issues: [
          {
            code: "unknown-segment",
            segmentId: "script-unknown",
            message: "Segment script-unknown is not part of the current approved script."
          }
        ]
      });
      expect(preview.status).toBe("ready");
      expect(preview.status === "ready" ? preview.segments.map((segment) => segment.audioArtifactRef) : []).toEqual(
        first.status === "generated" ? first.state.segments.map((segment) => segment.audioArtifactRef) : []
      );
    } finally {
      await workspace.cleanup();
    }
  });

  it("preserves previous valid narration when provider construction or execution fails", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-narration-provider-failure",
        now: () => narrationFixtureNow
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "Narration provider failure"
        }
      });
      let failProvider = false;
      const service = createNarrationSubtitleService(
        createDependencies({
          workspace: workspaceService,
          providerFactory: {
            create: async () =>
              failProvider
                ? {
                    status: "unavailable",
                    providerId: "local-tts",
                    message: "Configure a TTS provider before generating narration."
                  }
                : {
                    providerId: "local-tts",
                    generateSegment: async (input) => ({
                      status: "generated",
                      providerId: "local-tts",
                      audioArtifactRef: `artifacts/narration/audio/${input.segmentId}.local-tts.json`,
                      durationSeconds: 1.5,
                      timingQuality: "estimated",
                      warnings: []
                    })
                  }
          }
        })
      );
      const first = await service.generateNarration({ projectId: project.projectId });
      failProvider = true;

      const failed = await service.generateNarration({ projectId: project.projectId });
      const preview = await service.readPreview({ projectId: project.projectId });

      expect(failed).toEqual({
        status: "blocked",
        issues: [
          {
            code: "provider-not-configured",
            providerId: "local-tts",
            message: "Configure a TTS provider before generating narration."
          }
        ]
      });
      expect(preview.status).toBe("ready");
      expect(preview.status === "ready" ? preview.segments[0].audioArtifactRef : undefined).toBe(
        first.status === "generated" ? first.state.segments[0].audioArtifactRef : undefined
      );

      failProvider = false;
      const throwingService = createNarrationSubtitleService(
        createDependencies({
          workspace: workspaceService,
          providerFactory: {
            create: async () => ({
              providerId: "local-tts",
              generateSegment: async () => {
                throw new Error("Local TTS execution failed.");
              }
            })
          }
        })
      );
      const executionFailed = await throwingService.generateSegment({
        projectId: project.projectId,
        segmentId: "script-hook"
      });
      const previewAfterExecutionFailure = await service.readPreview({ projectId: project.projectId });

      expect(executionFailed).toEqual({
        status: "blocked",
        issues: [
          {
            code: "provider-generation-failed",
            providerId: "local-tts",
            segmentId: "script-hook",
            message: "Local TTS execution failed."
          }
        ]
      });
      expect(previewAfterExecutionFailure.status === "ready" ? previewAfterExecutionFailure.segments[0].audioArtifactRef : undefined).toBe(
        first.status === "generated" ? first.state.segments[0].audioArtifactRef : undefined
      );
    } finally {
      await workspace.cleanup();
    }
  });

  it("preserves previous valid narration when workspace registration fails", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-narration-registration-failure",
        now: () => narrationFixtureNow
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "Narration registration failure"
        }
      });
      const service = createNarrationSubtitleService(
        createDependencies({
          workspace: workspaceService
        })
      );
      const first = await service.generateNarration({ projectId: project.projectId });
      const failingWorkspace = {
        ...workspaceService,
        registerArtifact: async () => {
          throw new Error("Manifest registration failed.");
        }
      };
      const failingService = createNarrationSubtitleService(
        createDependencies({
          workspace: failingWorkspace
        })
      );

      const failed = await failingService.generateSegment({
        projectId: project.projectId,
        segmentId: "script-hook"
      });
      const preview = await service.readPreview({ projectId: project.projectId });

      expect(failed).toEqual({
        status: "blocked",
        issues: [
          {
            code: "malformed-field",
            message: "Manifest registration failed."
          }
        ]
      });
      expect(preview.status === "ready" ? preview.segments[0].audioArtifactRef : undefined).toBe(
        first.status === "generated" ? first.state.segments[0].audioArtifactRef : undefined
      );
    } finally {
      await workspace.cleanup();
    }
  });

  it("preserves previous valid narration when candidate state validation fails", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-narration-validation-failure",
        now: () => narrationFixtureNow
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "Narration validation failure"
        }
      });
      const service = createNarrationSubtitleService(
        createDependencies({
          workspace: workspaceService
        })
      );
      const first = await service.generateNarration({ projectId: project.projectId });
      const invalidCandidateService = createNarrationSubtitleService(
        createDependencies({
          workspace: workspaceService,
          scriptReader: {
            readApprovedScript: async () => {
              const script = createScriptArtifactFixture();
              return {
                status: "read",
                script: {
                  ...script,
                  sections: script.sections.map((section) =>
                    section.kind === "hook" ? { ...section, text: "", absenceReason: undefined } : section
                  )
                },
                metadata: {
                  stage: "script",
                  artifactId: "script",
                  artifactVersion: 1,
                  artifactHash: "sha256:script-v1"
                }
              };
            }
          }
        })
      );

      const failed = await invalidCandidateService.generateNarration({ projectId: project.projectId });
      const preview = await service.readPreview({ projectId: project.projectId });

      expect(failed).toEqual(
        expect.objectContaining({
          status: "blocked",
          issues: expect.arrayContaining([
            expect.objectContaining({
              code: "malformed-field",
              field: "segments.0.text"
            })
          ])
        })
      );
      expect(preview.status === "ready" ? preview.segments[0].audioArtifactRef : undefined).toBe(
        first.status === "generated" ? first.state.segments[0].audioArtifactRef : undefined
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
      loadTtsProviderId: async () => "local-tts"
    },
    providerFactory: {
      create: async () => ({
        providerId: "local-tts",
        generateSegment: async (input) => ({
          status: "generated",
          providerId: "local-tts",
          audioArtifactRef: `artifacts/narration/audio/${input.segmentId}.local-tts.json`,
          durationSeconds: 1.5,
          timingQuality: "estimated",
          warnings: []
        })
      })
    },
    ...overrides
  };
}
