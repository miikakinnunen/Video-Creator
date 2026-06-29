/**
 * Verifies preservation behavior around agent handoff setup failures. These
 * tests assert through public service calls that existing handoff files remain
 * untouched when an injected boundary fails.
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { createAgentSkillHandoffService } from "../../src/agent-handoff/agent-skill-handoff-service.js";
import { hashManifest, hashText } from "../../src/schemas/manifest-serialization.js";
import { createValidManifestFixture } from "../01_project-workspace-manifest/fixtures/manifest-fixtures.js";
import { createAgentHandoffResultFixture, createAgentHandoffStatusFixture, fixtureNow, fixtureProjectId } from "./fixtures/agent-handoff-fixtures.js";
import { createTempAgentHandoffProject } from "./helpers/temp-agent-handoff-project.js";

describe("agent handoff preservation", () => {
  it("keeps existing task files unchanged when manifest registration fails", async () => {
    const project = await createTempAgentHandoffProject();
    const manifest = createValidManifestFixture();
    const requestPath = join(project.projectPath, "agent-handoff", "tasks", project.request.taskId, "request.json");
    const before = await readFile(requestPath, "utf8");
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
        registerArtifact: async () => {
          throw new Error("manifest write failed");
        }
      },
      fileReferences: {
        exists: async () => true
      }
    });

    try {
      await expect(
        service.ensureTaskWorkspace({
          projectId: "project-test",
          taskId: project.request.taskId
        })
      ).resolves.toEqual({
        status: "dependency-failed",
        dependency: "workspace.registerArtifact",
        message: "manifest write failed"
      });
      expect(await readFile(requestPath, "utf8")).toBe(before);
    } finally {
      await project.cleanup();
    }
  });

  it("keeps a previous valid result readable and records recovery state when reimport validation fails", async () => {
    const previousResult = createAgentHandoffResultFixture({
      status: "imported",
      structuredOutputs: [
        {
          outputId: "research-brief-json",
          type: "structured-json",
          path: "agent-handoff/tasks/task-1/outputs/research-brief.json",
          hash: hashText(JSON.stringify({ outputId: "research-brief-json", title: "Previous" })),
          schemaId: "research-brief.v1"
        }
      ],
      markdownCompanions: [
        {
          outputId: "research-brief-md",
          type: "markdown-companion",
          path: "agent-handoff/tasks/task-1/companions/research-brief.md",
          hash: hashText("# Previous\n")
        }
      ],
      version: {
        version: 1,
        importedAt: fixtureNow,
        resultRef: "agent-handoff/tasks/task-1/results/1/result.json",
        active: true
      },
      versionHistory: [
        {
          version: 1,
          importedAt: fixtureNow,
          resultRef: "agent-handoff/tasks/task-1/results/1/result.json",
          active: true
        }
      ],
      importedAt: fixtureNow
    });
    const project = await createTempAgentHandoffProject({
      status: createAgentHandoffStatusFixture({
        status: "imported",
        latestResultRef: "agent-handoff/tasks/task-1/result.json"
      }),
      result: previousResult,
      artifacts: [
        {
          path: "agent-handoff/tasks/task-1/outputs/research-brief.json",
          content: "{"
        },
        {
          path: "agent-handoff/tasks/task-1/companions/research-brief.md",
          content: "# Replacement\n"
        }
      ]
    });
    const manifest = createValidManifestFixture();
    const service = createAgentSkillHandoffService({
      createId: () => "unused",
      now: () => "2026-06-29T10:00:00.000Z",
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
        exists: async ({ path }) =>
          [
            "agent-handoff/tasks/task-1/outputs/research-brief.json",
            "agent-handoff/tasks/task-1/companions/research-brief.md"
          ].includes(path)
      }
    });

    try {
      await expect(
        service.importTaskOutput({
          projectId: fixtureProjectId,
          taskId: project.request.taskId,
          outputRefs: [
            "agent-handoff/tasks/task-1/outputs/research-brief.json",
            "agent-handoff/tasks/task-1/companions/research-brief.md"
          ]
        })
      ).resolves.toEqual({
        status: "invalid",
        issues: [
          {
            code: "invalid-json",
            outputId: "research-brief-json",
            message: "structured JSON output research-brief-json could not be parsed"
          }
        ]
      });

      await expect(service.readTaskResult({ projectId: fixtureProjectId, taskId: project.request.taskId })).resolves.toEqual({
        status: "read",
        result: previousResult
      });
      await expect(service.readTaskStatus({ projectId: fixtureProjectId, taskId: project.request.taskId })).resolves.toMatchObject({
        status: "read",
        taskStatus: {
          status: "recovery-required",
          validation: {
            status: "invalid",
            issues: [
              {
                code: "invalid-json",
                outputId: "research-brief-json",
                message: "structured JSON output research-brief-json could not be parsed"
              }
            ]
          },
          latestResultRef: "agent-handoff/tasks/task-1/result.json"
        }
      });
      const attempt = JSON.parse(await readFile(join(project.projectPath, "agent-handoff/tasks/task-1/attempts/2/result.json"), "utf8"));
      expect(attempt).toMatchObject({
        status: "failed",
        previousValidResultRef: "agent-handoff/tasks/task-1/results/1/result.json",
        validation: {
          status: "invalid",
          issues: [
            {
              code: "invalid-json",
              outputId: "research-brief-json",
              message: "structured JSON output research-brief-json could not be parsed"
            }
          ]
        }
      });
    } finally {
      await project.cleanup();
    }
  });
});
