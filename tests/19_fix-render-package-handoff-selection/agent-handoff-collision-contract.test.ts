/** Verifies the public collision/exhaustion contract remains root-importable. */
import { describe, expect, it } from "vitest";

import { createAgentSkillHandoffService } from "../../src/index.js";
import type {
  AgentHandoffTaskIdentityCollisionResult,
  CreateAgentHandoffTaskResult
} from "../../src/index.js";
import { createTaskIdCandidateFixture } from "./fixtures/task-id-candidates.js";

describe("agent handoff collision contracts", () => {
  it("exposes bounded reservation inputs and a typed exhaustion result", () => {
    const candidates = createTaskIdCandidateFixture(["task-1", "task-2"]);
    const service = createAgentSkillHandoffService({
      createId: candidates.createId,
      taskIdentityReservationAttempts: 2,
      now: () => "2026-07-19T09:00:00.000Z",
      workspace: { capability: "project-workspace-manifest" },
      fileReferences: { exists: async () => false }
    });
    const collision: AgentHandoffTaskIdentityCollisionResult = {
      status: "collision-exhausted",
      attempts: 2
    };
    const result: CreateAgentHandoffTaskResult = collision;

    expect(service.dependencies.taskIdentityReservationAttempts).toBe(2);
    expect(result).toEqual({ status: "collision-exhausted", attempts: 2 });
  });
});
