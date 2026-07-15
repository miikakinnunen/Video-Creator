/** Verifies render-package request creation through the public handoff service. */
import { readdir } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { createAgentSkillHandoffService, type CreateAgentHandoffTaskInput } from "../../src/index.js";
import { hashManifest } from "../../src/schemas/manifest-serialization.js";
import type { ProjectManifest } from "../../src/schemas/manifest.js";
import { createValidManifestFixture } from "../01_project-workspace-manifest/fixtures/manifest-fixtures.js";
import { createTempAgentHandoffProject } from "../05_agent-skill-handoff/helpers/temp-agent-handoff-project.js";

const now = "2026-07-15T12:00:00.000Z";
const projectId = "project-test";

describe("render-package handoff request creation", () => {
  it("creates the canonical manifest-owned request", async () => {
    const project = await createTempAgentHandoffProject();
    const service = createService(project.projectPath, "render-package-created");

    try {
      const result = await service.createTaskRequest({ projectId, request: canonicalRequest() });

      expect(result.status).toBe("created");
      if (result.status !== "created") throw new Error(`unexpected creation status ${result.status}`);
      expect(result.request).toMatchObject({
        taskId: "render-package-created",
        taskKind: "render-package",
        expectedOutputs: [
          {
            outputId: "render-package-manifest",
            type: "structured-json",
            path: "render-package/manifest.json",
            schemaId: "video-render-package.v1"
          },
          {
            outputId: "render-package-report",
            type: "markdown-companion",
            path: "render-package/report.md"
          }
        ]
      });
    } finally {
      await project.cleanup();
    }
  });

  it.each([
    {
      name: "missing manifest",
      expectedCode: "render-package-manifest-required",
      request: () => ({ ...canonicalRequest(), expectedOutputs: canonicalRequest().expectedOutputs.slice(1) })
    },
    {
      name: "wrong manifest schema",
      expectedCode: "render-package-manifest-mismatch",
      request: () => ({
        ...canonicalRequest(),
        expectedOutputs: [
          { ...canonicalRequest().expectedOutputs[0], schemaId: "video-render-package.v2" }
        ]
      })
    },
    {
      name: "opaque directory output",
      expectedCode: "unsupported-output-type",
      request: () => ({
        ...canonicalRequest(),
        expectedOutputs: [
          {
            outputId: "render-package-directory",
            type: "directory",
            path: "render-package"
          }
        ]
      })
    },
    {
      name: "unsafe project input",
      expectedCode: "render-package-input-unsafe",
      request: () => ({
        ...canonicalRequest(),
        expectedInputs: [
          { ...canonicalRequest().expectedInputs[0], path: "../outside/production-timeline.json" }
        ]
      })
    },
    {
      name: "additional structured output",
      expectedCode: "render-package-output-incompatible",
      request: () => ({
        ...canonicalRequest(),
        expectedOutputs: [
          ...canonicalRequest().expectedOutputs,
          {
            outputId: "render-package-extra",
            type: "structured-json",
            path: "render-package/extra.json",
            schemaId: "extra.v1"
          }
        ]
      })
    }
  ])("rejects $name without creating task files", async ({ expectedCode, request }) => {
    const project = await createTempAgentHandoffProject();
    const taskId = `rejected-${expectedCode}`;
    const service = createService(project.projectPath, taskId);

    try {
      const result = await service.createTaskRequest({
        projectId,
        request: request() as CreateAgentHandoffTaskInput["request"]
      });

      expect(result.status).toBe("invalid");
      if (result.status !== "invalid") throw new Error(`unexpected creation status ${result.status}`);
      expect(result.issues.map((issue) => issue.code)).toContain(expectedCode);
      await expect(readdir(join(project.projectPath, "agent-handoff", "tasks", taskId))).rejects.toMatchObject({
        code: "ENOENT"
      });
    } finally {
      await project.cleanup();
    }
  });
});

function createService(projectPath: string, taskId: string) {
  const manifest = projectManifest();
  return createAgentSkillHandoffService({
    createId: () => taskId,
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
  });
}

function canonicalRequest(): CreateAgentHandoffTaskInput["request"] {
  return {
    taskKind: "render-package",
    targetSkill: "codex",
    expectedInputs: [
      {
        inputId: "production-timeline",
        artifactId: "production-timeline",
        path: "artifacts/production-timeline/active.json",
        type: "production-timeline"
      }
    ],
    expectedOutputs: [
      {
        outputId: "render-package-manifest",
        type: "structured-json",
        path: "render-package/manifest.json",
        schemaId: "video-render-package.v1"
      },
      {
        outputId: "render-package-report",
        type: "markdown-companion",
        path: "render-package/report.md"
      }
    ],
    projectArtifacts: ["production-timeline"]
  };
}

function projectManifest(): ProjectManifest {
  return createValidManifestFixture({
    artifacts: {
      "production-timeline": {
        artifactId: "production-timeline",
        stageId: "narration",
        path: "artifacts/production-timeline/active.json",
        type: "production-timeline",
        version: 1,
        hash: "sha256:timeline",
        createdAt: now,
        updatedAt: now
      }
    }
  });
}
