/**
 * Verifies shared agent handoff test fixtures and temporary project helpers.
 * These tests do not own production service behavior; they keep later phase
 * tests deterministic and easy to compose.
 */
import { access, readFile } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import {
  validateAgentHandoffRequest,
  validateAgentHandoffResult,
  validateAgentHandoffStatus
} from "../../src/agent-handoff/agent-handoff-artifact.js";

import {
  createAgentHandoffRequestFixture,
  createAgentHandoffResultFixture,
  createAgentHandoffStatusFixture
} from "./fixtures/agent-handoff-fixtures.js";
import { createTempAgentHandoffProject } from "./helpers/temp-agent-handoff-project.js";

describe("agent handoff test fixtures", () => {
  it("creates valid request, status, and result fixtures", () => {
    expect(validateAgentHandoffRequest(createAgentHandoffRequestFixture()).valid).toBe(true);
    expect(validateAgentHandoffStatus(createAgentHandoffStatusFixture()).valid).toBe(true);
    expect(validateAgentHandoffResult(createAgentHandoffResultFixture()).valid).toBe(true);
  });

  it("creates a temporary task layout with deterministic JSON files", async () => {
    const project = await createTempAgentHandoffProject();

    try {
      const requestPath = join(project.projectPath, "agent-handoff", "tasks", project.request.taskId, "request.json");
      const statusPath = join(project.projectPath, "agent-handoff", "tasks", project.request.taskId, "status.json");
      const resultPath = join(project.projectPath, "agent-handoff", "tasks", project.request.taskId, "result.json");

      await expect(access(requestPath)).resolves.toBeUndefined();
      await expect(access(statusPath)).resolves.toBeUndefined();
      await expect(access(resultPath)).resolves.toBeUndefined();
      expect(await readFile(requestPath, "utf8")).toContain('"taskKind": "research-brief"');
    } finally {
      await project.cleanup();
    }
  });
});
