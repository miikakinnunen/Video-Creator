/**
 * Verifies explicit skill output imports through the public handoff service.
 * These tests do not inspect private task path helpers or invoke AI services.
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { createAgentSkillHandoffService } from "../../src/agent-handoff/agent-skill-handoff-service.js";
import { hashText } from "../../src/schemas/manifest-serialization.js";
import { hashManifest } from "../../src/schemas/manifest-serialization.js";
import { createValidManifestFixture } from "../01_project-workspace-manifest/fixtures/manifest-fixtures.js";
import {
  createAgentHandoffResultFixture,
  createAgentHandoffStatusFixture,
  fixtureNow,
  fixtureProjectId
} from "./fixtures/agent-handoff-fixtures.js";
import { createTempAgentHandoffProject } from "./helpers/temp-agent-handoff-project.js";

describe("agent handoff output import", () => {
  it("imports declared structured JSON and Markdown companion artifacts for a matching task", async () => {
    const structuredJson = JSON.stringify(
      {
        title: "Brief",
        claims: ["Claim one"]
      },
      null,
      2
    );
    const markdown = "# Brief\n\nClaim one.\n";
    const project = await createTempAgentHandoffProject({
      artifacts: [
        {
          path: "agent-handoff/tasks/task-1/outputs/research-brief.json",
          content: structuredJson
        },
        {
          path: "agent-handoff/tasks/task-1/companions/research-brief.md",
          content: markdown
        }
      ]
    });
    const manifest = createValidManifestFixture();
    const registrations: unknown[] = [];
    const service = createAgentSkillHandoffService({
      createId: () => "unused",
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
              createdAt: fixtureNow,
              updatedAt: fixtureNow
            },
            manifest
          };
        }
      },
      fileReferences: {
        exists: async ({ path }) =>
          [
            "agent-handoff/tasks/task-1/request.json",
            "agent-handoff/tasks/task-1/status.json",
            "agent-handoff/tasks/task-1/result.json",
            "agent-handoff/tasks/task-1/outputs/research-brief.json",
            "agent-handoff/tasks/task-1/companions/research-brief.md"
          ].includes(path)
      },
      schemaValidator: {
        validate: ({ data, outputId, schemaId }) => ({
          status: "valid",
          issues: []
        })
      }
    });

    try {
      const result = await service.importTaskOutput({
        projectId: fixtureProjectId,
        taskId: project.request.taskId,
        outputRefs: [
          "agent-handoff/tasks/task-1/outputs/research-brief.json",
          "agent-handoff/tasks/task-1/companions/research-brief.md"
        ]
      });

      expect(result).toEqual({
        status: "imported",
        result: {
          schemaVersion: 1,
          taskId: "task-1",
          taskKind: "research-brief",
          targetSkill: "codex",
          status: "imported",
          structuredOutputs: [
            {
              outputId: "research-brief-json",
              type: "structured-json",
              path: "agent-handoff/tasks/task-1/outputs/research-brief.json",
              hash: hashText(structuredJson),
              schemaId: "research-brief.v1"
            }
          ],
          markdownCompanions: [
            {
              outputId: "research-brief-md",
              type: "markdown-companion",
              path: "agent-handoff/tasks/task-1/companions/research-brief.md",
              hash: hashText(markdown)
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
          validation: {
            status: "valid",
            issues: []
          },
          importedAt: fixtureNow
        }
      });

      const persistedResult = JSON.parse(await readFile(join(project.projectPath, "agent-handoff/tasks/task-1/result.json"), "utf8"));
      const persistedVersion = JSON.parse(
        await readFile(join(project.projectPath, "agent-handoff/tasks/task-1/results/1/result.json"), "utf8")
      );
      const persistedStatus = JSON.parse(await readFile(join(project.projectPath, "agent-handoff/tasks/task-1/status.json"), "utf8"));

      expect(persistedResult).toEqual(result.status === "imported" ? result.result : undefined);
      expect(persistedVersion).toEqual(result.status === "imported" ? result.result : undefined);
      expect(persistedStatus).toMatchObject({
        status: "imported",
        latestResultRef: "agent-handoff/tasks/task-1/result.json",
        validation: {
          status: "valid",
          issues: []
        }
      });
      expect(registrations).toEqual([
        {
          projectId: fixtureProjectId,
          stageId: "agent-handoff",
          artifactId: "agent-handoff-task-1-result-v1",
          path: "agent-handoff/tasks/task-1/results/1/result.json",
          type: "agent-handoff-result-version"
        },
        {
          projectId: fixtureProjectId,
          stageId: "agent-handoff",
          artifactId: "agent-handoff-task-1-research-brief-json",
          path: "agent-handoff/tasks/task-1/outputs/research-brief.json",
          type: "agent-handoff-structured-json"
        },
        {
          projectId: fixtureProjectId,
          stageId: "agent-handoff",
          artifactId: "agent-handoff-task-1-research-brief-md",
          path: "agent-handoff/tasks/task-1/companions/research-brief.md",
          type: "agent-handoff-markdown-companion"
        }
      ]);
    } finally {
      await project.cleanup();
    }
  });

  it("reports structured validation states for missing, invalid, unsupported, mismatched, and missing companion outputs", async () => {
    const cases = [
      {
        name: "missing structured JSON output",
        artifacts: [
          {
            path: "agent-handoff/tasks/task-1/companions/research-brief.md",
            content: "# Brief\n"
          }
        ],
        outputRefs: ["agent-handoff/tasks/task-1/companions/research-brief.md"],
        expectedIssues: [
          {
            code: "missing-output",
            outputId: "research-brief-json",
            message: "expected output research-brief-json was not supplied"
          }
        ]
      },
      {
        name: "invalid structured JSON output",
        artifacts: [
          {
            path: "agent-handoff/tasks/task-1/outputs/research-brief.json",
            content: "{"
          },
          {
            path: "agent-handoff/tasks/task-1/companions/research-brief.md",
            content: "# Brief\n"
          }
        ],
        outputRefs: [
          "agent-handoff/tasks/task-1/outputs/research-brief.json",
          "agent-handoff/tasks/task-1/companions/research-brief.md"
        ],
        expectedIssues: [
          {
            code: "invalid-json",
            outputId: "research-brief-json",
            message: "structured JSON output research-brief-json could not be parsed"
          }
        ]
      },
      {
        name: "unsupported extra output",
        artifacts: [
          {
            path: "agent-handoff/tasks/task-1/outputs/research-brief.json",
            content: JSON.stringify({ outputId: "research-brief-json" })
          },
          {
            path: "agent-handoff/tasks/task-1/companions/research-brief.md",
            content: "# Brief\n"
          },
          {
            path: "agent-handoff/tasks/task-1/outputs/research-brief.pdf",
            content: "%PDF"
          }
        ],
        outputRefs: [
          "agent-handoff/tasks/task-1/outputs/research-brief.json",
          "agent-handoff/tasks/task-1/companions/research-brief.md",
          "agent-handoff/tasks/task-1/outputs/research-brief.pdf"
        ],
        expectedIssues: [
          {
            code: "unsupported-output",
            field: "outputRefs",
            message: "output reference agent-handoff/tasks/task-1/outputs/research-brief.pdf is not declared by the task request"
          }
        ]
      },
      {
        name: "mismatched structured output ID",
        artifacts: [
          {
            path: "agent-handoff/tasks/task-1/outputs/research-brief.json",
            content: JSON.stringify({ outputId: "wrong-output" })
          },
          {
            path: "agent-handoff/tasks/task-1/companions/research-brief.md",
            content: "# Brief\n"
          }
        ],
        outputRefs: [
          "agent-handoff/tasks/task-1/outputs/research-brief.json",
          "agent-handoff/tasks/task-1/companions/research-brief.md"
        ],
        expectedIssues: [
          {
            code: "output-mismatch",
            outputId: "research-brief-json",
            message: "structured JSON output declared outputId wrong-output but expected research-brief-json"
          }
        ]
      },
      {
        name: "missing Markdown companion artifact",
        artifacts: [
          {
            path: "agent-handoff/tasks/task-1/outputs/research-brief.json",
            content: JSON.stringify({ outputId: "research-brief-json" })
          }
        ],
        outputRefs: [
          "agent-handoff/tasks/task-1/outputs/research-brief.json",
          "agent-handoff/tasks/task-1/companions/research-brief.md"
        ],
        expectedIssues: [
          {
            code: "companion-missing",
            outputId: "research-brief-md",
            message:
              "Markdown companion output research-brief-md does not exist at agent-handoff/tasks/task-1/companions/research-brief.md"
          }
        ]
      }
    ] as const;

    for (const testCase of cases) {
      const project = await createTempAgentHandoffProject({
        artifacts: testCase.artifacts
      });
      const manifest = createValidManifestFixture();
      const service = createAgentSkillHandoffService({
        createId: () => "unused",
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
          exists: async ({ path }) => testCase.artifacts.some((artifact) => artifact.path === path)
        }
      });

      try {
        await expect(
          service.importTaskOutput({
            projectId: fixtureProjectId,
            taskId: project.request.taskId,
            outputRefs: testCase.outputRefs
          }),
          testCase.name
        ).resolves.toEqual({
          status: "invalid",
          issues: testCase.expectedIssues
        });
      } finally {
        await project.cleanup();
      }
    }
  });

  it("advances the active result version on successful reimport while preserving previous version metadata", async () => {
    const previousImportedAt = "2026-06-29T09:00:00.000Z";
    const reimportedAt = "2026-06-29T10:00:00.000Z";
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
        importedAt: previousImportedAt,
        resultRef: "agent-handoff/tasks/task-1/results/1/result.json",
        active: true
      },
      versionHistory: [
        {
          version: 1,
          importedAt: previousImportedAt,
          resultRef: "agent-handoff/tasks/task-1/results/1/result.json",
          active: true
        }
      ],
      importedAt: previousImportedAt
    });
    const structuredJson = JSON.stringify({ outputId: "research-brief-json", title: "Replacement" });
    const markdown = "# Replacement\n";
    const project = await createTempAgentHandoffProject({
      status: createAgentHandoffStatusFixture({
        status: "imported",
        latestResultRef: "agent-handoff/tasks/task-1/result.json"
      }),
      result: previousResult,
      artifacts: [
        {
          path: "agent-handoff/tasks/task-1/outputs/research-brief.json",
          content: structuredJson
        },
        {
          path: "agent-handoff/tasks/task-1/companions/research-brief.md",
          content: markdown
        }
      ]
    });
    const manifest = createValidManifestFixture();
    const service = createAgentSkillHandoffService({
      createId: () => "unused",
      now: () => reimportedAt,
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
      const result = await service.importTaskOutput({
        projectId: fixtureProjectId,
        taskId: project.request.taskId,
        outputRefs: [
          "agent-handoff/tasks/task-1/outputs/research-brief.json",
          "agent-handoff/tasks/task-1/companions/research-brief.md"
        ]
      });

      expect(result).toMatchObject({
        status: "imported",
        result: {
          version: {
            version: 2,
            importedAt: reimportedAt,
            resultRef: "agent-handoff/tasks/task-1/results/2/result.json",
            active: true
          },
          versionHistory: [
            {
              version: 1,
              importedAt: previousImportedAt,
              resultRef: "agent-handoff/tasks/task-1/results/1/result.json",
              active: false
            },
            {
              version: 2,
              importedAt: reimportedAt,
              resultRef: "agent-handoff/tasks/task-1/results/2/result.json",
              active: true
            }
          ],
          previousValidResultRef: "agent-handoff/tasks/task-1/results/1/result.json",
          structuredOutputs: [
            {
              outputId: "research-brief-json",
              hash: hashText(structuredJson)
            }
          ],
          markdownCompanions: [
            {
              outputId: "research-brief-md",
              hash: hashText(markdown)
            }
          ]
        }
      });

      const persistedResult = JSON.parse(await readFile(join(project.projectPath, "agent-handoff/tasks/task-1/result.json"), "utf8"));
      expect(persistedResult).toEqual(result.status === "imported" ? result.result : undefined);
    } finally {
      await project.cleanup();
    }
  });
});
