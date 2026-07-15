/**
 * Verifies the public agent handoff data contract. These tests protect the
 * shape later services, command entrypoints, frontend callers, and skill
 * runners consume without owning persistence or import behavior.
 */
import { describe, expect, it } from "vitest";

import {
  agentHandoffSchemaVersion,
  agentHandoffTaskKinds,
  agentHandoffTargetSkills,
  agentHandoffTaskStatuses,
  agentHandoffOutputTypes,
  agentHandoffValidationIssueCodes,
  agentHandoffRecoveryChoiceKinds
} from "../../src/agent-handoff/index.js";
import type {
  AgentHandoffExpectedInput,
  AgentHandoffExpectedOutput,
  AgentHandoffImportedOutput,
  AgentHandoffRecoveryChoice,
  AgentHandoffRequest,
  AgentHandoffRerunInstruction,
  AgentHandoffResult,
  AgentHandoffResultVersion,
  AgentHandoffStatus,
  AgentHandoffTaskKind,
  AgentHandoffTargetSkill,
  AgentHandoffValidationIssue,
  AgentHandoffValidationState
} from "../../src/agent-handoff/index.js";

describe("agent handoff data contract", () => {
  it("represents task requests, statuses, results, validation, rerun instructions, and recovery choices", () => {
    const taskKind: AgentHandoffTaskKind = "research-brief";
    const targetSkill: AgentHandoffTargetSkill = "codex";
    const input: AgentHandoffExpectedInput = {
      inputId: "source-list",
      artifactId: "source-list",
      path: "sources/source-list.json",
      type: "source-collection"
    };
    const structuredOutput: AgentHandoffExpectedOutput = {
      outputId: "brief-json",
      type: "structured-json",
      path: "agent-handoff/tasks/task-1/outputs/brief.json",
      schemaId: "research-brief.v1"
    };
    const markdownOutput: AgentHandoffExpectedOutput = {
      outputId: "brief-md",
      type: "markdown-companion",
      path: "agent-handoff/tasks/task-1/companions/brief.md"
    };
    const request: AgentHandoffRequest = {
      schemaVersion: 1,
      taskId: "task-1",
      taskKind,
      targetSkill,
      expectedInputs: [input],
      expectedOutputs: [structuredOutput, markdownOutput],
      projectArtifacts: ["source-list"],
      instructions: "Write a compact research brief.",
      createdAt: "2026-06-29T09:00:00.000Z",
      updatedAt: "2026-06-29T09:00:00.000Z",
      statusRef: "agent-handoff/tasks/task-1/status.json"
    };
    const issue: AgentHandoffValidationIssue = {
      code: "schema-validation-error",
      outputId: "brief-json",
      message: "Missing thesis field."
    };
    const validation: AgentHandoffValidationState = {
      status: "invalid",
      issues: [issue]
    };
    const status: AgentHandoffStatus = {
      schemaVersion: 1,
      taskId: "task-1",
      taskKind,
      targetSkill,
      status: "recovery-required",
      createdAt: "2026-06-29T09:00:00.000Z",
      updatedAt: "2026-06-29T09:10:00.000Z",
      validation,
      latestResultRef: "agent-handoff/tasks/task-1/result.json"
    };
    const importedOutput: AgentHandoffImportedOutput = {
      outputId: "brief-json",
      type: "structured-json",
      path: "agent-handoff/tasks/task-1/results/v1/brief.json",
      hash: "sha256:abc",
      schemaId: "research-brief.v1"
    };
    const version: AgentHandoffResultVersion = {
      version: 1,
      importedAt: "2026-06-29T09:05:00.000Z",
      resultRef: "agent-handoff/tasks/task-1/results/v1/result.json",
      active: true
    };
    const result: AgentHandoffResult = {
      schemaVersion: 1,
      taskId: "task-1",
      taskKind,
      targetSkill,
      status: "imported",
      structuredOutputs: [importedOutput],
      markdownCompanions: [
        {
          outputId: "brief-md",
          type: "markdown-companion",
          path: "agent-handoff/tasks/task-1/results/v1/brief.md",
          hash: "sha256:def"
        }
      ],
      version,
      versionHistory: [version],
      validation: {
        status: "valid",
        issues: []
      },
      importedAt: "2026-06-29T09:05:00.000Z"
    };
    const rerun: AgentHandoffRerunInstruction = {
      taskId: "task-1",
      taskKind,
      targetSkill,
      requestRef: request.statusRef.replace("status.json", "request.json"),
      expectedStructuredJsonOutputs: [structuredOutput],
      expectedMarkdownCompanions: [markdownOutput],
      projectArtifacts: ["source-list"],
      instructionText: "Run codex for task-1 and produce declared outputs.",
      validation: status.validation
    };
    const recoveryChoice: AgentHandoffRecoveryChoice = {
      choice: "manual-edit",
      recordedAt: "2026-06-29T09:12:00.000Z",
      operatorNote: "Fixed JSON by hand.",
      affectedOutputIds: ["brief-json"]
    };

    expect(agentHandoffSchemaVersion).toBe(1);
    expect(agentHandoffTaskKinds).toEqual([
      "research-brief",
      "script",
      "storyboard",
      "source-claims-map",
      "render-package"
    ]);
    expect(agentHandoffTargetSkills).toEqual(["codex", "claude"]);
    expect(agentHandoffTaskStatuses).toEqual(["pending", "running", "failed", "recovery-required", "imported"]);
    expect(agentHandoffOutputTypes).toEqual(["structured-json", "markdown-companion"]);
    expect(agentHandoffValidationIssueCodes).toEqual([
      "unsupported-task-kind",
      "unsupported-target-skill",
      "invalid-project-artifact-reference",
      "unsupported-output-type",
      "missing-output",
      "invalid-json",
      "unsupported-output",
      "output-mismatch",
      "companion-missing",
      "schema-validation-error"
    ]);
    expect(agentHandoffRecoveryChoiceKinds).toEqual([
      "reimport",
      "retry-rerun",
      "manual-edit",
      "continue-with-warning"
    ]);
    expect(request.expectedOutputs).toEqual([structuredOutput, markdownOutput]);
    expect(status.validation).toEqual(validation);
    expect(result.versionHistory).toEqual([version]);
    expect(rerun.validation).toEqual(validation);
    expect(recoveryChoice.affectedOutputIds).toEqual(["brief-json"]);
  });
});
