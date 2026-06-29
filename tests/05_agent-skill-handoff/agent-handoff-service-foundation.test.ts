/**
 * Verifies the agent skill handoff service factory boundary. These tests do
 * not own full handoff behavior; they protect dependency injection so later
 * tests run without browser UI, network, or external AI services.
 */
import { describe, expect, it } from "vitest";

import { createAgentSkillHandoffService } from "../../src/agent-handoff/agent-skill-handoff-service.js";
import type {
  AgentHandoffFileReferenceChecker,
  AgentHandoffSchemaValidator,
  AgentSkillHandoffDependencies
} from "../../src/agent-handoff/agent-skill-handoff-service.js";

describe("agent skill handoff service foundation", () => {
  it("constructs a handoff service with injected ID, clock, workspace, file-reference, and validator dependencies", () => {
    const fileReferences: AgentHandoffFileReferenceChecker = {
      exists: async () => true
    };
    const schemaValidator: AgentHandoffSchemaValidator = {
      validate: () => ({
        status: "valid",
        issues: []
      })
    };
    const dependencies: AgentSkillHandoffDependencies = {
      createId: () => "task-1",
      now: () => "2026-06-29T09:00:00.000Z",
      workspace: {
        capability: "project-workspace-manifest"
      },
      fileReferences,
      schemaValidator
    };

    const service = createAgentSkillHandoffService(dependencies);

    expect(service.capability).toBe("agent-skill-handoff");
    expect(service.dependencies.createId()).toBe("task-1");
    expect(service.dependencies.now()).toBe("2026-06-29T09:00:00.000Z");
    expect(service.dependencies.fileReferences).toBe(fileReferences);
    expect(service.dependencies.schemaValidator).toBe(schemaValidator);
    expect(typeof service.ensureTaskWorkspace).toBe("function");
    expect(typeof service.createTaskRequest).toBe("function");
    expect(typeof service.readTaskStatus).toBe("function");
    expect(typeof service.readTaskResult).toBe("function");
    expect(typeof service.importTaskOutput).toBe("function");
    expect(typeof service.generateRerunInstruction).toBe("function");
    expect(typeof service.recordRecoveryChoice).toBe("function");
  });
});
