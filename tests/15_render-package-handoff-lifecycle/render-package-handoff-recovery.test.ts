/** Protects package identity and recovery evidence across every handoff read surface. */
import { describe, expect, it } from "vitest";

import {
  runAgentHandoffCommand,
  serializeAgentHandoffArtifact,
  validateAgentHandoffResult,
  validateAgentHandoffStatus,
  type AgentHandoffRequest,
  type AgentHandoffResult,
  type AgentHandoffStatus,
  type AgentSkillHandoffDependencies
} from "../../src/index.js";
import { hashManifest } from "../../src/schemas/manifest-serialization.js";
import { createValidManifestFixture } from "../01_project-workspace-manifest/fixtures/manifest-fixtures.js";
import { createTempAgentHandoffProject } from "../05_agent-skill-handoff/helpers/temp-agent-handoff-project.js";

const now = "2026-07-15T12:00:00.000Z";
const projectId = "project-test";
const request: AgentHandoffRequest = {
  schemaVersion: 1,
  taskId: "task-1",
  taskKind: "render-package",
  targetSkill: "codex",
  expectedInputs: [],
  expectedOutputs: [
    {
      outputId: "render-package-manifest",
      type: "structured-json",
      path: "render-package/manifest.json",
      schemaId: "video-render-package.v1"
    }
  ],
  projectArtifacts: [],
  createdAt: now,
  updatedAt: now,
  statusRef: "agent-handoff/tasks/task-1/status.json"
};
const status: AgentHandoffStatus = {
  schemaVersion: 1,
  taskId: "task-1",
  taskKind: "render-package",
  targetSkill: "codex",
  status: "recovery-required",
  createdAt: now,
  updatedAt: now,
  validation: {
    status: "invalid",
    issues: [
      {
        code: "changed-member-hash",
        outputId: "render-package-manifest",
        memberPath: "render-package/composition.html",
        expectedIdentity: "sha256:member-bound",
        actualIdentity: "sha256:member-current",
        message: "Composition member changed"
      },
      {
        code: "stale-upstream-input",
        outputId: "render-package-manifest",
        upstream: "productionTimeline",
        expectedIdentity: "timeline:v1:sha256:bound",
        actualIdentity: "timeline:v2:sha256:current",
        message: "Production timeline changed"
      }
    ]
  },
  latestResultRef: "agent-handoff/tasks/task-1/result.json"
};
const result: AgentHandoffResult = {
  schemaVersion: 1,
  taskId: "task-1",
  taskKind: "render-package",
  targetSkill: "codex",
  status: "imported",
  structuredOutputs: [
    {
      outputId: "render-package-manifest",
      type: "structured-json",
      path: "render-package/manifest.json",
      hash: "sha256:manifest",
      schemaId: "video-render-package.v1"
    }
  ],
  markdownCompanions: [],
  version: {
    version: 1,
    importedAt: now,
    resultRef: "agent-handoff/tasks/task-1/results/1/result.json",
    active: true
  },
  versionHistory: [
    {
      version: 1,
      importedAt: now,
      resultRef: "agent-handoff/tasks/task-1/results/1/result.json",
      active: true
    }
  ],
  validation: { status: "valid", issues: [] },
  importedAt: now,
  renderPackage: {
    manifestOutputId: "render-package-manifest",
    identity: {
      projectId,
      packageId: "render-package-1",
      packageVersion: 1,
      packageHash: "sha256:package"
    }
  }
};

describe("render-package handoff recovery surfaces", () => {
  it("keeps package identity, exact member failures, and stale upstream identities readable and scriptable", async () => {
    expect(validateAgentHandoffStatus(status)).toEqual({ valid: true, artifact: status });
    expect(validateAgentHandoffResult(result)).toEqual({ valid: true, artifact: result });
    expect(JSON.parse(serializeAgentHandoffArtifact({ result, status }))).toEqual({ result, status });

    const project = await createTempAgentHandoffProject({ request, status, result });
    const dependencies = createDependencies(project.projectPath);
    try {
      await expect(
        runAgentHandoffCommand({ command: "read-status", dependencies, projectId, taskId: "task-1" })
      ).resolves.toMatchObject({
        ok: true,
        data: { status: "read", taskStatus: { validation: status.validation } }
      });
      await expect(
        runAgentHandoffCommand({ command: "read-result", dependencies, projectId, taskId: "task-1" })
      ).resolves.toMatchObject({
        ok: true,
        data: { status: "read", result: { renderPackage: result.renderPackage } }
      });

      const rerun = await runAgentHandoffCommand({
        command: "generate-rerun-instruction",
        dependencies,
        projectId,
        taskId: "task-1"
      });
      expect(rerun).toMatchObject({
        ok: true,
        data: {
          status: "generated",
          instruction: {
            requestRef: "agent-handoff/tasks/task-1/request.json",
            expectedStructuredJsonOutputs: request.expectedOutputs,
            validation: status.validation
          }
        }
      });
      expect((rerun.data as { instruction: { instructionText: string } }).instruction.instructionText).toContain(
        "changed-member-hash render-package/composition.html expected sha256:member-bound actual sha256:member-current"
      );
      expect((rerun.data as { instruction: { instructionText: string } }).instruction.instructionText).toContain(
        "stale-upstream-input productionTimeline expected timeline:v1:sha256:bound actual timeline:v2:sha256:current"
      );
    } finally {
      await project.cleanup();
    }
  });
});

function createDependencies(projectPath: string): AgentSkillHandoffDependencies {
  const manifest = createValidManifestFixture();
  return {
    createId: () => "unused",
    now: () => now,
    workspace: {
      capability: "project-workspace-manifest",
      loadProject: async () => ({
        status: "loaded",
        snapshot: {
          projectPath,
          manifest,
          loadedVersion: { schemaVersion: manifest.schemaVersion, manifestHash: hashManifest(manifest) },
          lastValidManifest: manifest
        }
      })
    },
    fileReferences: { exists: async () => false }
  };
}
