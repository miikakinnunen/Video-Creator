/**
 * Smoke-level adapter tests for the local shell backend workflow summaries.
 * They exercise public adapter functions only and do not inspect route handler
 * internals, frontend rendering, or project file persistence.
 */
import { describe, expect, it } from "vitest";

import {
  createShellPlaceholderSummaries,
  createShellProjectSummary,
  createShellWorkflowSummaries
} from "../../src/backend/workflow-summaries.js";
import type { ProjectSummary } from "../../src/index.js";

describe("createShellProjectSummary", () => {
  it("copies canonical projection evidence into the project browser summary", () => {
    const project: ProjectSummary = {
      projectId: "project-1",
      folderName: "project-1-folder",
      projectPath: "/workspace/project-1-folder",
      title: "Project One",
      source: { kind: "topic", value: "climate funding" },
      updatedAt: "2026-06-30T12:00:00.000Z",
      stageState: {
        sources: "completed",
        research_brief: "completed",
        script: "in-progress",
        storyboard: "stale"
      }
    };

    expect(createShellProjectSummary(project, {
      lastValidStage: "script", readiness: [], stages: [
        { stageId: "sources", status: "completed" },
        { stageId: "research_brief", status: "completed" },
        { stageId: "script", status: "in-progress" },
        { stageId: "storyboard", status: "stale" },
        { stageId: "narration_subtitles", status: "ready" },
        { stageId: "render", status: "ready" },
        { stageId: "outputs", status: "ready" }
      ]
    })).toEqual({
      projectId: "project-1",
      folderName: "project-1-folder",
      title: "Project One",
      source: { kind: "topic", value: "climate funding" },
      updatedAt: "2026-06-30T12:00:00.000Z",
      lastValidStage: "script",
      stages: [
        { stageId: "sources", status: "completed" },
        { stageId: "research_brief", status: "completed" },
        { stageId: "script", status: "in-progress" },
        { stageId: "storyboard", status: "stale" },
        { stageId: "narration_subtitles", status: "ready" },
        { stageId: "render", status: "ready" },
        { stageId: "outputs", status: "ready" }
      ]
    });
  });
});

describe("createShellWorkflowSummaries", () => {
  it("composes provider, source, artifact, approval, and handoff outputs into shell summaries", () => {
    expect(
      createShellWorkflowSummaries({
        providerSelections: { discovery: "brave-search", tts: "local-tts" },
        providerValidation: {
          providers: [
            {
              stage: "discovery",
              providerId: "brave-search",
              configured: false,
              requiredSettings: [{ settingName: "BRAVE_API_KEY", present: false, secret: true }],
              issues: [
                {
                  code: "missing-configuration",
                  settingName: "BRAVE_API_KEY",
                  message: "Missing Brave key.",
                  remediationHint: "Set BRAVE_API_KEY."
                }
              ]
            }
          ]
        },
        sourceReadiness: {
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
        },
        artifactReadiness: {
          status: "blocked",
          issues: [{ code: "missing-evidence", message: "A claim needs evidence." }],
          unresolvedBlockingFlags: []
        },
        narrationReadiness: {
          status: "warning",
          issues: [],
          warnings: [{ code: "provider-generation-failed", message: "Local timing is estimated.", providerId: "local-tts" }],
          audioArtifactRefs: ["artifacts/narration/audio/script-hook.local-tts.json"],
          subtitleExportRefs: ["artifacts/narration/subtitles.srt", "artifacts/narration/subtitles.vtt"]
        },
        approvals: [
          {
            status: "missing",
            stage: "script"
          }
        ],
        handoffs: [
          {
            status: "read",
            taskStatus: {
              schemaVersion: 1,
              taskId: "task-1",
              taskKind: "script",
              targetSkill: "codex",
              status: "pending",
              createdAt: "2026-06-30T12:00:00.000Z",
              updatedAt: "2026-06-30T12:00:00.000Z"
            }
          }
        ]
      })
    ).toEqual({
      providers: {
        selections: { discovery: "brave-search", tts: "local-tts" },
        providers: [
          {
            stage: "discovery",
            providerId: "brave-search",
            configured: false,
            requiredSettings: [{ settingName: "BRAVE_API_KEY", present: false, secret: true }],
            issues: [{ code: "missing-configuration", field: "BRAVE_API_KEY", message: "Missing Brave key." }]
          }
        ]
      },
      readiness: [
        {
          stageId: "sources",
          status: "blocked",
          actionable: true,
          summary: "1 ready source, 1 source needs recovery.",
          issues: [{ code: "failed", message: "1 source is in failed state." }]
        },
        {
          stageId: "research_brief",
          status: "blocked",
          actionable: false,
          summary: "Artifact set is blocked.",
          issues: [{ code: "missing-evidence", message: "A claim needs evidence." }]
        },
        {
          stageId: "script",
          status: "blocked",
          actionable: false,
          summary: "Artifact set is blocked.",
          issues: [{ code: "missing-evidence", message: "A claim needs evidence." }]
        },
        {
          stageId: "storyboard",
          status: "blocked",
          actionable: false,
          summary: "Artifact set is blocked.",
          issues: [{ code: "missing-evidence", message: "A claim needs evidence." }]
        },
        {
          stageId: "narration_subtitles",
          status: "completed",
          actionable: true,
          summary: "Narration/subtitles are warning.",
          issues: [{ code: "provider-generation-failed", message: "Local timing is estimated." }]
        }
      ],
      approvals: [
        {
          stage: "script",
          status: "missing",
          canApprove: false,
          canRequestRegeneration: true,
          issues: []
        }
      ],
      handoffs: [
        {
          taskId: "task-1",
          status: "pending",
          nextAction: "Wait for agent output or inspect the handoff task."
        }
      ]
    });
  });
});

describe("createShellPlaceholderSummaries", () => {
  it("returns explicit unavailable states for future render and output stages", () => {
    expect(createShellPlaceholderSummaries()).toEqual([
      {
        stageId: "render",
        readiness: "preflight-unavailable",
        summary: "Rendering is unavailable in the local shell slice.",
        waitingOnStage: "storyboard"
      },
      {
        stageId: "outputs",
        readiness: "no-outputs-yet",
        summary: "No rendered outputs exist because publishing is out of scope."
      }
    ]);
  });
});
