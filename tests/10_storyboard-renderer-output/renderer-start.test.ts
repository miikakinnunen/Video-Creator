/** Verifies package-gated render start and isolated retry attempts. */
import { describe, expect, it } from "vitest";

import { createStoryboardRendererService } from "../../src/render/storyboard-renderer-service.js";
import {
  createStoryboardRendererDependenciesFixture,
  drainRenderer,
  renderFixtureProjectId
} from "./fixtures/render-fixtures.js";

describe("renderer start", () => {
  it("blocks when approved-package boundaries are unavailable", async () => {
    const service = createStoryboardRendererService(createStoryboardRendererDependenciesFixture({
      packageReadinessReader: undefined,
      packageApprovalReader: undefined,
      executionInputReader: undefined
    }));

    await expect(service.startRender({ projectId: renderFixtureProjectId })).resolves.toEqual({
      status: "blocked",
      issues: [expect.objectContaining({ code: "missing-render-package", severity: "blocking" })],
      warnings: []
    });
  });

  it("starts from the approved package and records immutable package evidence", async () => {
    const service = createStoryboardRendererService(createStoryboardRendererDependenciesFixture());
    const started = await service.startRender({ projectId: renderFixtureProjectId });
    await drainRenderer(service.dependencies);
    const status = await service.readStatus({ projectId: renderFixtureProjectId });

    expect(started).toEqual(expect.objectContaining({
      status: "started",
      attempt: expect.objectContaining({
        status: "queued",
        renderPackage: expect.objectContaining({
          packageId: "render-package-main",
          approvalId: "render-package-approval-1",
          memberValidation: expect.objectContaining({ status: "valid" })
        })
      })
    }));
    expect(status).toEqual(expect.objectContaining({ status: "succeeded" }));
  });

  it("creates isolated attempts for same-package retries", async () => {
    let id = 0;
    const workspaces: string[] = [];
    const service = createStoryboardRendererService(createStoryboardRendererDependenciesFixture({
      createId: () => `render-attempt-${++id}`,
      attemptWorkspace: {
        async createAttemptWorkspace(input) {
          workspaces.push(input.attemptId);
          return {
            attemptDirectory: `artifacts/render/attempts/${input.attemptId}`,
            compositionDirectory: `artifacts/render/attempts/${input.attemptId}/unused-composition`,
            temporaryVideoPath: `artifacts/render/attempts/${input.attemptId}/output.tmp.mp4`
          };
        }
      }
    }));

    const first = await service.startRender({ projectId: renderFixtureProjectId });
    await drainRenderer(service.dependencies);
    const second = await service.startRender({ projectId: renderFixtureProjectId });
    await drainRenderer(service.dependencies);

    expect(workspaces).toEqual(["render-attempt-1", "render-attempt-2"]);
    expect(first).toEqual(expect.objectContaining({ attempt: expect.objectContaining({ attemptId: "render-attempt-1" }) }));
    expect(second).toEqual(expect.objectContaining({ attempt: expect.objectContaining({
      attemptId: "render-attempt-2",
      renderPackage: expect.objectContaining({ packageId: "render-package-main", packageVersion: 1 })
    }) }));
  });
});
