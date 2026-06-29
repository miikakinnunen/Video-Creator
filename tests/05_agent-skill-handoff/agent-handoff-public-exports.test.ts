/**
 * Verifies the package root exposes the public agent handoff surface. It does
 * not retest service behavior or rely on internal module paths.
 */
import { describe, expect, it } from "vitest";

import {
  agentHandoffSchemaVersion,
  createAgentSkillHandoffService,
  hashAgentHandoffArtifact,
  runAgentHandoffCommand,
  serializeAgentHandoffArtifact
} from "../../src/index.js";
import type { AgentHandoffCommandResult, AgentHandoffRequest, AgentSkillHandoffService } from "../../src/index.js";

describe("agent handoff public exports", () => {
  it("exports command, service, serialization helpers, and public handoff types from the package root", async () => {
    const request: AgentHandoffRequest = {
      schemaVersion: agentHandoffSchemaVersion,
      taskId: "task-export",
      taskKind: "research-brief",
      targetSkill: "codex",
      expectedInputs: [],
      expectedOutputs: [],
      projectArtifacts: [],
      createdAt: "2026-06-29T12:00:00.000Z",
      updatedAt: "2026-06-29T12:00:00.000Z",
      statusRef: "agent-handoff/tasks/task-export/status.json"
    };
    const service: AgentSkillHandoffService = createAgentSkillHandoffService({
      createId: () => "task-export",
      now: () => "2026-06-29T12:00:00.000Z",
      workspace: {
        capability: "project-workspace-manifest"
      },
      fileReferences: {
        exists: async () => false
      }
    });
    const missingCommand: Promise<AgentHandoffCommandResult> = runAgentHandoffCommand();

    expect(service.capability).toBe("agent-skill-handoff");
    expect(serializeAgentHandoffArtifact(request)).toContain('"taskId": "task-export"');
    expect(hashAgentHandoffArtifact(request)).toMatch(/^sha256:/);
    await expect(missingCommand).resolves.toEqual({
      ok: false,
      code: "command-not-provided"
    });
  });
});
