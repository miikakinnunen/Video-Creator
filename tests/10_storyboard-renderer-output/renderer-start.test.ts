/**
 * Verifies renderer start behavior through the public service boundary. These
 * tests do not inspect attempt file layout or execute real render tools; they
 * assert the caller-visible contract for blocked and warning-only preflight.
 */
import { describe, expect, it } from "vitest";

import type { UpdateStageStatusInput } from "../../src/workspace/workspace-service.js";
import { createStoryboardRendererService } from "../../src/render/storyboard-renderer-service.js";
import type { RenderAttemptWorkspace } from "../../src/render/storyboard-renderer-service.js";
import {
  createFakeRenderAssetWarningReader,
  createFakeRenderAssetUsageReader,
  createRenderAssetUsageResultFixture,
  createRenderAssetWarningFixture,
  createRenderAssetWarningsResultFixture,
  createStoryboardRendererDependenciesFixture,
  renderFixtureNow,
  renderFixtureProjectId
} from "./fixtures/render-fixtures.js";

describe("renderer start", () => {
  it("blocks render start when preflight has blocking issues", async () => {
    const service = createStoryboardRendererService(
      createStoryboardRendererDependenciesFixture({
        assetUsageReader: createFakeRenderAssetUsageReader(
          createRenderAssetUsageResultFixture({
            blockingIssues: [
              {
                code: "missing-asset",
                assetId: "asset-bus-1",
                message: "Required asset asset-bus-1 is missing."
              }
            ]
          })
        )
      })
    );

    await expect(service.startRender({ projectId: renderFixtureProjectId })).resolves.toEqual({
      status: "blocked",
      issues: [
        expect.objectContaining({
          code: "missing-asset",
          severity: "blocking",
          sceneId: "scene-1",
          assetId: "asset-bus-1"
        })
      ],
      warnings: []
    });
  });

  it("starts a render attempt when preflight only has non-critical warnings", async () => {
    const service = createStoryboardRendererService(
      createStoryboardRendererDependenciesFixture({
        assetWarningReader: createFakeRenderAssetWarningReader(
          createRenderAssetWarningsResultFixture([
            createRenderAssetWarningFixture({
              assetId: "asset-bus-1",
              message: "Asset rights need operator review before publishing."
            })
          ])
        )
      })
    );

    await expect(service.startRender({ projectId: renderFixtureProjectId })).resolves.toEqual({
      status: "started",
      attempt: expect.objectContaining({
        attemptId: "render-attempt-1",
        startedAt: renderFixtureNow
      }),
      warnings: [
        expect.objectContaining({
          code: "rights-warning",
          severity: "warning",
          assetId: "asset-bus-1"
        })
      ]
    });
  });

  it("creates separate attempt metadata in isolated workspaces and marks the render stage in progress", async () => {
    const createdWorkspaces: RenderAttemptWorkspace[] = [];
    const stageUpdates: UpdateStageStatusInput[] = [];
    let nextId = 1;
    const service = createStoryboardRendererService(
      createStoryboardRendererDependenciesFixture({
        createId: () => `render-attempt-${nextId++}`,
        workspace: {
          capability: "project-workspace-manifest",
          async updateStageStatus(input) {
            stageUpdates.push(input);
            return {
              status: "updated",
              manifest: {
                schemaVersion: 1,
                projectId: input.projectId,
                title: "Render test",
                source: { kind: "topic", value: "Render test" },
                manifestVersion: stageUpdates.length,
                createdAt: renderFixtureNow,
                updatedAt: renderFixtureNow,
                stages: {
                  [input.stageId]: {
                    status: input.status,
                    updatedAt: renderFixtureNow
                  }
                },
                artifacts: {},
                approvals: {}
              }
            };
          }
        },
        attemptWorkspace: {
          async createAttemptWorkspace(input) {
            const workspace = {
              attemptDirectory: `artifacts/render/attempts/${input.attemptId}`,
              compositionDirectory: `artifacts/render/attempts/${input.attemptId}/composition`,
              temporaryVideoPath: `artifacts/render/attempts/${input.attemptId}/output.tmp.mp4`
            };
            createdWorkspaces.push(workspace);
            return workspace;
          }
        }
      })
    );

    const first = await service.startRender({ projectId: renderFixtureProjectId });
    const second = await service.startRender({ projectId: renderFixtureProjectId });
    const status = await service.readStatus({ projectId: renderFixtureProjectId });

    expect(first).toEqual(
      expect.objectContaining({
        status: "started",
        attempt: expect.objectContaining({ attemptId: "render-attempt-1" })
      })
    );
    expect(second).toEqual(
      expect.objectContaining({
        status: "started",
        attempt: expect.objectContaining({ attemptId: "render-attempt-2" })
      })
    );
    expect(createdWorkspaces).toEqual([
      expect.objectContaining({ attemptDirectory: "artifacts/render/attempts/render-attempt-1" }),
      expect.objectContaining({ attemptDirectory: "artifacts/render/attempts/render-attempt-2" })
    ]);
    expect(stageUpdates.filter((update) => update.status === "in-progress")).toEqual([
      expect.objectContaining({ projectId: renderFixtureProjectId, stageId: "render", status: "in-progress" }),
      expect.objectContaining({ projectId: renderFixtureProjectId, stageId: "render", status: "in-progress" })
    ]);
    expect(status).toEqual({
      status: "succeeded",
      attempt: {
        attemptId: "render-attempt-2",
        status: "succeeded",
        stage: "promotion",
        startedAt: renderFixtureNow,
        completedAt: renderFixtureNow
      },
      blockingIssues: [],
      warnings: [],
      outputs: [
        expect.objectContaining({
          artifactId: "render-video-current",
          artifactRef: "artifacts/render/outputs/current.mp4"
        })
      ]
    });
  });
});
