/**
 * Verifies rerun instruction and recovery choice behavior through the public
 * handoff service. These tests do not invoke AI tools or inspect private
 * service helpers.
 */
import { describe, expect, it } from "vitest";

import { createAgentSkillHandoffService } from "../../src/agent-handoff/agent-skill-handoff-service.js";
import type { AgentHandoffRecoveryChoiceKind, AgentHandoffTaskStatusValue, AgentHandoffValidationState } from "../../src/agent-handoff/index.js";
import { hashManifest } from "../../src/schemas/manifest-serialization.js";
import { createValidManifestFixture } from "../01_project-workspace-manifest/fixtures/manifest-fixtures.js";
import { fixtureMarkdownOutput, fixtureProjectId, fixtureStructuredOutput } from "./fixtures/agent-handoff-fixtures.js";
import { createAgentHandoffStatusFixture } from "./fixtures/agent-handoff-fixtures.js";
import { createTempAgentHandoffProject } from "./helpers/temp-agent-handoff-project.js";

describe("agent handoff rerun and recovery", () => {
  it("generates rerun instructions for pending, failed, and recovery-required tasks with validation context when present", async () => {
    const invalidValidation: AgentHandoffValidationState = {
      status: "invalid",
      issues: [
        {
          code: "invalid-json",
          outputId: "research-brief-json",
          message: "structured JSON output research-brief-json could not be parsed"
        }
      ]
    };
    const cases: readonly {
      readonly status: AgentHandoffTaskStatusValue;
      readonly validation?: AgentHandoffValidationState;
    }[] = [
      { status: "pending" },
      { status: "failed", validation: invalidValidation },
      { status: "recovery-required", validation: invalidValidation }
    ];

    for (const testCase of cases) {
      const project = await createTempAgentHandoffProject({
        status: createAgentHandoffStatusFixture({
          status: testCase.status,
          ...(testCase.validation === undefined ? {} : { validation: testCase.validation })
        })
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
          exists: async () => false
        }
      });

      try {
        await expect(service.generateRerunInstruction({ projectId: fixtureProjectId, taskId: project.request.taskId })).resolves.toEqual({
          status: "generated",
          instruction: {
            taskId: "task-1",
            taskKind: "research-brief",
            targetSkill: "codex",
            requestRef: "agent-handoff/tasks/task-1/request.json",
            expectedStructuredJsonOutputs: [fixtureStructuredOutput],
            expectedMarkdownCompanions: [fixtureMarkdownOutput],
            projectArtifacts: ["source-list"],
            instructionText:
              "Run codex for research-brief task task-1 using agent-handoff/tasks/task-1/request.json; produce structured JSON outputs research-brief-json and Markdown companions research-brief-md.",
            ...(testCase.validation === undefined ? {} : { validation: testCase.validation })
          }
        });
      } finally {
        await project.cleanup();
      }
    }
  });

  it("records reimport, retry-rerun, manual-edit, and continue-with-warning recovery choices", async () => {
    const invalidValidation: AgentHandoffValidationState = {
      status: "invalid",
      issues: [
        {
          code: "invalid-json",
          outputId: "research-brief-json",
          message: "structured JSON output research-brief-json could not be parsed"
        }
      ]
    };
    const warningValidation: AgentHandoffValidationState = {
      status: "warning",
      issues: [
        {
          code: "schema-validation-error",
          outputId: "research-brief-json",
          message: "operator chose to continue with known schema risk"
        }
      ]
    };
    const choices: readonly AgentHandoffRecoveryChoiceKind[] = ["reimport", "retry-rerun", "manual-edit", "continue-with-warning"];

    for (const choice of choices) {
      const project = await createTempAgentHandoffProject({
        status: createAgentHandoffStatusFixture({
          status: "recovery-required",
          validation: invalidValidation,
          latestResultRef: "agent-handoff/tasks/task-1/result.json"
        })
      });
      const manifest = createValidManifestFixture();
      const service = createAgentSkillHandoffService({
        createId: () => "unused",
        now: () => "2026-06-29T10:30:00.000Z",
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
      const expectedRecovery = {
        choice,
        recordedAt: "2026-06-29T10:30:00.000Z",
        operatorNote: `${choice} note`,
        affectedOutputIds: ["research-brief-json"],
        ...(choice === "continue-with-warning" ? { warningState: warningValidation } : {})
      };

      try {
        await expect(
          service.recordRecoveryChoice({
            projectId: fixtureProjectId,
            taskId: project.request.taskId,
            recovery: {
              choice,
              recordedAt: "2020-01-01T00:00:00.000Z",
              operatorNote: `${choice} note`,
              affectedOutputIds: ["research-brief-json"],
              ...(choice === "continue-with-warning" ? { warningState: warningValidation } : {})
            }
          })
        ).resolves.toEqual({
          status: "recorded",
          taskStatus: {
            ...project.status,
            status: "recovery-required",
            updatedAt: "2026-06-29T10:30:00.000Z",
            validation: choice === "continue-with-warning" ? warningValidation : invalidValidation,
            recovery: expectedRecovery
          }
        });
        await expect(service.readTaskStatus({ projectId: fixtureProjectId, taskId: project.request.taskId })).resolves.toEqual({
          status: "read",
          taskStatus: {
            ...project.status,
            status: "recovery-required",
            updatedAt: "2026-06-29T10:30:00.000Z",
            validation: choice === "continue-with-warning" ? warningValidation : invalidValidation,
            recovery: expectedRecovery
          }
        });
      } finally {
        await project.cleanup();
      }
    }
  });
});
