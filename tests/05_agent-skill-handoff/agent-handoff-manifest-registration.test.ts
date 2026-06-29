/**
 * Verifies agent handoff artifact registration through the workspace manifest.
 * These tests use the public service with injected workspace/file boundaries
 * and do not depend on production manifest persistence.
 */
import { describe, expect, it } from "vitest";

import { createAgentSkillHandoffService } from "../../src/agent-handoff/agent-skill-handoff-service.js";
import { hashManifest } from "../../src/schemas/manifest-serialization.js";
import { createValidManifestFixture } from "../01_project-workspace-manifest/fixtures/manifest-fixtures.js";
import { createTempAgentHandoffProject } from "./helpers/temp-agent-handoff-project.js";

describe("agent handoff manifest registration", () => {
  it("registers existing request, status, and result artifacts with stable IDs and types", async () => {
    const project = await createTempAgentHandoffProject();
    const manifest = createValidManifestFixture();
    const registrations: unknown[] = [];
    const service = createAgentSkillHandoffService({
      createId: () => "task-1",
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
        }),
        registerArtifact: async (input) => {
          registrations.push(input);
          return {
            status: "registered",
            artifact: {
              artifactId: input.artifactId,
              stageId: input.stageId,
              path: input.path,
              type: input.type,
              version: 1,
              hash: "sha256:test",
              createdAt: "2026-06-29T09:00:00.000Z",
              updatedAt: "2026-06-29T09:00:00.000Z"
            },
            manifest
          };
        }
      },
      fileReferences: {
        exists: async ({ path }) => path.endsWith(".json")
      }
    });

    try {
      await service.ensureTaskWorkspace({
        projectId: "project-test",
        taskId: project.request.taskId
      });

      expect(registrations).toEqual([
        {
          projectId: "project-test",
          stageId: "agent-handoff",
          artifactId: "agent-handoff-task-1-request",
          path: "agent-handoff/tasks/task-1/request.json",
          type: "agent-handoff-request"
        },
        {
          projectId: "project-test",
          stageId: "agent-handoff",
          artifactId: "agent-handoff-task-1-status",
          path: "agent-handoff/tasks/task-1/status.json",
          type: "agent-handoff-status"
        },
        {
          projectId: "project-test",
          stageId: "agent-handoff",
          artifactId: "agent-handoff-task-1-result",
          path: "agent-handoff/tasks/task-1/result.json",
          type: "agent-handoff-result"
        }
      ]);
    } finally {
      await project.cleanup();
    }
  });
});
