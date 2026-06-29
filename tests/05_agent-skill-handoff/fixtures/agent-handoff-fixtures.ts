/**
 * Owns reusable agent handoff fixture builders for tests. It does not validate
 * handoff artifacts or encode service persistence behavior; production
 * validators remain the source of truth.
 */
import type {
  AgentHandoffExpectedOutput,
  AgentHandoffRequest,
  AgentHandoffResult,
  AgentHandoffStatus
} from "../../../src/agent-handoff/index.js";

/** Stable timestamp used by agent handoff fixtures for deterministic assertions. */
export const fixtureNow = "2026-06-29T09:00:00.000Z";

/** Stable project ID used by handoff fixtures. */
export const fixtureProjectId = "project-test";

/** Stable task ID used by default handoff fixtures. */
export const fixtureTaskId = "task-1";

/** Default structured JSON output declaration for research brief fixtures. */
export const fixtureStructuredOutput: AgentHandoffExpectedOutput = {
  outputId: "research-brief-json",
  type: "structured-json",
  path: "agent-handoff/tasks/task-1/outputs/research-brief.json",
  schemaId: "research-brief.v1"
};

/** Default Markdown companion output declaration for research brief fixtures. */
export const fixtureMarkdownOutput: AgentHandoffExpectedOutput = {
  outputId: "research-brief-md",
  type: "markdown-companion",
  path: "agent-handoff/tasks/task-1/companions/research-brief.md"
};

/** Overrides accepted when building a handoff request fixture. */
export type AgentHandoffRequestFixtureOverrides = Partial<AgentHandoffRequest>;

/**
 * Creates a valid research brief request fixture.
 *
 * @param overrides - Optional request fields to replace in the default fixture.
 * @returns A fresh request accepted by agent handoff validation.
 */
export function createAgentHandoffRequestFixture(
  overrides: AgentHandoffRequestFixtureOverrides = {}
): AgentHandoffRequest {
  return {
    schemaVersion: 1,
    taskId: fixtureTaskId,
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
    expectedOutputs: [fixtureStructuredOutput, fixtureMarkdownOutput],
    projectArtifacts: ["source-list"],
    instructions: "Write a compact research brief.",
    createdAt: fixtureNow,
    updatedAt: fixtureNow,
    statusRef: "agent-handoff/tasks/task-1/status.json",
    ...overrides
  };
}

/** Overrides accepted when building a handoff status fixture. */
export type AgentHandoffStatusFixtureOverrides = Partial<AgentHandoffStatus>;

/**
 * Creates a valid pending task status fixture.
 *
 * @param overrides - Optional status fields to replace in the default fixture.
 * @returns A fresh status accepted by agent handoff validation.
 */
export function createAgentHandoffStatusFixture(
  overrides: AgentHandoffStatusFixtureOverrides = {}
): AgentHandoffStatus {
  return {
    schemaVersion: 1,
    taskId: fixtureTaskId,
    taskKind: "research-brief",
    targetSkill: "codex",
    status: "pending",
    createdAt: fixtureNow,
    updatedAt: fixtureNow,
    ...overrides
  };
}

/** Overrides accepted when building a handoff result fixture. */
export type AgentHandoffResultFixtureOverrides = Partial<AgentHandoffResult>;

/**
 * Creates a valid missing-result fixture before any import has succeeded.
 *
 * @param overrides - Optional result fields to replace in the default fixture.
 * @returns A fresh result accepted by agent handoff validation.
 */
export function createAgentHandoffResultFixture(
  overrides: AgentHandoffResultFixtureOverrides = {}
): AgentHandoffResult {
  return {
    schemaVersion: 1,
    taskId: fixtureTaskId,
    taskKind: "research-brief",
    targetSkill: "codex",
    status: "missing",
    structuredOutputs: [],
    markdownCompanions: [],
    versionHistory: [],
    validation: {
      status: "valid",
      issues: []
    },
    ...overrides
  };
}
