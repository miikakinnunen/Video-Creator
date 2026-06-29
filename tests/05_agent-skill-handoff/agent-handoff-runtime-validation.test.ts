/**
 * Verifies runtime validation for project-local agent handoff artifacts. These
 * tests use public validators only and do not depend on service persistence or
 * internal helper functions.
 */
import { describe, expect, it } from "vitest";

import { validateAgentHandoffRequest } from "../../src/agent-handoff/agent-handoff-artifact.js";
import type { AgentHandoffRequest } from "../../src/agent-handoff/index.js";

describe("agent handoff runtime validation", () => {
  it("accepts a supported request and rejects unsupported task kinds and output types with structured issues", () => {
    const request: AgentHandoffRequest = {
      schemaVersion: 1,
      taskId: "task-1",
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
          path: "agent-handoff/tasks/task-1/outputs/brief.json",
          schemaId: "research-brief.v1"
        },
        {
          outputId: "brief-md",
          type: "markdown-companion",
          path: "agent-handoff/tasks/task-1/companions/brief.md"
        }
      ],
      projectArtifacts: ["source-list"],
      createdAt: "2026-06-29T09:00:00.000Z",
      updatedAt: "2026-06-29T09:00:00.000Z",
      statusRef: "agent-handoff/tasks/task-1/status.json"
    };

    expect(validateAgentHandoffRequest(request)).toEqual({
      valid: true,
      artifact: request
    });

    expect(
      validateAgentHandoffRequest({
        ...request,
        taskKind: "outline",
        expectedOutputs: [
          {
            outputId: "brief-pdf",
            type: "pdf",
            path: "agent-handoff/tasks/task-1/outputs/brief.pdf"
          }
        ]
      })
    ).toEqual({
      valid: false,
      reason: "invalid-schema",
      issues: [
        {
          code: "unsupported-task-kind",
          field: "taskKind",
          message: "taskKind must be a supported handoff task kind"
        },
        {
          code: "unsupported-output-type",
          field: "expectedOutputs.0.type",
          outputId: "brief-pdf",
          message: "expected output type must be structured-json or markdown-companion"
        }
      ]
    });
  });
});
