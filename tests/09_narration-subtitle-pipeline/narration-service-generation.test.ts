/**
 * Verifies narration generation approval gating through the public service
 * surface. These tests protect caller-visible state changes without reaching
 * into project-local narration file layout.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

import { describe, expect, it } from "vitest";

import { createNarrationSubtitleService } from "../../src/narration/narration-subtitle-service.js";
import type { NarrationSubtitleServiceDependencies } from "../../src/narration/narration-subtitle-service.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";
import { createScriptArtifactFixture } from "../06_research-script-storyboard-artifacts/fixtures/artifact-fixtures.js";
import { createActiveApprovalFixture } from "../07_approval-workflow/fixtures/approval-fixtures.js";
import { narrationFixtureNow } from "./fixtures/narration-fixtures.js";

describe("narration subtitle service generation", () => {
  it("blocks generation without current script approval and preserves workspace artifacts", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-narration-missing-approval",
        now: () => narrationFixtureNow
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "Narration missing approval"
        }
      });
      const service = createNarrationSubtitleService(
        createDependencies({
          workspace: workspaceService,
          approvalReader: {
            readScriptApproval: async () => ({
              status: "missing",
              stage: "script"
            })
          }
        })
      );

      const result = await service.generateNarration({
        projectId: project.projectId
      });
      const loaded = await workspaceService.loadProject({ projectId: project.projectId });

      expect(result).toEqual({
        status: "blocked",
        issues: [
          {
            code: "missing-script-approval",
            message: "Current script approval is required before narration generation."
          }
        ]
      });
      expect(loaded.status).toBe("loaded");
      expect(loaded.status === "loaded" ? loaded.snapshot.manifest.artifacts : {}).toEqual({});
    } finally {
      await workspace.cleanup();
    }
  });

  it("generates narration for a current approved script and records script metadata", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-narration-approved",
        now: () => narrationFixtureNow
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "Narration approved"
        }
      });
      const service = createNarrationSubtitleService(
        createDependencies({
          workspace: workspaceService
        })
      );

      const result = await service.generateNarration({
        projectId: project.projectId
      });
      const preview = await service.readPreview({ projectId: project.projectId });
      const loaded = await workspaceService.loadProject({ projectId: project.projectId });

      expect(result.status).toBe("generated");
      expect(result.status === "generated" ? result.state.scriptApproval.artifactHash : undefined).toBe("sha256:script-v1");
      expect(result.status === "generated" ? result.state.segments.map((segment) => segment.segmentId) : []).toEqual([
        "script-hook",
        "script-context",
        "script-timeline",
        "script-why-it-matters",
        "script-competing-interpretations",
        "script-grounded-conclusion"
      ]);
      expect(preview.status).toBe("ready");
      expect(preview.status === "ready" ? preview.segments[0] : undefined).toEqual(
        expect.objectContaining({
          segmentId: "script-hook",
          status: "generated",
          providerId: "local-tts",
          audioArtifactRef: expect.stringContaining("artifacts/narration/audio/script-hook.local-tts.json")
        })
      );
      expect(loaded.status).toBe("loaded");
      expect(loaded.status === "loaded" ? loaded.snapshot.manifest.stages.narration_subtitles.status : undefined).toBe(
        "completed"
      );
      expect(loaded.status === "loaded" ? loaded.snapshot.manifest.artifacts["narration-state"].type : undefined).toBe(
        "narration-state"
      );
    } finally {
      await workspace.cleanup();
    }
  });

  it("reports existing narration as stale when current script approval metadata changes", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-narration-stale",
        now: () => narrationFixtureNow
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "Narration stale"
        }
      });
      let scriptHash = "sha256:script-v1";
      const service = createNarrationSubtitleService(
        createDependencies({
          workspace: workspaceService,
          approvalReader: {
            readScriptApproval: async () => ({
              status: "current",
              approval: createActiveApprovalFixture("script", {
                artifactHash: scriptHash
              })
            })
          },
          scriptReader: {
            readApprovedScript: async () => ({
              status: "read",
              script: createScriptArtifactFixture(),
              metadata: {
                stage: "script",
                artifactId: "script",
                artifactVersion: 1,
                artifactHash: scriptHash
              }
            })
          }
        })
      );
      await service.generateNarration({ projectId: project.projectId });
      scriptHash = "sha256:script-v2";

      const readiness = await service.readReadiness({ projectId: project.projectId });

      expect(readiness.status).toBe("stale");
      expect(readiness.issues).toEqual([
        {
          code: "stale-script-approval",
          message: "Narration was generated for a different script approval.",
          segmentIds: [
            "script-hook",
            "script-context",
            "script-timeline",
            "script-why-it-matters",
            "script-competing-interpretations",
            "script-grounded-conclusion"
          ]
        }
      ]);
    } finally {
      await workspace.cleanup();
    }
  });

  it("preserves playable media already promoted by a production provider", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-narration-promoted-media",
        now: () => narrationFixtureNow
      });
      const project = await workspaceService.createProject({
        source: { kind: "topic", value: "Narration promoted media" }
      });
      const service = createNarrationSubtitleService(
        createDependencies({
          workspace: workspaceService,
          providerSelection: { loadTtsProviderId: async () => "kokoro-local" },
          providerFactory: {
            create: async () => ({
              providerId: "kokoro-local",
              generateSegment: async (input) => {
                const audioArtifactRef = `artifacts/narration/audio/${input.segmentId}.wav`;
                const audioPath = join(input.projectPath, audioArtifactRef);
                await mkdir(dirname(audioPath), { recursive: true });
                const bytes = Buffer.alloc(48_044);
                bytes.write("RIFF"); bytes.writeUInt32LE(bytes.length - 8, 4); bytes.write("WAVEfmt ", 8);
                bytes.writeUInt32LE(16, 16); bytes.writeUInt16LE(1, 20); bytes.writeUInt16LE(1, 22);
                bytes.writeUInt32LE(24_000, 24); bytes.writeUInt32LE(48_000, 28);
                bytes.writeUInt16LE(2, 32); bytes.writeUInt16LE(16, 34);
                bytes.write("data", 36); bytes.writeUInt32LE(48_000, 40);
                await writeFile(audioPath, bytes);
                return {
                  status: "generated" as const,
                  providerId: "kokoro-local" as const,
                  providerMetadata: { schemaVersion: 1 as const, id: "kokoro-local" as const },
                  audioArtifactRef,
                  durationSeconds: 1,
                  timingQuality: "exact" as const,
                  warnings: [],
                  media: {
                    kind: "verified-audio" as const,
                    artifactRef: audioArtifactRef,
                    container: "wav",
                    codec: "pcm_s16le",
                    sampleRate: 24_000,
                    channels: 1,
                    byteSize: 48_044,
                    durationSeconds: 1
                  }
                };
              }
            })
          }
        })
      );

      const result = await service.generateNarration({ projectId: project.projectId });
      expect(result.status).toBe("generated");
      if (result.status !== "generated") throw new Error(JSON.stringify(result));
      const firstAudio = await readFile(
        join(project.projectPath, result.state.segments[0].audioArtifactRef!)
      );

      expect(result.status).toBe("generated");
      expect(firstAudio.subarray(0, 4).toString()).toBe("RIFF");
      expect(firstAudio.length).toBe(48_044);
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
          durationSeconds: 1 + input.text.length / 50,
          timingQuality: "estimated",
          warnings: []
        })
      })
    },
    ...overrides
  };
}
