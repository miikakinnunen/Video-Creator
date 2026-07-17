/**
 * Proves backend-owned render-package request preparation through public
 * production-workflow boundaries. The browser must never reconstruct these
 * project artifact and output declarations itself.
 */
import { describe, expect, it } from "vitest";

import {
  createProductionPackageRequestBuilder,
  createProductionWorkflowService
} from "../../src/index.js";
import type { ProjectManifest } from "../../src/schemas/manifest.js";
import { createValidManifestFixture } from "../01_project-workspace-manifest/fixtures/manifest-fixtures.js";

const projectId = "project-production-package-request";

describe("production package request builder", () => {
  it("prepares the canonical request from the current registered production timeline", async () => {
    const builder = createProductionPackageRequestBuilder({
      workspace: workspaceWith(manifestWithTimeline())
    });

    await expect(builder.prepare({ projectId })).resolves.toEqual({
      status: "ready",
      request: {
        taskKind: "render-package",
        targetSkill: "codex",
        expectedInputs: [{
          inputId: "production-timeline",
          artifactId: "production-timeline",
          path: "artifacts/production-timeline/active.json",
          type: "production-timeline"
        }],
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
      }
    });
  });

  it("blocks request creation when the current production timeline is absent", async () => {
    const builder = createProductionPackageRequestBuilder({
      workspace: workspaceWith(createValidManifestFixture({ projectId, artifacts: {} }))
    });

    await expect(builder.prepare({ projectId })).resolves.toEqual({
      status: "blocked",
      issues: [{
        code: "production-timeline-missing",
        message: "Generate the current production timeline before requesting a render package."
      }]
    });
  });

  it("exposes prepared, blocked, and unavailable request state without discarding sibling resources", async () => {
    const prepared = createProductionWorkflowService({
      packageRequests: createProductionPackageRequestBuilder({ workspace: workspaceWith(manifestWithTimeline()) }),
      renderer: { discoverOutputs: async () => ({ status: "no-outputs-yet", outputs: [] }) }
    });
    const blocked = createProductionWorkflowService({
      packageRequests: createProductionPackageRequestBuilder({
        workspace: workspaceWith(createValidManifestFixture({ projectId, artifacts: {} }))
      }),
      renderer: { discoverOutputs: async () => ({ status: "no-outputs-yet", outputs: [] }) }
    });
    const unavailable = createProductionWorkflowService({
      renderer: { discoverOutputs: async () => ({ status: "no-outputs-yet", outputs: [] }) }
    });

    await expect(prepared.read({ projectId })).resolves.toMatchObject({
      packageRequest: { state: "available", value: { taskKind: "render-package" } },
      technicalRender: { state: "empty" }
    });
    await expect(blocked.read({ projectId })).resolves.toMatchObject({
      packageRequest: { state: "blocked", issues: [{ code: "production-timeline-missing" }] },
      technicalRender: { state: "empty" }
    });
    await expect(unavailable.read({ projectId })).resolves.toMatchObject({
      packageRequest: {
        state: "unavailable",
        code: "production-package-request-unavailable",
        message: "Render-package request preparation is not configured."
      },
      technicalRender: { state: "empty" }
    });
  });
});

function workspaceWith(manifest: ProjectManifest) {
  return {
    capability: "project-workspace-manifest" as const,
    async loadProject() {
      return {
        status: "loaded" as const,
        snapshot: {
          projectPath: "/project",
          manifest,
          loadedVersion: { schemaVersion: manifest.schemaVersion, manifestHash: "manifest-hash" },
          lastValidManifest: manifest
        }
      };
    }
  };
}

function manifestWithTimeline(): ProjectManifest {
  return createValidManifestFixture({
    projectId,
    artifacts: {
      "production-timeline": {
        artifactId: "production-timeline",
        stageId: "narration",
        path: "artifacts/production-timeline/active.json",
        type: "production-timeline",
        version: 2,
        hash: "sha256:timeline-current",
        createdAt: "2026-07-17T12:00:00.000Z",
        updatedAt: "2026-07-17T12:00:00.000Z"
      }
    }
  });
}
