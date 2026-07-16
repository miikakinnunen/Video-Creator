import { join } from "node:path";

import { describe, expect, it } from "vitest";

import {
  createProductionRendererPackageAdapters,
  type RenderPackageExecutionInput,
  type RenderPackageService
} from "../../src/index.js";

describe("production renderer package adapters", () => {
  it("resolves an immutable package root and entrypoint for renderer launch", async () => {
    const projectPath = "/workspace/project";
    const input = executionInput();
    const adapters = createProductionRendererPackageAdapters({
      packages: packageService({ status: "ready", input }),
      workspace: {
        loadProject: async () => ({ status: "loaded", snapshot: { projectPath } })
      },
      approvals: {
        readApproval: async () => ({ status: "current", approval: { approvalId: input.approvalId } })
      }
    } as never);

    await expect(adapters.executionInputReader.resolveExecutionInput({ projectId: input.projectId })).resolves.toMatchObject({
      status: "ready",
      input: {
        packageRoot: join(projectPath, "render-package"),
        entrypoint: "composition/index.html",
        packageHash: input.packageHash,
        approvalId: input.approvalId
      }
    });
    await expect(adapters.packageApprovalReader.readApproval({
      projectId: input.projectId,
      stage: "render_package"
    })).resolves.toMatchObject({ status: "current", approval: { approvalId: input.approvalId } });
  });

  it("preserves package-specific recovery evidence when execution is blocked", async () => {
    const issue = {
      code: "stale-upstream-input" as const,
      field: "captions",
      message: "Caption identity changed.",
      recovery: "regenerate-render-package" as const,
      expectedIdentity: "old",
      actualIdentity: "new"
    };
    const adapters = createProductionRendererPackageAdapters({
      packages: packageService({ status: "blocked", issues: [issue] }),
      workspace: { loadProject: async () => ({ status: "not-found", projectId: "project" }) },
      approvals: { readApproval: async () => ({ status: "missing", stage: "render_package" }) }
    } as never);

    await expect(adapters.executionInputReader.resolveExecutionInput({ projectId: "project" })).resolves.toEqual({
      status: "blocked",
      issues: [issue]
    });
  });
});

function packageService(
  result: Awaited<ReturnType<RenderPackageService["resolveExecutionInput"]>>
): Pick<RenderPackageService, "checkReadiness" | "resolveExecutionInput"> {
  return {
    checkReadiness: async () => result.status === "ready"
      ? { status: "ready", identity: result.input, manifest: {} as never, members: result.input.members, warnings: [], issues: [] }
      : { status: "blocked", issues: result.issues, warnings: [] },
    resolveExecutionInput: async () => result
  };
}

function executionInput(): RenderPackageExecutionInput {
  return {
    projectId: "project",
    packageId: "package",
    packageVersion: 1,
    packageHash: `sha256:${"1".repeat(64)}`,
    packageRoot: "render-package",
    entrypoint: "render-package/composition/index.html",
    renderSettings: {
      entrypoint: "render-package/composition/index.html",
      width: 1920,
      height: 1080,
      fps: 30,
      durationMs: 2_000,
      background: "#000000",
      audioMixPolicy: "replace"
    },
    members: [],
    timelineIdentity: {
      artifactId: "production-timeline",
      artifactVersion: 1,
      artifactHash: `sha256:${"2".repeat(64)}`,
      durationMs: 2_000
    },
    approvalId: "approval-1"
  };
}
