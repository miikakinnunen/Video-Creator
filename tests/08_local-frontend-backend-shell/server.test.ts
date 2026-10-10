/**
 * Backend route smoke tests for the local shell Fastify factory.
 * They exercise public HTTP routes through Fastify injection and do not inspect
 * handler internals or mutate real project workspaces.
 */
import { describe, expect, it } from "vitest";

import { createLocalShellServer } from "../../src/backend/server.js";
import type { LocalShellServerDependencies } from "../../src/backend/server.js";
import type { ProjectManifest } from "../../src/index.js";
import type { NarrationSubtitleService } from "../../src/narration/narration-subtitle-service.js";
import type { StoryboardRendererService } from "../../src/render/storyboard-renderer-service.js";

function createDependencies(overrides: Partial<LocalShellServerDependencies> = {}): LocalShellServerDependencies {
  const manifest: ProjectManifest = {
    schemaVersion: 1,
    projectId: "project-1",
    title: "Project One",
    source: { kind: "topic", value: "climate funding" },
    manifestVersion: 1,
    createdAt: "2026-06-30T12:00:00.000Z",
    updatedAt: "2026-06-30T12:01:00.000Z",
    stages: {
      sources: { status: "completed", updatedAt: "2026-06-30T12:01:00.000Z" },
      research_brief: { status: "in-progress", updatedAt: "2026-06-30T12:02:00.000Z" }
    },
    artifacts: {},
    approvals: {}
  };

  const sourceResult = {
    status: "updated" as const,
    source: {
      sourceId: "source-1",
      url: "https://example.com",
      normalizedUrl: "https://example.com/",
      origin: { kind: "manual" as const },
      status: "ready" as const,
      issues: [],
      artifacts: [],
      createdAt: "2026-06-30T12:00:00.000Z",
      updatedAt: "2026-06-30T12:00:00.000Z"
    },
    collection: {
      schemaVersion: 1 as const,
      projectId: "project-1",
      sources: {},
      createdAt: "2026-06-30T12:00:00.000Z",
      updatedAt: "2026-06-30T12:00:00.000Z"
    }
  };
  const failedSource = {
    sourceId: "source-2",
    url: "https://example.com/failed",
    normalizedUrl: "https://example.com/failed",
    title: "Failed Source",
    origin: { kind: "provider" as const, providerId: "brave-search", query: "climate funding" },
    status: "failed" as const,
    issues: [
      {
        code: "failed" as const,
        message: "capture failed",
        actions: ["retry", "remove"] as const,
        recordedAt: "2026-06-30T12:00:00.000Z"
      }
    ],
    artifacts: [],
    createdAt: "2026-06-30T12:00:00.000Z",
    updatedAt: "2026-06-30T12:00:00.000Z"
  };
  const narrationService: Partial<NarrationSubtitleService> = {
    async readPreview() {
      return {
        status: "ready",
        segments: [
          {
            segmentId: "script-hook",
            sourceLabel: "hook",
            textPreview: "A city budget vote could change how often buses arrive.",
            status: "generated",
            providerId: "local-tts",
            audioArtifactRef: "artifacts/narration/audio/script-hook.local-tts.json",
            durationSeconds: 3.2,
            timingQuality: "estimated",
            warnings: []
          }
        ],
        warnings: []
      };
    },
    async generateNarration() {
      return {
        status: "generated",
        state: {
          projectId: "project-1",
          segments: [{ segmentId: "script-hook", status: "generated" }],
          cues: [],
          exports: []
        }
      } as never;
    },
    async generateSegment(input) {
      return {
        status: input.segmentId === "script-hook" ? "generated" : "blocked",
        ...(input.segmentId === "script-hook"
          ? {
              state: {
                projectId: "project-1",
                segments: [{ segmentId: "script-hook", status: "generated" }],
                cues: [],
                exports: []
              }
            }
          : {
              issues: [
                {
                  code: "unknown-segment",
                  segmentId: input.segmentId,
                  message: `Segment ${input.segmentId} is not part of the current approved script.`
                }
              ]
            })
      } as never;
    },
    async generateSubtitleTiming() {
      return {
        status: "generated",
        cues: [
          {
            cueId: "cue-script-hook",
            segmentId: "script-hook",
            index: 1,
            startSeconds: 0,
            endSeconds: 3.2,
            text: "A city budget vote could change how often buses arrive."
          }
        ]
      };
    },
    async exportSubtitles() {
      return {
        status: "exported",
        exports: [
          {
            format: "srt",
            artifactId: "narration-subtitles-srt",
            artifactRef: "artifacts/narration/subtitles.srt",
            generatedAt: "2026-07-01T09:00:00.000Z",
            cueCount: 1
          },
          {
            format: "vtt",
            artifactId: "narration-subtitles-vtt",
            artifactRef: "artifacts/narration/subtitles.vtt",
            generatedAt: "2026-07-01T09:00:00.000Z",
            cueCount: 1
          }
        ]
      };
    },
    async readReadiness() {
      return {
        status: "ready",
        issues: [],
        warnings: [],
        audioArtifactRefs: ["artifacts/narration/audio/script-hook.local-tts.json"],
        subtitleExportRefs: ["artifacts/narration/subtitles.srt", "artifacts/narration/subtitles.vtt"]
      };
    },
    async readRenderPreflight() {
      return {
        status: "ready",
        issues: []
      };
    }
  };

  return {
    workspace: {
      capability: "project-workspace-manifest",
      async discoverProjects() {
        return {
          projects: [
            {
              projectId: "project-1",
              folderName: "project-one",
              projectPath: "/workspace/project-one",
              title: "Project One",
              source: { kind: "topic", value: "climate funding" },
              updatedAt: "2026-06-30T12:01:00.000Z",
              stageState: { sources: "completed", research_brief: "in-progress" }
            }
          ],
          invalidProjects: []
        };
      },
      async createProject(input) {
        return {
          projectId: "project-2",
          folderName: "project-two",
          projectPath: "/workspace/project-two",
          manifest: {
            ...manifest,
            projectId: "project-2",
            title: input.source.value,
            source: input.source,
            stages: {}
          }
        };
      },
      async loadProject(input) {
        if (input.projectId !== "project-1") {
          return { status: "not-found", projectId: input.projectId };
        }

        return {
          status: "loaded",
          snapshot: {
            projectPath: "/workspace/project-one",
            manifest,
            loadedVersion: {
              schemaVersion: 1,
              manifestHash: "hash-1"
            },
            lastValidManifest: manifest
          }
        };
      }
    },
    providerConfiguration: {
      async loadSelections() {
        return { discovery: "brave-search", tts: "local-tts" };
      },
      async selectProvider() {
        return { status: "selected", selections: { discovery: "brave-search", tts: "local-tts" } };
      },
      async validateConfiguration() {
        return { providers: [] };
      }
    },
    sources: {
      async ensureSourceCollection() {
        return {
          status: "ready",
          projectPath: "/workspace/project-one",
          path: "sources/source-list.json",
          manifest,
          collection: {
            schemaVersion: 1 as const,
            projectId: "project-1",
            sources: {
              "source-1": sourceResult.source,
              "source-2": failedSource
            },
            createdAt: "2026-06-30T12:00:00.000Z",
            updatedAt: "2026-06-30T12:00:00.000Z"
          }
        };
      },
      async readReadiness() {
        return {
          status: "ready",
          readiness: {
            ready: ["source-1"],
            partial: [],
            failed: ["source-2"],
            skipped: [],
            removed: [],
            duplicate: [],
            lowQuality: [],
            paywalled: [],
            blocked: [],
            activeSourceIds: ["source-1", "source-2"],
            issueBuckets: { failed: ["source-2"] },
            approval: { status: "missing" }
          }
        };
      },
      async discoverSources() {
        return {
          status: "provider-invalid",
          providerId: "brave-search",
          issues: [
            {
              code: "failed",
              message: "Missing required provider setting BRAVE_SEARCH_API_KEY.",
              actions: ["retry"],
              recordedAt: "2026-06-30T12:00:00.000Z"
            }
          ]
        } as never;
      },
      async addManualUrl() {
        return { status: "added", source: sourceResult.source, collection: sourceResult.collection } as never;
      },
      async captureSources() {
        return { status: "captured", sources: [sourceResult.source], collection: sourceResult.collection } as never;
      },
      async approveReadiness() {
        return {
          status: "approved",
          approval: {
            status: "approved",
            collectionHash: "hash-sources",
            approver: "local-operator",
            approvedAt: "2026-06-30T12:00:00.000Z"
          },
          collection: sourceResult.collection
        } as never;
      },
      async retrySource() {
        return { ...sourceResult, status: "retried" as const };
      },
      async removeSource() {
        return sourceResult;
      },
      async attachFallback() {
        return sourceResult;
      },
      async continueWithoutSource() {
        return sourceResult;
      }
    },
    assets: {
      async readWarnings() {
        return { status: "read", warnings: [] } as never;
      },
      async registerAsset() {
        return { status: "registered", assetId: "asset-1" } as never;
      }
    },
    artifacts: {
      async loadActiveArtifactSet() {
        return { status: "not-found", projectId: "project-1" };
      },
      async importArtifactSet() {
        return { status: "imported", version: { version: 1, hash: "hash-1" } } as never;
      },
      async editArtifact() {
        return { status: "edited", version: { version: 2, hash: "hash-2" } } as never;
      }
    },
    approvals: {
      async approve() {
        return { status: "approved", approval: { approvalId: "approval-1" } } as never;
      },
      async requestRegenerate() {
        return { status: "superseded", state: { projectId: "project-1" } } as never;
      }
    },
    narration: narrationService,
    ...overrides
  };
}

describe("createLocalShellServer", () => {
  it("creates a local shell Fastify instance with injected dependencies", async () => {
    const server = createLocalShellServer(createDependencies());

    const response = await server.inject({ method: "GET", url: "/api/health" });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      status: "ok",
      mode: "local",
      services: {
        workspace: "project-workspace-manifest"
      }
    });
  });

  it("serves project list, create, open, select, and resume routes", async () => {
    const server = createLocalShellServer(createDependencies());

    const list = await server.inject({ method: "GET", url: "/api/projects" });
    const create = await server.inject({
      method: "POST",
      url: "/api/projects",
      payload: { source: { kind: "topic", value: "New Project" } }
    });
    const open = await server.inject({ method: "GET", url: "/api/projects/project-1" });
    const select = await server.inject({ method: "POST", url: "/api/projects/project-1/select" });
    const resume = await server.inject({ method: "POST", url: "/api/projects/project-1/resume", payload: {} });

    expect(list.statusCode).toBe(200);
    expect(list.json().projects[0].lastValidStage).toBe("sources");
    expect(create.statusCode).toBe(201);
    expect(create.json().project.projectId).toBe("project-2");
    expect(open.statusCode).toBe(200);
    expect(open.json().selectedStage).toBe("sources");
    expect(select.statusCode).toBe(200);
    expect(select.json().project.projectId).toBe("project-1");
    expect(resume.statusCode).toBe(200);
    expect(resume.json()).toEqual({ projectId: "project-1", stageId: "sources" });
  });

  it("serves provider and stage-readiness read routes", async () => {
    const server = createLocalShellServer(createDependencies());

    const providers = await server.inject({ method: "GET", url: "/api/providers" });
    const readiness = await server.inject({ method: "GET", url: "/api/projects/project-1/readiness" });

    expect(providers.statusCode).toBe(200);
    expect(providers.json()).toEqual({
      selections: { discovery: "brave-search", tts: "local-tts" },
      providers: []
    });
    expect(readiness.statusCode).toBe(200);
    expect(readiness.json()).toMatchObject({
      projectId: "project-1",
      readiness: [
        { stageId: "sources", status: "ready", actionable: true },
        { stageId: "research_brief", status: "blocked", actionable: false },
        { stageId: "script", status: "blocked", actionable: false },
        { stageId: "storyboard", status: "blocked", actionable: false },
        { stageId: "narration_subtitles", status: "unavailable", actionable: false },
        { stageId: "render", status: "unavailable", actionable: false },
        { stageId: "outputs", status: "unavailable", actionable: false }
      ]
    });
    for (const entry of readiness.json().readiness) {
      expect(entry.summary).toEqual(expect.any(String));
      expect(entry.issues).toEqual(expect.any(Array));
    }
  });

  it("serves source issue and recovery action routes", async () => {
    const server = createLocalShellServer(createDependencies());

    const issues = await server.inject({ method: "GET", url: "/api/projects/project-1/sources/issues" });
    const discover = await server.inject({
      method: "POST",
      url: "/api/projects/project-1/sources/discover",
      payload: { query: "climate funding" }
    });
    const manualUrl = await server.inject({
      method: "POST",
      url: "/api/projects/project-1/sources/manual-url",
      payload: { url: "https://example.com/manual" }
    });
    const capture = await server.inject({
      method: "POST",
      url: "/api/projects/project-1/sources/capture",
      payload: { sourceIds: ["source-1"] }
    });
    const approval = await server.inject({
      method: "POST",
      url: "/api/projects/project-1/sources/approve-readiness",
      payload: { approver: "local-operator" }
    });
    const retry = await server.inject({ method: "POST", url: "/api/projects/project-1/sources/source-1/retry" });
    const remove = await server.inject({ method: "POST", url: "/api/projects/project-1/sources/source-1/remove" });
    const paste = await server.inject({
      method: "POST",
      url: "/api/projects/project-1/sources/source-1/paste-text",
      payload: { text: "Replacement source text." }
    });
    const screenshot = await server.inject({
      method: "POST",
      url: "/api/projects/project-1/sources/source-1/upload-screenshot",
      payload: { filename: "capture.png", contentType: "image/png", sizeBytes: 42 }
    });
    const warning = await server.inject({
      method: "POST",
      url: "/api/projects/project-1/sources/source-1/continue-with-warning",
      payload: { action: "continue-without-source" }
    });

    expect(issues.statusCode).toBe(200);
    expect(issues.json()).toEqual({
      status: "ready",
      projectId: "project-1",
      readiness: {
        readyCount: 1,
        pendingCount: 0,
        issueCount: 1,
        readySourceIds: ["source-1"],
        activeSourceIds: ["source-1", "source-2"],
        issueBuckets: { failed: ["source-2"] }
      },
      approval: { status: "missing" },
      sources: [
        expect.objectContaining({
          sourceId: "source-1",
          url: "https://example.com",
          status: "ready",
          origin: { kind: "manual" },
          issues: [],
          artifacts: []
        }),
        expect.objectContaining({
          sourceId: "source-2",
          url: "https://example.com/failed",
          title: "Failed Source",
          status: "failed",
          origin: { kind: "provider", providerId: "brave-search", query: "climate funding" },
          issues: [
            {
              code: "failed",
              message: "capture failed",
              actions: ["retry", "remove"],
              recordedAt: "2026-06-30T12:00:00.000Z"
            }
          ],
          artifacts: []
        })
      ],
      issues: []
    });
    expect(retry.json().status).toBe("retried");
    expect(discover.statusCode).toBe(200);
    expect(discover.json().result).toEqual(
      expect.objectContaining({
        status: "provider-invalid",
        providerId: "brave-search"
      })
    );
    expect(discover.json().workflow.status).toBe("ready");
    expect(manualUrl.statusCode).toBe(200);
    expect(manualUrl.json().result.status).toBe("added");
    expect(capture.statusCode).toBe(200);
    expect(capture.json().result.status).toBe("captured");
    expect(approval.statusCode).toBe(200);
    expect(approval.json().result.status).toBe("approved");
    expect(remove.json().status).toBe("updated");
    expect(paste.json().status).toBe("updated");
    expect(screenshot.json().status).toBe("updated");
    expect(warning.json().status).toBe("updated");
  });

  it("returns a typed source workflow unavailable response only when source dependencies are absent", async () => {
    const server = createLocalShellServer(createDependencies({ sources: undefined }));

    const response = await server.inject({ method: "GET", url: "/api/projects/project-1/sources/issues" });
    const discover = await server.inject({ method: "POST", url: "/api/projects/project-1/sources/discover", payload: {} });
    const manualUrl = await server.inject({
      method: "POST",
      url: "/api/projects/project-1/sources/manual-url",
      payload: { url: "https://example.com" }
    });
    const capture = await server.inject({ method: "POST", url: "/api/projects/project-1/sources/capture", payload: {} });
    const approval = await server.inject({
      method: "POST",
      url: "/api/projects/project-1/sources/approve-readiness",
      payload: { approver: "local-operator" }
    });

    expect(response.statusCode).toBe(501);
    expect(response.json()).toEqual({
      status: "unavailable",
      code: "source-workflow-unavailable",
      message: "Source workflow service is not configured for the local shell."
    });
    expect(discover.statusCode).toBe(501);
    expect(manualUrl.statusCode).toBe(501);
    expect(capture.statusCode).toBe(501);
    expect(approval.statusCode).toBe(501);
  });

  it("preserves manual source URL validation and duplicate route results", async () => {
    const dependencies = createDependencies();
    const server = createLocalShellServer({
      ...dependencies,
      sources: {
        ...dependencies.sources,
        async addManualUrl(input) {
          if (input.url === "not-a-url") {
            return {
              status: "invalid-url",
              issue: {
                code: "failed",
                message: "Manual URL not-a-url is malformed or unsupported.",
                actions: ["retry"],
                recordedAt: "2026-06-30T12:00:00.000Z"
              }
            } as never;
          }

          return {
            status: "duplicate",
            existingSourceId: "source-1",
            issue: {
              code: "duplicate",
              message: "Manual URL already exists as source source-1.",
              actions: ["remove"],
              recordedAt: "2026-06-30T12:00:00.000Z"
            }
          } as never;
        }
      }
    });

    const invalid = await server.inject({
      method: "POST",
      url: "/api/projects/project-1/sources/manual-url",
      payload: { url: "not-a-url" }
    });
    const duplicate = await server.inject({
      method: "POST",
      url: "/api/projects/project-1/sources/manual-url",
      payload: { url: "https://example.com" }
    });

    expect(invalid.statusCode).toBe(200);
    expect(invalid.json().result).toEqual(
      expect.objectContaining({
        status: "invalid-url",
        issue: expect.objectContaining({ code: "failed" })
      })
    );
    expect(duplicate.statusCode).toBe(200);
    expect(duplicate.json().result).toEqual(
      expect.objectContaining({
        status: "duplicate",
        existingSourceId: "source-1",
        issue: expect.objectContaining({ code: "duplicate" })
      })
    );
  });

  it("serves asset, artifact, approval, and regeneration routes", async () => {
    const server = createLocalShellServer(createDependencies());

    const assetWarnings = await server.inject({ method: "GET", url: "/api/projects/project-1/assets/warnings" });
    const assetUpload = await server.inject({
      method: "POST",
      url: "/api/projects/project-1/assets",
      payload: { type: "image", title: "Photo", reference: "photo.png", rightsStatus: "licensed" }
    });
    const activeArtifacts = await server.inject({ method: "GET", url: "/api/projects/project-1/artifacts/active" });
    const importArtifacts = await server.inject({
      method: "POST",
      url: "/api/projects/project-1/artifacts/import",
      payload: { source: "manual-json", artifactSet: { schemaVersion: 1 } }
    });
    const editArtifact = await server.inject({
      method: "POST",
      url: "/api/projects/project-1/artifacts/edit",
      payload: { stageId: "script", path: "script.sections.0.text", kind: "script_section_text", value: "Updated." }
    });
    const stageNote = await server.inject({
      method: "POST",
      url: "/api/projects/project-1/artifacts/stage-note",
      payload: { stageId: "script", note: "Needs a sharper hook." }
    });
    const approve = await server.inject({
      method: "POST",
      url: "/api/projects/project-1/approvals",
      payload: { stage: "script", artifactVersion: 1, artifactHash: "hash-1", approver: "operator" }
    });
    const regenerate = await server.inject({
      method: "POST",
      url: "/api/projects/project-1/regenerate",
      payload: { stage: "script", requestedBy: "operator" }
    });

    expect(assetWarnings.json().status).toBe("read");
    expect(assetUpload.json().status).toBe("registered");
    expect(activeArtifacts.json().status).toBe("not-found");
    expect(importArtifacts.json().status).toBe("imported");
    expect(editArtifact.json().status).toBe("edited");
    expect(stageNote.json()).toEqual({ status: "updated", stageId: "script", note: "Needs a sharper hook." });
    expect(approve.json().status).toBe("approved");
    expect(regenerate.json().status).toBe("superseded");
  });

  it("serves narration preview generation timing export readiness and recovery routes", async () => {
    const server = createLocalShellServer(createDependencies());

    const preview = await server.inject({ method: "GET", url: "/api/projects/project-1/narration/preview" });
    const generateAll = await server.inject({ method: "POST", url: "/api/projects/project-1/narration/generate" });
    const regenerateSegment = await server.inject({
      method: "POST",
      url: "/api/projects/project-1/narration/segments/script-hook/generate"
    });
    const unknownSegment = await server.inject({
      method: "POST",
      url: "/api/projects/project-1/narration/segments/script-missing/generate"
    });
    const timing = await server.inject({ method: "POST", url: "/api/projects/project-1/narration/timing" });
    const exportSubtitles = await server.inject({ method: "POST", url: "/api/projects/project-1/narration/export" });
    const readiness = await server.inject({ method: "GET", url: "/api/projects/project-1/narration/readiness" });
    const preflight = await server.inject({ method: "GET", url: "/api/projects/project-1/narration/render-preflight" });

    expect(preview.statusCode).toBe(200);
    expect(preview.json().segments[0]).toEqual(
      expect.objectContaining({
        segmentId: "script-hook",
        status: "generated",
        providerId: "local-tts"
      })
    );
    expect(generateAll.json().status).toBe("generated");
    expect(regenerateSegment.json().status).toBe("generated");
    expect(unknownSegment.statusCode).toBe(409);
    expect(unknownSegment.json()).toEqual({
      status: "blocked",
      issues: [
        {
          code: "unknown-segment",
          segmentId: "script-missing",
          message: "Segment script-missing is not part of the current approved script."
        }
      ]
    });
    expect(timing.json().cues[0].segmentId).toBe("script-hook");
    expect(exportSubtitles.json().exports.map((record: { format: string }) => record.format)).toEqual(["srt", "vtt"]);
    expect(readiness.json().status).toBe("ready");
    expect(preflight.json()).toEqual({ status: "ready", issues: [] });
  });

  it("serves renderer preflight start status logs outputs and unavailable responses", async () => {
    const calls: string[] = [];
    const renderer: Partial<StoryboardRendererService> = {
      async readPreflight(input) {
        calls.push(`preflight:${input.projectId}`);
        return {
          status: "ready",
          timeline: {
            artifactRef: "artifacts/production-timeline/active.json",
            version: 1,
            hash: "sha256:timeline-v1",
            sceneCount: 1,
            scriptSectionCount: 1,
            narrationSegmentCount: 1,
            audioArtifactCount: 1,
            captionCueCount: 1,
            spokenDurationSeconds: 6,
            nonSpeechDurationSeconds: 0,
            durationSeconds: 6,
            toleranceSeconds: 0.001,
            requiredAssetIds: ["asset-bus-1"]
          },
          requiredAssetIds: ["asset-bus-1"],
          subtitleArtifactRefs: ["artifacts/narration/subtitles.srt", "artifacts/narration/subtitles.vtt"],
          blockingIssues: [],
          warnings: [{ code: "rights-warning", severity: "warning", assetId: "asset-bus-1", message: "Review media rights." }],
          tools: [{ tool: "hyperframes", status: "available", version: "0.7.26" }]
        };
      },
      async startRender(input) {
        calls.push(`start:${input.projectId}`);
        return {
          status: "started",
          attempt: {
            attemptId: "render-attempt-1",
            status: "succeeded",
            stage: "promotion",
            startedAt: "2026-07-01T10:00:00.000Z",
            completedAt: "2026-07-01T10:01:00.000Z"
          },
          warnings: []
        };
      },
      async readStatus(input) {
        calls.push(`status:${input.projectId}`);
        return {
          status: "succeeded",
          attempt: { attemptId: "render-attempt-1", status: "succeeded", stage: "promotion" },
          blockingIssues: [],
          warnings: [],
          outputs: [
            {
              artifactId: "render-video-current",
              artifactRef: "artifacts/render/outputs/current.mp4",
              renderedAt: "2026-07-01T10:01:00.000Z",
              sourceStoryboardVersion: 3,
              sourceStoryboardHash: "storyboard-hash-3",
              subtitleArtifactRefs: ["artifacts/narration/subtitles.srt", "artifacts/narration/subtitles.vtt"]
            }
          ]
        };
      },
      async readLogs(input) {
        calls.push(`logs:${input.projectId}`);
        return {
          status: "available",
          attemptId: "render-attempt-1",
          entries: [{ timestamp: "2026-07-01T10:01:00.000Z", stage: "promotion", level: "info", message: "Promoted output." }]
        };
      },
      async discoverOutputs(input) {
        calls.push(`outputs:${input.projectId}`);
        return {
          status: "available",
          outputs: [
            {
              artifactId: "render-video-current",
              artifactRef: "artifacts/render/outputs/current.mp4",
              renderedAt: "2026-07-01T10:01:00.000Z",
              sourceStoryboardVersion: 3,
              sourceStoryboardHash: "storyboard-hash-3",
              subtitleArtifactRefs: ["artifacts/narration/subtitles.srt", "artifacts/narration/subtitles.vtt"]
            }
          ]
        };
      }
    };
    const server = createLocalShellServer(createDependencies({ renderer }));

    const preflight = await server.inject({ method: "GET", url: "/api/projects/project-1/render/preflight" });
    const start = await server.inject({ method: "POST", url: "/api/projects/project-1/render/start" });
    const status = await server.inject({ method: "GET", url: "/api/projects/project-1/render/status" });
    const logs = await server.inject({ method: "GET", url: "/api/projects/project-1/render/logs" });
    const outputs = await server.inject({ method: "GET", url: "/api/projects/project-1/outputs" });
    const unavailable = await createLocalShellServer(createDependencies({ renderer: undefined })).inject({
      method: "GET",
      url: "/api/projects/project-1/render/preflight"
    });

    expect(preflight.json().status).toBe("ready");
    expect(preflight.json().warnings[0].code).toBe("rights-warning");
    expect(start.json().attempt.attemptId).toBe("render-attempt-1");
    expect(status.json().outputs[0].artifactRef).toBe("artifacts/render/outputs/current.mp4");
    expect(logs.json().entries[0].message).toBe("Promoted output.");
    expect(outputs.json().outputs[0].subtitleArtifactRefs).toEqual([
      "artifacts/narration/subtitles.srt",
      "artifacts/narration/subtitles.vtt"
    ]);
    expect(unavailable.statusCode).toBe(503);
    expect(unavailable.json()).toEqual({
      status: "unavailable",
      code: "renderer-unavailable",
      message: "Renderer service is not configured for the local shell."
    });
    expect(calls).toEqual(["preflight:project-1", "start:project-1", "status:project-1", "logs:project-1", "outputs:project-1"]);
  });

  it("serves recovery choices and typed not-found responses", async () => {
    const server = createLocalShellServer(createDependencies());

    const missing = await server.inject({ method: "GET", url: "/api/projects/missing-project" });
    const recovery = await server.inject({
      method: "POST",
      url: "/api/projects/project-1/recovery",
      payload: { kind: "external-change", choice: "reload-project", stageId: "script" }
    });

    expect(missing.statusCode).toBe(404);
    expect(missing.json()).toEqual({
      kind: "not-found",
      message: "Project was not found.",
      choices: ["reload-project"]
    });
    expect(recovery.statusCode).toBe(200);
    expect(recovery.json()).toEqual({
      status: "accepted",
      recovery: {
        kind: "external-change",
        message: "Recovery choice reload-project accepted.",
        choices: ["reload-project"],
        stageId: "script"
      }
    });
  });
});
