/**
 * Verifies task request creation through the public handoff service. These
 * tests do not inspect private path helpers or invoke external AI services.
 */
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { createAgentSkillHandoffService } from "../../src/agent-handoff/agent-skill-handoff-service.js";
import type { AgentHandoffTaskKind } from "../../src/agent-handoff/index.js";
import { hashManifest } from "../../src/schemas/manifest-serialization.js";
import type { ProjectManifest } from "../../src/schemas/manifest.js";
import { createValidManifestFixture } from "../01_project-workspace-manifest/fixtures/manifest-fixtures.js";
import { createAgentHandoffRequestFixture, fixtureNow, fixtureProjectId } from "./fixtures/agent-handoff-fixtures.js";
import { createTempAgentHandoffProject } from "./helpers/temp-agent-handoff-project.js";

const taskCases: readonly AgentHandoffTaskKind[] = ["research-brief", "script", "storyboard", "source-claims-map"];

describe("agent handoff request creation", () => {
  it("creates pending requests for every core downstream task family", async () => {
    const project = await createTempAgentHandoffProject({
      artifacts: [
        {
          path: "sources/source-list.json",
          content: "{}"
        }
      ]
    });
    const manifest = createManifestWithSourceArtifact();
    let nextId = 1;
    const registeredArtifacts: string[] = [];
    const service = createAgentSkillHandoffService({
      createId: () => `task-${nextId++}`,
      now: () => fixtureNow,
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
          registeredArtifacts.push(input.artifactId);
          return {
            status: "registered",
            artifact: {
              artifactId: input.artifactId,
              stageId: input.stageId,
              path: input.path,
              type: input.type,
              version: 1,
              hash: "sha256:test",
              createdAt: fixtureNow,
              updatedAt: fixtureNow
            },
            manifest
          };
        }
      },
      fileReferences: {
        exists: async ({ path }) => path === "sources/source-list.json" || path.includes("/request.json") || path.includes("/status.json") || path.includes("/result.json")
      }
    });

    try {
      for (const taskKind of taskCases) {
        const result = await service.createTaskRequest({
          projectId: fixtureProjectId,
          request: createAgentHandoffRequestFixture({
            taskKind
          })
        });

        expect(result.status).toBe("created");
        if (result.status !== "created") {
          throw new Error(`unexpected creation status ${result.status}`);
        }
        const expectedTaskNumber = taskCases.indexOf(taskKind) + 2;
        expect(result.request).toMatchObject({
          schemaVersion: 1,
          taskId: `task-${expectedTaskNumber}`,
          taskKind,
          targetSkill: "codex",
          createdAt: fixtureNow,
          updatedAt: fixtureNow,
          statusRef: `agent-handoff/tasks/task-${expectedTaskNumber}/status.json`
        });
        expect(result.taskStatus.status).toBe("pending");
        expect(result.result.status).toBe("missing");

        const persistedRequest = JSON.parse(
          await readFile(join(project.projectPath, "agent-handoff", "tasks", result.request.taskId, "request.json"), "utf8")
        );
        const persistedStatus = JSON.parse(
          await readFile(join(project.projectPath, "agent-handoff", "tasks", result.request.taskId, "status.json"), "utf8")
        );
        const persistedResult = JSON.parse(
          await readFile(join(project.projectPath, "agent-handoff", "tasks", result.request.taskId, "result.json"), "utf8")
        );

        expect(persistedRequest).toEqual(result.request);
        expect(persistedStatus).toEqual(result.taskStatus);
        expect(persistedResult).toEqual(result.result);
      }

      expect(registeredArtifacts).toEqual([
        "agent-handoff-task-2-request",
        "agent-handoff-task-2-status",
        "agent-handoff-task-2-result",
        "agent-handoff-task-3-request",
        "agent-handoff-task-3-status",
        "agent-handoff-task-3-result",
        "agent-handoff-task-4-request",
        "agent-handoff-task-4-status",
        "agent-handoff-task-4-result",
        "agent-handoff-task-5-request",
        "agent-handoff-task-5-status",
        "agent-handoff-task-5-result"
      ]);
    } finally {
      await project.cleanup();
    }
  });

  it("rejects unsupported request values and invalid project artifact references without creating task files", async () => {
    const project = await createTempAgentHandoffProject();
    const manifest = createManifestWithSourceArtifact();
    const service = createAgentSkillHandoffService({
      createId: () => "task-invalid",
      now: () => fixtureNow,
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
      const result = await service.createTaskRequest({
        projectId: fixtureProjectId,
        request: {
          ...createAgentHandoffRequestFixture(),
          taskKind: "outline",
          targetSkill: "gemini",
          expectedInputs: [
            {
              inputId: "missing-source",
              artifactId: "missing-source",
              path: "sources/missing.json",
              type: "source-collection"
            }
          ],
          expectedOutputs: [
            {
              outputId: "brief-pdf",
              type: "pdf",
              path: "agent-handoff/tasks/task-invalid/outputs/brief.pdf"
            }
          ],
          projectArtifacts: ["missing-source"]
        } as never
      });

      expect(result).toEqual({
        status: "invalid",
        issues: [
          {
            code: "unsupported-task-kind",
            field: "taskKind",
            message: "taskKind must be a supported handoff task kind"
          },
          {
            code: "unsupported-target-skill",
            field: "targetSkill",
            message: "targetSkill must be codex or claude"
          },
          {
            code: "unsupported-output-type",
            field: "expectedOutputs.0.type",
            outputId: "brief-pdf",
            message: "expected output type must be structured-json or markdown-companion"
          },
          {
            code: "invalid-project-artifact-reference",
            field: "projectArtifacts",
            message: "project artifact reference missing-source was not found in the workspace manifest"
          }
        ]
      });
      await expect(readdir(join(project.projectPath, "agent-handoff", "tasks", "task-invalid"))).rejects.toMatchObject({
        code: "ENOENT"
      });
    } finally {
      await project.cleanup();
    }
  });
});

function createManifestWithSourceArtifact(): ProjectManifest {
  return createValidManifestFixture({
    artifacts: {
      "source-list": {
        artifactId: "source-list",
        stageId: "source",
        path: "sources/source-list.json",
        type: "source-collection",
        version: 1,
        hash: "sha256:source",
        createdAt: fixtureNow,
        updatedAt: fixtureNow
      }
    }
  });
}
