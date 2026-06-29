/**
 * Owns temporary agent handoff project setup for service tests. It does not
 * create production workspace manifests, invoke skills, or validate task
 * outputs beyond writing supplied fixture artifacts.
 */
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { serializeAgentHandoffArtifact } from "../../../src/agent-handoff/agent-handoff-artifact.js";
import type { AgentHandoffRequest, AgentHandoffResult, AgentHandoffStatus } from "../../../src/agent-handoff/index.js";

import {
  createAgentHandoffRequestFixture,
  createAgentHandoffResultFixture,
  createAgentHandoffStatusFixture
} from "../fixtures/agent-handoff-fixtures.js";

/** Referenced handoff or project artifact file to create in a temporary project. */
export interface TempAgentHandoffArtifactFile {
  /** Project-relative artifact path under the temporary project root. */
  readonly path: string;
  /** Text content to write at the artifact path. */
  readonly content: string;
}

/** Input accepted when creating a temporary agent handoff project. */
export interface TempAgentHandoffProjectInput {
  /** Request artifact to persist under agent-handoff/tasks/<taskId>/request.json. */
  readonly request?: AgentHandoffRequest;
  /** Status artifact to persist under agent-handoff/tasks/<taskId>/status.json. */
  readonly status?: AgentHandoffStatus;
  /** Result artifact to persist under agent-handoff/tasks/<taskId>/result.json. */
  readonly result?: AgentHandoffResult;
  /** Extra project-local files to create for tests. */
  readonly artifacts?: readonly TempAgentHandoffArtifactFile[];
}

/** Isolated project folder populated with handoff test data. */
export interface TempAgentHandoffProject {
  /** Absolute path to the temporary workspace root. */
  readonly rootPath: string;
  /** Absolute path to the temporary project folder. */
  readonly projectPath: string;
  /** Request artifact written to the temporary project. */
  readonly request: AgentHandoffRequest;
  /** Status artifact written to the temporary project. */
  readonly status: AgentHandoffStatus;
  /** Result artifact written to the temporary project. */
  readonly result: AgentHandoffResult;
  /** Removes the temporary workspace and all files beneath it. */
  cleanup(): Promise<void>;
}

/**
 * Creates a temporary project folder with handoff request, status, and result files.
 *
 * @param input - Optional handoff artifacts and project-local files.
 * @returns Paths, handoff fixture data, and an idempotent cleanup callback.
 */
export async function createTempAgentHandoffProject(
  input: TempAgentHandoffProjectInput = {}
): Promise<TempAgentHandoffProject> {
  const rootPath = await mkdtemp(join(tmpdir(), "video-creator-agent-handoff-"));
  const projectPath = join(rootPath, "agent-handoff-project");
  const request = input.request ?? createAgentHandoffRequestFixture();
  const status = input.status ?? createAgentHandoffStatusFixture({ taskId: request.taskId, taskKind: request.taskKind });
  const result = input.result ?? createAgentHandoffResultFixture({ taskId: request.taskId, taskKind: request.taskKind });
  const taskPath = join(projectPath, "agent-handoff", "tasks", request.taskId);
  let cleaned = false;

  await mkdir(taskPath, { recursive: true });
  await writeFile(join(taskPath, "request.json"), serializeAgentHandoffArtifact(request), "utf8");
  await writeFile(join(taskPath, "status.json"), serializeAgentHandoffArtifact(status), "utf8");
  await writeFile(join(taskPath, "result.json"), serializeAgentHandoffArtifact(result), "utf8");

  for (const artifact of input.artifacts ?? []) {
    const artifactPath = join(projectPath, artifact.path);
    await mkdir(dirname(artifactPath), { recursive: true });
    await writeFile(artifactPath, artifact.content, "utf8");
  }

  return {
    rootPath,
    projectPath,
    request,
    status,
    result,
    async cleanup(): Promise<void> {
      if (cleaned) {
        return;
      }

      cleaned = true;
      await rm(rootPath, { force: true, recursive: true });
    }
  };
}
