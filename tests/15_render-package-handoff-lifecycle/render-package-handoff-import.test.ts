/** Verifies package activation and handoff publication as one public import flow. */
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import {
  createAgentSkillHandoffService,
  type AgentHandoffRequest,
  type RenderPackageIdentity,
  type RenderPackageService
} from "../../src/index.js";
import { hashManifest } from "../../src/schemas/manifest-serialization.js";
import { createValidManifestFixture } from "../01_project-workspace-manifest/fixtures/manifest-fixtures.js";
import {
  createAgentHandoffResultFixture,
  createAgentHandoffStatusFixture
} from "../05_agent-skill-handoff/fixtures/agent-handoff-fixtures.js";
import { createTempAgentHandoffProject } from "../05_agent-skill-handoff/helpers/temp-agent-handoff-project.js";
import { createValidRenderPackageManifestFixture } from "./fixtures/render-package-fixtures.js";

const now = "2026-07-15T12:00:00.000Z";
const projectId = "project-test";
const packageIdentity: RenderPackageIdentity = {
  projectId,
  packageId: "render-package-1",
  packageVersion: 1,
  packageHash: "sha256:package"
};

describe("render-package handoff import", () => {
  it("activates the complete package before publishing its identity in the handoff result", async () => {
    const request = renderPackageRequest();
    const manifest = { ...createValidRenderPackageManifestFixture(), projectId };
    const project = await createTempAgentHandoffProject({
      request,
      status: createAgentHandoffStatusFixture({ taskKind: "render-package" }),
      result: createAgentHandoffResultFixture({ taskKind: "render-package" }),
      artifacts: [{ path: "render-package/manifest.json", content: JSON.stringify(manifest) }]
    });
    const events: string[] = [];
    const service = createService(project.projectPath, {
      async importCandidate(input) {
        const currentResult = JSON.parse(
          await readFile(join(project.projectPath, "agent-handoff/tasks/task-1/result.json"), "utf8")
        );
        expect(currentResult.status).toBe("missing");
        expect(input).toMatchObject({ projectId, projectPath: project.projectPath, manifest });
        events.push("package-activated");
        return { status: "activated", identity: packageIdentity, reusedPackageBytes: true };
      },
      async rollbackImport() {
        return { status: "rolled-back" };
      }
    });

    try {
      const result = await service.importTaskOutput({
        projectId,
        taskId: "task-1",
        outputRefs: ["render-package/manifest.json"]
      });

      events.push("handoff-returned");
      expect(events).toEqual(["package-activated", "handoff-returned"]);
      expect(result).toMatchObject({
        status: "imported",
        result: {
          status: "imported",
          renderPackage: {
            manifestOutputId: "render-package-manifest",
            identity: packageIdentity
          }
        }
      });
    } finally {
      await project.cleanup();
    }
  });

  it("keeps the previous valid handoff result when package activation rejects a successor", async () => {
    const previousResult = createAgentHandoffResultFixture({
      taskKind: "render-package",
      status: "imported",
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
      importedAt: now,
      renderPackage: {
        manifestOutputId: "render-package-manifest",
        identity: packageIdentity
      }
    } as never);
    const project = await createTempAgentHandoffProject({
      request: renderPackageRequest(),
      status: createAgentHandoffStatusFixture({
        taskKind: "render-package",
        status: "imported",
        latestResultRef: "agent-handoff/tasks/task-1/result.json"
      }),
      result: previousResult,
      artifacts: [
        {
          path: "render-package/manifest.json",
          content: JSON.stringify({ ...createValidRenderPackageManifestFixture(), projectId })
        }
      ]
    });
    const service = createService(project.projectPath, {
      async importCandidate() {
        return {
          status: "rejected",
          issues: [
            {
              code: "changed-member-hash",
              memberPath: "render-package/composition.html",
              expectedIdentity: "sha256:expected",
              actualIdentity: "sha256:actual",
              message: "Package member content changed",
              recovery: "restore-package-member"
            }
          ]
        };
      },
      async rollbackImport() {
        return { status: "rolled-back" };
      }
    });

    try {
      const result = await service.importTaskOutput({
        projectId,
        taskId: "task-1",
        outputRefs: ["render-package/manifest.json"]
      });

      expect(result).toEqual({
        status: "invalid",
        issues: [
          {
            code: "changed-member-hash",
            outputId: "render-package-manifest",
            memberPath: "render-package/composition.html",
            expectedIdentity: "sha256:expected",
            actualIdentity: "sha256:actual",
            message: "Package member content changed"
          }
        ]
      });
      await expect(service.readTaskResult({ projectId, taskId: "task-1" })).resolves.toEqual({
        status: "read",
        result: previousResult
      });
    } finally {
      await project.cleanup();
    }
  });

  it("rolls back an activated successor when handoff result publication fails", async () => {
    const successorIdentity = { ...packageIdentity, packageVersion: 2, packageHash: "sha256:successor" };
    const previousResult = createAgentHandoffResultFixture({
      taskKind: "render-package",
      status: "imported",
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
      importedAt: now,
      renderPackage: { manifestOutputId: "render-package-manifest", identity: packageIdentity }
    } as never);
    const project = await createTempAgentHandoffProject({
      request: renderPackageRequest(),
      status: createAgentHandoffStatusFixture({
        taskKind: "render-package",
        status: "imported",
        latestResultRef: "agent-handoff/tasks/task-1/result.json"
      }),
      result: previousResult,
      artifacts: [
        {
          path: "render-package/manifest.json",
          content: JSON.stringify({ ...createValidRenderPackageManifestFixture(), projectId, packageVersion: 2 })
        }
      ]
    });
    const rollbacks: unknown[] = [];
    const service = createService(
      project.projectPath,
      {
        async importCandidate() {
          return {
            status: "activated",
            identity: successorIdentity,
            previousActive: packageIdentity,
            reusedPackageBytes: true
          };
        },
        async rollbackImport(input) {
          rollbacks.push(input);
          return { status: "rolled-back" };
        }
      },
      () => {
        throw new Error("injected handoff publication failure");
      }
    );

    try {
      await expect(
        service.importTaskOutput({ projectId, taskId: "task-1", outputRefs: ["render-package/manifest.json"] })
      ).resolves.toMatchObject({
        status: "invalid",
        issues: [{ code: "package-publication-failed", message: expect.stringContaining("injected handoff publication failure") }]
      });
      expect(rollbacks).toEqual([
        {
          projectId,
          identity: successorIdentity,
          previousActive: packageIdentity,
          reason: "Handoff result publication failed: injected handoff publication failure"
        }
      ]);
      await expect(service.readTaskResult({ projectId, taskId: "task-1" })).resolves.toEqual({
        status: "read",
        result: previousResult
      });
    } finally {
      await project.cleanup();
    }
  });
});

function createService(
  projectPath: string,
  renderPackageService: Pick<RenderPackageService, "importCandidate" | "rollbackImport">,
  resultPublicationCheckpoint?: () => void
) {
  const manifest = createValidManifestFixture();
  return createAgentSkillHandoffService({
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
    fileReferences: { exists: async ({ path }) => path === "render-package/manifest.json" },
    renderPackageService,
    ...(resultPublicationCheckpoint === undefined ? {} : { resultPublicationCheckpoint })
  });
}

function renderPackageRequest(): AgentHandoffRequest {
  return {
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
}
