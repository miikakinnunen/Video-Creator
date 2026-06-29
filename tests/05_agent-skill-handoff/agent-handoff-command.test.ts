/**
 * Verifies the scriptable agent handoff command entrypoint. These tests do
 * not invoke browser UI, network services, or AI tools; callers inject all
 * boundaries used by the command.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

import { describe, expect, it } from "vitest";

import type { AgentSkillHandoffDependencies } from "../../src/agent-handoff/agent-skill-handoff-service.js";
import { runAgentHandoffCommand } from "../../src/entrypoint/agent-handoff-command.js";
import { hashText } from "../../src/schemas/manifest-serialization.js";
import { hashManifest } from "../../src/schemas/manifest-serialization.js";
import { createValidManifestFixture } from "../01_project-workspace-manifest/fixtures/manifest-fixtures.js";
import { fixtureNow, fixtureProjectId } from "./fixtures/agent-handoff-fixtures.js";
import { createTempAgentHandoffProject } from "./helpers/temp-agent-handoff-project.js";

describe("agent handoff command", () => {
  it("creates, reads, imports, reruns, and records recovery choices without external services", async () => {
    const project = await createTempAgentHandoffProject();
    const manifest = createValidManifestFixture({
      artifacts: {
        "source-list": {
          artifactId: "source-list",
          stageId: "source",
          path: "sources/source-list.json",
          type: "source-collection",
          version: 1,
          hash: "sha256:source-list",
          createdAt: fixtureNow,
          updatedAt: fixtureNow
        }
      }
    });
    const structuredJson = JSON.stringify({ outputId: "brief-json", title: "Brief" }, null, 2);
    const markdown = "# Brief\n\nReady.\n";
    const structuredPath = "agent-handoff/tasks/task-command/outputs/brief.json";
    const markdownPath = "agent-handoff/tasks/task-command/companions/brief.md";
    const dependencies: AgentSkillHandoffDependencies = {
      createId: () => "task-command",
      now: () => "2026-06-29T11:00:00.000Z",
      workspace: {
        capability: "project-workspace-manifest" as const,
        loadProject: async () => ({
          status: "loaded" as const,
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
        registerArtifact: async (input: {
          readonly artifactId: string;
          readonly stageId: string;
          readonly path: string;
          readonly type: string;
        }) => ({
          status: "registered" as const,
          artifact: {
            artifactId: input.artifactId,
            stageId: input.stageId,
            path: input.path,
            type: input.type,
            version: 1,
            hash: "sha256:registered",
            createdAt: fixtureNow,
            updatedAt: fixtureNow
          },
          manifest
        })
      },
      fileReferences: {
        exists: async ({ path }: { readonly path: string }) =>
          [
            "agent-handoff/tasks/task-command/request.json",
            "agent-handoff/tasks/task-command/status.json",
            "agent-handoff/tasks/task-command/result.json",
            structuredPath,
            markdownPath
          ].includes(path)
      },
      schemaValidator: {
        validate: () => ({
          status: "valid" as const,
          issues: [] as const
        })
      }
    };

    try {
      const created = await runAgentHandoffCommand({
        command: "create-request",
        dependencies,
        projectId: fixtureProjectId,
        request: {
          taskKind: "research-brief",
          targetSkill: "codex",
          expectedInputs: [
            {
              inputId: "source-list",
              artifactId: "source-list",
              path: "sources/source-list.json",
              type: "source-collection"
            }
          ],
          expectedOutputs: [
            {
              outputId: "brief-json",
              type: "structured-json",
              path: structuredPath,
              schemaId: "research-brief.v1"
            },
            {
              outputId: "brief-md",
              type: "markdown-companion",
              path: markdownPath
            }
          ],
          projectArtifacts: ["source-list"],
          instructions: "Write a compact research brief."
        }
      });

      expect(created).toMatchObject({
        ok: true,
        code: "agent-handoff-request-created",
        data: {
          status: "created",
          request: {
            taskId: "task-command",
            statusRef: "agent-handoff/tasks/task-command/status.json"
          }
        }
      });

      const statusRead = await runAgentHandoffCommand({
        command: "read-status",
        dependencies,
        projectId: fixtureProjectId,
        taskId: "task-command"
      });

      expect(statusRead).toMatchObject({
        ok: true,
        code: "agent-handoff-status-read",
        data: {
          status: "read",
          taskStatus: {
            taskId: "task-command",
            status: "pending"
          }
        }
      });

      await writeProjectFile(project.projectPath, structuredPath, structuredJson);
      await writeProjectFile(project.projectPath, markdownPath, markdown);

      const imported = await runAgentHandoffCommand({
        command: "import-output",
        dependencies,
        projectId: fixtureProjectId,
        taskId: "task-command",
        outputRefs: [structuredPath, markdownPath]
      });

      expect(imported).toMatchObject({
        ok: true,
        code: "agent-handoff-output-imported",
        data: {
          status: "imported",
          result: {
            taskId: "task-command",
            status: "imported",
            structuredOutputs: [
              {
                outputId: "brief-json",
                path: structuredPath,
                hash: hashText(structuredJson)
              }
            ],
            markdownCompanions: [
              {
                outputId: "brief-md",
                path: markdownPath,
                hash: hashText(markdown)
              }
            ]
          }
        }
      });

      await expect(
        runAgentHandoffCommand({
          command: "read-result",
          dependencies,
          projectId: fixtureProjectId,
          taskId: "task-command"
        })
      ).resolves.toMatchObject({
        ok: true,
        code: "agent-handoff-result-read",
        data: {
          status: "read",
          result: {
            taskId: "task-command",
            status: "imported"
          }
        }
      });

      await expect(
        runAgentHandoffCommand({
          command: "generate-rerun-instruction",
          dependencies,
          projectId: fixtureProjectId,
          taskId: "task-command"
        })
      ).resolves.toMatchObject({
        ok: true,
        code: "agent-handoff-rerun-instruction-generated",
        data: {
          status: "generated",
          instruction: {
            taskId: "task-command",
            requestRef: "agent-handoff/tasks/task-command/request.json"
          }
        }
      });

      await expect(
        runAgentHandoffCommand({
          command: "record-recovery-choice",
          dependencies,
          projectId: fixtureProjectId,
          taskId: "task-command",
          recovery: {
            choice: "manual-edit",
            recordedAt: "2020-01-01T00:00:00.000Z",
            operatorNote: "Reviewed manually.",
            affectedOutputIds: ["brief-json"]
          }
        })
      ).resolves.toMatchObject({
        ok: true,
        code: "agent-handoff-recovery-choice-recorded",
        data: {
          status: "recorded",
          taskStatus: {
            taskId: "task-command",
            status: "recovery-required",
            recovery: {
              choice: "manual-edit",
              recordedAt: "2026-06-29T11:00:00.000Z"
            }
          }
        }
      });
    } finally {
      await project.cleanup();
    }
  });
});

async function writeProjectFile(projectPath: string, path: string, content: string): Promise<void> {
  const targetPath = join(projectPath, path);
  await mkdir(dirname(targetPath), { recursive: true });
  await writeFile(targetPath, content, "utf8");
}
