/**
 * Verifies independent task status and result reads through the public handoff
 * service. These tests do not depend on skill output directories or UI flows.
 */
import { describe, expect, it } from "vitest";

import { createAgentSkillHandoffService } from "../../src/agent-handoff/agent-skill-handoff-service.js";
import type { AgentHandoffTaskStatusValue } from "../../src/agent-handoff/index.js";
import { hashManifest } from "../../src/schemas/manifest-serialization.js";
import { createValidManifestFixture } from "../01_project-workspace-manifest/fixtures/manifest-fixtures.js";
import { createAgentHandoffRequestFixture, createAgentHandoffResultFixture, createAgentHandoffStatusFixture, fixtureProjectId } from "./fixtures/agent-handoff-fixtures.js";
import { createTempAgentHandoffProject } from "./helpers/temp-agent-handoff-project.js";

describe("agent handoff status and result reads", () => {
  it("reads pending, running, failed, recovery-required, and imported status files independently", async () => {
    const statusCases: readonly AgentHandoffTaskStatusValue[] = ["pending", "running", "failed", "recovery-required", "imported"];

    for (const status of statusCases) {
      const taskId = `task-${status}`;
      const project = await createTempAgentHandoffProject({
        status: createAgentHandoffStatusFixture({
          taskId,
          status,
          ...(status === "failed"
            ? { validation: { status: "invalid", issues: [{ code: "invalid-json", outputId: "brief-json", message: "invalid JSON" }] } as const }
            : {}),
          ...(status === "imported" ? { latestResultRef: `agent-handoff/tasks/${taskId}/result.json` } : {})
        }),
        result: createAgentHandoffResultFixture({
          taskId
        }),
        request: createAgentHandoffRequestFixture({
          taskId,
          statusRef: `agent-handoff/tasks/${taskId}/status.json`
        })
      });
      const manifest = createValidManifestFixture();
      const service = createAgentSkillHandoffService({
        createId: () => "unused",
        now: () => "2026-06-29T09:00:00.000Z",
        workspace: {
          capability: "project-workspace-manifest",
          loadProject: async () => ({
            status: "loaded",
            snapshot: {
              projectPath: project.projectPath,
              manifest,
              loadedVersion: {
                schemaVersion: manifest.schemaVersion,
                manifestHash: hashManifest(manifest)
              },
              lastValidManifest: manifest
            }
          })
        },
        fileReferences: {
          exists: async () => false
        }
      });

      try {
        await expect(service.readTaskStatus({ projectId: fixtureProjectId, taskId })).resolves.toEqual({
          status: "read",
          taskStatus: project.status
        });
      } finally {
        await project.cleanup();
      }
    }
  });

  it("reads valid result files and returns not-found for unknown task IDs without creating files", async () => {
    const project = await createTempAgentHandoffProject({
      result: createAgentHandoffResultFixture({
        status: "imported",
        structuredOutputs: [
          {
            outputId: "research-brief-json",
            type: "structured-json",
            path: "agent-handoff/tasks/task-1/outputs/research-brief.json",
            hash: "sha256:json",
            schemaId: "research-brief.v1"
          }
        ],
        markdownCompanions: [
          {
            outputId: "research-brief-md",
            type: "markdown-companion",
            path: "agent-handoff/tasks/task-1/companions/research-brief.md",
            hash: "sha256:md"
          }
        ],
        version: {
          version: 1,
          importedAt: "2026-06-29T09:00:00.000Z",
          resultRef: "agent-handoff/tasks/task-1/results/1/result.json",
          active: true
        },
        versionHistory: [
          {
            version: 1,
            importedAt: "2026-06-29T09:00:00.000Z",
            resultRef: "agent-handoff/tasks/task-1/results/1/result.json",
            active: true
          }
        ],
        importedAt: "2026-06-29T09:00:00.000Z"
      })
    });
    const manifest = createValidManifestFixture();
    const service = createAgentSkillHandoffService({
      createId: () => "unused",
      now: () => "2026-06-29T09:00:00.000Z",
      workspace: {
        capability: "project-workspace-manifest",
        loadProject: async () => ({
          status: "loaded",
          snapshot: {
            projectPath: project.projectPath,
            manifest,
            loadedVersion: {
              schemaVersion: manifest.schemaVersion,
              manifestHash: hashManifest(manifest)
            },
            lastValidManifest: manifest
          }
        })
      },
      fileReferences: {
        exists: async () => false
      }
    });

    try {
      await expect(service.readTaskResult({ projectId: fixtureProjectId, taskId: project.request.taskId })).resolves.toEqual({
        status: "read",
        result: project.result
      });
      await expect(service.readTaskResult({ projectId: fixtureProjectId, taskId: "task-unknown" })).resolves.toEqual({
        status: "not-found",
        taskId: "task-unknown"
      });
      await expect(service.readTaskStatus({ projectId: fixtureProjectId, taskId: "task-unknown" })).resolves.toEqual({
        status: "not-found",
        taskId: "task-unknown"
      });
    } finally {
      await project.cleanup();
    }
  });
});
